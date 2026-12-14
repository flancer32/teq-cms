// @ts-check

/**
 * @namespace Fl32_Cms_Back_Discovery_Policy
 * @description Supplies explicit host-owned discovery resources and site description.
 */
export default class Fl32_Cms_Back_Discovery_Policy {
    /** Initializes the default empty host discovery policy. */
    constructor() {
        /** @returns {Promise<Array<Fl32_Cms_Back_Discovery_HtmlResource>>} */
        this.getHtmlResources = async () => [];
        /** @returns {Promise<string>} */
        this.getLlmsDescription = async () => '';
    }
}
