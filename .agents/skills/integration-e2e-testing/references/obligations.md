# File-based obligation gate

Run `python .agents/skills/integration-e2e-testing/scripts/check-obligations.py --plan plan.json --results results.json [--exemptions exemptions.json]`. It exits zero only when every planned obligation has a passing result with evidence or an explicit owner exemption for the current outcome. Invalid input, missing coverage, failed or unverified outcomes, and unsupported statuses exit nonzero.

Maintain the plan independently of the test reporter. It records the complete applicable mandatory rules for one scope and the exact design/build revision under assessment. The example uses a browser journey; any engineering scope may use the same structure.

```json
{
  "scope": "checkout journey",
  "revision": "build-123",
  "owner": "product-owner",
  "obligations": [
    {"id": "login", "rule": "Sign in works", "evidence_required": "Browser journey and observed result"},
    {"id": "logout", "rule": "Sign out works", "evidence_required": "Browser journey and observed result"}
  ]
}
```

The reporter supplies results with the same scope and revision. IDs must be unique and known to the plan. Status is exactly `Passed`, `Failed`, or `Unverified`; only `Passed` requires a nonempty list of evidence references. Each list must contain distinct nonempty references. A single run may support multiple obligations.

Each reference must name an existing nonempty local file, relative to the JSON document containing the reference, or an absolute path. A `#fragment` may identify a part of that file; the gate checks that the file exists and is nonempty, not the fragment. Archive external reports locally before referencing them. Use immutable evidence references: give each new run a new path or ID, and do not overwrite existing evidence. Reusing an outcome and evidence reference for a later run prevents the gate from distinguishing those runs.

```json
{
  "scope": "checkout journey",
  "revision": "build-123",
  "results": [
    {"id": "login", "status": "Passed", "evidence": ["evidence/browser-run-123.txt#login"]}
  ]
}
```

A separate owner decision may exempt a missing, failed, or unverified obligation. The exemption must match the plan owner, scope, revision, and ID, and include a reason and a reference to the explicit decision. The decision reference follows the same local-file rule. For a missing outcome, set `result_snapshot` to `missing`:

```json
{
  "scope": "checkout journey",
  "revision": "build-123",
  "exemptions": [
    {"id": "logout", "owner": "product-owner", "decision": "Exempt", "reason": "Deferred by owner", "evidence": ["decisions/logout-deferral.txt"], "result_snapshot": "missing"}
  ]
}
```

For an existing failed or unverified result, `result_snapshot` is `sha256:` followed by the lowercase SHA-256 digest of that complete result object serialized as UTF-8 JSON with sorted keys, compact separators, and Unicode characters unescaped. For example, replace the filename and ID in this command:

```sh
python -c "import hashlib,json; d=json.load(open('results.json', encoding='utf-8')); r=next(x for x in d['results'] if x['id']=='logout'); print('sha256:'+hashlib.sha256(json.dumps(r,sort_keys=True,separators=(',', ':'),ensure_ascii=False).encode('utf-8')).hexdigest())"
```

A changed result, including a changed status or evidence reference, invalidates the earlier exemption. A missing-result exemption cannot cover a later outcome. An exemption cannot repair malformed data or mismatched scope or revision.

The gate checks structure, file presence and outcome binding. It does not prove that the plan is complete, the file contents support a rule, the fragment exists, the stated owner is authorized, or the decision is authentic. The assessor must independently verify plan authority and completeness, revision identity, evidence substance and provenance, and confirm the exact owner decision against the project's authoritative decision record, including its scope and current outcome. A file containing invented owner text does not establish authorization. These files are inputs to assessment, not a new sign-off store. Unknown fields, duplicate JSON keys, duplicate IDs, malformed documents, mismatched bindings, and unknown result or exemption IDs fail the gate even when an exemption is present.