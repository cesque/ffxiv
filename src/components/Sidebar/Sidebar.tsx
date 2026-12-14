'use client'

import styles from './Sidebar.module.css'
import classNames from 'classnames'
import { DutyType } from '@/types/DutyType'
import { DutyDifficulty } from '@/types/DutyDifficulty'
import Link from 'next/link'
import { useContext, useState } from 'react'
import { PostsContext } from '../PostsContext/PostsContext'
import useAccessibility from '@/utils/useAccessibility'
import Filters from './Filters/Filters'
import Search from './Search/Search'
import Settings from './Settings/Settings'

import PlusIcon from '@/icons/plus.svg'
import MinusIcon from '@/icons/minus.svg'
import ChevronLeftIcon from '@/icons/chevron-left.svg'

interface ItemProps {
    name: string
    type: DutyType
    difficulty: DutyDifficulty
    slug: string
}

function Item({ name, type, difficulty, slug }: ItemProps) {
    const classes = classNames(styles.item, {
        [styles[`item--${type}`]]: true,
        [styles[`item--${difficulty}`]]: true,
    })

    return (
        <li className={classes}>
            <Link className={styles.link} href={`/${type}/${slug}`}>
                <div className={styles.difficulty}>{difficulty[0]}</div>
                <div className={styles.name}>{name}</div>
            </Link>
        </li>
    )
}

export default function Sidebar() {
    const { posts, filteredPosts } = useContext(PostsContext)

    const [isOpen, setIsOpen] = useState(true)

    function toggle() {
        setIsOpen(!isOpen)
    }

    function getSection(type: DutyType) {
        const sectionPosts = filteredPosts
            .filter((post) => post.meta.type === type)
            .sort((a, b) => a.meta.title.toLowerCase().localeCompare(b.meta.title.toLowerCase()))

        if (sectionPosts.length === 0) return null

        const showNumberOfPosts = posts.length !== filteredPosts.length

        return (
            <section className={styles.section} key={type}>
                <details className={styles.details}>
                    <summary className={styles.listHeader}>
                        <div className={classNames(styles.listHeaderIcon, styles.listHeaderIconPlus)}>
                            <PlusIcon />
                        </div>
                        <div className={classNames(styles.listHeaderIcon, styles.listHeaderIconMinus)}>
                            <MinusIcon />
                        </div>
                        <p className={styles.listHeaderText}>
                            {type}
                            {showNumberOfPosts && <span className={styles.listHeaderNumberOfPosts}>{sectionPosts.length}</span>}
                        </p>
                    </summary>
                    <ul className={styles.list}>
                        {sectionPosts.map((post) => {
                            const { title, type, difficulty } = post.meta
                            return <Item name={title} slug={post.slug} difficulty={difficulty} type={type} key={post.slug} />
                        })}
                    </ul>
                </details>
            </section>
        )
    }

    return (
        <nav className={classNames(styles.sidebar, { [styles.sidebarOpen]: isOpen })}>
            <div className={styles.sidebarInner}>
                <div className={styles.content}>
                    <div className={styles.inner}>
                        <Search />
                        <Filters />

                        {getSection('dungeon')}
                        {getSection('trial')}
                        {getSection('raid')}

                        {filteredPosts.length === 0 && <h2 className={styles.listHeader}>No results</h2>}
                    </div>
                </div>

                <Settings />
            </div>

            <button type="button" className={styles.toggleButton}>
                <ChevronLeftIcon className={styles.toggleButtonIcon} onClick={toggle} />
            </button>
        </nav>
    )
}
