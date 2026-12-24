export default {
    async fetch(request, env) {
        const url = new URL(request.url)
        if (url.pathname !== '/api/contact/') return new Response('Not found', { status: 404 })
        if (request.method !== 'POST') return new Response('Use POST', { status: 405, headers: { Allow: 'POST' } })
        if (request.headers.get('Origin') !== url.origin) return new Response('Forbidden', { status: 403 })
        if (!request.headers.get('Content-Type')?.startsWith('application/x-www-form-urlencoded')) {
            return new Response('Expected form data', { status: 415 })
        }
        const size = Number(request.headers.get('Content-Length'))
        if (!size || size > 32768) return new Response('Invalid message size', { status: 413 })

        const ip = request.headers.get('CF-Connecting-IP') ?? 'local'
        const { success } = await env.CONTACT_LIMIT.limit({ key: ip })
        if (!success) return new Response('Please try again in a minute.', { status: 429 })

        const fields = new URLSearchParams(await request.text())
        const name = fields.get('name')?.trim()
        const email = fields.get('email')?.trim()
        const message = fields.get('message')?.trim()
        if (!name || name.length > 100 || /[\r\n]/.test(name) ||
            !email || email.length > 254 || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email) ||
            !message || message.length > 3000) {
            return new Response('Check your name, email, and message.', { status: 400 })
        }

        const unavailable = () => new Response('Unable to send. Please contact me on LinkedIn.', { status: 503 })
        if (!env.EMAIL_FROM || !env.EMAIL_CONTACT) return unavailable()
        try {
            await env.EMAIL.send({
                from: env.EMAIL_FROM,
                to: env.EMAIL_CONTACT,
                replyTo: email,
                subject: 'WillSabol.com contact',
                text: name + ' <' + email + '>\n\n' + message,
            })
            return new Response('Thanks for getting in touch. Your message was sent.')
        } catch {
            return unavailable()
        }
    },
}
