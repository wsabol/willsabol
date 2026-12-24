import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

for (const width of [320, 390, 768, 1440]) {
    test('navigation, theme, and layout at ' + width, async ({ page }) => {
        const errors = []
        page.on('pageerror', error => errors.push(error))
        await page.setViewportSize({ width, height: 820 })
        await page.emulateMedia({ colorScheme: 'dark' })
        await page.goto('/')
        await page.evaluate(() => document.fonts.ready)
        const theme = page.getByRole('button', { name: 'Dark mode' })
        await expect(theme).toHaveAttribute('aria-pressed', 'true')
        await theme.click()
        await page.reload()
        await expect(theme).toHaveAttribute('aria-pressed', 'false')
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
        if (width < 761) {
            const menu = page.getByRole('button', { name: 'Menu' })
            await menu.click()
            await page.keyboard.press('Escape')
            await expect(menu).toBeFocused()
            await menu.click()
        }
        await page.getByRole('navigation').getByText('Experience').click()
        await expect(page).toHaveURL(/#experience$/)
        if (width < 761) await expect(page.locator('#links')).toBeHidden()
        await expect(page.getByRole('heading', { name: 'Experience' })).toBeInViewport()
        expect(errors).toEqual([])
    })
}

test('filter projects and read each story by keyboard', async ({ page }) => {
    await page.goto('/')
    for (const [name, count] of [['Music', 2], ['Software', 4], ['All', 5]]) {
        await page.getByRole('button', { name, exact: true }).click()
        await expect(page.getByRole('article')).toHaveCount(count)
    }
    for (const title of ['Hunt Recipes', 'JRSPay', 'Subkick microphone', 'Music portfolio', 'This portfolio']) {
        const link = page.getByRole('link', { name: title, exact: true })
        await link.focus()
        await page.keyboard.press('Enter')
        await expect(page).toHaveURL(/\/projects\/[a-z-]+\/$/)
        await expect(page).toHaveTitle(title + ' — Will Sabol')
        await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()
        await expect.poll(() => page.locator('main img').evaluate(img => img.naturalWidth)).toBeGreaterThan(0)
        await page.getByRole('link', { name: 'Back to projects' }).click()
        await expect(page).toHaveURL(/\/#projects$/)
        await expect(page.getByRole('heading', { name: 'Selected projects' })).toBeInViewport()
    }
})

test('return to a filtered list from a project page', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/#projects')
    await page.getByRole('button', { name: 'Music', exact: true }).click()
    await page.getByRole('link', { name: 'Subkick microphone' }).click()
    await page.getByRole('link', { name: 'Back to projects' }).click()
    await expect(page.getByRole('article')).toHaveCount(2)
    await expect(page.getByRole('button', { name: 'Music', exact: true })).toHaveAttribute('aria-pressed', 'true')
})

test('static pages and mobile navigation without JavaScript', async ({ browser }) => {
    const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 800 } })
    await page.goto('/')
    await page.getByRole('button', { name: 'Menu' }).click()
    await expect(page.locator('#links')).toBeVisible()
    await expect(page.getByRole('heading', { name: /VP of Development/ })).toBeVisible()
    for (const slug of ['hunt-recipes', 'jrspay']) {
        await page.goto('/projects/' + slug + '/')
        for (const name of ['Why I built it', 'Tech stack', 'Technical challenges']) {
            await expect(page.getByRole('heading', { name, level: 2 })).toBeVisible()
        }
        await expect(page.getByText(/Laravel 12, MySQL/)).toBeVisible()
        const mcp = page.getByRole('region', { name: 'MCP integration' })
        if (slug === 'jrspay') {
            await expect(mcp.getByRole('heading', { level: 2 })).toBeVisible()
            await expect(mcp.getByRole('heading', { level: 3 })).toHaveCount(3)
            await expect(mcp.getByText(/never moves money/)).toBeVisible()
        } else {
            await expect(mcp).toHaveCount(0)
            await expect(page.getByRole('heading', { level: 3 })).toHaveCount(3)
            await expect(page.getByText('Visit Hunt Recipes')).toBeVisible()
        }
    }
    await page.getByRole('link', { name: 'Back to projects' }).click()
    await expect(page.getByRole('heading', { name: 'Selected projects' })).toBeInViewport()
    await page.close()
})

test('contact submission preserves failures and clears confirmed sends', async ({ page }) => {
    await page.goto('/')
    await page.getByLabel('Name', { exact: true }).fill('Tester')
    await page.getByLabel('Email').fill('tester@example.com')
    await page.getByLabel('Message', { exact: true }).fill('Testing')
    const send = page.getByRole('button', { name: 'Send message' })
    await page.route('**/api/contact/', route => route.fulfill({ status: 503 }))
    await send.click()
    await expect(page.getByRole('status')).toContainText('LinkedIn')
    await expect(page.locator('textarea')).toHaveValue('Testing')
    await page.unroute('**/api/contact/')
    await send.click()
    await expect(page.getByRole('status')).toContainText('sent')
    await expect(page.locator('textarea')).toHaveValue('')
})

for (const colorScheme of ['light', 'dark']) {
    test('automated accessibility checks in ' + colorScheme, async ({ page }) => {
        await page.emulateMedia({ colorScheme })
        await page.goto('/')
        const { violations } = await new AxeBuilder({ page }).analyze()
        expect(violations.map(v => [v.id, v.nodes.map(n => n.target)])).toEqual([])
    })
}

test('mobile detail page is accessible and links back to the résumé', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 780 })
    await page.goto('/projects/subkick/')
    await expect(page.getByRole('heading', { name: 'Subkick microphone' })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
    const { violations } = await new AxeBuilder({ page }).analyze()
    expect(violations.map(v => v.id)).toEqual([])
    await page.getByRole('button', { name: 'Menu' }).click()
    await page.getByRole('navigation').getByText('Experience').click()
    await expect(page.getByRole('heading', { name: 'Experience' })).toBeInViewport()
})
