'use client'

import { createContext, type ReactNode, useMemo, useState } from 'react'
import type { DutyDifficulty } from '@/types/DutyDifficulty'
import type { DutyType } from '@/types/DutyType'
import fuzzySearch from '@/utils/fuzzySearch'
import type { Post } from '@/utils/getPosts'

const defaultValue: PostsContextValue = {
    posts: [],
    categories: [],

    filteredPosts: [],
    search: '',
    filters: {
        type: undefined,
        difficulty: undefined,
    },

    setSearch: () => {},
    setTypeFilter: () => {},
    setDifficultyFilter: () => {},
}

export const PostsContext = createContext(defaultValue)

interface PostsContextValue {
    posts: Post[]
    categories: string[]

    filteredPosts: Post[]

    search: string
    filters: {
        type?: DutyType
        difficulty?: DutyDifficulty
    }

    setSearch: (value: string) => void
    setTypeFilter: (value?: DutyType) => void
    setDifficultyFilter: (value?: DutyDifficulty) => void
}

interface Props {
    posts: Post[]
    categories: string[]
    children: ReactNode
}

export function PostsProvider({ posts, categories, children }: Props) {
    const [search, setSearch] = useState('')
    const [typeFilter, setTypeFilter] = useState<DutyType | undefined>()
    const [difficultyFilter, setDifficultyFilter] = useState<DutyDifficulty | undefined>()

    const filteredPosts = useMemo(() => {
        const filteredByTypeAndDifficulty = posts.filter((post) => {
            return (
                (typeFilter ? post.meta.type === typeFilter : true) && (difficultyFilter ? post.meta.difficulty === difficultyFilter : true)
            )
        })

        if (search.trim().length === 0) return filteredByTypeAndDifficulty

        if (categories.includes(search)) {
            const postsInCategory = filteredByTypeAndDifficulty.filter((post) =>
                post.meta.belongsTo?.some((belongs) => belongs.name === search),
            )

            postsInCategory.sort((a, b) => {
                const aBelongs = a.meta.belongsTo?.find((belongs) => belongs.name === search)?.entry || Number.POSITIVE_INFINITY
                const bBelongs = b.meta.belongsTo?.find((belongs) => belongs.name === search)?.entry || Number.POSITIVE_INFINITY

                return aBelongs - bBelongs
            })

            return postsInCategory
        }

        const filtered = fuzzySearch(filteredByTypeAndDifficulty, search, (item) =>
            [item.meta.title, ...(item.meta?.alias || [])].join('|'),
        )

        return filtered
    }, [posts, search, typeFilter, difficultyFilter])

    const value: PostsContextValue = {
        posts,
        categories,

        filteredPosts,
        search,
        filters: {
            type: typeFilter,
            difficulty: difficultyFilter,
        },

        setSearch,
        setTypeFilter,
        setDifficultyFilter,
    }

    return <PostsContext.Provider value={value}>{children}</PostsContext.Provider>
}
