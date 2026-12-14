declare module '*.mdx' {
    import type { MDXContent } from 'mdx/types'
    import type { PostMeta } from './PostMeta'

    export const meta: PostMeta
    const MDXComponent: MDXContent
    export default MDXComponent
}
