#!/usr/bin/env python3
"""Validate the pstack-devin local-only plugin contract."""
from __future__ import annotations

import argparse
import json
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
AGENT_ALLOWED_FIELDS = {'name', 'description', 'model', 'allowed-tools', 'tools', 'max-nesting'}
SECRET_PATTERNS = [
    re.compile(r'cog_[A-Za-z0-9_\-]{12,}'),
    re.compile(r'(?i)(api[_-]?key|access[_-]?token|bearer)\s*[:=]\s*["\']?[A-Za-z0-9_\-]{20,}'),
]
CURSOR_MODEL_SLUGS = re.compile(r'^(claude-|gemini-4-|.*fable)', re.I)
CUT_PLAYBOOKS = ('shipping.md', 'autopilot-full.md', 'autopilot-stack.md')


def rel(path: Path) -> str:
    return str(path.relative_to(ROOT))


def read(path: Path) -> str:
    return path.read_text(encoding='utf-8')


def frontmatter(text: str) -> tuple[dict[str, str], list[str]]:
    if not text.startswith('---\n'):
        return {}, ['missing opening frontmatter delimiter']
    end = text.find('\n---\n', 4)
    if end == -1:
        return {}, ['missing closing frontmatter delimiter']
    data: dict[str, str] = {}
    errors: list[str] = []
    for line in text[4:end].splitlines():
        if not line.strip() or line.startswith(' ') or line.startswith('-'):
            continue
        if ':' not in line:
            errors.append(f'unparseable frontmatter line: {line[:80]}')
            continue
        key, value = line.split(':', 1)
        data[key.strip()] = value.strip().strip('"\'')
    return data, errors


def validate_json_file(path: Path, errors: list[str], required: bool = True) -> dict | None:
    if not path.exists():
        if required:
            errors.append(f'{rel(path)} is missing')
        return None
    try:
        data = json.loads(read(path))
    except json.JSONDecodeError as exc:
        errors.append(f'{rel(path)} is invalid JSON: {exc}')
        return None
    if not isinstance(data, dict):
        errors.append(f'{rel(path)} must contain a JSON object')
        return None
    return data


def validate_manifests(errors: list[str], warnings: list[str]) -> None:
    if (ROOT / 'plugin.json').exists():
        errors.append('root plugin.json must not exist; use .devin-plugin/plugin.json only')
    cursor_manifest = ROOT / '.cursor-plugin' / 'plugin.json'
    if cursor_manifest.exists() or (ROOT / '.cursor-plugin').is_dir():
        errors.append('.cursor-plugin must not be shipped in this local-only port')

    devin = validate_json_file(ROOT / '.devin-plugin/plugin.json', errors)
    if devin:
        for key in ('name', 'version', 'description'):
            if not devin.get(key):
                errors.append(f'.devin-plugin/plugin.json missing {key}')
        platforms = devin.get('platforms')
        if platforms != ['local']:
            errors.append(f'.devin-plugin/plugin.json platforms must be exactly ["local"], got {platforms!r}')

    if (ROOT / '.mcp.json').exists():
        errors.append('.mcp.json must not exist in the local-only port')


def validate_cut_playbooks(errors: list[str]) -> None:
    playbooks = ROOT / 'skills' / 'poteto-mode' / 'playbooks'
    for name in CUT_PLAYBOOKS:
        if (playbooks / name).exists():
            errors.append(f'cut playbook skills/poteto-mode/playbooks/{name} must not be shipped')


def validate_skills(errors: list[str], warnings: list[str]) -> None:
    skill_dirs = sorted((ROOT / 'skills').glob('*/SKILL.md'))
    if not skill_dirs:
        errors.append('no skills/*/SKILL.md files found')
        return
    for path in skill_dirs:
        data, fm_errors = frontmatter(read(path))
        for err in fm_errors:
            errors.append(f'{rel(path)}: {err}')
        name = data.get('name')
        if not name:
            errors.append(f'{rel(path)} missing frontmatter name')
        elif name != path.parent.name:
            errors.append(f'{rel(path)} frontmatter name {name!r} does not match folder {path.parent.name!r}')
        if not data.get('description'):
            errors.append(f'{rel(path)} missing frontmatter description')
        if 'disable-model-invocation' in data:
            errors.append(f'{rel(path)} uses disable-model-invocation, which makes Devin skills unreachable')
        if len(data.get('description', '')) > 1024:
            warnings.append(f'{rel(path)} has a very long description')


def validate_agents(errors: list[str], warnings: list[str]) -> None:
    agent_files = sorted((ROOT / 'agents').glob('*/AGENT.md'))
    if not agent_files:
        errors.append('no agents/*/AGENT.md files found')
        return
    for path in agent_files:
        data, fm_errors = frontmatter(read(path))
        for err in fm_errors:
            errors.append(f'{rel(path)}: {err}')
        for key in ('name', 'description'):
            if not data.get(key):
                errors.append(f'{rel(path)} missing frontmatter {key}')
        model = data.get('model', '')
        if model and CURSOR_MODEL_SLUGS.match(model):
            errors.append(f'{rel(path)} model pin {model!r} looks like a Cursor slug; use Devin catalog ids')
        if 'is_background' in data:
            errors.append(f'{rel(path)} uses unsupported is_background frontmatter')
        unknown = sorted(set(data) - AGENT_ALLOWED_FIELDS)
        if unknown:
            warnings.append(f'{rel(path)} has undocumented agent frontmatter fields: {", ".join(unknown)}')


def validate_markdown_links(errors: list[str]) -> None:
    link_re = re.compile(r'\[[^\]]+\]\(([^)]+)\)')
    for path in sorted(ROOT.glob('**/*.md')):
        if '.git' in path.parts or 'node_modules' in path.parts:
            continue
        text = read(path)
        for match in link_re.finditer(text):
            target = match.group(1).split('#', 1)[0]
            if not target or re.match(r'^[a-z]+://', target) or target.startswith('mailto:'):
                continue
            if target.startswith('<') and target.endswith('>'):
                target = target[1:-1]
            resolved = (path.parent / target).resolve()
            try:
                resolved.relative_to(ROOT)
            except ValueError:
                continue
            if target.endswith('.md') and not resolved.exists():
                errors.append(f'{rel(path)} links to missing markdown file {target}')


def validate_cross_skill_links(errors: list[str]) -> None:
    bad = re.compile(r'`skills/[a-z0-9-]+/')
    for skill_md in sorted((ROOT / 'skills').rglob('*.md')):
        try:
            text = read(skill_md)
        except UnicodeDecodeError:
            continue
        for match in bad.findall(text):
            errors.append(f'{rel(skill_md)} uses repo-root-relative {match}…; use sibling-relative ../<skill>/ form so links resolve in every install layout')


def validate_script_references(errors: list[str]) -> None:
    pattern = re.compile(r'(?<![/\w])scripts/([a-z0-9_\-]+\.(?:py|sh))\b')
    fence = re.compile(r'```.*?```', re.DOTALL)
    for skill_md in sorted((ROOT / 'skills').rglob('*.md')):
        try:
            text = fence.sub('', read(skill_md))
        except UnicodeDecodeError:
            continue
        skill_root = skill_md.parent
        while skill_root.name in ('playbooks', 'references') and skill_root.parent != ROOT:
            skill_root = skill_root.parent
        for match in sorted(set(pattern.findall(text))):
            candidates = [
                skill_root / 'scripts' / match,
                ROOT / 'scripts' / match,
            ]
            if not any(c.exists() for c in candidates):
                errors.append(f'{rel(skill_md)} references scripts/{match} which resolves nowhere (skill-local or repo-root)')


def validate_secrets(errors: list[str]) -> None:
    skip_parts = {'.git', 'node_modules'}
    candidates = []
    for dirpath, dirnames, filenames in os.walk(ROOT):
        dirnames[:] = [d for d in dirnames if d not in skip_parts]
        for filename in filenames:
            candidates.append(Path(dirpath) / filename)
    for path in sorted(candidates):
        if not path.is_file() or any(part in skip_parts for part in path.parts):
            continue
        if path.suffix.lower() not in {'.md', '.json', '.py', '.sh', '.txt', '.tsv', '.yaml', '.yml'}:
            continue
        try:
            text = read(path)
        except UnicodeDecodeError:
            continue
        for pattern in SECRET_PATTERNS:
            if pattern.search(text):
                errors.append(f'{rel(path)} may contain a secret')
                break


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument('--json', action='store_true')
    args = parser.parse_args()
    errors: list[str] = []
    warnings: list[str] = []
    validate_manifests(errors, warnings)
    validate_cut_playbooks(errors)
    validate_skills(errors, warnings)
    validate_agents(errors, warnings)
    validate_script_references(errors)
    validate_cross_skill_links(errors)
    validate_markdown_links(errors)
    validate_secrets(errors)
    result = {
        'ok': not errors,
        'errors': errors,
        'warnings': warnings,
        'root': str(ROOT),
    }
    if args.json:
        print(json.dumps(result, indent=2, sort_keys=True))
    else:
        print(f'validate_plugin: {"PASS" if not errors else "FAIL"}')
        for item in errors:
            print('ERROR', item)
        for item in warnings:
            print('WARN ', item)
    return 0 if not errors else 1


if __name__ == '__main__':
    raise SystemExit(main())