// @ts-check

/**
 * @namespace Fl32_Cms_Back_Publication_Handler
 * @description Serves publications with explicit or header-selected representations.
 * @see https://github.com/flancer32/teq-cms/blob/main/ctx/docs/architecture/publication.md
 * @implements TeqFw_Web_Back_Api_Handler
 */
export default class Fl32_Cms_Back_Publication_Handler {
    /**
     * @param {object} deps
     * @param {Fl32_Cms_Back_Config} deps.config
     * @param {Fl32_Cms_Back_Publication_Routing} deps.routing
     * @param {Fl32_Cms_Back_Helper_Web} deps.helpWeb
     * @param {Fl32_Cms_Back_Publication_Representation} deps.representation
     * @param {Fl32_Tmpl_Back_Config} deps.tmplConfig
     * @param {Fl32_Cms_Back_Publication_Source} deps.source
     * @param {Fl32_Cms_Back_Publication_Catalog} deps.catalog
     * @param {Fl32_Cms_Back_Publication_Enricher} deps.enricher
     * @param {Fl32_Tmpl_Back_Service_Render} deps.render
     * @param {Fl32_Cms_Back_Web_Error_Respond} deps.errors
     * @param {TeqFw_Web_Back_Helper_Respond} deps.respond
     * @param {TeqFw_Web_Back_Dto_Info__Factory} deps.dtoInfo
     * @param {TeqFw_Web_Back_Enum_Stage} deps.STAGE
     * @param {TeqFw_Log_Provider} deps.logger
     * @param {typeof import('node:path')} deps.path
     */
    constructor({config, routing, helpWeb, representation, tmplConfig, source, catalog, enricher, render, respond, errors, dtoInfo, STAGE, logger, path}) {
        const log = logger.forSource('Fl32_Cms_Back_Publication_Handler');
        const info = dtoInfo.create({
            name: 'Fl32_Cms_Back_Publication_Handler',
            stage: STAGE.PROCESS,
            before: ['Fl32_Cms_Back_Web_Handler_Template', 'TeqFw_Web_Back_Handler_Static'],
        });
        /** @type {Array<Fl32_Cms_Back_Publication_Family>} */
        const families = routing.getFamilies();
        /** @type {Array<string>} */
        const locales = tmplConfig.getAvailableLocales();
        if (families.length) {
            let base;
            try {
                base = new URL(config.getBaseUrl() ?? (routing.isSite() ? 'http://localhost' : ''));
            } catch {
                throw new Error('Publication requires an absolute BASE_URL without a path.');
            }
            if (!['http:', 'https:'].includes(base.protocol) || base.pathname !== '/' ||
                base.search || base.hash || base.username || base.password) {
                throw new Error('Publication requires an absolute BASE_URL without a path.');
            }
        }

        /** @returns {object} */
        this.getRegistrationInfo = () => info;

        /** @param {TeqFw_Web_Back_Pipeline_RequestContext} context @returns {Promise<void>} */
        this.handle = async context => {
            if (!families.length || !respond.isWritable(context.response)) return;
            const {request: req, response: res} = context;
            /** @type {Record<string, string>} */
            let representationHeaders = {};
            const rawPath = (req.url ?? '').split('?')[0];
            /** @returns {Promise<void>} */
            const fail = () => errors.send({context, headers: representationHeaders});
            let decodedPath;
            try {
                decodedPath = decodeURIComponent(rawPath);
            } catch {
                await fail();
                return;
            }
            // Recognize reserved family paths before rejecting noncanonical spellings.
            /** @param {string} value @returns {boolean} */
            const ownsRoute = value => families.some(item => value === item.prefix || value.startsWith(`${item.prefix}/`));
            /** @param {string} value @returns {boolean} */
            const ownsPath = value => {
                const unscoped = value.slice(1);
                const scoped = unscoped.slice(unscoped.indexOf('/') + 1);
                return ownsRoute(unscoped) || ownsRoute(scoped);
            };
            if (routing.isEndpoint(decodedPath)) {
                if (rawPath !== decodedPath || decodedPath !== '/agent/message' || !config.getAgentMessageEnabled()) await fail();
                return;
            }
            if (routing.isStatic(decodedPath)) return;
            const home = routing.isSite() && (decodedPath === '/' || locales.some(value => decodedPath === `/${value}/` || decodedPath === `/${value}`));
            const trailingSlash = decodedPath.length > 1 && decodedPath.endsWith('/');
            const normalized = path.posix.normalize(decodedPath).replace(/\/+$/, '') || '/';
            const normalizedSpelling = trailingSlash ? `${normalized}/` : normalized;
            if (!routing.isSite() && !ownsPath(decodedPath) && !ownsPath(normalized)) return;
            if (rawPath !== decodedPath || decodedPath !== normalizedSpelling) {
                await fail();
                return;
            }
            const unscoped = rawPath.slice(1);
            const neutral = routing.isSite() ? !locales.includes(unscoped.split('/')[0]) : ownsRoute(unscoped);
            const split = unscoped.indexOf('/');
            const requestedLocale = neutral ? undefined : split < 0 ? unscoped : unscoped.slice(0, split);
            let resource = neutral ? unscoped : split < 0 ? '' : unscoped.slice(split + 1);
            if (trailingSlash) resource = resource.replace(/\/$/, '');
            if (trailingSlash && /\.[A-Za-z0-9]+$/.test(resource)) {
                await fail();
                return;
            }
            // Strip one supported representation suffix; Source still validates the logical route.
            const suffix = /\.(md|html)$/.exec(resource);
            let route = (suffix ? resource.slice(0, -suffix[0].length) : resource) || (home ? 'index' : '');
            // See ctx/docs/architecture/publication.md: source priority and format are separate.
            const selected = representation.select({suffix: suffix?.[1], headers: req.headers ?? {}});
            const html = selected === 'html';
            if (!suffix) representationHeaders = {vary: 'Accept, User-Agent'};
            if (neutral) {
                representationHeaders = suffix?.[1] === 'html'
                    ? {vary: 'Accept-Language'}
                    : !suffix ? {vary: 'Accept, User-Agent, Accept-Language'} : {};
            }
            let family = source.getFamily(route);
            const legacyFamilyRoot = !routing.isSite() && routing.getFamilies().some(item => route === item.prefix);
            const eligibleDirectoryCandidate = trailingSlash && Boolean(source.getFamily(`${route}/index`));
            // Non-publication file types continue to ordinary delivery.
            if (!family && routing.isSite() && !suffix && /\.[A-Za-z0-9]+$/.test(resource)) return;
            if (!family && !legacyFamilyRoot && !eligibleDirectoryCandidate) {
                await fail();
                return;
            }
            try {
                if (!suffix) {
                    const identity = await source.resolveIdentity({route, trailingSlash: trailingSlash && !home});
                    if (!identity) {
                        if ((routing.isSite() && family) || legacyFamilyRoot) return;
                        if (selected === null) {
                            res.writeHead(406, {...representationHeaders, 'content-type': 'text/plain; charset=utf-8'});
                            res.end('Not Acceptable');
                            context.completed = true;
                            return;
                        }
                        await fail();
                        return;
                    }
                    route = identity;
                } else if (routing.isSite() && !(await source.hasRoute({route}))) {
                    // A missing explicitly suffixed publication leaves `.html` templates
                    // to the normal resolver; `.md` remains an explicit missing resource.
                    if (suffix?.[1] === 'html') return;
                    return;
                }
                family = source.getFamily(route);
                if (!family) {
                    await fail();
                    return;
                }
                // Select locale only after the logical identity is fixed across all eligible sources.
                // HTML language: URL, Accept-Language, then tmpl default; Markdown stays neutral.
                // See ctx/docs/architecture/publication.md#html-language-selection.
                const locale = neutral && html ? helpWeb.extractLocale({req}) : requestedLocale;
                if (selected === null) {
                    res.writeHead(406, {...representationHeaders, 'content-type': 'text/plain; charset=utf-8'});
                    res.end('Not Acceptable');
                    context.completed = true;
                    return;
                }
                if (!neutral && locale !== undefined && !locales.includes(locale)) {
                    await fail();
                    return;
                }
                const item = neutral && html ? await source.readHtml({locale, route})
                    : locale === undefined ? await source.readNeutral({route}) : await source.readAvailable({locale, route});
                if (!item) {
                    await fail();
                    return;
                }
                if (!html) {
                    respond.code200_Ok({
                        res,
                        headers: {...representationHeaders, 'content-type': 'text/markdown; charset=utf-8'},
                        body: item.source,
                    });
                } else {
                    const renderLocale = item.locale;
                    const base = config.getBaseUrl();
                    if (!base) throw new Error('BASE_URL is required for publication rendering.');
                    const presentation = await catalog.getPresentation({item});
                    if (!presentation) {
                        await fail();
                        return;
                    }
                    /** @type {Record<string, string>} */
                    const alternateUrls = {};
                    for (const value of locales) {
                        const alternate = value === renderLocale ? item : await source.readAvailable({locale: value, route});
                        if (alternate && (value === renderLocale || await catalog.getPresentation({item: alternate}))) {
                            alternateUrls[value] = new URL(routing.getUrl({locale: value, route}), base).href;
                        }
                    }
                    const markdown = await source.readNeutral({route});
                    const data = {
                        publication: item,
                        locale: renderLocale,
                        allowedLocales: locales,
                        canonicalUrl: new URL(routing.getUrl({locale: renderLocale, route}), base).href,
                        alternateUrls,
                        markdownAlternateUrl: markdown ? new URL(routing.getMarkdownUrl({route}), base).href : undefined,
                    };
                    const extension = await enricher.enrich({
                        req,
                        publication: structuredClone(item),
                        data: structuredClone(data),
                    });
                    if (!extension || typeof extension !== 'object' || Array.isArray(extension) ||
                        Object.getPrototypeOf(extension) !== Object.prototype) {
                        throw new Error('Publication enrichment must return a plain object.');
                    }
                    for (const key of Object.keys(extension)) {
                        if (Object.hasOwn(data, key)) throw new Error(`Publication enrichment cannot replace CMS data: ${key}`);
                    }
                    const result = await render.perform({...presentation, data: {...data, ...extension}, options: {}});
                    if (result.resultCode !== 'SUCCESS' || typeof result.content !== 'string') {
                        throw new Error(`Publication presentation failed: ${result.resultCode}`);
                    }
                    respond.code200_Ok({
                        res,
                        headers: {...representationHeaders, 'content-type': 'text/html; charset=utf-8'},
                        body: result.content,
                    });
                }
                context.completed = true;
            } catch (error) {
                log.error('Publication request failed.', {err: error});
                await fail();
            }
        };
    }
}

export const __deps__ = Object.freeze({
    default: Object.freeze({
        config: 'Fl32_Cms_Back_Config$',
        routing: 'Fl32_Cms_Back_Publication_Routing$',
        helpWeb: 'Fl32_Cms_Back_Helper_Web$',
        representation: 'Fl32_Cms_Back_Publication_Representation$',
        tmplConfig: 'Fl32_Tmpl_Back_Config$',
        source: 'Fl32_Cms_Back_Publication_Source$',
        catalog: 'Fl32_Cms_Back_Publication_Catalog$',
        enricher: 'Fl32_Cms_Back_Publication_Enricher$',
        render: 'Fl32_Tmpl_Back_Service_Render$',
        respond: 'TeqFw_Web_Back_Helper_Respond$',
        errors: 'Fl32_Cms_Back_Web_Error_Respond$',
        dtoInfo: 'TeqFw_Web_Back_Dto_Info__Factory$',
        STAGE: 'TeqFw_Web_Back_Enum_Stage$',
        logger: 'TeqFw_Log_Provider$',
        path: 'node:path',
    }),
});
