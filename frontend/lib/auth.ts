import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'

import type { LoginUser } from './domain'

const { handlers, signIn, signOut, auth } = NextAuth({
    providers: [
        Credentials({
            credentials: {
                email: {},
                password: {}
            },
            authorize: async (credentials) => {
                const response = await fetch(`${process.env.NEXT_PUBLIC_API_ROOT}/auth/login`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(credentials)
                });

                const result = await response.json();

                if (!response.ok)
                    throw new Error(result.msg)

                const profile: LoginUser = result
                return {
                    id: String(profile.id),
                    name: profile.name,
                    email: profile.email,
                    marketplaceProfile: profile,
                }
            },
        }),
    ],
    callbacks: {
        jwt({ token, user }) {
            if (user?.marketplaceProfile) {
                token.data = user.marketplaceProfile
            }
            return token
        },
        session({ session, token }) {
            if (token.data)
                session.user = { ...session.user, ...token.data }
            return session
        },
    },
    events: {
        async signOut(message) {
            const accessToken = 'token' in message ? (message.token?.data as LoginUser | undefined)?.access_token : undefined
            await fetch(`${process.env.NEXT_PUBLIC_API_ROOT}/auth/logout`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${accessToken}`
                }
            })
        },
    },
})

const signUp = async (formData: FormData) => {
    const values = Object.fromEntries(formData.entries())

    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_ROOT}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(values)
        });

        const result = await response.json();
        if (response.ok) {
            return signIn('credentials', formData)
        } else {
            return {
                error: true,
                message: result.msg
            }
        }
    } catch (error) {
        console.error(error)
        throw error
    }
}

export { handlers, signUp, signIn, signOut, auth }
