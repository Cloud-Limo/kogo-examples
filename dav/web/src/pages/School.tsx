// A school's one page, which shows it and changes it, or adds a new
// one. Each field is sent as typed; the server reads it, and its
// refusal is shown under the box it names. The nickname's box and the
// date fee paid's ask their readers as the secretary leaves each, so a
// clash or a day that is none is told then.
import { Fragment, useState, type FocusEvent, type FormEvent } from 'react'
import type { School, SchoolFields } from '../api/dav'
import { call, useAsk, type Answer } from '../api/call'
import { go } from '../route'
import { Refusal } from '../App'

// The fields, in the 2008 document's order.
const FIELDS: [keyof SchoolFields, string][] = [
  ['nickname', 'Nickname'],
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
  ['dateFeePaid', 'Date Fee Paid'],
]

// The boxes told as the secretary leaves them, each by the reader the
// save reads it with, given what the box holds and the school's id.
type Reader = (text: string, id: string | null) => Promise<Answer<{ refusal: string | null }>>
const READERS: Partial<Record<keyof SchoolFields, Reader>> = {
  nickname: (nickname, id) => call('readNickname', { id, nickname }),
  dateFeePaid: text => call('readDateFeePaid', { text }),
}

// What the form shows of a school, or of none yet.
function shown(school: School | null): SchoolFields {
  const s = school
  return {
    nickname: s?.nickname ?? '', name: s?.name ?? '', addressLine1: s?.addressLine1 ?? '', addressLine2: s?.addressLine2 ?? '',
    suburb: s?.suburb ?? '', postcode: s?.postcode ?? '', telephoneNumber: s?.telephoneNumber ?? '',
    region: s?.region ?? '', aGradeTeams: String(s?.aGradeTeams ?? 0), bGradeTeams: String(s?.bGradeTeams ?? 0),
    cGradeTeams: String(s?.cGradeTeams ?? 0), dGradeTeams: String(s?.dGradeTeams ?? 0), feePaid: s?.feePaid ?? '0',
    dateFeePaid: s?.dateFeePaid ?? '',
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
  // What the server said of each box, by its key, and of none, by ''.
  const [told, setTold] = useState<Record<string, string>>({})
  const [said, setSaid] = useState<string>()
  // changeSchool's input holds the fields under school, so its
  // refusal names a box as school.<key>.
  const at = saved === null ? '' : 'school.'
  const forget = (key: string) => setTold(({ [key]: _, ...rest }) => rest)
  // A box's reader, asked as the secretary leaves it. Its words show
  // while the box still holds what was read.
  async function left(name: keyof SchoolFields, read: Reader, e: FocusEvent<HTMLInputElement>) {
    const box = e.currentTarget
    const text = box.value
    const answer = await read(text, saved?.id ?? null)
    if (box.value !== text) return
    const words = answer.ok ? answer.value.refusal : answer.refusal
    if (words === null) forget(name)
    else setTold(t => ({ ...t, [name]: words }))
  }
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const fields = Object.fromEntries(FIELDS.map(([name]) => [name, String(form.get(name) ?? '')])) as SchoolFields
    const answer = saved === null
      ? await call('addSchool', fields)
      : await call('changeSchool', { id: saved.id, school: fields })
    if (!answer.ok) {
      setSaid(undefined)
      return setTold({ [answer.field?.slice(at.length) ?? '']: answer.refusal })
    }
    setTold({})
    setSaid('Saved.')
    setSaved(answer.value)
    if (saved === null) go(`/school/${answer.value.id}`)
  }
  const values = shown(saved)
  return (
    <form onSubmit={save} key={JSON.stringify(values)}>
      <h1>{saved === null ? 'A new school' : saved.name}</h1>
      <Refusal words={told['']} />
      {said && <p className="said">{said}</p>}
      {FIELDS.map(([name, label]) => {
        const read = READERS[name]
        return (
          <Fragment key={name}>
            <label>
              {label}{' '}
              <input type="text" name={name} defaultValue={values[name]} onInput={() => forget(name)}
                onBlur={read && (e => left(name, read, e))} />
            </label>
            <Refusal words={told[name]} />
          </Fragment>
        )
      })}
      <button type="submit">Save</button>
    </form>
  )
}
