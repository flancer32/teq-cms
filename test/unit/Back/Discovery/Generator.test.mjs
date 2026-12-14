import {it} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {parseSitemap} from '../../../support/sitemap.mjs';
import Generator from '../../../../src/Back/Discovery/Generator.mjs';
import DiscoveryPolicy from '../../../../src/Back/Discovery/Policy.mjs';

it('writes public discovery files from the configured Markdown corpus', async () => {
    const root = await fs.mkdtemp(path.join(os.tmpdir(), 'cms-discovery-'));
    const generator = new Generator({
        routing: {getMarkdownUrl: ({route}) => `/${route}.md`, isSite: () => false, isStatic: () => false, isEndpoint: () => false, isPublicRoute: () => true, getFamilies: () => [{prefix: "notes", presentation: "page.html"}], getUrl: ({locale, route}) => locale ? `/${locale}/${route}` : `/${route}`},
        config: {getBaseUrl: () => 'https://example.test', getSitemapRepresentations: () => 'html'},
        tmplConfig: {getRootPath: () => root, getAvailableLocales: () => ['ru', 'en']},
        catalog: {
            listRoutes: async () => [], hasRoute: async () => false, hasIdentityAlias: async () => false,
            listNeutral: async () => [{route: 'journal/first', metadata: {}}, {route: 'journal/second', metadata: {}}],
            listRepresentations: async () => [
                {representation: 'html', url: '/en/journal/first', item: {route: 'journal/first', locale: 'en'}},
                {representation: 'html', url: '/en/journal/second', item: {route: 'journal/second', locale: 'en'}},
                {representation: 'html', url: '/ru/journal/first', item: {route: 'journal/first', locale: 'ru'}},
                {representation: 'markdown', url: '/journal/first.md', item: {route: 'journal/first', locale: ''}},
            ],
        },
        policy: new DiscoveryPolicy({}),
        fs, path,
    });
    try {
        const files = await generator.write();
        assert.deepEqual(files.map(file => path.basename(file)), ['robots.txt', 'llms.txt', 'sitemap.xml']);
        const robots = await fs.readFile(path.join(root, 'web', 'robots.txt'), 'utf8');
        const llms = await fs.readFile(path.join(root, 'web', 'llms.txt'), 'utf8');
        const sitemap = await fs.readFile(path.join(root, 'web', 'sitemap.xml'), 'utf8');
        assert.match(robots, /Sitemap: https:\/\/example\.test\/sitemap\.xml/);
        assert.deepEqual(llms.match(/https:\/\/example\.test\/[^\s]+/g), [
            'https://example.test/journal/first.md',
            'https://example.test/journal/second.md',
        ]);
        assert.match(sitemap, /https:\/\/example\.test\/ru\/journal\/first/);
        assert.doesNotMatch(sitemap, /\.md<\/loc>/);
        await fs.rm(path.join(root, 'web', 'llms.txt'));
        await fs.symlink(path.join(root, 'outside.txt'), path.join(root, 'web', 'llms.txt'));
        await assert.rejects(generator.write(), /Refusing to replace symbolic link/);
    } finally {
        await fs.rm(root, {recursive: true, force: true});
    }
});

it('selects formats, deduplicates absolute URLs, and XML-escapes locations', async () => {
    let selection = 'both';
    const generator = new Generator({
        config: {getBaseUrl: () => 'https://example.test', getSitemapRepresentations: () => selection},
        routing: {getMarkdownUrl: ({route}) => `/${route}.md`, isSite: () => false, isStatic: () => false, isEndpoint: () => false, isPublicRoute: () => true, getUrl: ({locale, route}) => locale ? `/${locale}/${route}` : `/${route}`},
        tmplConfig: {getAvailableLocales: () => ['en']},
        catalog: {
            listRoutes: async () => [], hasRoute: async () => false, hasIdentityAlias: async () => false,
            listNeutral: async () => [{route: 'page', metadata: {}}, {route: 'hidden', metadata: {indexable: false}}],
            listRepresentations: async () => [
                {representation: 'markdown', url: '/page.md', item: {route: 'page', locale: 'en'}},
                {representation: 'html', url: "/en/quo'te?x=1&y=2", item: {route: 'page', locale: 'en'}},
                {representation: 'markdown', url: '/page.md', item: {route: 'page', locale: 'en'}},
            ],
        },
        policy: new DiscoveryPolicy({}),
    });
    const mixed = await generator.build();
    assert.match(mixed.sitemap, /quo&apos;te\?x=1&amp;y=2/);
    assert.deepEqual(parseSitemap(mixed.sitemap), ["https://example.test/en/quo'te?x=1&y=2", 'https://example.test/page.md']);
    assert.doesNotMatch(mixed.llms, /hidden/);
    selection = 'markdown';
    assert.deepEqual(parseSitemap((await generator.build()).sitemap), ['https://example.test/page.md']);
    selection = 'html';
    assert.deepEqual(parseSitemap((await generator.build()).sitemap), ["https://example.test/en/quo'te?x=1&y=2"]);
});

it('adds explicit standalone HTML with validated locale alternates and custom llms heading', async () => {
    const generator = new Generator({
        config: {getBaseUrl: () => 'https://example.test', getSitemapRepresentations: () => 'html'},
        routing: {getMarkdownUrl: ({route}) => `/${route}.md`, isSite: () => false, isStatic: () => false, isEndpoint: () => false,
            isPublicRoute: () => true, getFamilies: () => [], getUrl: ({locale, route}) => `/${locale}/${route}`},
        tmplConfig: {getAvailableLocales: () => ['en', 'fr']},
        catalog: {listRoutes: async () => [], hasRoute: async () => false, hasIdentityAlias: async () => false, listNeutral: async () => [], listRepresentations: async () => []},
        policy: {
            getHtmlResources: async () => [{url: '/archive', locale: 'en', alternates: {en: '/archive', fr: '/fr/archive'}, xDefault: '/archive'},
                {url: '/fr/archive', locale: 'fr', alternates: {en: '/archive', fr: '/fr/archive'}}],
            getLlmsDescription: async () => 'Example site',
        },
    });
    const files = await generator.build();
    assert.match(files.llms, /^# Example site/m);
    assert.deepEqual(parseSitemap(files.sitemap), ['https://example.test/archive', 'https://example.test/fr/archive']);
    assert.match(files.sitemap, /hreflang="x-default" href="https:\/\/example\.test\/archive"/);
    assert.match(files.sitemap, /hreflang="fr" href="https:\/\/example\.test\/fr\/archive"/);
});

it('rejects a host canonical URL that conflicts with any Markdown source route', async () => {
    const generator = new Generator({
        config: {getBaseUrl: () => 'https://example.test', getSitemapRepresentations: () => 'html'},
        routing: {isSite: () => true, isStatic: () => false, isEndpoint: () => false, isPublicRoute: () => true,
            getUrl: ({locale, route}) => `/${locale ? `${locale}/` : ''}${route}`},
        tmplConfig: {getAvailableLocales: () => ['en']},
        catalog: {listRoutes: async ({locale}) => locale === '' ? ['hidden'] : [], hasRoute: async ({route}) => route === 'hidden', hasIdentityAlias: async ({route}) => route === 'hidden',
            listNeutral: async () => [], listRepresentations: async () => []},
        policy: {getHtmlResources: async () => [{url: '/hidden', locale: 'en', alternates: {en: '/hidden'}}], getLlmsDescription: async () => ''},
    });
    await assert.rejects(generator.build(), /Duplicate canonical HTML/);
});

it('rejects invalid hreflang targets, reserved routes, and language tags', async () => {
    const make = resource => new Generator({
        config: {getBaseUrl: () => 'https://example.test', getSitemapRepresentations: () => 'html'},
        routing: {isSite: () => false, isStatic: value => value.startsWith('/assets/') || value === '/robots.txt',
            isEndpoint: value => value === '/agent/message', isPublicRoute: value => !value.includes('.'), getFamilies: () => [], getUrl: ({locale, route}) => `/${locale}/${route}`},
        tmplConfig: {getAvailableLocales: () => []},
        catalog: {hasRoute: async () => false, hasIdentityAlias: async () => false, listNeutral: async () => [], listRepresentations: async () => []},
        policy: {getHtmlResources: async () => [resource], getLlmsDescription: async () => ''},
    });
    for (const [resource, error] of [
        [{url: '/en/page', locale: 'en', alternates: {en: '/en/page', fr: '/en/page'}}, /same locale/],
        [{url: '/en/page', locale: 'en', alternates: {'x-default': '/en/page'}}, /resource canonical locale/],
        [{url: '/en/page', locale: 'x-default', alternates: {'x-default': '/en/page'}}, /Invalid standalone/],
        [{url: '/assets/page', locale: 'en', alternates: {en: '/assets/page'}}, /reserved routes/],
        [{url: '/robots.txt', locale: 'en', alternates: {en: '/robots.txt'}}, /reserved routes/],
        [{url: '/agent/message', locale: 'en', alternates: {en: '/agent/message'}}, /reserved routes/],
        [{url: '/404.html', locale: 'en', alternates: {en: '/404.html'}}, /eligible public route/],
        [{url: '/en//archive', locale: 'en', alternates: {en: '/en//archive'}}, /not canonical/],
        [{url: '/en/archive//', locale: 'en', alternates: {en: '/en/archive//'}}, /not canonical/],
        [{url: '/en/page', locale: 'en', alternates: {en: '/en/page', fr: '/en/page'}}, /same locale/],
    ]) await assert.rejects(make(resource).build(), error);
});

it('rejects standalone HTML inside a legacy publication family even without a source file', async () => {
    const generator = new Generator({
        config: {getBaseUrl: () => 'https://example.test', getSitemapRepresentations: () => 'html'},
        routing: {isSite: () => false, isStatic: () => false, isEndpoint: () => false, isPublicRoute: () => true,
            getFamilies: () => [{prefix: 'docs'}], getUrl: ({locale, route}) => `/${locale}/${route}`},
        tmplConfig: {getAvailableLocales: () => ['en']},
        catalog: {hasRoute: async () => false, hasIdentityAlias: async () => false, listNeutral: async () => [], listRepresentations: async () => []},
        policy: {getHtmlResources: async () => [{url: '/en/docs/about', locale: 'en', alternates: {en: '/en/docs/about'}}],
            getLlmsDescription: async () => ''},
    });
    await assert.rejects(generator.build(), /Duplicate canonical HTML/);
});

it('allows a declared standalone HTML route at an empty legacy family root', async () => {
    const generator = new Generator({
        config: {getBaseUrl: () => 'https://example.test', getSitemapRepresentations: () => 'html'},
        routing: {isSite: () => false, isStatic: () => false, isEndpoint: () => false, isPublicRoute: () => true,
            getFamilies: () => [{prefix: 'docs'}], getUrl: ({locale, route}) => `/${locale}/${route}`},
        tmplConfig: {getAvailableLocales: () => ['en']},
        catalog: {hasIdentityAlias: async () => false, listNeutral: async () => [], listRepresentations: async () => []},
        policy: {getHtmlResources: async () => [{url: '/en/docs/', locale: 'en', alternates: {en: '/en/docs/'}}],
            getLlmsDescription: async () => ''},
    });
    assert.deepEqual(parseSitemap((await generator.build()).sitemap), ['https://example.test/en/docs/']);
});
