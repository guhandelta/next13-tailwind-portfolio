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
        <LedgerPuzzle />
      </Layout>
    </main>
  )
}
