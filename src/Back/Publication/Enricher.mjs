// @ts-check

/**
 * @namespace Fl32_Cms_Back_Publication_Enricher
 * @description Adds host-owned template data to HTML publication rendering.
 */
export default class Fl32_Cms_Back_Publication_Enricher {
    /** Initializes the default no-op publication enricher. */
    constructor() {
        /** @param {Fl32_Cms_Back_Publication_Enricher_Params} _params @returns {Promise<Record<string, unknown>>} */
        this.enrich = async _params => ({});
    }
}
