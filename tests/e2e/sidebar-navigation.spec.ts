import { expect, test } from '@playwright/test'

test('the desktop sidebar shows the About links', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 })
    await page.goto('/')

    const about = page.getByRole('navigation', { name: 'О нас', exact: true })
    await expect(about.getByRole('heading', { name: 'О нас', exact: true })).toBeInViewport()
    const contacts = about.getByRole('link', { name: 'Контакты', exact: true })
    const privacy = about.getByRole('link', { name: 'Политика конфиденциальности', exact: true })
    await expect(contacts).toHaveAttribute('href', '/legal/contacts')
    await expect(privacy).toHaveAttribute('href', '/legal/privacy-policy')
    await expect(privacy).toBeInViewport()

    await contacts.click()
    await expect(page).toHaveURL(/\/legal\/contacts$/)
})

test('the mobile drawer still provides both About links', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')

    await expect(page.getByRole('navigation', { name: 'О нас', exact: true })).toHaveCount(0)
    await page.getByRole('button', { name: 'Открыть меню', exact: true }).click()
    await page.getByRole('button', { name: 'О нас', exact: true }).click()

    await expect(page.getByRole('link', { name: 'Контакты', exact: true }))
        .toHaveAttribute('href', '/legal/contacts')
    await expect(page.getByRole('link', { name: 'Политика конфиденциальности', exact: true }))
        .toHaveAttribute('href', '/legal/privacy-policy')
})
