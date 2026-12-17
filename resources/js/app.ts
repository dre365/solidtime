import './bootstrap';
import '../css/app.css';
import { createApp, h } from 'vue';
import { createInertiaApp, usePage } from '@inertiajs/vue3';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { ZiggyVue } from '../../vendor/tightenco/ziggy';
import { createPinia } from 'pinia';
import type { User } from '@/types/models';
import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query';
import { type DefineComponent } from 'vue';
import { setupPrefetching } from '@/utils/prefetch';
import { getWhitelabel } from '@/utils/whitelabel';
import { withTabTimer } from '@/utils/useTabTimerIndicator';
import { I18n, i18nVue, loadLanguageAsync } from 'laravel-vue-i18n';
import { normalizeLanguage, setDayjsLanguage } from '@/packages/ui/src/utils/i18n';

interface ExtensionManifest {
    name?: string;
    alias?: string;
}

// The server sets <html lang> from the user's locale (or APP_LOCALE); lang/<code>.json holds the
// translations (keys are the English source strings, so a missing translation falls back to English).
const language = normalizeLanguage(document.documentElement.lang);
const translations = import.meta.glob<Record<string, string>>('../../lang/*.json', {
    eager: true,
    import: 'default',
});
setDayjsLanguage(language);
const i18nOptions = {
    lang: language,
    fallbackLang: 'en',
    resolve: (lang: string) => translations[`../../lang/${lang}.json`] ?? {},
};
// Load the language before the first page module is imported, so strings that pages and their
// helpers translate at module scope (e.g. option labels) are already translated.
I18n.getSharedInstance(i18nOptions);

const pinia = createPinia();
const queryClient = new QueryClient();
const extensionManifests = import.meta.glob('../../extensions/**/module.json', {
    eager: true,
    import: 'default',
}) as Record<string, ExtensionManifest>;
// BillingPortal is a Vue 2 component and must not be bundled into the Vue 3 app.
const extensionPages = import.meta.glob<DefineComponent>([
    '../../extensions/**/resources/js/Pages/**/*.vue',
    '!**/BillingPortal.vue',
]);
const extensionDirectories = Object.entries(extensionManifests).reduce<Record<string, string>>(
    (directories, [path, manifest]) => {
        const match = path.match(/^\.\.\/\.\.\/extensions\/([^/]+)\/module\.json$/);
        const extensionDirectory = match?.[1];

        if (extensionDirectory === undefined) {
            return directories;
        }

        for (const key of [manifest.name, manifest.alias, extensionDirectory]) {
            if (typeof key !== 'string' || key === '') {
                continue;
            }

            directories[key] = extensionDirectory;
            directories[key.toLowerCase()] = extensionDirectory;
        }

        return directories;
    },
    {}
);

function resolveExtensionDirectory(moduleName: string): string {
    return (
        extensionDirectories[moduleName] ??
        extensionDirectories[moduleName.toLowerCase()] ??
        moduleName
    );
}

loadLanguageAsync(language).finally(() =>
    createInertiaApp({
        title: (title) =>
            withTabTimer(title ? `${title} - ${getWhitelabel().name}` : getWhitelabel().name),
        resolve: (name) => {
            // "Module::Page" (both halves present) resolves to that extension's page
            // directory; everything else is a host page under resources/js/Pages.
            const [module, ...pageSegments] = name.split('::');
            const page = pageSegments.join('::');

            if (module && page) {
                const extensionDirectory = resolveExtensionDirectory(module);
                const pagePath = `../../extensions/${extensionDirectory}/resources/js/Pages/${page}.vue`;

                return resolvePageComponent(pagePath, extensionPages);
            }

            return resolvePageComponent(
                `./Pages/${name}.vue`,
                import.meta.glob<DefineComponent>('./Pages/**/*.vue')
            );
        },
        setup({ el, App, props, plugin }) {
            const app = createApp({ render: () => h(App, props) });

            // currently only one vue app setup hook is supported
            if (window.vueAppSetupHook) {
                window.vueAppSetupHook(app);
            }
            window.getWeekStartSetting = function () {
                const page = usePage<{
                    auth: {
                        user: User;
                    };
                }>();
                return page.props.auth.user.week_start ?? 'monday';
            };
            window.getTimezoneSetting = function () {
                const page = usePage<{
                    auth: {
                        user: User;
                    };
                }>();
                return page.props.auth.user.timezone;
            };

            app.use(plugin)
                .use(pinia)
                .use(ZiggyVue)
                .use(VueQueryPlugin, { queryClient })
                .use(i18nVue, i18nOptions)
                .mount(el);

            // Setup Inertia prefetching to warm TanStack Query cache
            setupPrefetching(queryClient);
        },

        progress: {
            color: '#4B5563',
        },
    })
);
