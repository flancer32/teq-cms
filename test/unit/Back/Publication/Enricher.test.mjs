import {it} from 'node:test';
import assert from 'node:assert/strict';
import Enricher from '../../../../src/Back/Publication/Enricher.mjs';

it('adds no template data by default', async () => {
    const enricher = new Enricher();
    assert.deepEqual(await enricher.enrich({req: {}, publication: {}, data: {}}), {});
});
