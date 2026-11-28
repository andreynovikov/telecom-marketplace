import { SvgIcon } from '@mui/material'

import {
    IconMinus,
    IconPaperclip,
    IconPencil,
    IconPlus,
    IconSearch,
    IconTrash,
    IconEye,
    IconX
} from '@tabler/icons-react'

export function makeSvgIcon(component: React.ElementType, props: import('@mui/material/SvgIcon').SvgIconProps = {}) {
    return <SvgIcon component={component} {...props} sx={{ fill: 'none', ...props?.sx }} />
}

export const EditIcon = (props: import('@mui/material/SvgIcon').SvgIconProps = {}) => makeSvgIcon(IconPencil, props)
export const DeleteIcon = (props: import('@mui/material/SvgIcon').SvgIconProps = {}) => makeSvgIcon(IconTrash, props)
export const AttachIcon = (props: import('@mui/material/SvgIcon').SvgIconProps = {}) => makeSvgIcon(IconPaperclip, props)
export const ViewIcon = (props: import('@mui/material/SvgIcon').SvgIconProps = {}) => makeSvgIcon(IconEye, props)
export const CloseIcon = (props: import('@mui/material/SvgIcon').SvgIconProps = {}) => makeSvgIcon(IconX, props)
export const PlusIcon = (props: import('@mui/material/SvgIcon').SvgIconProps = {}) => makeSvgIcon(IconPlus, props)
export const MinusIcon = (props: import('@mui/material/SvgIcon').SvgIconProps = {}) => makeSvgIcon(IconMinus, props)
export const SearchIcon = (props: import('@mui/material/SvgIcon').SvgIconProps = {}) => makeSvgIcon(IconSearch, props)
