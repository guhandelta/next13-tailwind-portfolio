import test from 'node:test'
import assert from 'node:assert/strict'
import { mergeUploads, publicChannelId, publicUploads } from '../../src/lib/youtube-public.mjs'

test('reads only valid public uploads from the channel Atom feed', async (t) => {
  // Incomplete entries must never produce broken video cards.
  t.mock.method(globalThis, 'fetch', async (url) => {
    assert.equal(url.origin, 'https://www.youtube.com')
    assert.equal(url.searchParams.get('channel_id'), publicChannelId)
    return new Response(`<feed xmlns:yt="urn:youtube">
      <entry><yt:videoId>one</yt:videoId><title>First &amp; newest</title><published>2026-12-05</published></entry>
      <entry><title>Missing ID</title><published>2026-12-05</published></entry>
      <entry><yt:videoId>two</yt:videoId><published>2026-12-05</published></entry>
      <entry><yt:videoId>three</yt:videoId><title>No date</title></entry>
      <entry><yt:videoId>four</yt:videoId><title>Invalid date</title><published>invalid</published></entry>
    </feed>`)
  })
  assert.deepEqual(await publicUploads(), [{ id: 'one', title: 'First & newest', published: '2026-12-05' }])
})

test('distinguishes an empty feed from an upstream failure', async () => {
  // The caller can fall back to the saved catalog in either situation.
  assert.deepEqual(await publicUploads(async () => new Response('<feed/>')), [])
  assert.deepEqual(await publicUploads(async () => new Response('<unexpected/>')), [])
  await assert.rejects(publicUploads(async () => new Response(null, { status: 503 })), /503/)
})

test('prefers live entries on duplicates and retains older saved entries', () => {
  // A short Atom feed should refresh the top card without hiding older content.
  const saved = [
    { id: 'a', title: 'Old title', published: '2026-12-04' },
    { id: 'b', title: 'Older upload', published: '2020-01-01' },
  ]
  const live = [
    { id: 'c', title: 'New upload', published: '2026-12-05' },
    { id: 'a', title: 'Current title', published: '2026-12-04' },
  ]
  assert.deepEqual(mergeUploads(live, saved), [...live, saved[1]])
})
