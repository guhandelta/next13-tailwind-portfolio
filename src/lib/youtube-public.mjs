import { parseStringPromise } from 'xml2js'

export const publicChannelId = 'UC59rNuAbYgOS-IWkQz3tw1g'
export const publicChannelUrl = 'https://www.youtube.com/@guhandelta'

// The public Atom feed keeps uploads fresh without exposing or requiring an API key.
export async function publicUploads(fetchApi = fetch) {
  const url = new URL('https://www.youtube.com/feeds/videos.xml')
  url.searchParams.set('channel_id', publicChannelId)
  const response = await fetchApi(url, { signal: AbortSignal.timeout(3500) })
  if (!response.ok) throw new Error(`YouTube feed returned ${response.status}`)
  const { feed } = await parseStringPromise(await response.text())
  return (feed?.entry || []).flatMap((entry) => {
    const id = entry['yt:videoId']?.[0]
    const title = entry.title?.[0]
    const published = entry.published?.[0]
    return id && title && published && Number.isFinite(Date.parse(published))
      ? [{ id, title, published }]
      : []
  })
}

export function mergeUploads(live, saved) {
  const byId = new Map(saved.map((video) => [video.id, video]))
  for (const video of live) byId.set(video.id, video)
  return [...byId.values()].sort((a, b) => Date.parse(b.published) - Date.parse(a.published))
}
