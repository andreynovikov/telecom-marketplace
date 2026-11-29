import type { LoginUser } from './domain'

declare module 'next-auth' {
    interface Session {
        user: LoginUser
    }
}

declare module 'next-auth/jwt' {
    interface JWT {
        data?: { id?: number }
    }
}
