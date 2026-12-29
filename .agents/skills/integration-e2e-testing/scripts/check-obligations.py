#!/usr/bin/env python3
"""Check reported evidence against a separately maintained obligation plan."""
import argparse
import hashlib
import json
import sys
from pathlib import Path


class Invalid(ValueError):
    pass


def unique_object(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise Invalid(f'duplicate JSON key: {key}')
        result[key] = value
    return result


def load(path):
    try:
        with Path(path).open(encoding='utf-8-sig') as source:
            return json.load(source, object_pairs_hook=unique_object)
    except (OSError, UnicodeError, json.JSONDecodeError) as error:
        raise Invalid(f'{path}: {error}') from error


def fields(value, expected, label):
    if not isinstance(value, dict) or set(value) != set(expected):
        raise Invalid(f'{label}: expected exactly {", ".join(expected)}')


def string(value, label):
    if not isinstance(value, str) or not value.strip():
        raise Invalid(f'{label}: expected a nonempty string')
    return value.strip()


def references(value, label, base, required=True):
    if not isinstance(value, list) or (required and not value):
        raise Invalid(f'{label}: expected {"a nonempty" if required else "a"} list of references')
    refs = [string(item, label) for item in value]
    if len(refs) != len(set(refs)):
        raise Invalid(f'{label}: duplicate evidence reference')
    for ref in refs:
        filename, separator, fragment = ref.partition('#')
        if not filename or (separator and not fragment.strip()):
            raise Invalid(f'{label}: invalid file reference: {ref}')
        path = base / filename
        try:
            if not path.is_file() or path.stat().st_size == 0:
                raise Invalid(f'{label}: evidence must be an existing nonempty file: {ref}')
        except (OSError, ValueError, UnicodeError) as error:
            raise Invalid(f'{label}: cannot inspect {ref}: {error}') from error


def items(value, label, required=False):
    if not isinstance(value, list) or (required and not value):
        raise Invalid(f'{label}: expected {"a nonempty" if required else "a"} list')
    return value


def header(document, keys, label):
    fields(document, keys, label)
    return (string(document['scope'], f'{label}.scope'),
            string(document['revision'], f'{label}.revision'))


def check(plan, results, exemptions, results_base, exemptions_base):
    binding = header(plan, ('scope', 'revision', 'owner', 'obligations'), 'plan')
    owner = string(plan['owner'], 'plan.owner')
    planned = {}
    for item in items(plan['obligations'], 'plan.obligations', required=True):
        fields(item, ('id', 'rule', 'evidence_required'), 'obligation')
        ident = string(item['id'], 'obligation.id')
        string(item['rule'], f'{ident}.rule')
        string(item['evidence_required'], f'{ident}.evidence_required')
        if ident in planned:
            raise Invalid(f'duplicate obligation: {ident}')
        planned[ident] = item

    if header(results, ('scope', 'revision', 'results'), 'results') != binding:
        raise Invalid('results scope or revision does not match plan')
    reported = {}
    for item in items(results['results'], 'results.results'):
        fields(item, ('id', 'status', 'evidence'), 'result')
        ident = string(item['id'], 'result.id')
        if ident not in planned or ident in reported:
            raise Invalid(f'unknown or duplicate result: {ident}')
        status = string(item['status'], f'{ident}.status')
        if status not in ('Passed', 'Failed', 'Unverified'):
            raise Invalid(f'{ident}: unsupported status {status}')
        references(item['evidence'], f'{ident}.evidence', results_base, required=status == 'Passed')
        reported[ident] = item

    exempted = set()
    if exemptions is not None:
        if header(exemptions, ('scope', 'revision', 'exemptions'), 'exemptions') != binding:
            raise Invalid('exemptions scope or revision does not match plan')
        for item in items(exemptions['exemptions'], 'exemptions.exemptions'):
            fields(item, ('id', 'owner', 'decision', 'reason', 'evidence', 'result_snapshot'), 'exemption')
            ident = string(item['id'], 'exemption.id')
            if ident not in planned or ident in exempted:
                raise Invalid(f'unknown or duplicate exemption: {ident}')
            if string(item['owner'], f'{ident}.owner') != owner:
                raise Invalid(f'{ident}: exemption owner does not match plan owner')
            if item['decision'] != 'Exempt':
                raise Invalid(f'{ident}: exemption decision must be Exempt')
            string(item['reason'], f'{ident}.reason')
            references(item['evidence'], f'{ident}.exemption evidence', exemptions_base)
            result = reported.get(ident)
            if result is None:
                snapshot = 'missing'
            else:
                encoded = json.dumps(result, sort_keys=True, separators=(',', ':'), ensure_ascii=False).encode('utf-8')
                snapshot = 'sha256:' + hashlib.sha256(encoded).hexdigest()
            if item['result_snapshot'] != snapshot:
                raise Invalid(f'{ident}: exemption does not match the current result')
            exempted.add(ident)

    outstanding = [ident for ident in planned
                   if (ident not in reported or reported[ident]['status'] != 'Passed') and ident not in exempted]
    if outstanding:
        raise Invalid('missing, failed, or unverified obligations: ' + ', '.join(outstanding))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--plan', required=True)
    parser.add_argument('--results', required=True)
    parser.add_argument('--exemptions')
    args = parser.parse_args()
    try:
        check(load(args.plan), load(args.results), load(args.exemptions) if args.exemptions else None,
              Path(args.results).resolve().parent,
              Path(args.exemptions).resolve().parent if args.exemptions else None)
    except (Invalid, UnicodeError) as error:
        print(f'Obligation gate failed: {error}', file=sys.stderr)
        return 1
    print('Obligation gate passed')
    return 0


if __name__ == '__main__':
    sys.exit(main())