import { promises as fs } from 'node:fs'
import path from 'node:path'
import type { MDXContent } from 'mdx/types'
import type { PostMeta } from '@/types/PostMeta'

const postsDir = path.join(process.cwd(), 'posts')

export interface Post {
    slug: string
    filePath: string
    meta: PostMeta
    info: {
        inode: number
        created: string
        modified: string
    }
}

interface MdxPostModule {
    default: MDXContent
    meta: PostMeta
}

interface Data {
    posts: Post[]
    categories: string[]
}

let _data: Data | undefined

// keys are relative to `posts/`, e.g. `./dungeon/arr/foo.mdx`
const postModules = import.meta.glob<MdxPostModule>('**/*.mdx', {
    base: '../../posts',
})

function globKey(filePath: string) {
    return `./${filePath.replaceAll('\\', '/')}`
}

function filePathFromGlobKey(key: string) {
    return key.replace(/^\.\//, '')
}

export function importPost(filePath: string) {
    const load = postModules[globKey(filePath)]
    if (!load) {
        throw new Error(`post module not found: ${filePath}`)
    }
    return load()
}

export default async function getPosts() {
    if (_data) return _data

    const filePaths = Object.keys(postModules).map(filePathFromGlobKey)
    const seenSlugs = new Map<string, string>()

    const posts: Post[] = []
    for (const filePath of filePaths) {
        const slug = path.parse(filePath).name
        const existing = seenSlugs.get(slug)
        if (existing) {
            throw new Error(`duplicate post slug "${slug}" in ${existing} and ${filePath}`)
        }
        seenSlugs.set(slug, filePath)

        const { meta } = await importPost(filePath)
        const postInfo = await fs.stat(path.join(postsDir, filePath))

        posts.push({
            slug,
            filePath,
            meta,
            info: {
                inode: postInfo.ino,
                created: postInfo.birthtime.toISOString(),
                modified: postInfo.mtime.toISOString(),
            },
        })
    }

    posts.sort((a, b) => Date.parse(b.info.created) - Date.parse(a.info.created))

    const categories: string[] = []
    for (const post of posts) {
        if (post.meta.belongsTo) {
            categories.push(...post.meta.belongsTo.map((belongs) => belongs.name))
        }
    }

    _data = {
        posts,
        categories: Array.from(new Set(categories)),
    }

    return _data
}
