import { NextRequest, NextResponse } from 'next/server'
import fuzzySearch from '@/utils/fuzzySearch'
import getPosts, { type Post } from '@/utils/getPosts'

function searchHaystack(post: Post) {
    return [post.meta.title, post.slug, ...(post.meta.alias || [])].join('|')
}

export async function GET(request: NextRequest) {
    const query = request.nextUrl.searchParams.get('q')?.trim()

    if (!query) {
        return NextResponse.json({ error: 'query parameter `q` is required' }, { status: 400 })
    }

    const { posts } = await getPosts()
    const [match] = fuzzySearch(posts, query, searchHaystack)

    if (!match) {
        return NextResponse.json({ path: null }, { status: 404 })
    }

    return NextResponse.json({
        path: `/${match.meta.type}/${match.slug}`,
    })
}
