// The one calling layer: every call to the server goes through it
// (doc/way.md, Front end). A call is a POST of JSON to the operation's
// name under /api, typed by dav.ts, which kogo ts writes from the
// list. It ends one of three ways: an answer; a refusal, whose words
// the page shows; or a failure that is not the page's, which goes to
// the one place App.tsx wires and leaves the page as it was.
import { useEffect, useState } from 'react'
import type { Dav, Outcome } from './dav'

export type Name = keyof Dav
export type Input<N extends Name> = Dav[N]['input']
export type Value<N extends Name> = Dav[N]['value']

// What a call answered: its value, or the server's refusal in words,
// with the key of the box it is about, or null.
export type Answer<T> = { ok: true; value: T } | { ok: false; refusal: string; field: string | null }

let tell = (failure: string) => console.error(failure)

// Where a failure goes: wired once, by App.tsx.
export function onFailure(told: (failure: string) => void) {
  tell = told
}

// A failure is told, and its promise never settles: the page that
// made the call catches nothing, and stays as it was.
function failed<T>(failure: string): Promise<T> {
  tell(failure)
  return new Promise<T>(() => {})
}

// Makes the call once.
export async function call<N extends Name>(name: N, input: Input<N>): Promise<Answer<Value<N>>> {
  let outcome: Outcome<Value<N>>
  try {
    const response = await fetch(`/api/${name}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    })
    if (response.status !== 200) return failed(`${name}: ${response.status} ${await response.text()}`)
    outcome = await response.json()
  } catch {
    return failed(`${name}: no answer the page could read`)
  }
  return outcome.type === 'ok' ? { ok: true, value: outcome.value } : { ok: false, refusal: outcome.message, field: outcome.field }
}

// Asks again whenever its input changes, and when again() is called
// after a write: only for what is harmless to repeat. The answer is
// undefined until the server gives one for this input.
export function useAsk<N extends Name>(name: N, input: Input<N>): [Answer<Value<N>> | undefined, () => void] {
  const key = JSON.stringify(input)
  const [round, setRound] = useState(0)
  const [got, setGot] = useState<{ key: string; answer: Answer<Value<N>> }>()
  useEffect(() => {
    let wanted = true
    call(name, JSON.parse(key)).then(answer => wanted && setGot({ key, answer }))
    return () => {
      wanted = false
    }
  }, [name, key, round])
  return [got?.key === key ? got.answer : undefined, () => setRound(n => n + 1)]
}
