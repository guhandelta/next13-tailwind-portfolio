// App Router Route Handler replaces Pages Router `src/pages/api/medium-posts.js`
// and drops the Express `cors` middleware in favor of Web Standard Request/Response headers.
import { parseStringPromise } from 'xml2js'

const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, HEAD',
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers })
}

export async function GET() {
  try {
    // Bound the upstream request so the page can switch to its local article archive.
    const upstream = await fetch('https://medium.com/feed/@guhaprasaanth', {
      signal: AbortSignal.timeout(5000),
    })
    if (!upstream.ok) {
      return Response.json({ error: 'Failed to fetch Medium feed from the source.' }, { status: upstream.status, headers })
    }

    const result = await parseStringPromise(await upstream.text())
    const items = result?.rss?.channel?.[0]?.item
    if (!Array.isArray(items)) {
      return Response.json({ error: 'Failed to retrieve articles. Feed structure is invalid.' }, { status: 500, headers })
    }

    const posts = items.map((item) => {
      const html = item['content:encoded']?.[0] || item.description?.[0] || ''
      const images = [...html.matchAll(/<img[^>]+src=["']([^"']+)["']/g)].map((match) => match[1])
      const image = images.find((src) => /^https:\/\//.test(src) && !src.includes('medium.com/_/stat')) || null
      return {
        title: item.title?.[0] || 'No Title',
        link: item.link?.[0] || '#',
        pubDate: item.pubDate?.[0] || new Date().toISOString(),
        image,
        description: html.match(/<p>([^<]+)<\/p>/)?.[1] || 'No description available.',
      }
    })

    return Response.json({ posts }, {
      headers: {
        ...headers,
        'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=1800',
      },
    })
  } catch (error) {
    console.error('Medium feed request failed:', error)
    return Response.json({ error: 'Internal Server Error' }, { status: 500, headers })
  }
}
