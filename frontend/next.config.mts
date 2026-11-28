import { join } from 'node:path'
import type { NextConfig } from 'next'

const { MEDIA_HOSTNAME, MEDIA_PORT, MEDIA_PROTOCOL } = process.env

if (MEDIA_PROTOCOL && MEDIA_PROTOCOL !== 'http' && MEDIA_PROTOCOL !== 'https') {
    throw new Error('MEDIA_PROTOCOL must be http or https')
}

const nextConfig: NextConfig = {
    output: 'standalone',
    images: {
        remotePatterns: MEDIA_HOSTNAME ? [{
            protocol: MEDIA_PROTOCOL === 'https' || MEDIA_PROTOCOL === 'http' ? MEDIA_PROTOCOL : undefined,
            hostname: MEDIA_HOSTNAME,
            port: MEDIA_PORT,
            pathname: '/media/**',
        }] : [],
    },
    sassOptions: {
        includePaths: [join(import.meta.dirname, 'styles')],
    },
}

export default nextConfig
