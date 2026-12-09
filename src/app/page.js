import Link from 'next/link'
import { cookies } from 'next/headers'
import { initDatabase } from '@/db/init'
import { listPosts, getTopPosts } from '@/data/posts'
import { getUserInfoByToken } from '@/data/users'
import { PostList } from '@/components/PostList'
import { PostFilters } from '@/components/PostFilters'
import { TopPosts } from '@/components/TopPosts'

// Server component. Filter and sort live in the URL (?author=&tag=&sortBy=),
// so the server reads them from searchParams and a filtered list can be
// bookmarked or shared.
export default async function HomePage({ searchParams }) {
  const author = searchParams.author ?? ''
  const tag = searchParams.tag ?? ''
  const sortBy = searchParams.sortBy ?? 'createdAt'
  const sortOrder = searchParams.sortOrder ?? 'descending'

  await initDatabase()
  const [posts, topPosts, user] = await Promise.all([
    listPosts({ author, tag, sortBy, sortOrder }),
    getTopPosts({ limit: 5 }),
    getUserInfoByToken(cookies().get('AUTH_TOKEN')?.value),
  ])

  return (
    <div>
      <h1>Welcome to the McDuck Recipes Blog!</h1>
      <hr />
      {user ? (
        <p>
          <Link href='/create'>Add a recipe</Link>
        </p>
      ) : (
        <p>
          <Link href='/login'>Log in</Link> to add and like recipes.
        </p>
      )}
      <TopPosts posts={topPosts} />
      <hr />
      <PostFilters
        author={author}
        tag={tag}
        sortBy={sortBy}
        sortOrder={sortOrder}
        myUsername={user?.username}
      />
      <hr />
      {posts.length === 0 ? <p>No recipes found.</p> : null}
      <PostList posts={posts} />
    </div>
  )
}
