import getPosts, { importPost } from '@/utils/getPosts'

export default async function getPost(slug: string) {
    const { posts } = await getPosts()
    const found = posts.find((post) => post.slug === slug)

    if (!found) {
        throw new Error(`post not found: ${slug}`)
    }

    const post = await importPost(found.filePath)

    return {
        ...post,
        info: found.info,
    }
}
