import json
import subprocess
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
VALIDATOR = ROOT / 'scripts' / 'validate_plugin.py'


class ValidatePluginTest(unittest.TestCase):
    def test_repo_passes(self):
        proc = subprocess.run(
            ['python3', str(VALIDATOR), '--json'],
            cwd=ROOT,
            text=True,
            capture_output=True,
        )
        data = json.loads(proc.stdout)
        self.assertTrue(data.get('ok'), data.get('errors'))
        self.assertEqual(proc.returncode, 0)

    def test_rejects_cursor_model_slug(self):
        import sys

        sys.path.insert(0, str(ROOT / 'scripts'))
        import validate_plugin  # type: ignore

        pin = 'claude-opus-5-5-high'
        self.assertTrue(validate_plugin.CURSOR_MODEL_SLUGS.match(pin))


if __name__ == '__main__':
    unittest.main()