// Signing in: one call. Nothing is checked before it; the server's
// refusal is shown.
import { useState, type FormEvent } from 'react'
import { call } from '../api/call'
import { Refusal } from '../App'

export function SignIn({ signedIn }: { signedIn: () => void }) {
  const [refusal, setRefusal] = useState<string>()
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const answer = await call('signIn', { email: String(form.get('email')), password: String(form.get('password')) })
    if (answer.ok) signedIn()
    else setRefusal(answer.refusal)
  }
  return (
    <form onSubmit={submit}>
      <h1>Sign in</h1>
      <Refusal words={refusal} />
      <label>Email <input type="text" name="email" /></label>
      <label>Password <input type="password" name="password" /></label>
      <button type="submit">Sign in</button>
    </form>
  )
}
