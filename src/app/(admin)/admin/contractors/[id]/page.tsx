import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import Checkbox from '@mui/material/Checkbox'
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import Scrollbar from '@/components/theme/scrollbar'
import PageWrapper from '@/components/theme/pages-sections/vendor-dashboard/page-wrapper'
import { FlexBox } from '@/components/theme/flex-box'

import Actions from '@/components/contractor/admin/buttons'
import Service from '@/components/service'
import Subject from '@/components/subject'

import PriceFactorSelect from '@/components/price-factor/admin/select'
import FileDownload from '@/components/ui/file-download'

import { getContractor, updateContractor } from '@/components/contractor/queries'

import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined'
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutlined'

const checkboxProps = {
    size: "small" as const,
    checkedIcon: <CheckCircleOutlineIcon color="success" />,
    icon: <RemoveCircleOutlineIcon color="error" />,
    disableRipple: true,
    sx: { p: 0.5, pl: 0 }
}

export default async function Contractor(props: { params: Promise<{ id: string }> }) {
    const params = await props.params
    const contractor = await getContractor(params.id)

    async function handleFormAction(formData: FormData) {
        'use server'

        const values: Record<string, unknown> = {}
        for (const key of formData.keys()) {
            if (key.startsWith('$')) // nextjs action fields
                continue
            if (['catalogue', 'geography'].includes(key))
                values[key] = formData.getAll(key)
            else
                values[key] = formData.get(key)
        }
        if (contractor.kind === 1) {
            values.catalogue = formData.getAll('catalogue')
            values.geography = formData.getAll('geography')
        }

        const result = await updateContractor(contractor.id, values)
        if (!result.success)
            throw new Error(String(result.error))
    }

    return (
        <PageWrapper title={`${contractor.kind === 1 ? 'Поставщик' : 'Заказчик'}: ${contractor.name}`}>
            <Actions contractor={contractor} />
            <Card sx={{ p: 3 }} component="form" action={handleFormAction}>
                <Scrollbar>
                    <Grid container spacing={3}>
                        <Grid size={{ sm: 3,  xs: 12 }}>
                            <Typography sx={{ color: "grey.600" }}>
                                Название
                            </Typography>
                        </Grid>
                        <Grid size={{  sm: 9, xs: 12 }}>
                            <TextField
                                fullWidth
                                name="name"
                                type="text"
                                variant="standard"
                                defaultValue={contractor.name} />
                        </Grid>
                        <Grid size={{ sm: 3, xs: 12 }}>
                            <Typography sx={{ color: "grey.600" }}>
                                ИНН
                            </Typography>
                        </Grid>
                        <Grid size={{ sm: 9,  xs: 12 }}>
                            {contractor.inn}
                        </Grid>
                        <Grid size={{  sm: 3, xs: 12 }}>
                            <Typography sx={{ color: "grey.600" }}>
                                Юридический адрес
                            </Typography>
                        </Grid>
                        <Grid size={{ sm: 9, xs: 12 }}>
                            <TextField
                                fullWidth
                                name="legal_address"
                                type="text"
                                variant="standard"
                                defaultValue={contractor.legal_address} />
                        </Grid>
                        <Grid size={{ sm: 3, xs: 12 }}>
                            <Typography sx={{ color: "grey.600" }}>
                                Контактный телефон
                            </Typography>
                        </Grid>
                        <Grid size={{ sm: 9, xs: 12 }}>
                            <TextField
                                fullWidth
                                name="contact_phone"
                                type="text"
                                variant="standard"
                                defaultValue={contractor.contact_phone} />
                        </Grid>
                        {contractor.kind === 1 && (
                            <>
                                <Grid size={{ sm: 3, xs: 12 }}>
                                    <Typography sx={{ color: "grey.600" }}>
                                        Информация о компании
                                    </Typography>
                                </Grid>
                                <Grid size={{ sm: 9, xs: 12 }}>
                                    {contractor.cover_letter}
                                </Grid>
                                <Grid size={{ sm: 3, xs: 12 }}>
                                    <Typography sx={{ color: "grey.600" }}>
                                        Опыт работы
                                    </Typography>
                                </Grid>
                                <Grid size={{ sm: 9, xs: 12 }}>
                                    {contractor.experience}
                                </Grid>
                                <Grid size={{ sm: 3, xs: 12 }}>
                                    <Typography sx={{ color: "grey.600" }}>
                                        Перечень услуг
                                    </Typography>
                                </Grid>
                                <Grid size={{ sm: 9, xs: 12 }}>
                                    {contractor.services.map((item) => (
                                        <FlexBox key={item.id} sx={{ alignItems: "center" }}>
                                            <Checkbox
                                                name="catalogue"
                                                value={item.id}
                                                defaultChecked={item.approved}
                                                {...checkboxProps} />
                                            <Service id={item.id} />
                                        </FlexBox>
                                    ))}
                                </Grid>
                                <Grid size={{ sm: 3, xs: 12 }}>
                                    <Typography sx={{ color: "grey.600" }}>
                                        География услуг
                                    </Typography>
                                </Grid>
                                <Grid size={{ sm: 9, xs: 12 }}>
                                    {contractor.geography.map((item) => (
                                        <FlexBox key={item.code} sx={{ alignItems: "center" }}>
                                            <Checkbox
                                                name="geography"
                                                value={item.code}
                                                defaultChecked={item.approved}
                                                {...checkboxProps} />
                                            <Subject code={item.code} />
                                        </FlexBox>
                                    ))}
                                </Grid>
                                {contractor.company_info && (
                                    <>
                                        <Grid size={{ sm: 3, xs: 12 }}>
                                            <Typography sx={{ color: "grey.600" }}>
                                                Файл с информацией о компании
                                            </Typography>
                                        </Grid>
                                        <Grid size={{ sm: 9, xs: 12 }}>
                                            <FileDownload scope="users" file={contractor.company_info} />
                                        </Grid>
                                    </>
                                )}
                                {contractor.pricelist && (
                                    <>
                                        <Grid size={{ sm: 3, xs: 12 }}>
                                            <Typography sx={{ color: "grey.600" }}>
                                                Файл с прайслистом
                                            </Typography>
                                        </Grid>
                                        <Grid size={{ sm: 9, xs: 12 }}>
                                            <FileDownload scope="users" file={contractor.pricelist} />
                                        </Grid>
                                    </>
                                )}
                            </>
                        )}
                        {contractor.kind === 2 && (
                            <>
                                <Grid size={{ sm: 3, xs: 12 }}>
                                    <Typography sx={{ color: "grey.600" }}>
                                        Категория цен
                                    </Typography>
                                </Grid>
                                <Grid size={{ sm: 9, xs: 12 }}>
                                    <PriceFactorSelect
                                        name="price_factor"
                                        defaultValue={contractor.price_factor} />
                                </Grid>
                            </>
                        )}
                        <Grid size={12}>
                            <TextField
                                fullWidth
                                name="comment"
                                label="Комментарий"
                                helperText="Не виден поставщику"
                                multiline
                                rows={4}
                                defaultValue={contractor.comment}
                                slotProps={{ inputLabel: { shrink: !!contractor.comment ? true : undefined } }} />
                        </Grid>
                        <Grid size={12}>
                            <Button type="submit" variant="contained" color="primary">
                                Сохранить
                            </Button>
                        </Grid>
                    </Grid>
                </Scrollbar>
            </Card>
        </PageWrapper>
    )
}
