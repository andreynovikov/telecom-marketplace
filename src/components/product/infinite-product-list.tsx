'use client'

import { useEffect, useRef, useState } from 'react'

import ProductCardView from './product-card/view'
import ProductPageSelector from './product-page-selector'
import type { ProductPage } from './product-pagination'
import styles from './product-list.module.css'

export default function InfiniteProductList({
    path, category, page, initial,
}: { path: string; category?: number; page: number; initial: ProductPage }) {
    const [list, setList] = useState({
        batches: [{ page, products: initial.products }],
        totalPages: initial.totalPages,
    })
    const [viewedPages, setViewedPages] = useState([page])
    const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle')
    const grid = useRef<HTMLElement>(null)
    const sentinel = useRef<HTMLDivElement>(null)
    const automatic = page === 1
    const lastPage = list.batches[list.batches.length - 1].page
    const nextPage = lastPage < list.totalPages ? lastPage + 1 : null
    const failed = status === 'error'

    useEffect(() => {
        if (!automatic || !grid.current || typeof IntersectionObserver === 'undefined') return

        const observer = new IntersectionObserver(entries => {
            const visible = entries
                .filter(entry => entry.intersectionRatio > 0)
                .map(entry => Number(entry.target.getAttribute('data-product-page')))
            if (visible.length > 0) {
                setViewedPages(current => [...new Set([...current, ...visible])])
            }
        }, { threshold: 0.01 })

        for (const batch of grid.current.querySelectorAll('[data-product-page]')) {
            if (!viewedPages.includes(Number(batch.getAttribute('data-product-page')))) {
                observer.observe(batch)
            }
        }
        return () => observer.disconnect()
    }, [automatic, list.batches, viewedPages])

    useEffect(() => {
        const target = sentinel.current
        if (!automatic || !target || nextPage === null || failed || typeof IntersectionObserver === 'undefined') return

        const request = new AbortController()
        let started = false

        async function load(page: number) {
            setStatus('loading')
            try {
                const params = new URLSearchParams({ page: String(page) })
                if (category !== undefined) params.set('category', String(category))
                const response = await fetch(`/api/products?${params}`, { signal: request.signal })
                if (!response.ok) throw new Error(`Product page request failed with status ${response.status}`)

                const result: ProductPage = await response.json()
                if (request.signal.aborted) return

                setList(current => {
                    const seen = new Set(current.batches.flatMap(batch => batch.products.map(product => product.id)))
                    return {
                        batches: [...current.batches, {
                            page,
                            products: result.products.filter(product => !seen.has(product.id)),
                        }],
                        totalPages: result.totalPages,
                    }
                })
                setStatus('idle')
            } catch {
                if (!request.signal.aborted) setStatus('error')
            }
        }

        const observer = new IntersectionObserver(entries => {
            if (started || !entries.some(entry => entry.intersectionRatio === 1)) return
            started = true
            observer.disconnect()
            void load(nextPage)
        }, { threshold: 1 })

        observer.observe(target)
        return () => {
            observer.disconnect()
            request.abort()
        }
    }, [automatic, category, failed, nextPage])

    return (
        <>
            <section ref={grid} className={styles.batches} aria-label="Товары">
                {list.batches.map(batch => (
                    <ul key={batch.page} data-product-page={batch.page} className={styles.grid} role="list">
                        {batch.products.map(product => (
                            <li key={product.id}>
                                <ProductCardView product={product} image={product.image} />
                            </li>
                        ))}
                    </ul>
                ))}
            </section>
            {automatic && (
                <div role="status" className={styles.status}>
                    {status === 'loading' && 'Загрузка товаров…'}
                    {failed && 'Не удалось загрузить товары автоматически.'}
                </div>
            )}
            <ProductPageSelector path={path} page={page} totalPages={list.totalPages} nextPage={nextPage} viewedPages={viewedPages} />
            {automatic && nextPage !== null && !failed && (
                <div ref={sentinel} className={styles.sentinel} aria-hidden="true" />
            )}
        </>
    )
}
