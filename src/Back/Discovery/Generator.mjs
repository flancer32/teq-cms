// @ts-check

/**
 * @namespace Fl32_Cms_Back_Discovery_Generator
 * @description Generates public discovery files from configured Markdown publications.
 */
export default class Generator {
    /**
     * @param {object} deps
     * @param {Fl32_Cms_Back_Config} deps.config
     * @param {Fl32_Cms_Back_Publication_Routing} deps.routing
     * @param {Fl32_Cms_Back_Publication_Catalog} deps.catalog
     * @param {Fl32_Cms_Back_Discovery_Policy} deps.policy
     * @param {Fl32_Tmpl_Back_Config} deps.tmplConfig
     * @param {typeof import('node:fs/promises')} deps.fs
     * @param {typeof import('node:path')} deps.path
     */
    constructor({config, routing, catalog, policy, tmplConfig, fs, path}) {
        /**
         * @returns {Promise<Fl32_Cms_Back_Discovery_Files>}
         */
        this.build = async () => {
            const rawBase = config.getBaseUrl();
            if (!rawBase) throw new Error('TEQ_CMS__BASE_URL is required for discovery generation.');
            const base = new URL(rawBase);
            if (!['http:', 'https:'].includes(base.protocol) || base.pathname !== '/' || base.search ||
                base.hash || base.username || base.password) {
                throw new Error('TEQ_CMS__BASE_URL must be an absolute HTTP URL without a path.');
            }
            const locales = tmplConfig.getAvailableLocales();
            const selection = config.getSitemapRepresentations();
            const inventory = await catalog.listRepresentations();
            const cmsHtml = inventory.filter(resource => resource.representation === 'html');
            const declared = await policy.getHtmlResources();
            if (!Array.isArray(declared)) throw new Error('Discovery HTML resources must be an array.');
            /** @param {string} value @returns {string} */
            const absolute = value => {
                if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//')) {
                    throw new Error('Discovery URLs must be absolute paths.');
                }
                const url = new URL(value, base);
                if (url.origin !== base.origin || url.pathname !== value || url.search || url.hash) {
                    throw new Error('Discovery URLs must be canonical absolute paths.');
                }
                return url.href;
            };
            /** @param {string} urlPath @returns {Fl32_Cms_Back_Discovery_HtmlPath} */
            const routeForHtmlPath = urlPath => {
                if (routing.isStatic(urlPath) || routing.isEndpoint(urlPath)) {
                    throw new Error('Standalone HTML discovery cannot claim reserved routes.');
                }
                if (urlPath.includes('//') || /\.html\/$/.test(urlPath)) {
                    throw new Error('Standalone HTML discovery URL is not canonical.');
                }
                const trailingSlash = urlPath.length > 1 && urlPath.endsWith('/');
                let parts = urlPath.split('/').filter(Boolean);
                const rootAddress = parts.length === 0 || (parts.length === 1 && locales.includes(parts[0]) && trailingSlash);
                if (parts.length === 1 && locales.includes(parts[0]) && !urlPath.endsWith('/')) {
                    throw new Error('Standalone HTML discovery URL is not canonical.');
                }
                if (parts.length && locales.includes(parts[0])) parts = parts.slice(1);
                const explicitHtml = parts.at(-1)?.endsWith('.html') ?? false;
                let route = parts.join('/');
                if (!route || route === 'index' || route === 'index.html') route = 'index';
                else if (route.endsWith('.html')) route = route.slice(0, -5);
                if (!route || route.endsWith('/') || route === '404' || route.endsWith('/404') || route.endsWith('.md') || !routing.isPublicRoute(route)) {
                    throw new Error('Standalone HTML discovery URL is not an eligible public route.');
                }
                return {route, trailingSlash, exact: rootAddress || explicitHtml};
            };
            /** @param {string} value @returns {boolean} */
            const validLocale = value => {
                if (typeof value !== 'string' || value === 'x-default') return false;
                try { return Intl.getCanonicalLocales(value).length === 1; } catch { return false; }
            };
            const hostHtml = new Map();
            const urlLocales = new Map(cmsHtml.map(item => [new URL(item.url, base).href, item.item.locale]));
            for (const resource of declared) {
                if (!resource || !validLocale(resource.locale) ||
                    (resource.xDefault !== undefined && typeof resource.xDefault !== 'string') ||
                    !resource.alternates || typeof resource.alternates !== 'object' || Array.isArray(resource.alternates) ||
                    (Object.getPrototypeOf(resource.alternates) !== Object.prototype && Object.getPrototypeOf(resource.alternates) !== null)) {
                    throw new Error('Invalid standalone HTML discovery resource.');
                }
                const url = absolute(resource.url);
                const urlPath = new URL(url).pathname;
                const identity = routeForHtmlPath(urlPath);
                const inLegacyFamily = !routing.isSite() && routing.getFamilies().some(family =>
                    identity.route.startsWith(`${family.prefix}/`));
                if (hostHtml.has(url) || urlLocales.has(url) || inLegacyFamily || await catalog.hasIdentityAlias(identity)) {
                    throw new Error(`Duplicate canonical HTML discovery URL: ${url}`);
                }
                if (resource.alternates[resource.locale] !== resource.url) {
                    throw new Error('Standalone HTML alternates must include the resource canonical locale URL.');
                }
                hostHtml.set(url, resource);
                urlLocales.set(url, resource.locale);
            }
            const eligibleHtml = new Set([...cmsHtml.map(item => new URL(item.url, base).href), ...hostHtml.keys()]);
            /** @param {object} params @param {Record<string, string>} params.alternates @param {string} [params.xDefault] @returns {Record<string, string>} */
            const validateLinks = params => {
                const {alternates, xDefault} = params;
                /** @type {Record<string, string>} */
                const result = {};
                for (const [locale, target] of Object.entries(alternates)) {
                    if (!validLocale(locale)) throw new Error('Invalid discovery alternate language tag.');
                    const href = absolute(target);
                    if (locale === 'x-default' || !eligibleHtml.has(href) || urlLocales.get(href) !== locale) {
                        throw new Error('Discovery alternate must target an eligible canonical HTML resource with the same locale.');
                    }
                    result[locale] = href;
                }
                if (xDefault !== undefined) {
                    const href = absolute(xDefault);
                    if (!eligibleHtml.has(href)) throw new Error('Discovery x-default must target an eligible canonical HTML resource.');
                    result['x-default'] = href;
                }
                return result;
            };
            /** @type {Array<{url: string, links: Record<string, string>}>} */
            const htmlRecords = cmsHtml.map(resource => ({
                url: new URL(resource.url, base).href,
                links: Object.fromEntries(cmsHtml.filter(other => other.item.route === resource.item.route && other.item.locale)
                    .map(other => [other.item.locale, new URL(other.url, base).href])),
            }));
            for (const [url, resource] of hostHtml) {
                htmlRecords.push({url, links: validateLinks({alternates: resource.alternates, xDefault: resource.xDefault})});
            }
            const sitemapRecords = [...new Map(inventory
                .filter(resource => selection === 'both' || resource.representation === selection)
                .map(resource => {
                    const url = new URL(resource.url, base).href;
                    const htmlRecord = resource.representation === 'html' ? htmlRecords.find(item => item.url === url) : undefined;
                    return [url, {url, links: htmlRecord?.links ?? {}}];
                }))];
            if (selection === 'html' || selection === 'both') {
                for (const record of htmlRecords) {
                    if (!sitemapRecords.some(([url]) => url === record.url)) sitemapRecords.push([record.url, record]);
                }
            }
            sitemapRecords.sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0);
            const markdownUrls = [...new Set((await catalog.listNeutral())
                .filter(item => item.metadata.indexable !== false && item.metadata.llms !== false)
                .map(item => new URL(routing.getMarkdownUrl({route: item.route}), base).href))].sort();
            const description = await policy.getLlmsDescription();
            if (typeof description !== 'string') throw new Error('Discovery llms description must be a string.');
            const robots = `User-agent: *\nAllow: /\nSitemap: ${new URL('/sitemap.xml', base).href}\n`;
            const llms = [
                `# ${description || 'Published Markdown'}`,
                '',
                `Human locales: ${locales.join(', ')}`,
                '',
                ...markdownUrls.map(url => `- ${url}`),
                '',
            ].join('\n');
            /** @param {string} value @returns {string} */
            function escapeXml(value) {
                return value.replace(/[&<>"']/g,
                    char => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;'})[char] ?? char);
            }
            const sitemap = [
                '<?xml version="1.0" encoding="UTF-8"?>',
                '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
                ...sitemapRecords.map(([url, record]) => `  <url><loc>${escapeXml(url)}</loc>${Object.entries(record.links).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)
                    .map(([locale, href]) => `<xhtml:link rel="alternate" hreflang="${escapeXml(locale)}" href="${escapeXml(href)}"/>`).join('')}</url>`),
                '</urlset>',
                '',
            ].join('\n');
            return {robots, llms, sitemap};
        };

        /** @returns {Promise<Array<string>>} */
        this.write = async () => {
            const content = await this.build();
            const root = path.resolve(tmplConfig.getRootPath());
            const directory = path.join(root, 'web');
            await fs.mkdir(directory, {recursive: true});
            if (!(await fs.lstat(directory)).isDirectory()) {
                throw new Error('The public web directory must be a real directory.');
            }
            const entries = [
                ['robots.txt', content.robots],
                ['llms.txt', content.llms],
                ['sitemap.xml', content.sitemap],
            ];
            for (const [name] of entries) {
                const file = path.join(directory, name);
                try {
                    if ((await fs.lstat(file)).isSymbolicLink()) {
                        throw new Error(`Refusing to replace symbolic link: ${file}`);
                    }
                } catch (error) {
                    if (!(error && typeof error === 'object' && 'code' in error && error.code === 'ENOENT')) throw error;
                }
            }
            const files = entries.map(([name]) => path.join(directory, name));
            for (let index = 0; index < entries.length; index++) {
                await fs.writeFile(files[index], entries[index][1], 'utf8');
            }
            return files;
        };
    }
}

export const __deps__ = Object.freeze({
    default: Object.freeze({
        config: 'Fl32_Cms_Back_Config$',
        routing: 'Fl32_Cms_Back_Publication_Routing$',
        catalog: 'Fl32_Cms_Back_Publication_Catalog$',
        policy: 'Fl32_Cms_Back_Discovery_Policy$',
        tmplConfig: 'Fl32_Tmpl_Back_Config$',
        fs: 'node:fs/promises',
        path: 'node:path',
    }),
});
