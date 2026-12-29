import copy
import hashlib
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

CHECKER = Path(__file__).resolve().parents[2] / '.agents/skills/integration-e2e-testing/scripts/check-obligations.py'
PLAN = {'scope': 'checkout', 'revision': 'build-1', 'owner': 'owner@example.test', 'obligations': [{'id': 'A', 'rule': 'Login works', 'evidence_required': 'Browser run'}, {'id': 'B', 'rule': 'Logout works', 'evidence_required': 'Browser run'}]}
RESULTS = {'scope': 'checkout', 'revision': 'build-1', 'results': [{'id': 'A', 'status': 'Passed', 'evidence': ['run-1']}, {'id': 'B', 'status': 'Passed', 'evidence': ['run-1']}]}
EXEMPTIONS = {'scope': 'checkout', 'revision': 'build-1', 'exemptions': [{'id': 'B', 'owner': 'owner@example.test', 'decision': 'Exempt', 'reason': 'Deferred by owner', 'evidence': ['decision-1']}]}

def with_snapshot(exemptions, results):
    value = copy.deepcopy(exemptions)
    for item in value['exemptions']:
        result = next((entry for entry in results['results'] if entry['id'] == item['id']), None)
        if result is None:
            item['result_snapshot'] = 'missing'
        else:
            encoded = json.dumps(result, sort_keys=True, separators=(',', ':'), ensure_ascii=False).encode('utf-8')
            item['result_snapshot'] = 'sha256:' + hashlib.sha256(encoded).hexdigest()
    return value

class ObligationGateTests(unittest.TestCase):
    def run_gate(self, plan=PLAN, results=RESULTS, exemptions=None):
        with tempfile.TemporaryDirectory() as tmp:
            (Path(tmp) / 'empty-file').touch()
            (Path(tmp) / 'run-1').write_text('run evidence', encoding='utf-8')
            (Path(tmp) / 'decision-1').write_text('owner decision', encoding='utf-8')
            args = [sys.executable, str(CHECKER)]
            for name, value in [('plan', plan), ('results', results), ('exemptions', exemptions)]:
                if value is not None:
                    path = Path(tmp) / (name + '.json')
                    path.write_text(json.dumps(value), encoding='utf-8')
                    args.extend(['--' + name, str(path)])
            return subprocess.run(args, capture_output=True, text=True)

    def test_complete_plan_passes_with_shared_evidence(self):
        self.assertEqual(self.run_gate().returncode, 0)

    def test_missing_result_fails_without_owner_decision(self):
        results = copy.deepcopy(RESULTS)
        results['results'].pop()
        self.assertNotEqual(self.run_gate(results=results).returncode, 0)
        self.assertEqual(self.run_gate(results=results, exemptions=with_snapshot(EXEMPTIONS, results)).returncode, 0)

    def test_owner_can_exempt_failed_or_unverified_result(self):
        for status in ('Failed', 'Unverified'):
            with self.subTest(status=status):
                results = copy.deepcopy(RESULTS)
                results['results'][1]['status'] = status
                self.assertNotEqual(self.run_gate(results=results).returncode, 0)
                self.assertEqual(self.run_gate(results=results, exemptions=with_snapshot(EXEMPTIONS, results)).returncode, 0)

    def test_rejects_bad_results(self):
        for mutate in ('unknown', 'duplicate', 'unsupported', 'empty_evidence', 'duplicate_evidence', 'wrong_revision', 'wrong_scope'):
            with self.subTest(mutate=mutate):
                results = copy.deepcopy(RESULTS)
                if mutate == 'unknown': results['results'][1]['id'] = 'C'
                elif mutate == 'duplicate': results['results'][1]['id'] = 'A'
                elif mutate == 'unsupported': results['results'][1]['status'] = 'Exempt'
                elif mutate == 'empty_evidence': results['results'][1]['evidence'] = []
                elif mutate == 'duplicate_evidence': results['results'][1]['evidence'] = ['run-1', 'run-1']
                elif mutate == 'wrong_revision': results['revision'] = 'other'
                else: results['scope'] = 'other'
                self.assertNotEqual(self.run_gate(results=results, exemptions=with_snapshot(EXEMPTIONS, results)).returncode, 0)

    def test_rejects_invalid_exemptions(self):
        results = copy.deepcopy(RESULTS)
        results['results'].pop()
        for mutate in ('owner', 'decision', 'evidence', 'scope', 'revision', 'unknown', 'duplicate'):
            with self.subTest(mutate=mutate):
                exemptions = with_snapshot(EXEMPTIONS, results)
                item = exemptions['exemptions'][0]
                if mutate == 'owner': item['owner'] = 'someone else'
                elif mutate == 'decision': item['decision'] = 'Pending'
                elif mutate == 'evidence': item['evidence'] = []
                elif mutate == 'scope': exemptions['scope'] = 'other'
                elif mutate == 'revision': exemptions['revision'] = 'other'
                elif mutate == 'unknown': item['id'] = 'C'
                else: exemptions['exemptions'].append(copy.deepcopy(item))
                self.assertNotEqual(self.run_gate(results=results, exemptions=exemptions).returncode, 0)

    def test_rejects_missing_or_empty_evidence_files(self):
        for ref in ('missing-file', 'empty-file'):
            with self.subTest(ref=ref):
                results = copy.deepcopy(RESULTS)
                results['results'][0]['evidence'] = [ref]
                self.assertNotEqual(self.run_gate(results=results).returncode, 0)
        results = copy.deepcopy(RESULTS)
        results['results'].pop()
        exemptions = with_snapshot(EXEMPTIONS, results)
        exemptions['exemptions'][0]['evidence'] = ['invented-owner-decision']
        self.assertNotEqual(self.run_gate(results=results, exemptions=exemptions).returncode, 0)

    def test_evidence_fragment_and_absolute_path(self):
        with tempfile.TemporaryDirectory() as tmp:
            evidence = Path(tmp) / 'run.txt'
            evidence.write_text('evidence', encoding='utf-8')
            results = copy.deepcopy(RESULTS)
            results['results'][0]['evidence'] = [str(evidence) + '#login']
            results['results'][1]['evidence'] = ['run-1#logout']
            self.assertEqual(self.run_gate(results=results).returncode, 0)

    def test_exemption_binds_exact_current_result_or_absence(self):
        missing = copy.deepcopy(RESULTS)
        missing['results'].pop()
        missing_exemption = with_snapshot(EXEMPTIONS, missing)
        failed = copy.deepcopy(RESULTS)
        failed['results'][1]['status'] = 'Failed'
        self.assertNotEqual(self.run_gate(results=failed, exemptions=missing_exemption).returncode, 0)
        failed_exemption = with_snapshot(EXEMPTIONS, failed)
        self.assertEqual(self.run_gate(results=failed, exemptions=failed_exemption).returncode, 0)
        changed_evidence = copy.deepcopy(failed)
        changed_evidence['results'][1]['evidence'] = ['run-1#new-run']
        self.assertNotEqual(self.run_gate(results=changed_evidence, exemptions=failed_exemption).returncode, 0)
        failed['results'][1]['status'] = 'Unverified'
        self.assertNotEqual(self.run_gate(results=failed, exemptions=failed_exemption).returncode, 0)
        self.assertNotEqual(self.run_gate(results=missing, exemptions=failed_exemption).returncode, 0)
    def test_rejects_invalid_plan(self):
        for mutate in ('empty', 'duplicate', 'missing_rule', 'missing_owner'):
            with self.subTest(mutate=mutate):
                plan = copy.deepcopy(PLAN)
                if mutate == 'empty': plan['obligations'] = []
                elif mutate == 'duplicate': plan['obligations'][1]['id'] = 'A'
                elif mutate == 'missing_rule': plan['obligations'][0]['rule'] = ''
                else: del plan['owner']
                self.assertNotEqual(self.run_gate(plan=plan).returncode, 0)

    def test_malformed_json_and_missing_file_fail(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / 'bad.json'
            path.write_text('{bad', encoding='utf-8')
            duplicate = Path(tmp) / 'duplicate.json'
            duplicate.write_text('{"scope":"one","scope":"two"}', encoding='utf-8')
            for target in (path, duplicate, Path(tmp) / 'missing.json'):
                result = subprocess.run([sys.executable, str(CHECKER), '--plan', str(target), '--results', str(target)], capture_output=True, text=True)
                self.assertNotEqual(result.returncode, 0)
                self.assertNotIn('Traceback', result.stderr)

if __name__ == '__main__':
    unittest.main()