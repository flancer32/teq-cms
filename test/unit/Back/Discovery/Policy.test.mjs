import {it} from 'node:test';
import assert from 'node:assert/strict';
import Policy from '../../../../src/Back/Discovery/Policy.mjs';

it('defaults to no standalone HTML pages and no custom llms description', async () => {
    const policy = new Policy();
    assert.deepEqual(await policy.getHtmlResources(), []);
    assert.equal(await policy.getLlmsDescription(), '');
});
