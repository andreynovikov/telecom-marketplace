'use client'

import type { Category, EntityId } from '@/lib/domain'

import { useEffect, useActionState } from 'react'

import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import TextField from '@mui/material/TextField'

import { createCategory, updateCategory, deleteCategory } from '../queries'

export default function CategoryEditDialog(props: { category?: Category; parent?: EntityId | null; open: boolean; setOpen: (open: boolean) => void }) {
    const { category, parent, open, setOpen } = props
    const updateCategoryWithId = category ? updateCategory.bind(null, category.id) : createCategory
    const deleteCategoryWithId = async () => {
        if (category) await deleteCategory(category.id)
    }

    const [state, dispatch] = useActionState(category?.id ? updateCategoryWithId : createCategory, category || {})

    useEffect(() => {
        if (state.id)
            setOpen(false)
    }, [state, setOpen])

    return (
        <Dialog open={open} onClose={() => setOpen(false)} slotProps={{ paper: { component: 'form', action: dispatch } }}>
            {parent && <input type="hidden" name="parent" value={parent} />}
            <DialogTitle variant="h6" component="h2">
                {category?.id ? 'Редактировать категорию' : 'Добавить категорию'}
            </DialogTitle>
            <DialogContent>
                <TextField
                    fullWidth
                    required
                    autoFocus
                    name="name"
                    type="text"
                    label="Название"
                    margin="dense"
                    defaultValue={category?.name}
                    slotProps={{ inputLabel: { shrink: !!category?.name ? true : undefined } }} />
            </DialogContent>
            <DialogActions>
                {category?.id && (
                    <Button color="error" type="submit" formAction={deleteCategoryWithId}>
                        Удалить
                    </Button>
                )}
                <Button type="submit">
                    {category?.id ? 'Сохранить' : 'Добавить'}
                </Button>
                <Button onClick={() => setOpen(false)}>
                    Закрыть
                </Button>
            </DialogActions>
        </Dialog>
    )
}
