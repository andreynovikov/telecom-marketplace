import Link from 'next/link'

import { Wrapper } from './styles'

export default function UserMenuItem(props: { href?: string; onClick?: React.MouseEventHandler<HTMLAnchorElement>; title: React.ReactNode; render?: React.ReactNode; icon?: React.ElementType }) {
    const {
        href,
        onClick,
        title,
        render,
        icon: Icon
    } = props;
    return <Wrapper>
        {onClick ? (
            <a onClick={onClick} style={{ cursor: 'pointer' }}>
                <div className="user-menu-dropdown-link">
                    {Icon ? <Icon size={20} stroke={1.5} /> : null}
                    <span className="title">{title}</span>
                </div>
            </a>
        ) : (
            <Link href={href ?? "#"}>
                <div className="user-menu-dropdown-link">
                    {Icon ? <Icon size={20} stroke={1.5} /> : null}
                    <span className="title">{title}</span>
                </div>
            </Link>
        )}

        {render ? <div className="mega-menu">{render}</div> : null}
    </Wrapper>
}
