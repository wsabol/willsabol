import { test, expect } from '@playwright/test'
import worker from '../worker.js'

const origin = 'https://example.com'
const fields = { name: 'Example', email: 'visitor@example.com', message: 'Hello' }
function submit(env, data = fields) {
    return worker.fetch(new Request(origin + '/api/contact/', {
        method: 'POST', headers: { origin, 'Content-Length': '100' }, body: new URLSearchParams(data),
    }), env)
}

test('only the configured recipient gets mail, with a validated reply address', async () => {
    const sent = []
    const env = {
        EMAIL_FROM: 'portfolio@example.com',
        EMAIL_CONTACT: 'owner@example.com',
        EMAIL: { send: async mail => sent.push(mail) },
        CONTACT_LIMIT: { limit: () => ({ success: true }) },
    }
    expect((await submit(env, { ...fields, to: 'other@example.com' })).status).toBe(200)
    expect(sent[0]).toMatchObject({ to: env.EMAIL_CONTACT, from: env.EMAIL_FROM, replyTo: fields.email })
    expect((await submit(env, { ...fields, message: ' ' })).status).toBe(400)
    expect((await submit(env, { ...fields, email: 'a@b.c\nBcc: other@example.com' })).status).toBe(400)
    expect((await submit({ ...env, EMAIL_CONTACT: '' })).status).toBe(503)
    env.CONTACT_LIMIT.limit = () => ({ success: false })
    expect((await submit(env)).status).toBe(429)
    expect(sent).toHaveLength(1)
})
