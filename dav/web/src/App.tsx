// The layout, the routes, and the one place a failure is told. A
// stranger sees the sign-in, whatever the path.
import { useEffect, useState } from 'react'
import { call, onFailure, useAsk } from './api/call'
import { Link, go, useLocation } from './route'
import { SignIn } from './pages/SignIn'
import { Schools } from './pages/Schools'
import { SchoolPage } from './pages/School'
import { Receipts } from './pages/Receipts'

export function App() {
  const path = useLocation().pathname
  const [me, again] = useAsk('me', {})
  const [failure, setFailure] = useState<string>()
  useEffect(() => onFailure(setFailure), [])
  if (me === undefined) return null
  const secretary = me.ok ? me.value : null
  async function signOut() {
    await call('signOut', {})
    again()
    go('/')
  }
  let page
  if (secretary === null) page = <SignIn signedIn={again} />
  else if (path === '/school/new') page = <SchoolPage id={null} />
  else if (path.startsWith('/school/')) page = <SchoolPage id={path.slice('/school/'.length)} />
  else if (path === '/receipts') page = <Receipts />
  else page = <Schools />
  return (
    <>
      <nav>
        <strong>DAV schools' competition</strong>
        {secretary && (
          <>
            {' · '}<Link href="/">Schools</Link>
            {' · '}<Link href="/school/new">Add a school</Link>
            {' · '}<Link href="/receipts">Fee receipts</Link>
            {' · '}{secretary.email} <button onClick={signOut}>Sign out</button>
          </>
        )}
      </nav>
      {failure && <p className="failure">Something went wrong, and it is not you: {failure}. Reload the page to try again.</p>}
      <main>{page}</main>
    </>
  )
}

// A refusal, as every page shows one.
export function Refusal({ words }: { words: string | undefined }) {
  return words ? <p className="refusal">{words}</p> : null
}
