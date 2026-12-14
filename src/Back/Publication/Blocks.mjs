// @ts-check

/**
 * @namespace Fl32_Cms_Back_Publication_Blocks
 * @description Projects explicitly keyed Markdown sections without loading sources.
 */
export default class Fl32_Cms_Back_Publication_Blocks {
    /** @param {object} deps @param {typeof import('marked').marked} deps.marked */
    constructor({marked}) {
        /** @param {object} params @param {string} params.markdown @returns {Record<string, Fl32_Cms_Back_Publication_Block>} */
        this.project = params => {
            const {markdown} = params;
            if (typeof markdown !== 'string') throw new Error('Markdown body must be a string.');
            const tokens = marked.lexer(markdown);
            /** @type {Record<string, Fl32_Cms_Back_Publication_Block>} */
            const result = {};
            /** @type {{key: string, title: string, body: Array<import('marked').Token>}|undefined} */
            let current;
            const seen = new Set();
            /** @param {boolean} finish @returns {void} */
            const complete = finish => {
                if (!current) return;
                if (finish) {
                    // Keep link reference definitions global to the source, including ones outside this block.
                    const parserOptions = Object.assign({}, marked.defaults, {links: tokens.links});
                    Object.defineProperty(result, current.key, {
                        value: {title: current.title, html: marked.Parser.parse(current.body, parserOptions)},
                        enumerable: true, configurable: true, writable: true,
                    });
                }
                current = undefined;
            };
            for (const token of tokens) {
                if (token.type === 'heading') {
                    const inlineTokens = token.tokens ?? [];
                    if (inlineTokens.some(item => item.type === 'text' && item.raw.includes('<!--') && !item.raw.includes('-->'))) {
                        throw new Error('Malformed Markdown block key.');
                    }
                    const terminal = [...inlineTokens].reverse().find(item => item.type !== 'text' || item.raw.trim());
                    if (terminal?.type === 'html' && terminal.raw.includes('<!--')) {
                        const comment = terminal;
                        const keyed = /<!--[ \t]*([A-Za-z0-9_-]+)[ \t]*-->$/.exec(comment.raw);
                        if (!keyed) throw new Error('Malformed Markdown block key.');
                        const key = keyed[1];
                        const title = token.text.replace(/[ \t]*<!--[ \t]*[A-Za-z0-9_-]+[ \t]*-->[ \t]*$/, '').trim();
                        if (!title) throw new Error('Malformed Markdown block key.');
                        if (seen.has(key)) throw new Error(`Duplicate Markdown block key: ${key}`);
                        complete(true);
                        seen.add(key);
                        current = {key, title, body: []};
                        continue;
                    }
                }
                if (current) current.body.push(token);
            }
            complete(true);
            return result;
        };
    }
}

export const __deps__ = Object.freeze({default: Object.freeze({marked: 'npm:marked__marked'})});
