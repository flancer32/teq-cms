// @ts-check

/**
 * @namespace Fl32_Cms_Back_Publication_Catalog
 * @description Deterministic catalog of public Markdown publications.
 */
export default class Fl32_Cms_Back_Publication_Catalog {
    /**
     * @param {object} deps
     * @param {typeof import('node:fs/promises')} deps.fs
     * @param {typeof import('node:path')} deps.path
     * @param {Fl32_Tmpl_Back_Config} deps.tmplConfig
     * @param {Fl32_Cms_Back_Publication_Routing} deps.routing
     * @param {Fl32_Cms_Back_Publication_Source} deps.source
     * @param {Fl32_Tmpl_Back_Dto_Target} deps.dtoTarget
     * @param {Fl32_Tmpl_Back_Service_Load} deps.load
     */
    constructor({fs, path, tmplConfig, routing, source, dtoTarget, load}) {
        const root = path.resolve(tmplConfig.getRootPath(), 'tmpl', 'web');

        /**
         * Resolve the presentation with tmpl's normal lookup and fallback rules.
         * @param {object} deps
         * @param {Fl32_Cms_Back_Publication_Item} deps.item
         * @returns {Promise<Fl32_Cms_Back_Publication_NullablePresentation>}
         */
        this.getPresentation = async ({item}) => {
            const target = dtoTarget.create({
                type: 'web',
                name: item.family.presentation,
                locales: {user: item.locale, app: tmplConfig.getDefaultLocale()},
            });
            const result = await load.perform({target});
            if (result.resultCode !== 'SUCCESS' || typeof result.template !== 'string' || !result.template.trim()) {
                return null;
            }
            return {target, template: result.template};
        };

        /** @param {object} params @param {string} params.route @returns {Promise<boolean>} */
        this.hasRoute = async params => source.hasRoute(params);

        /** @param {object} params @param {string} params.route @param {boolean} [params.trailingSlash] @param {boolean} [params.exact] @returns {Promise<boolean>} */
        this.hasIdentityAlias = async params => source.hasIdentityAlias(params);

        /**
         * Enumerate structurally available HTML projections for a locale.
         * @param {object} deps
         * @param {string} deps.locale
         * @returns {Promise<Array<Fl32_Cms_Back_Publication_Item>>}
         */
        this.listHtml = async ({locale}) => {
            const items = [];
            for (const item of await this.list({locale})) {
                if (await this.getPresentation({item})) items.push(item);
            }
            return items;
        };

        /**
         * Enumerate each available neutral resource once using HTTP source selection.
         * @returns {Promise<Array<Fl32_Cms_Back_Publication_Item>>}
         */
        this.listNeutral = async () => {
            const routes = new Set();
            for (const locale of [...(routing.isSite() ? [''] : []), ...tmplConfig.getAvailableLocales()]) {
                for (const item of await this.list({locale})) routes.add(item.route);
            }
            /** @type {Array<Fl32_Cms_Back_Publication_Item>} */
            const items = [];
            for (const route of [...routes].sort()) {
                const item = await source.readNeutral({route});
                if (item) items.push(item);
            }
            return items;
        };

        /**
         * Inventory distinct source/representation identities using runtime availability.
         * Neutral Markdown keeps its existing explicit address; other sources use exact locale URLs.
         * @see https://github.com/flancer32/teq-cms/blob/main/ctx/docs/architecture/publication.md#discovery
         * @returns {Promise<Array<Fl32_Cms_Back_Publication_Resource>>}
         */
        this.listRepresentations = async () => {
            const neutral = new Map((await this.listNeutral()).map(item => [item.route, item.locale]));
            /** @type {Array<Fl32_Cms_Back_Publication_Resource>} */
            const resources = [];
            for (const locale of [...(routing.isSite() ? [''] : []), ...tmplConfig.getAvailableLocales()]) {
                for (const item of await this.list({locale})) {
                    // Public delivery and discovery preference are independent.
                    if (item.metadata.indexable === false) continue;
                    const markdownLocale = neutral.get(item.route) === item.locale ? '' : item.locale;
                    if (item.metadata.sitemap !== false) resources.push({item, representation: 'markdown',
                        url: routing.getMarkdownUrl({route: item.route, locale: markdownLocale})});
                    if (item.metadata.sitemap !== false && await this.getPresentation({item})) {
                        resources.push({item, representation: 'html',
                            url: routing.getUrl({route: item.route, locale: item.locale})});
                    }
                }
            }
            return resources.sort((a, b) => a.url < b.url ? -1 : a.url > b.url ? 1 : 0);
        };

        /**
         * Enumerate strict public Markdown route names, including invalid source files.
         * @param {object} deps
         * @param {string} deps.locale
         * @returns {Promise<Array<string>>}
         */
        const listRoutes = async ({locale}) => {
            if (locale === '' ? !routing.isSite() : !/^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{2,8})*$/.test(locale) ||
                !tmplConfig.getAvailableLocales().includes(locale)) throw new Error('Invalid publication locale.');
            let realLocale;
            try {
                const realRoot = await fs.realpath(root);
                realLocale = await fs.realpath(path.join(root, locale));
                if (realLocale !== path.join(realRoot, locale)) throw new Error('Publication locale escapes source root.');
            } catch (error) {
                if (error && typeof error === 'object' && 'code' in error && error.code === 'ENOENT') return [];
                throw error;
            }
            const routes = new Set();
            for (const family of routing.getFamilies()) {
                const directory = path.join(root, locale, family.prefix);
                let realDirectory;
                try {
                    realDirectory = await fs.realpath(directory);
                    if (realDirectory !== path.join(realLocale, family.prefix)) {
                        throw new Error('Publication family escapes locale root.');
                    }
                } catch (error) {
                    if (error && typeof error === 'object' && 'code' in error && error.code === 'ENOENT') continue;
                    throw error;
                }
                /** @param {string} dir @returns {Promise<void>} */
                const scan = async dir => {
                    let entries;
                    try {
                        entries = await fs.readdir(dir, {withFileTypes: true});
                    } catch (error) {
                        if (error && typeof error === 'object' && 'code' in error && error.code === 'ENOENT') return;
                        throw error;
                    }
                    for (const entry of entries) {
                        if (entry.isSymbolicLink()) continue;
                        const file = path.join(dir, entry.name);
                        if (entry.isDirectory() && /^[A-Za-z0-9_-]+$/.test(entry.name) &&
                            !(locale === '' && dir === root && tmplConfig.getAvailableLocales().includes(entry.name))) {
                            await scan(file);
                        } else if (entry.isFile() && /^[A-Za-z0-9_-]+\.md$/.test(entry.name)) {
                            const route = path.relative(realLocale, file).replaceAll(path.sep, '/').slice(0, -3);
                            if (routing.isPublicRoute(route)) routes.add(route);
                        }
                    }
                };
                await scan(realDirectory);
            }
            return [...routes].sort();
        };

        /**
         * Enumerate a source locale's public publications with validated metadata.
         * @param {object} deps
         * @param {string} deps.locale
         * @returns {Promise<Array<Fl32_Cms_Back_Publication_Item>>}
         */
        this.list = async ({locale}) => {
            /** @type {Array<Fl32_Cms_Back_Publication_Item>} */
            const publications = [];
            for (const route of await listRoutes({locale})) {
                const publication = await source.readAvailable({locale, route});
                if (publication) publications.push(publication);
            }
            return publications;
        };
    }
}

export const __deps__ = Object.freeze({
    default: Object.freeze({
        fs: 'node:fs/promises',
        path: 'node:path',
        tmplConfig: 'Fl32_Tmpl_Back_Config$',
        routing: 'Fl32_Cms_Back_Publication_Routing$',
        source: 'Fl32_Cms_Back_Publication_Source$',
        dtoTarget: 'Fl32_Tmpl_Back_Dto_Target$',
        load: 'Fl32_Tmpl_Back_Service_Load$',
    }),
});
