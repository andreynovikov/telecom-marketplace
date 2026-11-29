import type { Category, Contractor, ServiceListItem } from '@/lib/domain'

import { useState, useEffect, Fragment } from 'react'
import Checkbox from '@mui/material/Checkbox'
import FormGroup from '@mui/material/FormGroup'
import FormControlLabel from '@mui/material/FormControlLabel'

import { Paragraph } from "@/components/theme/Typography"

import { getCategories } from './category/queries'
import { getServices } from './queries'

export default function ServiceSelector(props: { catalogue?: Contractor['services'] }) {
    const { catalogue } = props
    const [categories, setCategories] = useState<Category[]>([])
    const [services, setServices] = useState<Record<number, ServiceListItem[]>>({})
    const [selected, setSelected] = useState<number[]>([])

    useEffect(() => {
        getCategories().then((result) => {
            setCategories(result)
            const serviceCalls = result.map((category) => getServices([{field: 'category_id', value: category.id}]))
            Promise.all(serviceCalls).then((result) => {
                const services = result.reduce<Record<number, ServiceListItem[]>>((services, list) => {
                    list.map((service) => {
                        if (!(service.category_id in services))
                            services[service.category_id] = []
                        services[service.category_id].push(service)
                    })
                    return services
                }, {})
                setServices(services)
            })
        })
    }, [])

    useEffect(() => {
        if (!!catalogue)
            setSelected(catalogue.map(service => service.id))
    }, [catalogue])

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const value = + event.target.value
        setSelected(selected => {
            if (event.target.checked)
                return [...selected, value]
            else
                return selected.filter(v => v !== value)
        })
    }

    return (
        categories.map((category) => (
            <Fragment key={category.id}>
                <Paragraph sx={{ fontWeight: 700, mb: 1 }}>
                    {category.name}
                </Paragraph>
                <FormGroup sx={{ mb: 2 }}>
                    {services[category.id]?.map((service) => (
                        <FormControlLabel control={
                            <Checkbox
                                name="catalogue"
                                value={service.id}
                                checked={selected.includes(service.id)}
                                onChange={handleChange}
                            />}
                            key={service.id}
                            label={service.name} />
                    ))}
                </FormGroup>
            </Fragment>
        ))
    )
}
