import { randomUUID } from 'node:crypto'
import { expect, test, type Page } from '@playwright/test'
import postgres from 'postgres'

const databaseUrl = process.env.DATABASE_URL
if (!databaseUrl) throw new Error('DATABASE_URL is required for browser fixtures')
const sql = postgres(databaseUrl)
const suffix = randomUUID().slice(0, 8)
let categoryId: number

test.beforeAll(async () => {
    const [database] = await sql`SELECT current_database() AS name`
    expect(database.name).toMatch(/_test$/)
    const [brand] = await sql`INSERT INTO brand (name) VALUES (${'Pagination ' + suffix}) RETURNING id`
    const [category] = await sql`INSERT INTO productcategory (name, seq) VALUES (${'Pagination ' + suffix}, 1) RETURNING id`
    const [other] = await sql`INSERT INTO productcategory (name, seq) VALUES (${'Other ' + suffix}, 2) RETURNING id`
    categoryId = category.id
    await sql`
        INSERT INTO product (code, name, category_id, brand_id, price)
        SELECT ${suffix} || '-' || n, ${'000 Pagination ' + suffix},
            CASE WHEN n = 101 THEN ${other.id}::integer ELSE ${categoryId}::integer END,
            ${brand.id}, 100
        FROM generate_series(1, 101) n
    `
})

test.afterAll(() => sql.end())

function products(page: Page) {
    return page.getByRole('region', { name: 'Товары', exact: true })
}

function productLinks(page: Page) {
    return products(page).getByRole('link')
}

function pageSelector(page: Page) {
    return page.getByRole('navigation', { name: 'Страницы товаров' })
}

async function scrollToEnd(page: Page) {
    await page.evaluate(async () => {
        window.scrollTo(0, document.documentElement.scrollHeight)
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    })
}

for (const listing of ['home', 'category'] as const) {
    function path() {
        return listing === 'home' ? '/' : `/category/${categoryId}`
    }

    async function productUrls() {
        const scope = listing === 'home' ? sql`` : sql`WHERE category_id = ${categoryId}`
        const rows = await sql`SELECT id FROM product ${scope} ORDER BY name, id`
        return rows.map(row => `/product/${row.id}`)
    }

    test(`${listing} marks viewed pages and only autoloads from the first page`, async ({ page }) => {
        const expected = await productUrls()
        const links = productLinks(page)
        const selector = pageSelector(page)
        const requested: number[] = []
        page.on('request', request => {
            const url = new URL(request.url())
            if (url.pathname === '/api/products') requested.push(Number(url.searchParams.get('page')))
        })
        await page.goto(path())
        await expect(links).toHaveCount(24)
        await expect(selector.locator('[aria-current="page"]')).toHaveCSS('background-color', 'rgb(0, 0, 0)')
        await expect(selector.getByRole('link', { name: 'Страница 2', exact: true }))
            .not.toHaveCSS('background-color', 'rgb(0, 0, 0)')
        await expect(page.locator('section[aria-label="Товары"] ~ nav[aria-label="Страницы товаров"]')).toHaveCount(1)

        const totalPages = Math.ceil(expected.length / 24)
        for (let number = 2; number <= totalPages; number++) {
            await scrollToEnd(page)
            await expect(links).toHaveCount(Math.min(number * 24, expected.length))
            await products(page).locator(`[data-product-page="${number}"]`).getByRole('link').first().scrollIntoViewIfNeeded()
            await expect(selector.getByRole('link', { name: `Страница ${number}`, exact: true }))
                .toHaveCSS('background-color', 'rgb(0, 0, 0)')
        }
        expect(await links.evaluateAll(elements => elements.map(element => element.getAttribute('href'))))
            .toEqual(expected)
        await expect(selector.getByRole('link', { name: 'Следующая страница' })).toHaveCount(0)
        await expect(selector.getByRole('link', { name: 'Страница 2', exact: true }))
            .toHaveCSS('background-color', 'rgb(0, 0, 0)')

        await selector.getByRole('link', { name: 'Страница 2', exact: true }).click()
        const secondPage = `${path()}?page=2`
        await expect(page).toHaveURL(url => url.pathname + url.search === secondPage)
        await expect(links).toHaveCount(24)
        await expect(links.first()).toHaveAttribute('href', expected[24])
        await expect(selector.locator('[aria-current="page"]')).toHaveText('2')
        await expect(selector.getByRole('link', { name: 'Следующая страница' })).toHaveAttribute('href', `${path()}?page=3`)
        await scrollToEnd(page)
        expect(requested).toEqual(Array.from({ length: totalPages - 1 }, (_, index) => index + 2))
        await expect(links).toHaveCount(24)

        await selector.getByRole('link', { name: 'Страница 1', exact: true }).click()
        await expect(page).toHaveURL(url => url.pathname + url.search === path())
        await expect(links.first()).toHaveAttribute('href', expected[0])
        await scrollToEnd(page)
        await expect(links).toHaveCount(48)
    })

    test(`${listing} page links and distinct canonical URLs work without JavaScript`, async ({ browser, baseURL }) => {
        const context = await browser.newContext({ baseURL, javaScriptEnabled: false })
        try {
            const page = await context.newPage()
            const canonical = page.locator('head link[rel="canonical"]')
            const next = page.getByRole('link', { name: 'Следующая страница', exact: true })
            const expected = await productUrls()
            await page.goto(path())
            await expect(canonical).toHaveJSProperty('href', `https://simarket.online${path()}`)
            await expect(productLinks(page).first()).toHaveAttribute('href', expected[0])
            await expect(next).toHaveAttribute('href', `${path()}?page=2`)
            await next.click()
            await expect(canonical).toHaveJSProperty('href', `https://simarket.online${path()}?page=2`)
            await expect(productLinks(page)).toHaveCount(24)
            await expect(productLinks(page).first()).toHaveAttribute('href', expected[24])
            await expect(page.getByRole('link', { name: 'Страница 1', exact: true })).toHaveAttribute('href', path())
            expect((await page.goto(`${path()}?page=999999`))?.status()).toBe(404)
        } finally {
            await context.close()
        }
    })
}

test('the next-page link works when automatic loading fails', async ({ page }) => {
    await page.route('**/api/products?*', route => new URL(route.request().url()).searchParams.get('page') === '3'
        ? route.fulfill({ status: 503 })
        : route.continue())
    const path = `/category/${categoryId}`
    await page.goto(path)
    const next = pageSelector(page).getByRole('link', { name: 'Следующая страница' })
    await expect(productLinks(page)).toHaveCount(24)
    await scrollToEnd(page)
    await expect(productLinks(page)).toHaveCount(48)
    await scrollToEnd(page)
    await expect(page.getByText('Не удалось загрузить товары автоматически.')).toBeVisible()
    await next.click()
    await expect(page).toHaveURL(url => url.pathname + url.search === `${path}?page=3`)
    await expect(productLinks(page)).toHaveCount(24)
})
