import type { Category, EntityId } from '@/lib/domain'
import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Snackbar from '@mui/material/Snackbar'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useDragOver } from '@minoru/react-dnd-treeview'

import { IconChevronRight, IconPoint, IconPlaylistAdd } from '@tabler/icons-react'
import { EditIcon, DeleteIcon, makeSvgIcon } from '@/theme/icons'

import { StyledIconButton } from '@/components/theme/pages-sections/vendor-dashboard/styles'

import CategoryEditDialog from './form'
import styles from './tree-node.module.css'

import { deleteCategory } from '../queries'

const ArrowRightIcon = (props: import('@mui/material/SvgIcon').SvgIconProps) => makeSvgIcon(IconChevronRight, props)
const PointIcon = (props: import('@mui/material/SvgIcon').SvgIconProps) => makeSvgIcon(IconPoint, props)
const AddItemIcon = (props: import('@mui/material/SvgIcon').SvgIconProps) => makeSvgIcon(IconPlaylistAdd, props)

export const TreeNode = (props: { node: Category; depth: number; isOpen: boolean; hasChildren: boolean; onToggle: (id: EntityId) => void }) => {
    const { node, depth, isOpen, hasChildren, onToggle } = props
    const [categoryEditOpen, setCategoryEditOpen] = useState(false)
    const [categoryAddOpen, setCategoryAddOpen] = useState(false)
    const [error, setError] = useState<string>()

    const indent = depth * 24

    const handleToggle = (e: React.MouseEvent) => {
        e.stopPropagation()
        onToggle(node.id)
    }

    const handleEdit = () => {
        setCategoryEditOpen(true)
    }

    const handleDelete = () => {
        deleteCategory(node.id).then((result) => {
            if (typeof result === 'object' && result.error)
                setError(String(result.error))
        })
    }

    const handleAdd = () => {
        setCategoryAddOpen(true)
    }

    const handleClose = (event: unknown, reason?: string) => {
        if (reason === 'clickaway') {
            return
        }
        setError(undefined)
    }

    const dragOverProps = useDragOver(node.id, isOpen, onToggle)

    return (
        <>
            <Stack
                direction="row"
                {...dragOverProps}
                className="tree-node"
                style={{ paddingInlineStart: indent }}
                sx={{ alignItems: "center" }}>
                <div className={`${styles.expandIconWrapper} ${isOpen ? styles.isOpen : ""}`}>
                    {hasChildren ? (
                        <div onClick={handleToggle}>
                            <ArrowRightIcon fontSize="small" />
                        </div>
                    ) : (
                        <div>
                            <PointIcon fontSize="small" />
                        </div>
                    )}
                </div>
                <Stack direction="row" sx={{ alignItems: "center" }}>
                    <Typography sx={{ mr: 1 }}>
                        {node.name}
                    </Typography>
                    <StyledIconButton onClick={handleEdit}>
                        <EditIcon />
                    </StyledIconButton>
                    <StyledIconButton onClick={handleDelete}>
                        <DeleteIcon />
                    </StyledIconButton>
                    <StyledIconButton onClick={handleAdd}>
                        <AddItemIcon />
                    </StyledIconButton>
                </Stack>
            </Stack>
            <CategoryEditDialog category={node} open={categoryEditOpen} setOpen={setCategoryEditOpen} />
            <CategoryEditDialog parent={node.id} open={categoryAddOpen} setOpen={setCategoryAddOpen} />
            <Snackbar open={!!error} autoHideDuration={3000} onClose={handleClose} message={error} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
                <Alert onClose={handleClose} severity="error" variant="filled" sx={{ width: '100%' }}>
                    {error}
                </Alert>
            </Snackbar>
        </>
    )
}
