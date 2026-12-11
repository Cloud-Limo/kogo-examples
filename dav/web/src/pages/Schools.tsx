// The list of schools, by name, as the 2008 document lays it out. A
// school's name opens its page.
import { useAsk } from '../api/call'
import { Refusal } from '../App'
import { Link } from '../route'

export function Schools() {
  const [schools] = useAsk('schools', {})
  if (schools === undefined) return null
  if (!schools.ok) return <Refusal words={schools.refusal} />
  return (
    <>
      <h1>Schools</h1>
      <table>
        <thead>
          <tr>
            <th>Name</th><th>Region</th><th>Telephone Number</th>
            <th>A teams</th><th>B teams</th><th>C teams</th><th>D teams</th><th>Fee</th>
          </tr>
        </thead>
        <tbody>
          {schools.value.map(s => (
            <tr key={s.id}>
              <td><Link href={`/school/${s.id}`}>{s.name}</Link></td>
              <td>{s.region}</td>
              <td>{s.telephoneNumber}</td>
              <td>{s.aGradeTeams}</td><td>{s.bGradeTeams}</td><td>{s.cGradeTeams}</td><td>{s.dGradeTeams}</td>
              <td>${s.feePaid}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}
