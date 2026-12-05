import test from 'node:test'
import assert from 'node:assert/strict'

import { createYouTube } from '../../src/lib/youtube.mjs'

function configure({ id, handle, key } = {}, fetchApi) {
  return createYouTube({ YOUTUBE_CHANNEL_ID: id, YOUTUBE_CHANNEL_HANDLE: handle, YOUTUBE_API_KEY: key }, fetchApi)
}

const video = (id, date, thumbnails, status = 'public') => ({
  snippet: { title: id, publishedAt: date, thumbnails },
  contentDetails: { videoId: id },
  status: { privacyStatus: status },
})

function mockYouTube(respond) {
  return async (url) => {
    assert.equal(url.origin, 'https://www.googleapis.com')
    assert.equal(url.searchParams.get('key'), 'test-key')
    const data = respond(url.pathname.split('/').at(-1), url.searchParams)
    return typeof data === 'number'
      ? new Response(null, { status: data })
      : Response.json(data)
  }
}

test('accepts either channel setting and detects missing connection details', async (t) => {
  // This covers a fresh checkout and both supported ways to identify a channel.
  const missing = configure()
  assert.equal(missing.channelUrl, null)
  assert.equal(missing.configured, false)
  const byHandle = configure({ handle: '@my-channel', key: 'test-key' })
  assert.equal(byHandle.channelUrl, 'https://www.youtube.com/@my-channel')
  assert.equal(byHandle.configured, true)
  const byId = configure({ id: 'UC123' })
  assert.equal(byId.channelUrl, 'https://www.youtube.com/channel/UC123')
  assert.equal(byId.configured, false)
})

test('orders uploads, skips unavailable items, and walks playlist pages', async (t) => {
  // YouTube can return unavailable videos and multiple pages within one channel.
  const youtube = configure({ id: 'UC123', key: 'test-key' }, mockYouTube((resource, query) => {
    if (resource === 'channels') return { items: [{ id: 'UC123', contentDetails: { relatedPlaylists: { uploads: 'UU123' } } }] }
    if (resource === 'playlists') return query.has('pageToken') ? {} : {
      items: [{ id: 'PL1', snippet: { title: 'Series' } }], nextPageToken: 'more',
    }
    assert.equal(query.get('playlistId'), 'UU123')
    if (query.has('pageToken')) return {}
    return {
      nextPageToken: 'next',
      items: [
        video('older', '2025-01-01', { default: { url: 'small' } }),
        video('newer', '2026-01-01', { maxres: { url: 'large' } }),
        video('private', '2026-02-01', { high: { url: 'hidden' } }, 'private'),
        video('missingImage', '2025-03-02', undefined),
        { snippet: {} },
        video('unlisted', '2025-04-02', {}, 'unlisted'),
        ...['standard', 'high', 'medium'].map((size) => video(size, '2024-01-01', { [size]: { url: size } })),
        { ...video('videoDate', '2020-01-01', {}), contentDetails: { videoId: 'videoDate', videoPublishedAt: '2020-02-01' } },
      ],
    }
  }))
  const result = await youtube.getChannel()
  assert.deepEqual(result.items.map(({ id, thumbnail }) => [id, thumbnail]), [
    ['newer', 'large'], ['unlisted', null], ['older', 'small'], ['standard', 'standard'],
    ['high', 'high'], ['medium', 'medium'], ['videoDate', null],
  ])
  assert.equal(result.nextPageToken, 'next')
  assert.deepEqual(result.playlists, [{ id: 'PL1', title: 'Series' }])
  assert.deepEqual(await youtube.getChannel('next'), { items: [], nextPageToken: null })
})

test('serves only playlists from the configured channel and reports upstream errors', async (t) => {
  // A visitor must not be able to use this endpoint to proxy unrelated playlists.
  const youtube = configure({ handle: 'my-channel', key: 'test-key' }, mockYouTube((resource, query) => {
    switch (resource) {
      case 'playlists':
        return { items: [{ snippet: { channelId: query.get('id') } }] }
      case 'channels':
        assert.equal(query.get('forHandle'), 'my-channel')
        return { items: [{ id: 'owner' }] }
      default:
        return query.get('pageToken') ? 503 : { items: [] }
    }
  }))
  assert.equal(await youtube.getPlaylist('different-owner'), null)
  assert.deepEqual(await youtube.getPlaylist('owner'), { items: [], nextPageToken: null })
  await assert.rejects(youtube.getPlaylist('owner', 'next'), /503/)
  await assert.rejects(youtube.getChannel(), /not found/)
})

test('handles missing records and direct-ID ownership checks', async (t) => {
  // Missing and mismatched playlists both fail closed before loading their videos.
  const youtube = configure({ id: 'owner', key: 'test-key' }, mockYouTube((resource, query) => {
    if (resource === 'channels') return {}
    if (resource === 'playlistItems') return { items: [{ contentDetails: { videoId: 'id' }, snippet: { thumbnails: {} } }] }
    if (query.get('id') === 'missing') return {}
    return { items: [{ snippet: { channelId: query.get('id') } }] }
  }))
  assert.equal(await youtube.getPlaylist('missing'), null)
  assert.equal(await youtube.getPlaylist('elsewhere'), null)
  assert.deepEqual(await youtube.getPlaylist('owner'), { items: [], nextPageToken: null })
  await assert.rejects(youtube.getChannel(), /not found/)
})
