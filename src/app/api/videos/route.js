import { createYouTube } from '@/lib/youtube.mjs'

export async function GET(request) {
  const { channelUrl, configured, getChannel, getPlaylist } = createYouTube(process.env)
  const { searchParams } = new URL(request.url)
  const playlists = searchParams.getAll('playlist')
  const pages = searchParams.getAll('page')
  const [playlist] = playlists
  const [page] = pages

  // The old API rejected repeated query values. Keep that behavior after switching to URLSearchParams.
  if (playlists.length > 1 || pages.length > 1 ||
      (playlist !== undefined && !/^[\w-]{1,100}$/.test(playlist)) ||
      (page !== undefined && !/^[\w=-]{1,500}$/.test(page))) {
    return Response.json({ error: 'Invalid video request' }, { status: 400 })
  }
  if (!configured) return Response.json({ items: [], playlists: [], channelUrl })

  try {
    const result = playlist ? await getPlaylist(playlist, page) : await getChannel(page)
    if (!result) return Response.json({ error: 'Playlist not found' }, { status: 404 })
    // Shared caching limits quota use and lets recently cached uploads survive a refresh.
    return Response.json({ ...result, channelUrl }, {
      headers: { 'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=1800' },
    })
  } catch {
    return Response.json({ error: 'YouTube is temporarily unavailable.', channelUrl }, { status: 502 })
  }
}
