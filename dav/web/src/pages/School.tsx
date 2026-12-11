// A school's one page, which shows it and changes it, or adds a new
// one. Each field is sent as typed; the server reads it, and its
// refusal is shown.
import { useState, type FormEvent } from 'react'
import type { School, SchoolFields } from '../api/dav'
import { call, useAsk } from '../api/call'
import { go } from '../route'
import { Refusal } from '../App'

// The fields, in the 2008 document's order.
const FIELDS: [keyof SchoolFields, string][] = [
  ['name', 'Name'],
  ['addressLine1', 'Address Line 1'],
  ['addressLine2', 'Address Line 2'],
  ['suburb', 'Suburb'],
  ['postcode', 'Postcode'],
  ['telephoneNumber', 'Telephone Number'],
  ['region', 'Region'],
  ['aGradeTeams', 'A Grade teams'],
  ['bGradeTeams', 'B Grade teams'],
  ['cGradeTeams', 'C Grade teams'],
  ['dGradeTeams', 'D Grade teams'],
  ['feePaid', 'Fee Paid'],
]

// What the form shows of a school, or of none yet.
function shown(school: School | null): SchoolFields {
  const s = school
  return {
    name: s?.name ?? '', addressLine1: s?.addressLine1 ?? '', addressLine2: s?.addressLine2 ?? '',
    suburb: s?.suburb ?? '', postcode: s?.postcode ?? '', telephoneNumber: s?.telephoneNumber ?? '',
    region: s?.region ?? '', aGradeTeams: String(s?.aGradeTeams ?? 0), bGradeTeams: String(s?.bGradeTeams ?? 0),
    cGradeTeams: String(s?.cGradeTeams ?? 0), dGradeTeams: String(s?.dGradeTeams ?? 0), feePaid: s?.feePaid ?? '0',
  }
}

export function SchoolPage({ id }: { id: string | null }) {
  if (id === null) return <SchoolForm school={null} />
  return <Existing id={id} />
}

function Existing({ id }: { id: string }) {
  const [school] = useAsk('school', { id })
  if (school === undefined) return null
  if (!school.ok) return <Refusal words={school.refusal} />
  return <SchoolForm key={id} school={school.value} />
}

function SchoolForm({ school }: { school: School | null }) {
  const [saved, setSaved] = useState(school)
  const [refusal, setRefusal] = useState<string>()
  const [said, setSaid] = useState<string>()
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const fields = Object.fromEntries(FIELDS.map(([name]) => [name, String(form.get(name) ?? '')])) as SchoolFields
    const answer = saved === null
      ? await call('addSchool', fields)
      : await call('changeSchool', { id: saved.id, school: fields })
    if (!answer.ok) {
      setSaid(undefined)
      return setRefusal(answer.refusal)
    }
    setRefusal(undefined)
    setSaid('Saved.')
    setSaved(answer.value)
    if (saved === null) go(`/school/${answer.value.id}`)
  }
  const values = shown(saved)
  return (
    <form onSubmit={save} key={JSON.stringify(values)}>
      <h1>{saved === null ? 'A new school' : saved.name}</h1>
      <Refusal words={refusal} />
      {said && <p className="said">{said}</p>}
      {FIELDS.map(([name, label]) => (
        <label key={name}>{label} <input type="text" name={name} defaultValue={values[name]} /></label>
      ))}
      <button type="submit">Save</button>
    </form>
  )
}
