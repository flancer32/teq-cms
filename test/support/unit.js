/**
 * Provides a utility to create a configured TeqFW DI container for unit testing.
 */
import path from 'node:path';
import Container from '@teqfw/di';

// Resolve the plugin source path relative to this script
const SRC = path.resolve(import.meta.dirname, '../../src');

/**
 * Builds a test DI container for unit tests.
 * Registers plugin namespace and enables test mode.
 *
 * @returns {TeqFw_Di_Container} Test container instance.
 */
export function buildTestContainer() {
    const container = new Container({
        namespaces: [
            {prefix: 'Fl32_Cms_', target: SRC, defaultExt: '.mjs'},
            {prefix: 'Fl32_Tmpl_', target: path.resolve(import.meta.dirname, '../../node_modules/@flancer32/teq-tmpl/src'), defaultExt: '.js'},
            {prefix: 'TeqFw_Cfg_', target: path.resolve(import.meta.dirname, '../../node_modules/@teqfw/cfg/src'), defaultExt: '.mjs'},
            {prefix: 'TeqFw_Cli_', target: path.resolve(import.meta.dirname, '../../node_modules/@teqfw/cli/src'), defaultExt: '.mjs'},
            {prefix: 'TeqFw_Log_', target: path.resolve(import.meta.dirname, '../../node_modules/@teqfw/log/src'), defaultExt: '.mjs'},
        ],
    });
    container.enableTestMode();
    container.register('TeqFw_Cli_Config$', {
        applicationRoot: process.cwd(),
        cwd: process.cwd(),
        argv: [],
        dotenvPath: undefined,
        dotenvExplicit: false,
    });
    return container;
}
