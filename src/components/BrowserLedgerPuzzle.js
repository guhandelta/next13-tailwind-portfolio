'use client'

import dynamic from 'next/dynamic'

// A browser-only boundary keeps each random case out of server rendering and hydration.
export default dynamic(() => import('./LedgerPuzzle'), { ssr: false })
