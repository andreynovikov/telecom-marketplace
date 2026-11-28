import { H3, Paragraph } from '@/components/theme/Typography'

import { makeSvgIcon } from '@/theme/icons'

import { StyledRoot } from './styles'

export default function IconCard({
    title,
    body,
    icon
}: { title: React.ReactNode; body?: React.ReactNode; icon: React.ElementType }) {
    return <StyledRoot>
        <div>
            <div className="icon-box">
                {makeSvgIcon(icon, { className: 'icon', color: 'primary' })}
            </div>

            <H3 sx={{ fontWeight: 900, textAlign: "center", mb: "0.3rem" }}>
                {title}
            </H3>

            {!!body && <Paragraph color="grey.600" sx={{ textAlign: "center" }}>
                {body}
            </Paragraph>}
        </div>
    </StyledRoot>
}
