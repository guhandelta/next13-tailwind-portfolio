import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizeAnswer } from '../../src/lib/ledger-answer.mjs'
import { makeRng } from '../../src/vendor/ledger/rng.mjs'
import { genPattern, genTimetable, solveTrail } from '../../src/vendor/ledger/trail.mjs'

test('accepts numeric answers and preserves four-digit ferry codes', () => {
  // Mobile keyboards can omit the colon, while desktop users may type a clock time.
  assert.equal(normalizeAnswer(' 123 ', 'pattern'), '123')
  assert.equal(normalizeAnswer('7:05', 'timetable'), '0705')
  assert.equal(normalizeAnswer('0705', 'timetable'), '0705')
  assert.equal(normalizeAnswer('07:05', 'pattern'), null)
  assert.equal(normalizeAnswer(' ', 'timetable'), null)
  assert.equal(normalizeAnswer('7:5', 'timetable'), null)
})

test('the two upstream generators produce reproducible, solvable cases', () => {
  // Sample the levels the portfolio shows to catch incompatible engine updates.
  for (const generator of [genPattern, genTimetable]) {
    for (const level of [1, 2]) {
      for (let seed = 0; seed < 500; seed++) {
        const puzzle = generator(level, makeRng(seed))
        assert.deepEqual(puzzle, generator(level, makeRng(seed)))
        assert.match(solveTrail(puzzle.data), /^\d+$/)
      }
    }
  }
})
