const gameUrl = 'https://syndicate-ledger.vercel.app/'
const mirrorUrl = 'https://guhandelta.github.io/Syndicate-Ledger/#/town'

export default function LedgerGameLinks() {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-4">
      <a href={gameUrl} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-current px-4 py-2 font-semibold">
        Play the full game on Vercel ↗
      </a>
      <a href={mirrorUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
        Play on GitHub Pages ↗
      </a>
    </div>
  )
}
