'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Layout from '@/components/Layout'

const button = 'rounded-lg border border-current px-4 py-2 font-semibold'

async function loadVideos({ playlist, page } = {}, signal) {
  const params = new URLSearchParams()
  if (playlist) params.set('playlist', playlist)
  if (page) params.set('page', page)
  const response = await fetch(`/api/videos?${params}`, { signal: AbortSignal.any([signal, AbortSignal.timeout(12000)]) })
  const data = await response.json()
  if (!response.ok) throw new Error(data.error || 'Videos are temporarily unavailable.')
  return data
}

function VideoCard({ video, featured }) {
  return (
    <a href={`https://www.youtube.com/watch?v=${encodeURIComponent(video.id)}`} target="_blank" rel="noopener noreferrer" className="project-card focus-visible:outline focus-visible:outline-2">
      <div className="relative aspect-video bg-slate-800">
        <Image unoptimized src={video.thumbnail || `https://i.ytimg.com/vi/${encodeURIComponent(video.id)}/hqdefault.jpg`} alt="" fill sizes={featured ? '100vw' : '33vw'} loading={featured ? 'eager' : 'lazy'} className="object-cover" />
      </div>
      <div className="p-4">
        {featured && <p className="mb-2 text-sm font-semibold text-indigo-700 dark:text-indigo-300">Latest upload</p>}
        <h2 className={featured ? 'text-3xl font-bold sm:text-xl' : 'font-semibold'}>{video.title}</h2>
        <p className="mt-2 text-sm">Watch on YouTube ↗</p>
      </div>
    </a>
  )
}

function PlaylistDialog({ playlist, initialItems, close }) {
  const dialog = useRef(null)
  const [result, setResult] = useState(() => (initialItems ? { items: initialItems } : null))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const request = useRef(null)

  async function fetchPage(page, { background = false } = {}) {
    request.current?.abort()
    const controller = new AbortController()
    request.current = controller
    if (!background) setBusy(true)
    setError('')
    try {
      const data = await loadVideos({ playlist: playlist.id, page }, controller.signal)
      if (!controller.signal.aborted) {
        setResult((previous) => {
          const next = { ...data, items: page ? [...previous.items, ...data.items] : data.items }
          return JSON.stringify(previous) === JSON.stringify(next) ? previous : next
        })
      }
    } catch (error) {
      if (!controller.signal.aborted) setError(error.message)
    } finally {
      if (!controller.signal.aborted && !background) setBusy(false)
    }
  }

  useEffect(() => {
    const modal = dialog.current
    if (!modal.open) modal.showModal()
    const start = setTimeout(() => fetchPage(undefined, { background: Boolean(initialItems) }), 0)
    return () => { clearTimeout(start); request.current?.abort() }
    // The dialog is remounted for each playlist.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <dialog ref={dialog} aria-labelledby="playlist-title" onClose={close} className="playlist-dialog rounded-2xl bg-light p-6 text-dark dark:bg-dark dark:text-light">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 id="playlist-title" className="text-2xl font-bold">{playlist.title}</h2>
        <form method="dialog"><button className={button}>Close</button></form>
      </div>
      {busy && <p role="status">Loading playlist…</p>}
      {error && <p role="status">{error} <button className="underline" onClick={() => fetchPage(result?.nextPageToken)}>Retry</button></p>}
      {result && !result.items.length && <p>No available videos in this playlist.</p>}
      <div className="playlist-fan grid grid-cols-3 gap-4 lg:grid-cols-2 sm:grid-cols-1">
        {result?.items.map((video, index) => <VideoCard key={`${video.id}-${index}`} video={video} />)}
      </div>
      {result?.nextPageToken && <button className={`${button} mt-5`} disabled={busy} onClick={() => fetchPage(result.nextPageToken)}>More videos</button>}
    </dialog>
  )
}

export default function Videos({ initialData = null, initialPlaylists = {} }) {
  const [result, setResult] = useState(initialData)
  const [selected, setSelected] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const request = useRef(null)

  async function fetchPage(page, { background = false } = {}) {
    request.current?.abort()
    const controller = new AbortController()
    request.current = controller
    if (!background) setBusy(true)
    setError('')
    try {
      const data = await loadVideos({ page }, controller.signal)
      if (!controller.signal.aborted) {
        setResult((previous) => {
          const next = page ? { ...previous, items: [...previous.items, ...data.items], nextPageToken: data.nextPageToken } : data
          return JSON.stringify(previous) === JSON.stringify(next) ? previous : next
        })
      }
    } catch (error) {
      if (!controller.signal.aborted) setError(error.message)
    } finally {
      if (!controller.signal.aborted && !background) setBusy(false)
    }
  }

  useEffect(() => {
    const start = setTimeout(() => fetchPage(undefined, { background: Boolean(initialData) }), 0)
    return () => { clearTimeout(start); request.current?.abort() }
    // Run once on mount to silently refresh the static snapshot in the background.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const [featured, ...remaining] = result?.items || []
  return (
    <main className="text-dark dark:text-light">
      <Layout className="!py-12">
        <h1 className="mb-8 text-5xl font-bold">Videos</h1>
        {featured && <VideoCard video={featured} featured />}
        {remaining.length > 0 && <section className="mt-10"><h2 className="mb-4 text-2xl font-bold">More uploads</h2><div className="grid grid-cols-3 gap-5 lg:grid-cols-2 sm:grid-cols-1">{remaining.map((video) => <VideoCard key={video.id} video={video} />)}</div></section>}
        {busy && <p className="mt-4" role="status">Loading videos…</p>}
        {error && <p className="mt-4" role="status">{error} <button className="underline" onClick={() => fetchPage(result?.nextPageToken)}>Retry</button></p>}
        {result?.nextPageToken && <button className={`${button} mt-5`} disabled={busy} onClick={() => fetchPage(result.nextPageToken)}>More videos</button>}
        {result && !featured && !result.nextPageToken && <p>No videos are available here yet.</p>}
        {result?.playlists?.length > 0 && <section className="mt-10"><h2 className="mb-4 text-2xl font-bold">Playlists</h2><ul className="flex flex-wrap gap-3">{result.playlists.map((playlist) => <li key={playlist.id}><button className={button} aria-haspopup="dialog" onClick={() => setSelected(playlist)}>{playlist.title}</button></li>)}</ul></section>}
        {result?.channelUrl && <a className="mt-8 inline-block underline" href={result.channelUrl} target="_blank" rel="noopener noreferrer">Visit the YouTube channel ↗</a>}
        {selected && <PlaylistDialog key={selected.id} playlist={selected} initialItems={initialPlaylists[selected.id]} close={() => setSelected(null)} />}
      </Layout>
    </main>
  )
}
