import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App.jsx'
import projects from './projects.json' with { type: 'json' }

const project = projects.find(item => item.path === location.pathname.replace(/\/?$/, '/'))
const root = document.getElementById('root')
if (root.hasChildNodes()) hydrateRoot(root, <App project={project}/>)
else createRoot(root).render(<App project={project}/>)
