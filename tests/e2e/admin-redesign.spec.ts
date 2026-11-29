import { createHash, randomUUID } from 'node:crypto'
import { expect, test } from '@playwright/test'
import bcrypt from 'bcrypt'
import postgres from 'postgres'
import sharp from 'sharp'

const databaseUrl = process.env.DATABASE_URL
if (!databaseUrl) throw new Error('DATABASE_URL is required for browser fixtures')
const sql = postgres(databaseUrl)
const suffix = randomUUID().slice(0, 8)
const password = 'admin-redesign-test-42'
const email = 'admin-redesign-' + suffix + '@example.test'
const productPrefix = 'Fixture-' + suffix
const brandName = 'Brand ' + suffix
const alternateBrand = 'Alternate ' + suffix
let brandId: number
let productId: number
let supplierId: number
let customerId: number
let priceFactorId: number
let serviceId: number
let orderIds: number[]
let parentId: number
const categoryName = 'Root ' + suffix

test.beforeAll(async () => {
    const [database] = await sql`SELECT current_database() AS name`
    expect(database.name).toMatch(/_test$/)
    const hash = await bcrypt.hash(createHash('sha256').update(password).digest('hex'), 4)
    const [admin] = await sql`INSERT INTO "user" (name, email, admin) VALUES ('Admin Redesign', ${email}, true) RETURNING id`
    await sql`INSERT INTO auth_account (user_id, account_id, provider_id, password)
        VALUES (${admin.id}, ${String(admin.id)}, 'credential', ${hash})`
    const [brand] = await sql`INSERT INTO brand (name) VALUES (${brandName}) RETURNING id`
    const [other] = await sql`INSERT INTO brand (name) VALUES (${alternateBrand}) RETURNING id`
    brandId = brand.id
    const [parent] = await sql`INSERT INTO productcategory (name, seq) VALUES (${categoryName}, 1) RETURNING id`
    parentId = parent.id
    await sql`INSERT INTO productcategory (name, parent_id, seq) VALUES
        (${'Child ' + suffix}, ${parent.id}, 1), (${'Sibling ' + suffix}, ${parent.id}, 2)`
    const products = await sql`INSERT INTO product (code, name, brand_id, category_id, price, stock)
        SELECT ${productPrefix} || '-' || n, ${productPrefix} || ' ' || lpad(n::text, 2, '0'),
            CASE WHEN n > 30 THEN ${other.id}::integer ELSE ${brandId}::integer END, ${parent.id}, n * 10, n
        FROM generate_series(1, 32) n RETURNING id`
    productId = products[0].id
    const [serviceCategory] = await sql`INSERT INTO servicecategory (name, seq) VALUES (${'Services ' + suffix}, 1) RETURNING id`
    const [service] = await sql`INSERT INTO service (short_name, name, category_id)
        VALUES (${'Short ' + suffix}, ${'Service ' + suffix}, ${serviceCategory.id}) RETURNING id`
    serviceId = service.id
    const [factor] = await sql`INSERT INTO pricefactor (name, factor) VALUES (${'Price ' + suffix}, 0.8) RETURNING id`
    priceFactorId = factor.id
    const inn = String(parseInt(suffix, 16)).padStart(12, '0')
    const [supplier] = await sql`INSERT INTO contractor (kind, name, inn, legal_address, contact_phone, comment)
        VALUES (1, ${'Supplier ' + suffix}, ${inn}, 'Address', '123', 'Private fixture')
        RETURNING id`
    supplierId = supplier.id
    const [customer] = await sql`INSERT INTO contractor (kind, name, inn, legal_address, contact_phone, end_consumer)
        VALUES (2, ${'Customer ' + suffix}, ${'9' + inn.slice(1)}, 'Address', '123', true) RETURNING id`
    customerId = customer.id
    await sql`INSERT INTO catalogue (contractor_id, service_id, approved) VALUES (${supplierId}, ${serviceId}, true)`
    await sql`INSERT INTO geography (contractor_id, subject_id, approved)
        VALUES (${supplierId}, (SELECT min(code) FROM subject), true)`
    const orders = await sql`INSERT INTO "order" (user_id, created, status)
        VALUES (${admin.id}, '2001-01-01 08:00', 1), (${admin.id}, '2001-01-01 09:00', 1)
        RETURNING id`
    orderIds = orders.map(order => order.id)
    await sql`INSERT INTO orderitem (order_id, product_id, quantity, price, cost)
        VALUES (${orderIds[0]}, ${productId}, 2, 100, 100), (${orderIds[1]}, ${productId}, 1, 10, 10)`
})

test.afterAll(() => sql.end())

test('all admin lists and primary editing workflows use the new workspace', async ({ page, baseURL }, testInfo) => {
    test.setTimeout(100_000)
    page.setDefaultTimeout(10_000)
    await page.goto('/login')
    await page.locator('input[name=email]').fill(email)
    await page.locator('input[name=password]').fill(password)
    await page.getByRole('button', { name: 'Войти', exact: true }).click()
    await expect(page).toHaveURL(/\/admin\/contractors\/providers$/)

    for (const [path, name] of [
        ['orders', 'Заказы'], ['contractors/providers', 'Поставщики'], ['contractors/consumers', 'Заказчики'],
        ['contractors/pricefactors', 'Категории цен'], ['products', 'Товары'], ['services', 'Услуги'],
        ['brands', 'Бренды'], ['subjects', 'Регионы'], ['users', 'Пользователи'],
    ]) {
        await page.goto('/admin/' + path)
        await expect(page.getByRole('heading', { level: 1, name, exact: true })).toBeVisible()
        await expect(page.getByRole('table', { name, exact: true })).toBeVisible()
    }

    await page.goto('/admin/products?q=' + productPrefix + '&brand=' + brandId + '&stock=available&min=10')
    await expect(page.getByRole('status')).toHaveText('1–25 из 30')
    await page.getByRole('button', { name: 'Следующая страница' }).click()
    await expect(page.getByRole('status')).toHaveText('26–30 из 30')
    await page.reload()
    await expect(page.getByRole('status')).toHaveText('26–30 из 30')
    await page.getByRole('button', { name: 'Цена', exact: true }).click()
    await expect(page.getByRole('columnheader', { name: 'Цена' })).toHaveAttribute('aria-sort', 'ascending')
    await expect(page.getByRole('status')).toHaveText('1–25 из 30')
    await page.getByRole('button', { name: 'Цена', exact: true }).click()
    await expect(page.getByRole('columnheader', { name: 'Цена' })).toHaveAttribute('aria-sort', 'descending')
    await expect(page.locator('tbody tr').first()).toContainText(productPrefix + ' 30')
    await page.getByLabel('Строк на странице').selectOption('50')
    await expect(page.getByRole('status')).toHaveText('1–30 из 30')
    await page.goto('/admin/products?q=' + productPrefix + '&brand=' + brandId + '&page=999')
    await expect(page.getByRole('status')).toHaveText('26–30 из 30')
    await expect(page).toHaveURL(/page=2/)
    await page.goto('/admin/products?q=no-match-' + suffix)
    await expect(page.getByText('По этим условиям ничего не найдено.')).toBeVisible()

    await page.goto('/admin/orders?status=1&from=2001-01-01&to=2001-01-01&sort=total&dir=asc&pageSize=100')
    const sortedOrders = await page.locator('tbody tr td:first-child').allTextContents()
    expect(sortedOrders.indexOf(String(orderIds[1]))).toBeGreaterThanOrEqual(0)
    expect(sortedOrders.indexOf(String(orderIds[0]))).toBeGreaterThan(sortedOrders.indexOf(String(orderIds[1])))
    await page.getByRole('link', { name: String(orderIds[1]), exact: true }).click()
    await expect(page.getByLabel('Статус', { exact: true })).toHaveValue('1')
    await expect(page.getByLabel('Комментарий покупателя', { exact: true })).toBeVisible()
    await page.goBack()
    await page.getByRole('link', { name: String(orderIds[0]), exact: true }).click()
    await expect(page).toHaveURL(new RegExp('/admin/orders/' + orderIds[0] + '$'))
    await expect(page.getByLabel('Статус', { exact: true })).toHaveValue('1')
    await page.getByLabel('Статус', { exact: true }).selectOption('16384')
    await page.getByLabel('Комментарий покупателя').fill('Updated order')
    await page.getByRole('button', { name: 'Сохранить', exact: true }).click()
    await expect.poll(async () => (await sql`SELECT status FROM "order" WHERE id = ${orderIds[0]}`)[0].status).toBe(16384)

    const upload = await page.request.post('/api/files/users', { headers: { origin: baseURL! },
        multipart: { file: { name: 'application.txt', mimeType: 'text/plain', buffer: Buffer.from('Protected application') } } })
    expect(upload.ok()).toBeTruthy()
    const file = await upload.json()
    await sql`UPDATE contractor SET company_info_id = ${file.id} WHERE id = ${supplierId}`
    await page.goto('/admin/contractors/providers?q=' + suffix)
    await page.getByRole('link', { name: 'Supplier ' + suffix, exact: true }).click()
    await expect(page.getByLabel('Название', { exact: true })).toHaveValue('Supplier ' + suffix)
    await expect(page.getByLabel(/Комментарий/)).toHaveValue('Private fixture')
    await expect(page.getByLabel('Комментарий', { exact: true })).toHaveAccessibleDescription('Виден только администраторам.')
    const download = page.getByRole('link', { name: 'application.txt' })
    await expect(download).toHaveAttribute('href', '/api/files/users/' + file.id)
    expect(await page.request.get('/api/files/users/' + file.id).then(res => res.text())).toBe('Protected application')
    await page.getByRole('button', { name: 'Подтвердить' }).click()
    await expect.poll(async () => (await sql`SELECT status FROM contractor WHERE id = ${supplierId}`)[0].status).toBe(16)
    await expect(page.locator('input[name=catalogue]')).toBeChecked()
    await expect(page.locator('input[name=geography]')).toBeChecked()
    await page.locator('input[name=catalogue]').uncheck()
    await page.locator('input[name=geography]').uncheck()
    await page.getByRole('button', { name: 'Сохранить', exact: true }).click()
    await expect.poll(async () => (await sql`SELECT approved FROM catalogue WHERE contractor_id = ${supplierId}`)[0].approved).toBe(false)
    expect((await sql`SELECT approved FROM geography WHERE contractor_id = ${supplierId}`)[0].approved).toBe(false)
    await page.goto('/admin/contractors/consumers?q=' + suffix)
    await page.getByRole('link', { name: 'Customer ' + suffix, exact: true }).click()
    await expect(page.getByLabel('Название', { exact: true })).toHaveValue('Customer ' + suffix)
    await page.getByLabel('Категория цен').selectOption(String(priceFactorId))
    await page.getByRole('button', { name: 'Сохранить', exact: true }).click()
    await expect.poll(async () => (await sql`SELECT price_factor_id FROM contractor WHERE id = ${customerId}`)[0].price_factor_id).toBe(priceFactorId)

    const name = 'New brand ' + suffix
    await page.goto('/admin/brands')
    await page.getByRole('button', { name: 'Добавить бренд' }).click()
    await page.getByRole('dialog').getByLabel('Название').fill(name)
    await page.getByRole('button', { name: 'Сохранить', exact: true }).click()
    await expect(page.getByRole('cell', { name, exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'Действия: ' + name }).press('Enter')
    await page.getByRole('menuitem', { name: 'Редактировать' }).click()
    await page.getByRole('dialog').getByLabel('Название').fill(name + ' edited')
    await page.getByRole('button', { name: 'Сохранить', exact: true }).click()
    await page.getByRole('button', { name: 'Действия: ' + name + ' edited' }).click()
    await page.getByRole('menuitem', { name: 'Удалить' }).click()
    await page.getByRole('alertdialog').getByRole('button', { name: 'Удалить', exact: true }).click()
    await expect(page.getByRole('cell', { name: name + ' edited', exact: true })).toHaveCount(0)

    await page.goto('/admin/products/categories')
    await page.getByRole('button', { name: 'Развернуть ' + categoryName }).click()
    await page.getByRole('button', { name: 'Действия: Sibling ' + suffix }).press('Enter')
    await page.getByRole('menuitem', { name: 'Переместить выше' }).click()
    await expect.poll(async () => (await sql`SELECT name FROM productcategory WHERE parent_id = ${parentId} ORDER BY seq, id`)[0].name)
        .toBe('Sibling ' + suffix)
    await page.getByRole('button', { name: 'Действия: Child ' + suffix }).press('Enter')
    await page.getByRole('menuitem', { name: 'Переместить', exact: true }).click()
    await page.getByLabel('Родительская категория').selectOption('null')
    await page.getByRole('button', { name: 'Сохранить', exact: true }).click()
    await expect.poll(async () => (await sql`SELECT parent_id FROM productcategory WHERE name = ${'Child ' + suffix}`)[0].parent_id)
        .toBeNull()

    await page.goto('/admin/products?q=' + productPrefix + '&brand=' + brandId)
    await page.getByRole('button', { name: 'Действия: ' + productPrefix + ' 01', exact: true }).click()
    await page.getByRole('menuitem', { name: 'Редактировать' }).click()
    await page.getByRole('tab', { name: 'Markdown' }).click()
    await page.getByRole('textbox', { name: 'Описание в Markdown' }).fill('**Описание товара**')
    await page.getByRole('button', { name: 'Сохранить', exact: true }).click()
    await expect.poll(async () => (await sql`SELECT description FROM product WHERE id = ${productId}`)[0].description)
        .toBe('**Описание товара**')
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page.getByRole('status')).toHaveText('1–25 из 30')
    await page.getByRole('button', { name: 'Действия: ' + productPrefix + ' 01', exact: true }).click()
    await page.getByRole('menuitem', { name: 'Изображения' }).click()
    const png = await sharp({ create: { width: 80, height: 80, channels: 3, background: '#567' } }).png().toBuffer()
    await page.getByLabel('Выбрать файл для загрузки').setInputFiles({ name: 'admin-image.png', mimeType: 'image/png', buffer: png })
    await expect(page.getByRole('dialog').getByRole('link')).toHaveCount(1)
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)

    await page.screenshot({ path: testInfo.outputPath('admin-desktop.png') })
    await page.setViewportSize({ width: 390, height: 844 })
    await page.getByRole('button', { name: 'Открыть меню' }).click()
    await expect(page.getByRole('dialog').getByRole('link', { name: 'Услуги', exact: true })).toBeVisible()
    await page.keyboard.press('Escape')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
    await page.screenshot({ path: testInfo.outputPath('admin-mobile.png') })
})

test('admin lists require authentication', async ({ page }) => {
    await page.goto('/admin/products?q=private')
    await expect(page).toHaveURL(/\/login$/)
    await expect(page.getByRole('table', { name: 'Товары' })).toHaveCount(0)
})
