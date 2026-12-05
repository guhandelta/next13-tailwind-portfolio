import { notFound } from 'next/navigation'
import { connection } from 'next/server'
import Layout from '@/components/Layout'
import LedgerPuzzle from '@/components/BrowserLedgerPuzzle'

export const metadata = {
  title: 'Syndicate Ledger | Guhaprasaanth Nandagopal',
  robots: { index: false, follow: false },
}

export default async function LedgerRoom() {
  // Read the deployment flag per request so the same build can run with the room open or closed.
  await connection()
  if (process.env.LEDGER_ROOM_ENABLED !== 'true') notFound()

  return (
    <main className="text-dark dark:text-light">
      <Layout>
        <h1 className="text-4xl font-bold">Syndicate Ledger</h1>
        <a className="mt-5 inline-block underline" href="https://syndicate-ledger.vercel.app/#/t" target="_blank" rel="noopener noreferrer">Open the full game on Syndicate Ledger ↗</a>
        <LedgerPuzzle />
      </Layout>
    </main>
  )
}
