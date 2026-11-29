'use client'

import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import { IconMapPinFilled } from '@tabler/icons-react'
import type { LngLat, YMap } from '@yandex/ymaps3-types'
import * as React from 'react'
import * as ReactDOM from 'react-dom'

const officeCoordinates: LngLat = [30.376841, 59.914054]
const officeLocation = { center: officeCoordinates, zoom: 16 }
const mapLink = `https://yandex.ru/maps/?ll=${officeCoordinates.join(',')}&z=${officeLocation.zoom}&pt=${officeCoordinates.join(',')}`

async function loadMapComponents(apiKey: string) {
    if (typeof ymaps3 === 'undefined') {
        await new Promise<void>((resolve, reject) => {
            const script = document.createElement('script')
            script.src = `https://api-maps.yandex.ru/v3/?apikey=${encodeURIComponent(apiKey)}&lang=ru_RU`
            script.onload = () => resolve()
            script.onerror = () => {
                script.remove()
                reject(new Error('Failed to load the Yandex Maps script'))
            }
            document.head.append(script)
        })
    }

    const [{ reactify }] = await Promise.all([
        ymaps3.import('@yandex/ymaps3-reactify'),
        ymaps3.ready,
    ])
    return reactify.bindTo(React, ReactDOM).module(ymaps3)
}

let mapComponents: ReturnType<typeof loadMapComponents> | undefined

function getMapComponents(apiKey: string) {
    return mapComponents ??= loadMapComponents(apiKey).catch(error => {
        mapComponents = undefined
        throw error
    })
}

export default function ContactMap({ apiKey }: { apiKey?: string }) {
    const [components, setComponents] = React.useState<Awaited<ReturnType<typeof loadMapComponents>> | 'error' | null>(null)
    const map = React.useRef<YMap>(null)

    React.useEffect(() => {
        if (!apiKey) return

        let active = true
        getMapComponents(apiKey).then(
            result => { if (active) setComponents(result) },
            () => { if (active) setComponents('error') },
        )
        return () => { active = false }
    }, [apiKey])

    function changeZoom(step: number) {
        const currentMap = map.current
        if (currentMap) currentMap.setLocation({ zoom: currentMap.zoom + step, duration: 200 })
    }

    let mapView: React.ReactNode
    if (components && components !== 'error') {
        const { YMap, YMapDefaultSchemeLayer, YMapDefaultFeaturesLayer, YMapMarker, YMapControls, YMapControlButton } = components
        mapView = (
            <YMap ref={map} location={officeLocation}>
                <YMapDefaultSchemeLayer />
                <YMapDefaultFeaturesLayer />
                <YMapMarker coordinates={officeCoordinates}>
                    <IconMapPinFilled size={36} color="#d32f2f" aria-hidden="true"
                        style={{ display: 'block', transform: 'translate(-50%, -100%)' }} />
                </YMapMarker>
                <YMapControls position="right">
                    <YMapControlButton text="+" onClick={() => changeZoom(1)} />
                    <YMapControlButton text="−" onClick={() => changeZoom(-1)} />
                </YMapControls>
            </YMap>
        )
    } else if (apiKey) {
        mapView = (
            <Box role="status" sx={{ height: '100%', display: 'grid', placeItems: 'center', bgcolor: 'grey.100' }}>
                {components === 'error' ? 'Не удалось загрузить карту.' : 'Загрузка карты…'}
            </Box>
        )
    }

    return (
        <Box component="section" aria-label="Карта проезда" sx={{ mt: 2 }}>
            {apiKey && <Box sx={{ height: 400, mb: 1 }}>{mapView}</Box>}
            <Link href={mapLink}>Открыть в Яндекс Картах</Link>
        </Box>
    )
}
