import type { LoginUser } from './domain'

declare module 'next-auth' {
    interface Session {
        user: LoginUser
    }

    // Auth.js uses a string ID internally. Flask returns a numeric ID in the profile.
    interface User {
        marketplaceProfile?: LoginUser
    }
}

declare module 'next-auth/jwt' {
    interface JWT {
        data?: LoginUser
    }
}
