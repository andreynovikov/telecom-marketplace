import type { Contractor, Subject } from '@/lib/domain'

import { useState, useEffect } from 'react'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import Grid from '@mui/material/Grid'

import { getSubjects } from './queries'

export default function SubjectSelector(props: { geography?: Contractor['geography'] }) {
    const { geography } = props
    const [subjects, setSubjects] = useState<Subject[]>([])
    const [selected, setSelected] = useState<number[]>([])

    useEffect(() => {
        getSubjects().then((result) => setSubjects(result))
    }, [])

    useEffect(() => {
        if (!!geography)
            setSelected(geography.map(subject => subject.code))
    }, [geography])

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
        subjects.map((subject) => (
            <Grid key={subject.code} size={{ md: 6, xs: 12 }}>
                <FormControlLabel
                    control={
                        <Checkbox
                            name="geography"
                            value={subject.code}
                            checked={selected.includes(subject.code)}
                            onChange={handleChange}
                        />}
                    label={`${subject.code.toString().padStart(2, '0')} - ${subject.name}`} />
            </Grid>
        ))
    )
}
