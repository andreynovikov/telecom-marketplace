'use server'

import { Fragment } from 'react'

import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';

import { IconUser, IconClipboardText, IconListLetters, IconMapPins } from '@tabler/icons-react'

import { Paragraph } from "@/components/theme/Typography";
import NavigationLink, { type NavigationLinkProps } from './nav-link';

import { getContractors } from '@/components/contractor/queries'

import { getViewer } from '@/lib/server/viewer'

import { MainContainer } from "./styles";

export default async function Navigation() {
    const viewer = await getViewer()
    const contractors = await getContractors()

    const menus: { title: string; list: NavigationLinkProps[] }[] = [{
        title: "ПАНЕЛЬ ПОЛЬЗОВАТЕЛЯ",
        list: [{
            href: "/user/profile",
            title: "Профиль",
            Icon: <IconUser size={20} />
        }]
    }]

    if (viewer?.provider)
        menus.push({
            title: "ПОСТАВЩИК УСЛУГ",
            list: [{
                href: "/user/contractor/application",
                title: "Анкета",
                Icon: <IconClipboardText size={20} />,
                countIcon: contractors?.[0]?.inn && contractors?.[0]?.cover_letter ? <CheckIcon color="success" fontSize="small" sx={{ mr: -0.5 }} /> : <CloseIcon color="error" fontSize="small" sx={{ mr: -0.5 }} />
            }, {
                href: "/user/contractor/catalogue",
                title: "Каталог услуг",
                Icon: <IconListLetters size={20} />,
                count: contractors?.[0]?.services?.length || 0
            }, {
                href: "/user/contractor/geography",
                title: "География услуг",
                Icon: <IconMapPins size={20} />,
                count: contractors?.[0]?.geography?.length || 0
            }]
        })

    if (viewer?.consumer)
        menus.push({
            title: "ЗАКАЗЧИК",
            list: [{
                href: "/user/contractor/consumer",
                title: "Информация",
                Icon: <IconClipboardText size={20} />,
                countIcon: contractors?.[0]?.inn ? <CheckIcon color="success" fontSize="small" sx={{ mr: -0.5 }} /> : <CloseIcon color="error" fontSize="small" sx={{ mr: -0.5 }} />
            }]
        })

    return <MainContainer>
        {menus.map(menu => <Fragment key={menu.title}>
            <Paragraph sx={{ p: "26px 30px 1rem", fontSize: 12 }} color="grey.600">
                {menu.title}
            </Paragraph>

            {menu.list.map((item) => <NavigationLink key={item.href} {...item} />)}
        </Fragment>)}
    </MainContainer>;
}
