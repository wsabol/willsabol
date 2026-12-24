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
    for (const title of ['Hunt Recipes', 'JRSPay', 'Subkick microphone']) {
        const link = page.getByRole('link', { name: title, exact: true })
        await link.focus()
        await page.keyboard.press('Enter')
        const dialog = page.getByRole('dialog', { name: title })
        await expect(dialog).toBeVisible()
        await expect.poll(() => dialog.locator('img').evaluate(img => img.naturalWidth)).toBeGreaterThan(0)
        await page.keyboard.press('Escape')
        await expect(link).toBeFocused()
    }
})

test('inline content and mobile navigation without JavaScript', async ({ browser }) => {
    const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 800 } })
    await page.goto('/')
    await page.getByRole('button', { name: 'Menu' }).click()
    await expect(page.locator('#links')).toBeVisible()
    await expect(page.getByText('Visit Hunt Recipes')).toBeVisible()
    await expect(page.getByText('VP of Development', { exact: false })).toBeVisible()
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
