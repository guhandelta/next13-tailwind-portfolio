// A factory lets unit tests exercise channel settings with controlled API responses.
export function createYouTube(env, fetchApi = fetch) {
  const channelId = env.YOUTUBE_CHANNEL_ID || ''
  const channelHandle = (env.YOUTUBE_CHANNEL_HANDLE || '').replace(/^@/, '')
  const channelUrl = channelId
    ? `https://www.youtube.com/channel/${encodeURIComponent(channelId)}`
    : channelHandle ? `https://www.youtube.com/@${encodeURIComponent(channelHandle)}` : null
  const configured = Boolean(env.YOUTUBE_API_KEY && channelUrl)

  // Requests stay on the server so the API key is never sent to a visitor.
  async function request(resource, parameters) {
    const url = new URL(`https://www.googleapis.com/youtube/v3/${resource}`)
    url.search = new URLSearchParams({ ...parameters, key: env.YOUTUBE_API_KEY })
    const response = await fetchApi(url, { signal: AbortSignal.timeout(4500) })
    if (!response.ok) throw new Error(`YouTube returned ${response.status}`)
    return response.json()
  }

  async function videos(playlistId, pageToken) {
    const data = await request('playlistItems', {
      part: 'snippet,contentDetails,status', playlistId, maxResults: '50',
      ...(pageToken ? { pageToken } : {}),
    })
    return {
      nextPageToken: data.nextPageToken || null,
      items: (data.items || []).flatMap(({ snippet, contentDetails, status }) => {
        const id = contentDetails?.videoId
        if (!id || !snippet?.thumbnails || !['public', 'unlisted'].includes(status?.privacyStatus)) return []
        const { maxres, standard, high, medium, default: small } = snippet.thumbnails
        const thumbnail = (maxres || standard || high || medium || small)?.url
        return [{ id, title: snippet.title, thumbnail: thumbnail || null, published: contentDetails.videoPublishedAt || snippet.publishedAt }]
      }),
    }
  }

  async function getChannel(pageToken) {
    const { items } = await request('channels', {
      part: 'contentDetails',
      ...(channelId ? { id: channelId } : { forHandle: channelHandle }),
    })
    const channel = items?.[0]
    const uploads = channel?.contentDetails?.relatedPlaylists?.uploads
    if (!uploads) throw new Error('YouTube channel not found')

    const result = await videos(uploads, pageToken)
    result.items.sort((a, b) => Date.parse(b.published) - Date.parse(a.published))
    if (pageToken) return result

    const playlists = []
    let nextPageToken
    do {
      const data = await request('playlists', {
        part: 'snippet', channelId: channel.id, maxResults: '50',
        ...(nextPageToken ? { pageToken: nextPageToken } : {}),
      })
      for (const { id, snippet } of data.items || []) playlists.push({ id, title: snippet.title })
      nextPageToken = data.nextPageToken
    } while (nextPageToken)

    return { ...result, playlists }
  }

  async function getPlaylist(id, pageToken) {
    const { items } = await request('playlists', { part: 'snippet', id })
    const owner = items?.[0]?.snippet?.channelId
    // Limit the endpoint to playlists owned by the configured channel.
    if (!owner) return null
    if (channelId && owner !== channelId) return null
    if (!channelId) {
      const channel = await request('channels', { part: 'id', forHandle: channelHandle })
      if (channel.items?.[0]?.id !== owner) return null
    }
    return videos(id, pageToken)
  }

  return { channelUrl, configured, getChannel, getPlaylist }
}
