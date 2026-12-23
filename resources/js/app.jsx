import '../css/app.css';
import 'aos/dist/aos.css';

import { createInertiaApp, router } from '@inertiajs/react';
import AOS from 'aos';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';

const appName = import.meta.env.VITE_APP_NAME || 'ABL';

createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.jsx`,
            import.meta.glob('./Pages/**/*.jsx'),
        ),
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(<App {...props} />);

        AOS.init({
            duration: 650,
            easing: 'ease-out-cubic',
            once: true,
            offset: 50,
        });

        router.on('navigate', () => {
            setTimeout(() => AOS.refreshHard(), 60);
        });
    },
    progress: {
        color: '#ffc400',
    },
});
