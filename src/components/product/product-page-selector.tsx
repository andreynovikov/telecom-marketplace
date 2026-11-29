import { Fragment } from 'react'
import Link from 'next/link'

import { productPageHref } from './product-pagination'
import styles from './product-list.module.css'

export default function ProductPageSelector({
    path, page, totalPages, nextPage, viewedPages,
}: { path: string; page: number; totalPages: number; nextPage: number | null; viewedPages: number[] }) {
    if (totalPages <= 1) return null

    const furthest = Math.max(page, ...viewedPages)
    const first = Math.max(1, Math.min(furthest - 1, totalPages - 2))
    const pages = [...new Set([1, ...viewedPages, first, first + 1, Math.min(first + 2, totalPages), totalPages])]
        .filter(number => number <= totalPages)
        .sort((left, right) => left - right)
    const viewed = new Set(viewedPages)

    return (
        <nav className={styles.pagination} aria-label="Страницы товаров">
            {page > 1 && (
                <Link href={productPageHref(path, page - 1)} prefetch={false} rel="prev" aria-label="Предыдущая страница">‹</Link>
            )}
            {pages.map((number, index) => (
                <Fragment key={number}>
                    {index > 0 && number - pages[index - 1] > 1 && <span aria-hidden="true">…</span>}
                    {number === page ? (
                        <span className={styles.viewed} aria-current="page" aria-label={`Страница ${number}`}>{number}</span>
                    ) : (
                        <Link
                            href={productPageHref(path, number)}
                            prefetch={false}
                            className={viewed.has(number) ? styles.viewed : undefined}
                            aria-label={`Страница ${number}`}
                            aria-description={viewed.has(number) ? 'Просмотрена' : undefined}
                        >
                            {number}
                        </Link>
                    )}
                </Fragment>
            ))}
            {nextPage !== null && (
                <Link href={productPageHref(path, nextPage)} prefetch={false} rel="next" aria-label="Следующая страница">›</Link>
            )}
        </nav>
    )
}
