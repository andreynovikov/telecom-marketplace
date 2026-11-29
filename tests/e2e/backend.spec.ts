import { createHash, randomUUID } from 'node:crypto'
import bcrypt from 'bcrypt'
import { expect, test, type Page } from '@playwright/test'
import postgres from 'postgres'
import sharp from 'sharp'

const databaseUrl = process.env.DATABASE_URL
if (!databaseUrl) throw new Error('DATABASE_URL is required for browser fixtures')
const sql = postgres(databaseUrl)
const password = 'test-password-only-42'
const suffix = randomUUID().slice(0, 8)
const adminEmail = `admin-${suffix}@example.test`
const buyerEmail = `buyer-${suffix}@example.test`
const legacyLogin = `legacy-${suffix}`
let product: number
let contractor: number

test.beforeAll(async () => {
    const [db] = await sql`SELECT current_database() AS name`
    expect(db.name).toMatch(/_test$/)
    const hash = await bcrypt.hash(createHash('sha256').update(password).digest('hex'), 4)
    await sql`
        WITH fixtures AS (
            INSERT INTO "user" (name, email, admin, legacy_login)
            VALUES ('Test administrator', ${adminEmail}, true, NULL), ('Test buyer', ${buyerEmail}, false, NULL),
                ('Test legacy account', ${legacyLogin}, false, ${legacyLogin})
            RETURNING id
        )
        INSERT INTO auth_account (user_id, account_id, provider_id, password)
        SELECT id, id::text, 'credential', ${hash} FROM fixtures
    `
    const [brand] = await sql`INSERT INTO brand (name) VALUES ('Test brand') RETURNING id`
    const [category] = await sql`INSERT INTO productcategory (name, seq) VALUES ('Test category', 1) RETURNING id`
    const [item] = await sql`
        INSERT INTO product (code, name, category_id, brand_id, price, add_watermark)
        VALUES (${suffix}, 'Test product', ${category.id}, ${brand.id}, 100, true) RETURNING id
    `
    product = item.id
    const [application] = await sql`
        INSERT INTO contractor (kind, name, inn, legal_address, contact_phone)
        VALUES (1, 'Test provider', ${String(parseInt(suffix, 16)).padStart(12, '0')}, 'Test address', '123')
        RETURNING id
    `
    contractor = application.id
})

test.afterAll(() => sql.end())

async function login(page: Page, email: string) {
    await page.goto('/login')
    await page.locator('input[name=email]').fill(email)
    await page.locator('input[name=password]').fill(password)
    await page.getByRole('button', { name: 'Войти' }).click()
    await expect.poll(async () => {
        const response = await page.request.get('/api/auth/get-session')
        return (await response.json())?.user?.email
    }).toBe(email)
}

test('legacy password, protected admin, upload, and failed replacement', async ({ page, baseURL }) => {
    const endpoint = `/api/files/products/${product}`
    const png = await sharp({ create: { width: 80, height: 80, channels: 3, background: '#567' } }).png().toBuffer()
    expect((await page.request.get(endpoint)).status()).toBe(401)
    await login(page, adminEmail)
    await expect(page).toHaveURL(/\/admin\/contractors\/providers$/)
    await page.goto(`/admin/contractors/${contractor}`)
    await expect(page.getByText('Test provider', { exact: false }).first()).toBeVisible()
    await page.getByRole('button', { name: 'Подтвердить' }).click()
    await expect.poll(async () => (await sql`SELECT status FROM contractor WHERE id = ${contractor}`)[0].status).toBe(16)
    const upload = await page.request.post(endpoint, {
        headers: { origin: baseURL! },
        multipart: { file: { name: 'test.png', mimeType: 'image/png', buffer: png } },
    })
    expect(upload.ok(), await upload.text()).toBeTruthy()
    const file = await upload.json()
    const failure = await page.request.post(endpoint, {
        headers: { origin: baseURL! },
        multipart: { previous: String(file.id), file: { name: 'bad.png', mimeType: 'image/png', buffer: Buffer.from('not an image') } },
    })
    expect(failure.status()).toBe(400)
    const media = await page.request.get('/media' + file.src)
    expect(media.ok()).toBeTruthy()
    const sourcePixels = await sharp(png).raw().toBuffer()
    const servedPixels = await sharp(await media.body()).raw().toBuffer()
    expect(servedPixels.equals(sourcePixels)).toBe(false)
    expect((await page.request.get(endpoint).then(result => result.json()))[0].file).toBe(file.file)
})

test('registration creates an authenticated account through CAPTCHA', async ({ page, baseURL }) => {
    const email = `new-${suffix}@example.test`
    const bypass = await page.request.post('/api/auth/sign-up/email', {
        headers: { origin: baseURL! },
        data: { name: 'Test registration', email, password },
    })
    expect(bypass.ok()).toBe(false)
    await page.goto('/register')
    await page.locator('input[name=name]').fill('Test registration')
    await page.locator('input[name=email]').fill(email)
    await page.locator('input[name=phone]').fill('+79991234567')
    await page.locator('input[name=password]').fill(password)
    await page.locator('input[name=confirm]').fill(password)
    await page.locator('input[name=agreement]').check()
    await page.waitForFunction(() => typeof (document.querySelector('altcha-widget') as HTMLElement & { verify?: unknown })?.verify === 'function')
    await page.locator('altcha-widget').evaluate(element => (element as HTMLElement & { verify: () => Promise<void> }).verify())
    await page.getByRole('button', { name: 'Зарегистрироваться' }).click()
    await expect.poll(async () => (await page.request.get('/api/auth/get-session').then(result => result.json()))?.user?.email).toBe(email)
    await expect(page).toHaveURL(/\/user\/profile$/)
})

test('a legacy login identifier can sign in and its session is revoked on sign-out', async ({ page, baseURL }) => {
    await login(page, legacyLogin)
    const { session } = await page.request.get('/api/auth/get-session').then(response => response.json())
    const logout = await page.request.post('/api/auth/sign-out', { headers: { origin: baseURL! } })
    expect(logout.ok()).toBeTruthy()
    expect(await page.request.get('/api/auth/get-session').then(response => response.json())).toBeNull()
    expect(await sql`SELECT id FROM auth_session WHERE id = ${session.id}`).toHaveLength(0)
})

test('checkout reads persisted cart and clears it', async ({ page }) => {
    const productPage = await page.goto(`/product/${product}`)
    expect(productPage?.ok()).toBeTruthy()
    await expect(page.getByRole('heading', { name: 'Test product', exact: true, level: 1 })).toBeVisible()

    await login(page, buyerEmail)
    const [buyer] = await sql`SELECT id FROM "user" WHERE email = ${buyerEmail}`
    await sql`INSERT INTO cart (user_id, product_id, quantity) VALUES (${buyer.id}, ${product}, 2)`
    await page.goto('/checkout')
    await expect(page.getByText('Test product')).toBeVisible()
    await page.getByRole('button', { name: 'Оформить заказ' }).first().click()
    await expect(page).toHaveURL(/\/checkout\/complete\?order=\d+/)
    expect(await sql`SELECT id FROM cart WHERE user_id = ${buyer.id}`).toHaveLength(0)
})

test('an account can download its own attachment and public storage excludes it', async ({ page, baseURL }) => {
    await login(page, buyerEmail)
    const upload = await page.request.post('/api/files/users', {
        headers: { origin: baseURL! },
        multipart: { file: { name: 'document.txt', mimeType: 'text/plain', buffer: Buffer.from('Fixture document') } },
    })
    expect(upload.ok(), await upload.text()).toBeTruthy()
    const file = await upload.json()
    const protectedUrl = `/api/files/users/${file.id}`
    expect(await page.request.get(protectedUrl).then(result => result.text())).toBe('Fixture document')
    expect((await page.request.get('/files/' + file.src)).status()).toBe(404)
    await page.context().clearCookies()
    expect((await page.request.get(protectedUrl)).status()).toBe(401)
})
