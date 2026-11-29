import { expect, test } from '@playwright/test'

const sdkUrl = /^https:\/\/api-maps\.yandex\.ru\/v3\/\?/
const hasKey = Boolean(process.env.YANDEX_MAPS_API_KEY?.trim())

test('contacts provides a direct link to the office even when the map cannot load', async ({ page }) => {
    await page.route(sdkUrl, route => route.abort())
    await page.goto('/legal/contacts')

    const map = page.getByRole('region', { name: 'Карта проезда' })
    await expect(page.getByText('remont@sinaps-telecom.ru', { exact: true })).toBeVisible()
    await expect(map.getByRole('link', { name: 'Открыть в Яндекс Картах' }))
        .toHaveAttribute('href', 'https://yandex.ru/maps/?ll=30.376841,59.914054&z=16&pt=30.376841,59.914054')
    if (hasKey) {
        await expect(map.getByRole('status')).toHaveText('Не удалось загрузить карту.')
    } else {
        await expect(map.getByRole('status')).toHaveCount(0)
        await expect(page.locator('script[src^="https://api-maps.yandex.ru/"]')).toHaveCount(0)
    }
})

test('contacts initializes the v3 map at the office and provides zoom controls', async ({ page }) => {
    test.skip(!hasKey, 'Requires YANDEX_MAPS_API_KEY on the app and test process')

    await page.route(sdkUrl, route => route.fulfill({
        contentType: 'application/javascript',
        body: `
            window.ymaps3 = {
                ready: Promise.resolve(),
                async import(name) {
                    if (name !== '@yandex/ymaps3-reactify') throw new Error('Unexpected module: ' + name)
                    return {
                        reactify: {
                            bindTo(React) {
                                const element = React.createElement
                                const Group = ({children}) => element('div', null, children)
                                return { module: () => ({
                                    YMap: React.forwardRef(({location, children}, ref) => {
                                        const [zoom, setZoom] = React.useState(location.zoom)
                                        React.useImperativeHandle(ref, () => ({
                                            zoom,
                                            setLocation: ({zoom}) => setZoom(zoom),
                                        }), [zoom])
                                        return element('div', {'data-center': location.center.join(), 'data-zoom': zoom}, children)
                                    }),
                                    YMapDefaultSchemeLayer: Group,
                                    YMapDefaultFeaturesLayer: Group,
                                    YMapMarker: ({coordinates, children}) =>
                                        element('div', {'data-marker': coordinates.join()}, children),
                                    YMapControls: Group,
                                    YMapControlButton: ({onClick, text}) => element('button', {onClick}, text),
                                }) }
                            },
                        },
                    }
                },
            }
        `,
    }))

    await page.goto('/legal/privacy-policy')
    await expect(page.locator('script[src^="https://api-maps.yandex.ru/"]')).toHaveCount(0)
    const request = page.waitForRequest(sdkUrl)
    await page.getByRole('link', { name: 'Контакты', exact: true }).first().click()
    expect(new URL((await request).url()).searchParams.get('lang')).toBe('ru_RU')

    const map = page.getByRole('region', { name: 'Карта проезда' })
    const officeMap = map.locator('[data-center="30.376841,59.914054"]')
    await expect(officeMap.locator('[data-marker="30.376841,59.914054"]')).toBeVisible()
    await expect(officeMap).toHaveAttribute('data-zoom', '16')
    await map.getByRole('button', { name: '+', exact: true }).click()
    await expect(officeMap).toHaveAttribute('data-zoom', '17')
    await map.getByRole('button', { name: '−', exact: true }).click()
    await expect(officeMap).toHaveAttribute('data-zoom', '16')

    await page.getByRole('link', { name: 'Политика конфиденциальности', exact: true }).first().click()
    await expect(map).toHaveCount(0)
    await page.getByRole('link', { name: 'Контакты', exact: true }).first().click()
    await expect(officeMap).toHaveAttribute('data-zoom', '16')
})
