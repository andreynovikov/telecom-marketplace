import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { after, before, test } from 'node:test'
import sql from '@/lib/db'
import { checkout, readCart, readOrder, setCartQuantity } from '@/lib/server/commerce'
import { saveCategory } from '@/lib/server/catalog'
import { checkCaptcha, issueChallenge } from '@/lib/server/captcha'
import { solveChallenge } from 'altcha-lib/v1'

let buyer: number
let stranger: number
let product: number
let brand: number
let category: number

before(async () => {
    const [{ name }] = await sql<{ name: string }[]>`SELECT current_database() AS name`
    assert.match(name, /_test$/, 'Integration tests require a disposable test database')
    const suffix = randomUUID()
    const users = await sql<{ id: number }[]>`
        INSERT INTO "user" (name, email, password)
        VALUES ('Buyer', ${'buyer-' + suffix}, 'fixture'), ('Other buyer', ${'stranger-' + suffix}, 'fixture') RETURNING id
    `
    buyer = users[0].id
    stranger = users[1].id
    brand = (await sql<{ id: number }[]>`INSERT INTO brand (name) VALUES ('Волокно') RETURNING id`)[0].id
    category = (await sql<{ id: number }[]>`
        INSERT INTO productcategory (name, seq) VALUES ('Кабели', 1) RETURNING id
    `)[0].id
    product = (await sql<{ id: number }[]>`
        INSERT INTO product (code, name, category_id, brand_id, price)
        VALUES (${suffix.slice(0, 20)}, 'Оптический кабель', ${category}, ${brand}, 101) RETURNING id
    `)[0].id
})

after(async () => sql.end())

test('Russian search is updated after a brand rename', async () => {
    const find = (term: string) => sql`
        SELECT id FROM product WHERE id = ${product} AND fts_vector @@ plainto_tsquery('russian', ${term})
    `
    assert.equal((await find('волокно')).length, 1)
    await sql`UPDATE brand SET name = 'Магистраль' WHERE id = ${brand}`
    assert.equal((await find('магистраль')).length, 1)
    assert.equal((await find('волокно')).length, 0)
})

test('an invalid category move rolls back the update', async () => {
    const form = new FormData()
    form.set('name', 'Временное имя')
    form.set('parent', String(category))
    await assert.rejects(saveCategory('productcategory', form, category))
    const [row] = await sql`SELECT name, parent_id FROM productcategory WHERE id = ${category}`
    assert.equal(row.name, 'Кабели')
    assert.equal(row.parent_id, null)
})

test('an empty checkout rolls back and duplicate attempts share an order', async () => {
    const key = randomUUID()
    await assert.rejects(checkout(buyer, key, null), /Корзина пуста/)
    assert.equal((await sql`SELECT id FROM "order" WHERE checkout_key = ${key}`).length, 0)

    const [factor] = await sql<{ id: number }[]>`INSERT INTO pricefactor (name, factor) VALUES ('Test factor', 0.75) RETURNING id`
    const [contractor] = await sql<{ id: number }[]>`
        INSERT INTO contractor (kind, name, inn, legal_address, contact_phone, price_factor_id)
        VALUES (2, 'Test contractor', ${String(buyer).padStart(12, '0')}, 'Test address', '123', ${factor.id}) RETURNING id
    `
    await sql`INSERT INTO contractoruser (contractor_id, user_id) VALUES (${contractor.id}, ${buyer})`
    await setCartQuantity(buyer, product, 2)
    await setCartQuantity(stranger, product, 1)
    const [first, second] = await Promise.all([checkout(buyer, key, null), checkout(buyer, key, null)])
    assert.equal(first.id, second.id)
    assert.equal(first.items[0].price, 101)
    assert.equal(first.items[0].cost, 75)
    assert.equal(first.total, 150)
    assert.deepEqual(await readCart(buyer), [])
    assert.equal((await readCart(stranger))[0].quantity, 1)
    await assert.rejects(readOrder({ id: stranger, admin: false }, first.id), /Заказ не найден/)
})

test('sign-up challenge uses a verifiable expiring ALTCHA payload', async () => {
    const challenge = await issueChallenge()
    const solution = await solveChallenge(challenge.challenge, challenge.salt, challenge.algorithm, challenge.maxnumber).promise
    assert.ok(solution)
    const payload = Buffer.from(JSON.stringify({ ...challenge, number: solution.number })).toString('base64')
    assert.equal((await checkCaptcha(payload)).challenge, challenge.challenge)
    await assert.rejects(checkCaptcha('not a challenge'), /Ошибка проверки/)
})
