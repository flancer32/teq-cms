import {it} from 'node:test';
import assert from 'node:assert/strict';
import {marked} from 'marked';
import Blocks from '../../../../src/Back/Publication/Blocks.mjs';

it('projects keyed heading sections while retaining authored title text and Markdown rendering', () => {
    const blocks = new Blocks({marked});
    const result = blocks.project({markdown: [
        'Preamble is outside blocks.\n',
        '## Привет **мир** <!-- intro -->\n',
        'A paragraph.\n',
        '### Nested unkeyed heading\n',
        'More text.\n',
        '## Second <!-- __proto__ -->\n',
        '```md\n',
        '## Ignored <!-- hidden -->\n',
        '````\n',
        '## Third <!-- end -->\n',
        'Done.\n',
    ].join('')});
    assert.deepEqual(Object.keys(result), ['intro', '__proto__', 'end']);
    assert.equal(result.intro.title, 'Привет **мир**');
    assert.match(result.intro.html, /<h3>Nested unkeyed heading<\/h3>/);
    assert.match(result.__proto__.html, /## Ignored/);
    assert.deepEqual(blocks.project({markdown: 'No keyed headings\n'}), {});
});

it('rejects duplicate or malformed keys and does not treat fenced headings as block starts', () => {
    const blocks = new Blocks({marked});
    assert.throws(() => blocks.project({markdown: '## One <!-- a -->\n## Two <!-- a -->\n'}), /Duplicate/);
    assert.throws(() => blocks.project({markdown: '## Broken <!-- -->\n'}), /Malformed/);
    assert.deepEqual(Object.keys(blocks.project({markdown: '~~~md\n## Code <!-- x -->\n~~~~\n'})), []);
});

it('uses lexer heading tokens and shares reference definitions across projected blocks', () => {
    const blocks = new Blocks({marked});
    const projected = blocks.project({markdown: [
        '<!--\n## Fake <!-- fake -->\n-->\n',
        '## Literal `<!-- not a key -->`\n',
        '## Comment <!-- notes go here --> in title\n',
        '   ## Indented *title* <!-- intro -->\n',
        'See [the link][ref].\n',
        '## Next <!-- next -->\n',
        '[ref]: https://example.test/guide\n',
    ].join('')});
    assert.deepEqual(Object.keys(projected), ['intro', 'next']);
    assert.equal(projected.intro.title, 'Indented *title*');
    assert.match(projected.intro.html, /href="https:\/\/example\.test\/guide"/);
    assert.match(projected.intro.html, />the link<\/a>/);
});

it('strips a valid key comment even when it touches the heading title', () => {
    const blocks = new Blocks({marked});
    const projected = blocks.project({markdown: '## Title<!-- a -->\nContent.\n'});
    assert.equal(projected.a.title, 'Title');
});

it('rejects an unclosed key comment and resolves links before an unclosed fenced block', () => {
    const blocks = new Blocks({marked});
    assert.throws(() => blocks.project({markdown: '## Unclosed <!-- x\nBody\n'}), /Malformed/);
    const projected = blocks.project({markdown: [
        '[ref]: https://example.test/guide\n',
        '\n## Intro <!-- intro -->\n\n',
        '[Link][ref]\n\n```md\nSome fenced content\n',
    ].join('')});
    assert.match(projected.intro.html, /href="https:\/\/example\.test\/guide"/);
    assert.match(projected.intro.html, /<code class="language-md">Some fenced content/);
});
