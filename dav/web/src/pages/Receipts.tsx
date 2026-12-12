// The report of fee receipts: the sum the server gives for each day on
// which a fee was paid, or each week or month.
import { useState } from 'react'
import type { ReceiptPeriod } from '../api/dav'
import { useAsk } from '../api/call'
import { Refusal } from '../App'

export function Receipts() {
  const [by, setBy] = useState<ReceiptPeriod>('Day')
  const [receipts] = useAsk('receipts', { by })
  const period = (p: ReceiptPeriod) => (
    <button type="button" aria-pressed={by === p} onClick={() => setBy(p)}>By {p.toLowerCase()}</button>
  )
  return (
    <>
      <h1>Fee receipts</h1>
      <p>{period('Day')} {period('Week')} {period('Month')}</p>
      {receipts && !receipts.ok && <Refusal words={receipts.refusal} />}
      {receipts?.ok && (
        <table>
          <thead>
            <tr><th>{by}</th><th>Fees paid</th></tr>
          </thead>
          <tbody>
            {receipts.value.map(r => (
              <tr key={r.period}><td>{r.period}</td><td>${r.total}</td></tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  )
}
