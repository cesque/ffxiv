import { PostMeta } from '@/types/PostMeta'
import { promises as fs } from 'fs'
import path from 'path'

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

interface Data {
    posts: Post[]
    categories: string[]
}

let _data: Data | undefined = undefined

async function collectMdxFiles(dir: string, root: string): Promise<string[]> {
    const entries = await fs.readdir(dir, { withFileTypes: true })
    const nested = await Promise.all(
        entries.map(async (entry) => {
            const fullPath = path.join(dir, entry.name)

            if (entry.isDirectory()) {
                return collectMdxFiles(fullPath, root)
            }

            if (entry.name.endsWith('.mdx')) {
                const relativePath = path.relative(root, fullPath).split(path.sep).join('/')
                return [relativePath]
            }
            
            return []
        }),
    )
    return nested.flat()
}

// next's `import('../../posts/' + path)` context only resolves files at the `posts/` root
// @ts-expect-error webpack's `require.context` is not in node's types
const postContext = require.context('../../posts', true, /\.mdx$/)

export function importPost(filePath: string) {
    return postContext('./' + filePath)
}

export default async function getPosts() {
    if (_data) return _data

    const filePaths = await collectMdxFiles(postsDir, postsDir)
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
            categories.push(...post.meta.belongsTo.map((belongs: any) => belongs.name))
        }
    }

    _data = {
        posts,
        categories: Array.from(new Set(categories)),
    }

    return _data
}
