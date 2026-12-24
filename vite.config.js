import { cloudflare } from '@cloudflare/vite-plugin'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import App from './src/App.jsx'
import projects from './src/projects.json' with { type: 'json' }

// Reuse Vite's compiled HTML shell, including its hashed styles and scripts.
function renderPage(template, project) {
    const content = renderToString(createElement(App, { project }))
    const page = template.replace('<div id="root"></div>', () => '<div id="root">' + content + '</div>')
    if (!project) return page
    return page.replace(/<title>.*?<\/title>/, () =>
        renderToString(createElement('title', null, project.title + ' — Will Sabol')))
        .replace(/<meta name="description".*?>/, () =>
            renderToString(createElement('meta', { name: 'description', content: project.summary })))
}

export default defineConfig({
    plugins: [
        react(),
        cloudflare(),
        {
            name: 'prerender-portfolio',
            enforce: 'post',
            generateBundle(_, bundle) {
                const index = bundle['index.html']
                if (!index) return
                for (const project of projects) {
                    this.emitFile({
                        type: 'asset',
                        fileName: project.path.slice(1) + 'index.html',
                        source: renderPage(index.source, project),
                    })
                }
                index.source = renderPage(index.source)
            },
        },
    ],
    css: { preprocessorOptions: { scss: { quietDeps: true } } },
})
