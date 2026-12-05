import LedgerGameLinks from './LedgerGameLinks'
import { normalizeAnswer } from '@/lib/ledger-answer.mjs'
import { useId, useState } from 'react'
import { genPattern, genTimetable, solveTrail } from '@/vendor/ledger/trail'
import { makeRng } from '@/vendor/ledger/rng'

function newPuzzle() {
  // Use a fresh browser seed for each case and keep the upstream solver as the answer source.
  const [seed] = crypto.getRandomValues(new Uint32Array(1))
  const rng = makeRng(seed)
  const generate = rng.int(0, 1) === 0 ? genPattern : genTimetable
  return generate(rng.int(1, 2), rng)
}

export default function LedgerPuzzle() {
  const id = useId()
  const [puzzle, setPuzzle] = useState(newPuzzle)
  const [answer, setAnswer] = useState('')
  const [feedback, setFeedback] = useState('')
  const [hint, setHint] = useState(false)
  const [solved, setSolved] = useState(false)

  function replacePuzzle() {
    setPuzzle(newPuzzle())
    setAnswer('')
    setFeedback('')
    setHint(false)
    setSolved(false)
  }

  function checkAnswer(event) {
    event.preventDefault()
    const normalized = normalizeAnswer(answer, puzzle.data.variant)
    if (normalized === null) {
      setFeedback('Enter a number to check your answer.')
      return
    }
    const correct = normalized === solveTrail(puzzle.data)
    setSolved(correct)
    setFeedback(correct ? 'Case solved!' : 'That doesn’t match the evidence. Try again.')
  }

  return (
    <section aria-labelledby={id + '-title'} className="mt-16 rounded-3xl bg-slate-900 p-8 text-slate-100 shadow-xl sm:p-5">
      <p className="font-semibold text-emerald-300">Syndicate Ledger</p>
      <h2 id={id + '-title'} className="mt-2 text-3xl font-bold">Crack the Ledger</h2>
      <p className="mt-2 text-slate-300">Solve a quick number or timetable puzzle from the game.</p>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-1">
            {puzzle.exhibits.map(({ title, lines }) => (
              <div key={title} className="rounded-xl bg-slate-800 p-4">
                <h3 className="font-semibold">{title}</h3>
                <ul className="mt-2 space-y-1 text-slate-200">
                  {lines.map((line) => <li key={line}>{line}</li>)}
                </ul>
              </div>
            ))}
          </div>
          <form onSubmit={checkAnswer} className="mt-5">
            <label htmlFor={id} className="block font-semibold">{puzzle.question}</label>
            <div className="mt-3 flex flex-wrap gap-3">
              <input id={id} value={answer} onChange={(event) => { setAnswer(event.target.value); setFeedback('') }} inputMode="numeric" autoComplete="off" maxLength={12} readOnly={solved} className="w-32 rounded-lg px-3 py-2 text-slate-900" />
              <button type="submit" disabled={solved} className="rounded-lg bg-emerald-300 px-4 py-2 font-semibold text-slate-900 disabled:opacity-60">Check answer</button>
              <button type="button" onClick={() => setHint(!hint)} aria-expanded={hint} className="rounded-lg border border-slate-400 px-4 py-2">Hint</button>
              <button type="button" onClick={replacePuzzle} className="rounded-lg border border-slate-400 px-4 py-2">New puzzle</button>
            </div>
          </form>
          {hint && <p className="mt-3 text-emerald-200">{puzzle.data.variant === 'pattern' ? 'Compare neighboring amounts. If the difference changes, try multiplying by a small number and then adding or subtracting.' : 'Add the walking time to the sign-in time. Cross out any ferry marked not sailing.'}</p>}
          <p className="mt-2 min-h-6" role="status">{feedback}</p>
      <LedgerGameLinks />
    </section>
  )
}
