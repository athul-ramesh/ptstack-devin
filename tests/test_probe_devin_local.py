import json
import subprocess
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PROBE = ROOT / 'scripts' / 'probe_devin_local.py'


class ProbeDevinLocalTest(unittest.TestCase):
    def test_json_emits_schema_version(self):
        proc = subprocess.run(
            ['python3', str(PROBE), '--json'],
            cwd=ROOT,
            text=True,
            capture_output=True,
            timeout=30,
        )
        self.assertEqual(proc.returncode, 0, proc.stderr)
        data = json.loads(proc.stdout)
        self.assertEqual(data.get('schema_version'), 1)
        self.assertIn('capabilities', data)
        self.assertIn('local_sessions_db', data)


if __name__ == '__main__':
    unittest.main()