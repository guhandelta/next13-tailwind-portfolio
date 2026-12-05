import { createYouTube } from '@/lib/youtube.mjs'
import { mergeUploads, publicChannelId, publicChannelUrl, publicUploads } from '@/lib/youtube-public.mjs'
import snapshot from '@/data/youtube-channel.json'

function cached(result, channelUrl) {
  return Response.json({ ...result, channelUrl }, {
    headers: { 'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=1800' },
  })
}

async function publicCatalog(playlist) {
  if (playlist) {
    const match = snapshot.playlists.find(({ id }) => id === playlist)
    return match
      ? cached({ items: match.items }, publicChannelUrl)
      : Response.json({ error: 'Playlist not found' }, { status: 404 })
  }

  // Keep the last verified catalog available during a temporary YouTube outage.
  const uploads = await publicUploads().catch(() => [])
  return cached({
    items: mergeUploads(uploads, snapshot.items),
    playlists: snapshot.playlists.map(({ id, title }) => ({ id, title })),
  }, publicChannelUrl)
}

export async function GET(request) {
  const env = process.env
  const portfolioChannel = env.YOUTUBE_CHANNEL_ID
    ? env.YOUTUBE_CHANNEL_ID === publicChannelId
    : !env.YOUTUBE_CHANNEL_HANDLE || env.YOUTUBE_CHANNEL_HANDLE.replace(/^@/, '').toLowerCase() === 'guhandelta'
  const youtubeEnv = !env.YOUTUBE_CHANNEL_ID && !env.YOUTUBE_CHANNEL_HANDLE
    ? { ...env, YOUTUBE_CHANNEL_ID: publicChannelId }
    : env
  const { channelUrl, configured, getChannel, getPlaylist } = createYouTube(youtubeEnv)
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
  if (!configured) {
    if (portfolioChannel && !page) return publicCatalog(playlist)
    return Response.json({ items: [], playlists: [], channelUrl })
  }

  try {
    const result = playlist ? await getPlaylist(playlist, page) : await getChannel(page)
    if (!result) return Response.json({ error: 'Playlist not found' }, { status: 404 })
    // Shared caching limits quota use and lets recently cached uploads survive a refresh.
    return cached(result, channelUrl)
  } catch {
    if (portfolioChannel && !page) return publicCatalog(playlist)
    return Response.json({ error: 'YouTube is temporarily unavailable.', channelUrl }, { status: 502 })
  }
}
