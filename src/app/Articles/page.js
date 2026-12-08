import snapshot from '@/data/medium-posts.json'
import ArticlesView from './ArticlesView'

export const metadata = {
  title: "Guha | Articles Page",
  description: "My own custom articles",
}

export default function Page() {
  return <ArticlesView initialPosts={snapshot.posts} />
}
