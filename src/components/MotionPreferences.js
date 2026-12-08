'use client'

import { MotionConfig } from 'framer-motion'

// Isolated Client Component wrapper so App Router's RootLayout remains a Server Component
// while honoring the OS `prefers-reduced-motion` setting across all Framer Motion animations.
export default function MotionPreferences({ children }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}
