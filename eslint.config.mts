import { defineConfig, globalIgnores } from 'eslint/config'
import next from 'eslint-config-next'
import nextTypeScript from 'eslint-config-next/typescript'

export default defineConfig([
    ...next,
    ...nextTypeScript,
    {
        files: ['**/*.{ts,tsx,mts}'],
        rules: {
            '@typescript-eslint/no-unused-vars': 'warn',
            'react-hooks/exhaustive-deps': 'warn',
            'react-hooks/set-state-in-effect': 'warn',
        },
    },
    globalIgnores(['.next/**', 'out/**', 'build/**', 'files/**', 'media/**', 'next-env.d.ts']),
])
