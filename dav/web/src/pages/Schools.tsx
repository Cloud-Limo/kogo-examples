// The list of schools, by name or by nickname, as the 2008 document
// lays it out, and a box that finds a school by its nickname as it is
// typed. A school's name or nickname opens its page.
import { useState } from 'react'
import type { SchoolOrder } from '../api/dav'
import { useAsk } from '../api/call'
import { Refusal } from '../App'
import { Link } from '../route'

export function Schools() {
  const [by, setBy] = useState<SchoolOrder>('Name')
  const [schools] = useAsk('schools', { by })
  const sort = (order: SchoolOrder) => (
    <button type="button" aria-pressed={by === order} onClick={() => setBy(order)}>{order}</button>
  )
  return (
    <>
      <h1>Schools</h1>
      <Find />
      {schools && !schools.ok && <Refusal words={schools.refusal} />}
      {schools?.ok && (
        <table>
          <thead>
            <tr>
              <th>{sort('Nickname')}</th><th>{sort('Name')}</th><th>Region</th><th>Telephone Number</th>
              <th>A teams</th><th>B teams</th><th>C teams</th><th>D teams</th><th>Fee</th>
            </tr>
          </thead>
          <tbody>
            {schools.value.map(s => (
              <tr key={s.id}>
                <td><Link href={`/school/${s.id}`}>{s.nickname}</Link></td>
                <td><Link href={`/school/${s.id}`}>{s.name}</Link></td>
                <td>{s.region}</td>
                <td>{s.telephoneNumber}</td>
                <td>{s.aGradeTeams}</td><td>{s.bGradeTeams}</td><td>{s.cGradeTeams}</td><td>{s.dGradeTeams}</td>
                <td>${s.feePaid}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  )
}

// The schools whose nickname starts with what is typed, under the box,
// each opening its page.
function Find() {
  const [text, setText] = useState('')
  const [found] = useAsk('findSchools', { text })
  return (
    <>
      <label>Find by nickname <input type="search" value={text} onChange={e => setText(e.currentTarget.value)} /></label>
      {found && !found.ok && <Refusal words={found.refusal} />}
      {found?.ok && found.value.length > 0 && (
        <ul className="found">
          {found.value.map(s => (
            <li key={s.id}><Link href={`/school/${s.id}`}>{s.nickname}</Link> {s.name}</li>
          ))}
        </ul>
      )}
    </>
  )
}
