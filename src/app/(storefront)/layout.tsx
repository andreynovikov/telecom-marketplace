import InitColorSchemeScript from '@mui/material/InitColorSchemeScript'
import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter'
import moment from 'moment'
import 'moment/locale/ru'
import Providers from './providers'

moment.locale('ru')

export default function StorefrontLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <InitColorSchemeScript attribute="data" />
            <AppRouterCacheProvider>
                <Providers>{children}</Providers>
            </AppRouterCacheProvider>
        </>
    )
}
