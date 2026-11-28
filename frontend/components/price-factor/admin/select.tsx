'use client'

import type { EntityId, PriceFactor } from '@/lib/domain'

import { useState, useEffect } from 'react'

import MenuItem from '@mui/material/MenuItem'
import FormControl from '@mui/material/FormControl'
import Select from '@mui/material/Select'

import { getPriceFactors } from '../queries'

export default function PriceFactorSelect(props: { defaultValue?: EntityId | null; name: string; required?: boolean }) {
    const { defaultValue, name, required } = props

    const [priceFactors, setPriceFactors] = useState<PriceFactor[]>([])

    useEffect(() => {
        getPriceFactors().then((result) => setPriceFactors(result))
    }, [])

    return (
        <FormControl fullWidth margin="dense" required={required}>
            <Select
                name={name}
                defaultValue={defaultValue || ''}
            >
                {priceFactors.map((factor) => (
                    <MenuItem key={factor.id} value={factor.id}>{factor.name}</MenuItem>
                ))}
            </Select>
        </FormControl>
    )
}
