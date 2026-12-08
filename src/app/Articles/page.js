// App Router Server Component: exports static metadata and prerenders the build-time Medium snapshot
// so `/Articles` renders immediately while ArticlesView refreshes live posts in the background.
import snapshot from '@/data/medium-posts.json'
import ArticlesView from './ArticlesView'

export const metadata = {
  title: "Guha | Articles Page",
  description: "My own custom articles",
}

export default function Page() {
  return <ArticlesView initialPosts={snapshot.posts} />
}
