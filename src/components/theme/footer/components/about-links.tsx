import { Heading, StyledLink } from '../styles'

export default function AboutLinks({ isDark }: { isDark?: boolean }) {
    return <>
        <Heading>О нас</Heading>
        <div>
            <StyledLink isDark={isDark} href="/legal/contacts">
                Контакты
            </StyledLink>
            <StyledLink isDark={isDark} href="/legal/privacy-policy">
                Политика конфиденциальности
            </StyledLink>
        </div>
    </>
}
