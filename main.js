const theme = document.querySelector('#theme')
const system = matchMedia('(prefers-color-scheme: dark)')
const root = document.documentElement

function syncTheme() {
    const mode = root.dataset.theme ?? (system.matches ? 'dark' : 'light')
    theme.setAttribute('aria-pressed', mode === 'dark')
}
syncTheme()
theme.hidden = false
system.addEventListener('change', syncTheme)
theme.addEventListener('click', () => {
    root.dataset.theme = theme.getAttribute('aria-pressed') === 'true' ? 'light' : 'dark'
    syncTheme()
    try { localStorage.setItem('theme', root.dataset.theme) } catch {}
})

const links = document.querySelector('#links')
function closeMenu() {
    if (links.matches(':popover-open')) links.hidePopover()
}
links.addEventListener('click', closeMenu)
matchMedia('(max-width: 760px)').addEventListener('change', closeMenu)

const filters = document.querySelector('.filters')
filters.hidden = false
for (const button of filters.children) {
    button.addEventListener('click', () => {
        const category = button.dataset.filter
        for (const option of filters.children) option.setAttribute('aria-pressed', option === button)
        for (const project of document.querySelectorAll('[data-category]')) {
            project.hidden = category !== 'all' && !project.dataset.category.split(' ').includes(category)
        }
    })
}

// Keep the stories inline when scripting is unavailable.
for (const story of document.querySelectorAll('.story')) {
    const link = story.parentElement.querySelector('.project')
    const dialog = document.createElement('dialog')
    const title = link.querySelector('h3').textContent.trim()
    dialog.setAttribute('aria-label', title)
    dialog.setAttribute('closedby', 'any')
    dialog.innerHTML = '<button class="tool close" aria-label="Close">×</button><h3></h3>'
    dialog.querySelector('h3').textContent = title
    dialog.querySelector('button').onclick = () => dialog.close()
    dialog.append(story)
    document.body.append(dialog)
    link.setAttribute('aria-haspopup', 'dialog')
    link.addEventListener('click', event => {
        event.preventDefault()
        dialog.showModal()
    })
    if (location.hash === link.hash) dialog.showModal()
}

const form = document.querySelector('form')
form.addEventListener('submit', async event => {
    event.preventDefault()
    const status = form.querySelector('[role=status]')
    const submit = form.querySelector('button')
    submit.disabled = true
    status.textContent = 'Sending…'
    try {
        const response = await fetch(form.action, {
            method: 'POST', body: new URLSearchParams(new FormData(form)), signal: AbortSignal.timeout(15000)
        })
        if (!response.ok || response.headers.get('content-type')?.includes('text/html')) throw Error()
        status.textContent = 'Thanks for getting in touch. Your message was sent.'
        form.reset()
    } catch {
        status.textContent = 'Couldn’t send your message. Try again later or reach me on LinkedIn.'
    } finally {
        submit.disabled = false
    }
})
