// App Router Server Component: exports static metadata and prerenders the YouTube catalog snapshot
// so `/videos` renders immediately while VideosView refreshes live uploads in the background.
import snapshot from '@/data/youtube-channel.json'
import { publicChannelUrl } from '@/lib/youtube-public.mjs'
import VideosView from './VideosView'

export const metadata = {
  title: "Videos | Guhaprasaanth Nandagopal",
  description: "Recent videos and playlists.",
}

const initialData = {
  items: snapshot.items,
  playlists: snapshot.playlists.map(({ id, title }) => ({ id, title })),
  channelUrl: publicChannelUrl,
}

const initialPlaylists = Object.fromEntries(
  snapshot.playlists.map(({ id, items }) => [id, items])
)

export default function Page() {
  return <VideosView initialData={initialData} initialPlaylists={initialPlaylists} />
}
