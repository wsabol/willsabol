import React, { useEffect, useState } from 'react'
import projects from './projects.json' with { type: 'json' }

const categories = ['All', 'Software', 'Music']

export default function Projects() {
    const [filter, setFilter] = useState(null)
    useEffect(() => {
        const saved = new URLSearchParams(location.search).get('category')
        setFilter(categories.includes(saved) ? saved : 'All')
    }, [])

    function select(category) {
        const url = new URL(location.href)
        if (category === 'All') url.searchParams.delete('category')
        else url.searchParams.set('category', category)
        history.replaceState(null, '', url)
        setFilter(category)
    }

    return (
        <section id="projects" aria-labelledby="projects-title">
            <div className="section-head">
                <h2 id="projects-title">Selected projects</h2>
                <div className="filters" role="group" aria-label="Filter projects" hidden={!filter}>
                    {categories.map(option => (
                        <button key={option} aria-pressed={filter === option} onClick={() => select(option)}>
                            {option}
                        </button>
                    ))}
                </div>
            </div>
            <div className="gallery">
                {projects.map(({ path, category, image, title, summary, compact }) => (
                    <article key={path} className={compact ? 'more' : ''}
                        hidden={!!filter && filter !== 'All' && !category.split(' ').includes(filter.toLowerCase())}>
                        <a href={path} className="project">
                            <img loading="lazy" src={image} width="400" height="244" alt=""/>
                            <h3>{title} <svg aria-hidden="true"><use href="#arrow"/></svg></h3>
                        </a>
                        <p>{summary}</p>
                    </article>
                ))}
            </div>
        </section>
    )
}

function Topics({ items }) {
    return items.map(({ title, body }) => (
        <div key={title}>
            <h3>{title}</h3>
            <p>{body}</p>
        </div>
    ))
}

export function ProjectDetail({ project }) {
    const { title, summary, image, story, links, stack, challenges, feature } = project
    const [back, setBack] = useState('/#projects')
    useEffect(() => {
        if (!document.referrer) return
        const previous = new URL(document.referrer)
        const category = previous.searchParams.get('category')
        if (previous.origin === location.origin && previous.pathname === '/' && categories.includes(category)) {
            setBack('/?category=' + category + '#projects')
        }
    }, [])

    return (
        <div className="container detail">
            <a className="back" href={back}><svg aria-hidden="true"><use href="#down"/></svg> Back to projects</a>
            <div className="story">
                <div>
                    <h1>{title}</h1>
                    <p className="summary">{summary}</p>
                    {stack && <h2>Why I built it</h2>}
                    {story.split('\n\n').map(paragraph => <p key={paragraph}>{paragraph}</p>)}
                    {Object.entries(links).map(([label, url]) => (
                        <a key={url} href={url}>{label} <svg aria-hidden="true"><use href="#arrow"/></svg></a>
                    ))}
                </div>
                <img src={image} alt={title}/>
            </div>
            {stack && (
                <div className="project-notes">
                    <section>
                        <h2>Tech stack</h2>
                        <dl>
                            {Object.entries(stack).map(([label, tools]) => (
                                <div key={label}>
                                    <dt>{label}</dt>
                                    <dd>{tools}</dd>
                                </div>
                            ))}
                        </dl>
                    </section>
                    <section>
                        <h2>Technical challenges</h2>
                        <Topics items={challenges}/>
                    </section>
                </div>
            )}
            {feature && (
                <section className="project-notes" id={feature.id} aria-labelledby={feature.id + '-title'}>
                    <div>
                        <h2 id={feature.id + '-title'}>{feature.title}</h2>
                        <blockquote>“{feature.example}”</blockquote>
                    </div>
                    <div><Topics items={feature.topics}/></div>
                </section>
            )}
        </div>
    )
}
