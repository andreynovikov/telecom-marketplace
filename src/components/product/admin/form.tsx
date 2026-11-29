'use client'

import type { ProductListItem } from '@/lib/domain'

import { useState, useEffect, useActionState, Suspense } from 'react'
import dynamic from 'next/dynamic'

import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import Checkbox from '@mui/material/Checkbox'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import FormGroup from '@mui/material/FormGroup'
import FormControlLabel from '@mui/material/FormControlLabel'
import TextField from '@mui/material/TextField'

import BrandSelect from '@/components/brand/admin/select'
import CategorySelect from '../category/admin/select'

const MDXEditor = dynamic(() => import('@/components/ui/admin/mdx-editor'), { ssr: false })

import { createProduct, updateProduct, deleteProduct } from '../queries'

export default function ProductEditDialog(props: { product?: ProductListItem; open: boolean; setOpen: (open: boolean) => void }) {
    const { product, open, setOpen } = props
    const [description, setDescription] = useState('')

    const updateProductWithId = product ? updateProduct.bind(null, product.id) : createProduct
    const deleteProductWithId = async () => {
        if (product) await deleteProduct(product.id)
    }

    const [state, dispatch] = useActionState(product?.id ? updateProductWithId : createProduct, product || {})

    useEffect(() => {
        if (state.id)
            setOpen(false)
    }, [state, setOpen])

    useEffect(() => {
        if (product)
            setDescription(product.description ?? '')
    }, [product])

    return (
        <Dialog maxWidth="lg" open={open} onClose={() => setOpen(false)} slotProps={{ paper: { component: 'form', action: dispatch } }}>
            <DialogTitle variant="h6" component="h2">
                {product?.id ? 'Редактировать товар' : 'Добавить товар'}
            </DialogTitle>
            <DialogContent>
                <TextField
                    fullWidth
                    required
                    autoFocus
                    name="code"
                    type="text"
                    label="Код"
                    margin="dense"
                    defaultValue={product?.code}
                    slotProps={{ inputLabel: { shrink: !!product?.code ? true : undefined } }} />

                <BrandSelect
                    name="brand"
                    defaultValue={product?.brand_id}
                    required />

                <TextField
                    fullWidth
                    required
                    name="name"
                    type="text"
                    label="Название"
                    margin="dense"
                    defaultValue={product?.name}
                    slotProps={{ inputLabel: { shrink: !!product?.name ? true : undefined } }} />

                <Grid container spacing={1}>
                    <Grid>
                        <TextField
                            required
                            name="price"
                            type="text"
                            label="Цена"
                            margin="dense"
                            defaultValue={product?.price}
                            slotProps={{ inputLabel: { shrink: !!product?.price ? true : undefined } }} />
                    </Grid>
                    <Grid>
                        <TextField
                            name="stock"
                            type="text"
                            label="Склад"
                            margin="dense"
                            defaultValue={product?.stock}
                            slotProps={{ inputLabel: { shrink: !!product?.stock ? true : undefined } }} />
                    </Grid>
                </Grid>

                <FormGroup>
                    <FormControlLabel
                        control={<Checkbox name="add_watermark" value="1" defaultChecked={product?.add_watermark} />}
                        label="Добавлять водяной знак" />
                </FormGroup>

                <Box sx={{ margin: 1 }}>
                    Категория *{' '}
                    <CategorySelect name="category" defaultValue={product?.category_id} />
                </Box>

                <Suspense fallback={
                    <TextField
                        fullWidth
                        name="description"
                        label="Описание"
                        multiline
                        rows={4}
                        margin="dense"
                        defaultValue={product?.description}
                        slotProps={{ inputLabel: { shrink: !!product?.description ? true : undefined } }} />
                }>
                    <Card raised={false} sx={{ mt: 1, p: 1 }}>
                        <input type="hidden" name="description" value={description} />
                        <MDXEditor markdown={product?.description || ''} onChange={setDescription} />
                    </Card>
                </Suspense>
            </DialogContent>
            <DialogActions>
                {product?.id && (
                    <Button color="error" type="submit" formAction={deleteProductWithId}>
                        Удалить
                    </Button>
                )}
                <Button type="submit">
                    {product?.id ? 'Сохранить' : 'Добавить'}
                </Button>
                <Button onClick={() => setOpen(false)}>
                    Закрыть
                </Button>
            </DialogActions>
        </Dialog>
    )
}
