import createMDX from '@next/mdx'
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
    pageExtensions: ['ts', 'tsx', 'js', 'jsx', 'md', 'mdx'],
    agentRules: false,
    experimental: {
        agentUpgrade: false,
    },
    turbopack: {
        rules: {
            '*.svg': {
                condition: {
                    not: 'foreign',
                },
                loaders: [
                    {
                        loader: '@svgr/webpack',
                        options: {
                            svgoConfig: {
                                plugins: [
                                    {
                                        name: 'preset-default',
                                        params: {
                                            overrides: {
                                                cleanupIds: false,
                                                removeViewBox: false,
                                            },
                                        },
                                    },
                                ],
                            },
                        },
                    },
                ],
                as: '*.js',
            },
        },
    },
}

const withMDX = createMDX({
    extension: /\.mdx?$/,
})

export default withMDX(nextConfig)
