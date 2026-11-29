import { join } from 'node:path'
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
    output: 'standalone',
    sassOptions: {
        includePaths: [join(import.meta.dirname, 'styles')],
    },
}

export default nextConfig
