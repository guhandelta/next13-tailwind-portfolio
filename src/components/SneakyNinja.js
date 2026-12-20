'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'

const SYNDICATE_LEDGER_URL = 'https://github.com/guhandelta/Syndicate-Ledger'

const NINJA_SIZE = 88
const EDGE_PADDING = 28
const VISIBLE_DURATION_MS = 4000
const MIN_GAP_MS = 18000
const MAX_GAP_MS = 45000
const FADED_OPACITIES = [0.3, 0.4, 0.5]

function pickSporadicGap() {
  return MIN_GAP_MS + Math.floor(Math.random() * (MAX_GAP_MS - MIN_GAP_MS))
}

function pickStealthOpacity() {
  // Most appearances (~65%) are stealthy faded ninjas; the rest appear at full opacity.
  if (Math.random() < 0.65) {
    return FADED_OPACITIES[Math.floor(Math.random() * FADED_OPACITIES.length)]
  }
  return 1
}

/**
 * Five distinct sneaky entrances so the ninja never repeats the exact same move twice in a row.
 * Each preset computes a viewport-safe (x, y) anchor plus matching enter/exit keyframes.
 */
const APPEARANCE_PRESETS = [
  {
    id: 'bottom-peek',
    getPosition: (w, h) => ({
      x: Math.round(EDGE_PADDING + Math.random() * Math.max(40, w - NINJA_SIZE - EDGE_PADDING * 2)),
      y: h - NINJA_SIZE + 10,
    }),
    initial: { y: 110, opacity: 0, rotate: -6 },
    animate: { y: [110, 0, -6, 0], opacity: 1, rotate: [-6, 4, -3, 0] },
    exit: { y: 120, opacity: 0, rotate: 8, transition: { duration: 0.35, ease: 'easeIn' } },
    transition: { duration: 0.6, ease: 'easeOut' },
  },
  {
    id: 'left-peek',
    getPosition: (_w, h) => ({
      x: -10,
      y: Math.round(90 + Math.random() * Math.max(60, h - NINJA_SIZE - 180)),
    }),
    initial: { x: -110, opacity: 0, rotate: 18 },
    animate: { x: [-110, 8, 0], opacity: 1, rotate: [18, 12, 16] },
    exit: { x: -120, opacity: 0, rotate: 24, transition: { duration: 0.35, ease: 'easeIn' } },
    transition: { duration: 0.55, ease: 'easeOut' },
  },
  {
    id: 'right-peek',
    getPosition: (w, h) => ({
      x: w - NINJA_SIZE + 10,
      y: Math.round(90 + Math.random() * Math.max(60, h - NINJA_SIZE - 180)),
    }),
    initial: { x: 110, opacity: 0, rotate: -18 },
    animate: { x: [110, -8, 0], opacity: 1, rotate: [-18, -12, -16] },
    exit: { x: 120, opacity: 0, rotate: -24, transition: { duration: 0.35, ease: 'easeIn' } },
    transition: { duration: 0.55, ease: 'easeOut' },
  },
  {
    id: 'top-flip',
    getPosition: (w) => ({
      x: Math.round(EDGE_PADDING + Math.random() * Math.max(40, w - NINJA_SIZE - EDGE_PADDING * 2)),
      y: 72,
    }),
    initial: { y: -140, opacity: 0, rotate: -360, scale: 0.7 },
    animate: { y: 0, opacity: 1, rotate: 0, scale: 1 },
    exit: { y: -140, opacity: 0, rotate: 270, scale: 0.7, transition: { duration: 0.4, ease: 'easeIn' } },
    transition: { duration: 0.7, type: 'spring', bounce: 0.35 },
  },
  {
    id: 'smoke-pop',
    getPosition: (w, h) => ({
      x: Math.round(EDGE_PADDING + Math.random() * Math.max(40, w - NINJA_SIZE - EDGE_PADDING * 2)),
      y: Math.round(120 + Math.random() * Math.max(60, h - NINJA_SIZE - 220)),
    }),
    initial: { scale: 0.15, opacity: 0, rotate: -20 },
    animate: { scale: [0.15, 1.15, 0.96, 1], opacity: 1, rotate: [-20, 8, -4, 0] },
    exit: { scale: 0.1, opacity: 0, rotate: 25, transition: { duration: 0.3, ease: 'easeIn' } },
    transition: { duration: 0.5, ease: 'easeOut' },
    smoke: true,
  },
]

function pickNextPreset(previousId) {
  const candidates = APPEARANCE_PRESETS.filter((preset) => preset.id !== previousId)
  return candidates[Math.floor(Math.random() * candidates.length)]
}

function findNearestCorner(x, y, w, h) {
  const cx = x + NINJA_SIZE / 2
  const cy = y + NINJA_SIZE / 2
  const corners = [
    { x: -NINJA_SIZE * 0.6, y: -NINJA_SIZE * 0.6 },
    { x: w - NINJA_SIZE * 0.4, y: -NINJA_SIZE * 0.6 },
    { x: -NINJA_SIZE * 0.6, y: h - NINJA_SIZE * 0.4 },
    { x: w - NINJA_SIZE * 0.4, y: h - NINJA_SIZE * 0.4 },
  ]
  return corners.reduce((best, corner) => {
    const dBest = Math.hypot(best.x - cx, best.y - cy)
    const dCurr = Math.hypot(corner.x - cx, corner.y - cy)
    return dCurr < dBest ? corner : best
  })
}

function NinjaSvg({ sad, walking }) {
  return (
    <svg
      viewBox="0 0 100 110"
      width={NINJA_SIZE}
      height={NINJA_SIZE + 8}
      aria-hidden="true"
      className="drop-shadow-lg overflow-visible"
    >
      {/* Headband trailing tails */}
      <motion.path
        d={sad ? 'M 72 38 Q 84 52 80 68' : 'M 73 30 Q 90 22 96 34'}
        fill="none"
        stroke="#e11d48"
        strokeWidth="5"
        strokeLinecap="round"
        animate={sad ? { rotate: 0 } : { rotate: [-4, 6, -4] }}
        transition={{ repeat: Infinity, duration: 1.4, ease: 'easeInOut' }}
        style={{ originX: '72px', originY: '32px' }}
      />
      <motion.path
        d={sad ? 'M 70 42 Q 78 58 72 72' : 'M 72 35 Q 88 34 93 45'}
        fill="none"
        stroke="#be123c"
        strokeWidth="4"
        strokeLinecap="round"
        animate={sad ? { rotate: 0 } : { rotate: [4, -5, 4] }}
        transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
        style={{ originX: '70px', originY: '36px' }}
      />

      {/* Body / ninja tunic */}
      <path
        d="M 28 60 Q 50 54 72 60 L 76 88 Q 50 94 24 88 Z"
        fill="#1e293b"
        stroke="#0f172a"
        strokeWidth="2.5"
      />
      {/* Red sash */}
      <rect x="26" y="75" width="48" height="7" rx="3" fill="#e11d48" />

      {/* Slumped / sneaky arms */}
      {sad ? (
        <>
          <path d="M 28 64 Q 20 76 26 86" fill="none" stroke="#1e293b" strokeWidth="7" strokeLinecap="round" />
          <path d="M 72 64 Q 80 76 74 86" fill="none" stroke="#1e293b" strokeWidth="7" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M 29 64 Q 18 68 23 76" fill="none" stroke="#1e293b" strokeWidth="7" strokeLinecap="round" />
          <path d="M 71 64 Q 82 68 77 76" fill="none" stroke="#1e293b" strokeWidth="7" strokeLinecap="round" />
        </>
      )}

      {/* Feet (trudging alternate steps when walking away sadly) */}
      <motion.ellipse
        cx="39"
        cy="95"
        rx="8"
        ry="5"
        fill="#0f172a"
        animate={walking ? { y: [0, -5, 0] } : { y: 0 }}
        transition={walking ? { repeat: Infinity, duration: 0.45, ease: 'easeInOut' } : undefined}
      />
      <motion.ellipse
        cx="61"
        cy="95"
        rx="8"
        ry="5"
        fill="#0f172a"
        animate={walking ? { y: [-5, 0, -5] } : { y: 0 }}
        transition={walking ? { repeat: Infinity, duration: 0.45, ease: 'easeInOut' } : undefined}
      />

      {/* Head group: tilts downward when sad and sulking */}
      <motion.g
        animate={sad ? { y: 7, rotate: 10 } : { y: [0, -2, 0], rotate: 0 }}
        transition={
          sad
            ? { duration: 0.35, ease: 'easeOut' }
            : { repeat: Infinity, duration: 2.2, ease: 'easeInOut' }
        }
        style={{ originX: '50px', originY: '48px' }}
      >
        {/* Hood */}
        <circle cx="50" cy="36" r="24" fill="#1e293b" stroke="#0f172a" strokeWidth="2.5" />
        {/* Headband */}
        <path d="M 27 31 Q 50 25 73 31 L 74 37 Q 50 31 26 37 Z" fill="#e11d48" />
        {/* Metal headband plate */}
        <rect x="42" y="27" width="16" height="7" rx="2" fill="#cbd5e1" stroke="#475569" strokeWidth="1" />

        {/* Face opening */}
        <rect x="32" y="36" width="36" height="15" rx="7" fill="#fde68a" />

        {sad ? (
          <>
            {/* Sad downcast eyes */}
            <circle cx="42" cy="45" r="2.6" fill="#0f172a" />
            <circle cx="58" cy="45" r="2.6" fill="#0f172a" />
            {/* Glistening eye highlights */}
            <circle cx="41" cy="44" r="0.9" fill="#ffffff" />
            <circle cx="57" cy="44" r="0.9" fill="#ffffff" />
            {/* Droopy sad eyebrows */}
            <path d="M 36 41 Q 41 39 45 38" fill="none" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
            <path d="M 64 41 Q 59 39 55 38" fill="none" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
            {/* Sulking teardrop */}
            <path d="M 63 47 Q 65 51 63 53 Q 61 51 63 47 Z" fill="#38bdf8" />
          </>
        ) : (
          <>
            {/* Sneaky focused eyes */}
            <ellipse cx="42" cy="44" rx="3" ry="3.2" fill="#0f172a" />
            <ellipse cx="58" cy="44" rx="3" ry="3.2" fill="#0f172a" />
            <circle cx="43" cy="43" r="1" fill="#ffffff" />
            <circle cx="59" cy="43" r="1" fill="#ffffff" />
            {/* Determined angled eyebrows */}
            <path d="M 36 39 L 46 41" fill="none" stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M 64 39 L 54 41" fill="none" stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" />
          </>
        )}
      </motion.g>
    </svg>
  )
}

export default function SneakyNinja() {
  const reducedMotion = useReducedMotion()
  // phase: 'hidden' | 'peeking' | 'caught' | 'walking-away' | 'dismissed'
  const [phase, setPhase] = useState('hidden')
  const [preset, setPreset] = useState(APPEARANCE_PRESETS[0])
  const [position, setPosition] = useState({ x: 40, y: 200 })
  const [peekOpacity, setPeekOpacity] = useState(1)
  const [walkTarget, setWalkTarget] = useState(null)
  const [viewport, setViewport] = useState({ w: 1200, h: 800 })
  const lastPresetId = useRef(null)
  const timerRef = useRef(null)

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const scheduleAppear = useCallback(
    (delayMs) => {
      clearTimer()
      timerRef.current = setTimeout(() => {
        const w = window.innerWidth
        const h = window.innerHeight
        const next = pickNextPreset(lastPresetId.current)
        lastPresetId.current = next.id
        setViewport({ w, h })
        setPreset(next)
        setPosition(next.getPosition(w, h))
        setPeekOpacity(pickStealthOpacity())
        setPhase('peeking')
      }, delayMs)
    },
    [clearTimer]
  )

  // Initial sneaky appearance a few seconds after page load.
  useEffect(() => {
    const initialDelay = 2500 + Math.floor(Math.random() * 2000)
    scheduleAppear(initialDelay)
    return clearTimer
  }, [scheduleAppear, clearTimer])

  // Auto-hide after a fixed duration while peeking, or immediately if the user scrolls.
  useEffect(() => {
    if (phase !== 'peeking') return undefined
    const hideAndReschedule = () => {
      setPhase('hidden')
      scheduleAppear(pickSporadicGap())
    }

    clearTimer()
    timerRef.current = setTimeout(hideAndReschedule, VISIBLE_DURATION_MS)

    const startY = window.scrollY
    const onScroll = () => {
      if (Math.abs(window.scrollY - startY) > 12) {
        hideAndReschedule()
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      clearTimer()
      window.removeEventListener('scroll', onScroll)
    }
  }, [phase, clearTimer, scheduleAppear])

  const handleCatchNinja = () => {
    if (phase !== 'peeking') return
    clearTimer()
    const w = window.innerWidth
    const h = window.innerHeight
    setViewport({ w, h })
    // Keep the caught ninja comfortably inside the viewport so the sulking face & prompt are fully visible.
    setPosition((prev) => ({
      x: Math.min(Math.max(prev.x, 24), Math.max(24, w - NINJA_SIZE - 24)),
      y: Math.min(Math.max(prev.y, 120), Math.max(120, h - NINJA_SIZE - 32)),
    }))
    setPhase('caught')
  }

  const handleDecline = () => {
    clearTimer()
    const w = window.innerWidth
    const h = window.innerHeight
    setViewport({ w, h })
    setWalkTarget(findNearestCorner(position.x, position.y, w, h))
    setPhase('walking-away')
  }

  const handleAccept = () => {
    clearTimer()
    setPhase('dismissed')
  }

  if (phase === 'dismissed') return null

  // Position the speech bubble above/beside the ninja without overflowing the viewport edges.
  const bubbleWidth = 264
  const bubbleLeft = Math.min(
    Math.max(12, position.x + NINJA_SIZE / 2 - bubbleWidth / 2),
    Math.max(12, viewport.w - bubbleWidth - 12)
  )
  const showBubbleBelow = position.y < 180
  const bubbleTop = showBubbleBelow ? position.y + NINJA_SIZE + 12 : Math.max(12, position.y - 146)

  const walkingLeft = walkTarget ? walkTarget.x < position.x : false

  return (
    <div
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      data-testid="sneaky-ninja-layer"
    >
      <AnimatePresence>
        {phase === 'peeking' && (
          <motion.div
            key={`${preset.id}-${position.x}-${position.y}`}
            style={{ left: position.x, top: position.y }}
            className="pointer-events-auto fixed"
            initial={reducedMotion ? { opacity: 0 } : preset.initial}
            animate={
              reducedMotion
                ? { opacity: peekOpacity }
                : { ...preset.animate, opacity: peekOpacity }
            }
            whileHover={{ opacity: 1 }}
            exit={reducedMotion ? { opacity: 0, transition: { duration: 0.2 } } : preset.exit}
            transition={reducedMotion ? { duration: 0.2 } : preset.transition}
          >
            {preset.smoke && !reducedMotion && (
              <motion.span
                aria-hidden="true"
                className="pointer-events-none absolute -inset-3 rounded-full bg-slate-400/50 blur-md dark:bg-slate-200/30"
                initial={{ scale: 0.3, opacity: 0.9 }}
                animate={{ scale: 1.8, opacity: 0 }}
                transition={{ duration: 0.55, ease: 'easeOut' }}
              />
            )}
            <button
              type="button"
              onClick={handleCatchNinja}
              aria-label="Catch the sneaky ninja"
              data-testid="sneaky-ninja-button"
              className="group cursor-pointer rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
            >
              <NinjaSvg sad={false} walking={false} />
            </button>
          </motion.div>
        )}

        {phase === 'caught' && (
          <motion.div
            key="caught-ninja"
            style={{ left: position.x, top: position.y }}
            className="pointer-events-auto fixed"
            initial={{ scale: 0.95 }}
            animate={{ scale: 1 }}
            exit={{ opacity: 0 }}
          >
            <div data-testid="sad-ninja" aria-label="Sad sulking ninja">
              <NinjaSvg sad walking={false} />
            </div>
          </motion.div>
        )}

        {phase === 'walking-away' && walkTarget && (
          <motion.div
            key="walking-ninja"
            className="pointer-events-none fixed"
            data-testid="walking-ninja"
            initial={{ left: position.x, top: position.y, opacity: 1, scale: 1 }}
            animate={{
              left: walkTarget.x,
              top: walkTarget.y,
              opacity: [1, 1, 0],
              scale: [1, 0.95, 0.7],
            }}
            transition={{
              duration: reducedMotion ? 0.3 : 2.1,
              ease: 'easeInOut',
              times: [0, 0.8, 1],
            }}
            onAnimationComplete={() => setPhase('dismissed')}
          >
            <motion.div
              animate={reducedMotion ? undefined : { y: [0, -6, 0, -6, 0], rotate: walkingLeft ? -6 : 6 }}
              transition={reducedMotion ? undefined : { repeat: Infinity, duration: 0.55, ease: 'easeInOut' }}
              style={{ scaleX: walkingLeft ? -1 : 1 }}
            >
              <NinjaSvg sad walking />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {phase === 'caught' && (
          <motion.div
            key="ninja-prompt"
            role="dialog"
            aria-modal="false"
            aria-labelledby="ninja-prompt-text"
            style={{ left: bubbleLeft, top: bubbleTop, width: bubbleWidth }}
            className="pointer-events-auto fixed rounded-2xl border border-dark/20 bg-light p-4 text-dark shadow-2xl dark:border-light/20 dark:bg-slate-900 dark:text-light"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.85, y: 8 }}
            animate={reducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.18 } }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          >
            <p id="ninja-prompt-text" className="text-sm font-semibold leading-snug">
              Ok, you&apos;ve got me, would you help me solve a crime?
            </p>
            <div className="mt-3 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={handleDecline}
                className="rounded-lg border border-current/30 px-3 py-1.5 text-xs font-semibold hover:bg-dark/5 dark:hover:bg-light/10"
              >
                No
              </button>
              <a
                href={SYNDICATE_LEDGER_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleAccept}
                className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 dark:bg-primaryDark dark:text-dark"
              >
                Yes
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
