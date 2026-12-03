import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { MAPPINGS_070, missingMappings } from '../src/lib/defaults';

const io = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'io-package.json'), 'utf8')) as {
    native: { mappings: Record<string, unknown>[] };
};

test('defaults 0.7.0: contained unchanged in io-package.json', () => {
    for (const d of MAPPINGS_070) {
        const hit = io.native.mappings.filter(m => m.name === d.name);
        assert.equal(hit.length, 1, d.name);
        assert.deepEqual(hit[0], { ...d }, d.name);
    }
    assert.deepEqual(missingMappings(io.native.mappings as never, MAPPINGS_070), []);
});

test('defaults 0.7.0: only missing mappings are added', () => {
    const old = io.native.mappings.filter(m => !MAPPINGS_070.some(d => d.name === m.name));
    assert.deepEqual(
        missingMappings(old as never, MAPPINGS_070).map(m => m.name),
        MAPPINGS_070.map(m => m.name),
    );
    // same bit under a user-defined name, values from the admin UI as strings
    const own = [...old, { module: '2', kind: 'R', register: '520', index: '0', name: 'myDefrost', bit: '28' }];
    assert.ok(!missingMappings(own as never, MAPPINGS_070).some(m => m.name === 'operation.defrostActive'));
    // same name on another module does not count
    const other = [
        ...old,
        { module: 3, kind: 'R', register: 108, index: 0, name: 'operation.preheaterActive', bit: 8 },
    ];
    assert.ok(missingMappings(other as never, MAPPINGS_070).some(m => m.name === 'operation.preheaterActive'));
});
