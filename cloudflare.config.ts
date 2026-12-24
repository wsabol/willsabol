import { bindings, defineConfig } from 'cf/config'
import * as entrypoint from './worker.js' with { type: 'cf-worker' }

export default defineConfig(({ mode }) => ({
    worker: {
        name: 'willsabol',
        compatibilityDate: '2026-12-24',
        entrypoint,
        assets: {
            runWorkerFirst: ['/api/*'],
            // Vite generates the individual project pages during the production build.
            notFoundHandling: mode === 'development' ? 'single-page-application' : 'none',
        },
        env: {
            EMAIL: bindings.sendEmail(),
            EMAIL_FROM: bindings.secret(),
            EMAIL_CONTACT: bindings.secret(),
            CONTACT_LIMIT: bindings.rateLimit({ namespace: '1001', simple: { limit: 4, period: 60 } }),
        },
        observability: {
            enabled: false,
            traces: {
                enabled: false
            },
            redactQueryString: false
        },
    },
}))
