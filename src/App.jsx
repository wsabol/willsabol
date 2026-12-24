import React, { useEffect, useRef, useState } from 'react'
import Projects, { ProjectDetail } from './Projects.jsx'

function ThemeButton() {
    const [dark, setDark] = useState(null)

    useEffect(() => {
        const system = matchMedia('(prefers-color-scheme: dark)')
        function sync() {
            const theme = document.documentElement.dataset.theme
            setDark(theme ? theme === 'dark' : system.matches)
        }
        sync()
        system.addEventListener('change', sync)
        return () => system.removeEventListener('change', sync)
    }, [])

    function toggle() {
        const theme = dark ? 'light' : 'dark'
        document.documentElement.dataset.theme = theme
        setDark(!dark)
        try { localStorage.setItem('theme', theme) } catch {}
    }

    return (
        <button className="tool" id="theme" aria-label="Dark mode" aria-pressed={dark} onClick={toggle} hidden={dark === null}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
                {dark ? <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/></>
                    : <path d="M21 13A9.2 9.2 0 0 1 11 3a9.2 9.2 0 1 0 10 10Z"/>}
            </svg>
        </button>
    )
}

function Header() {
    const menu = useRef(null)
    function closeMenu() {
        if (menu.current.matches(':popover-open')) menu.current.hidePopover()
    }
    useEffect(() => {
        const mobile = matchMedia('(max-width: 760px)')
        mobile.addEventListener('change', closeMenu)
        return () => mobile.removeEventListener('change', closeMenu)
    }, [])

    return (
        <header>
            <nav className="container is-flex is-align-items-center" aria-label="Main">
                <a className="brand" href="/#home" aria-label="Will Sabol home"/>
                <button className="tool menu-button" popoverTarget="links" aria-label="Menu">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 8h20M2 16h20"/></svg>
                </button>
                <div id="links" popover="auto" ref={menu} onClick={closeMenu}>
                    <a href="/#about">About</a>
                    <a href="/#experience">Experience</a>
                    <a href="/#projects">Projects</a>
                    <a href="/#contact">Contact</a>
                </div>
                <ThemeButton/>
            </nav>
        </header>
    )
}

function Hero() {
    return (
        <section className="intro" aria-labelledby="name">
            <div className="container">
                <h1 id="name">Will Sabol</h1>
                <p>Product leader &amp; <span>full-stack developer</span></p>
                <div className="actions is-flex is-align-items-center">
                    <a href="/#projects" className="button is-rounded">View projects <svg aria-hidden="true"><use href="#down"/></svg></a>
                    <a className="tool" href="https://github.com/wsabol" aria-label="GitHub"><svg aria-hidden="true"><use href="#github"/></svg></a>
                    <a className="tool" href="https://www.linkedin.com/in/willsabol" aria-label="LinkedIn"><svg aria-hidden="true"><use href="#linkedin"/></svg></a>
                </div>
            </div>
        </section>
    )
}

function About() {
    return (
        <section id="about" className="profile">
            <img className="portrait" src="/assets/images/will-professional-square.jpg" width="200" height="200" alt="Will Sabol"/>
            <div className="history">
                <h2>About me</h2>
                <p>I’m the VP of Development at ProMedia, where I lead product planning and build software for media teams. Over the past decade, I’ve worked on everything from audience reporting to the systems that route calls to our clients.</p>
                <p>I started in mechanical engineering. I still like to build things with my hands, especially when a drum kit is involved. Away from work, I play gigs, collect drums, and build tools for my family.</p>
            </div>
        </section>
    )
}

function Experience() {
    return (
        <section id="experience" className="split">
            <h2>Experience</h2>
            <div className="history">
                <h3>ProMedia <small>2016 – Present</small></h3>
                <h4>VP of Development · November 2022 – Present</h4>
                <p>I lead product planning and hiring, and work with the team to weigh customer needs against business and technical constraints. I led a redesign around a shared design system, rebuilt our call routing platform on Twilio, and built a Comscore audience metrics dashboard.</p>
                <h4>Senior Software Engineer · June 2018 – October 2022</h4>
                <p>I built a media buying suite that integrates Nielsen ratings, along with tools for creating custom reports and scheduling delivery to clients. I also introduced Scrum to the team.</p>
                <h3>Freelance web consulting <small>2009 – 2016</small></h3>
                <h4>Consultant · Part-time</h4>
                <p>I supported WordPress and other content management systems, built a social network for my college leadership organization, and tutored students in programming, calculus, and physics.</p>
                <h3>Veros Systems <small>2008 – 2010</small></h3>
                <h4>Software Developer · Part-time</h4>
                <p>I wrote C and C++ software to detect faults in turbomachinery and built a secure wireless pipeline to bring equipment data into MySQL for monitoring.</p>
                <h3>Education</h3>
                <h4>Texas A&amp;M University · 2010</h4>
                <p>B.S. in Mechanical Engineering, with a minor in Mathematics and Business</p>
                <p>For our senior project, we worked with NASA engineers on a lunar lander. I led the team designing the propulsion controls to get it from orbit to the surface.</p>
                <h4>freeCodeCamp · 2016</h4>
                <p>Front End Web Development Certification · 400 hours of coursework</p>
            </div>
        </section>
    )
}

function Contact() {
    const [sending, setSending] = useState(false)
    const [status, setStatus] = useState('')

    async function send(event) {
        event.preventDefault()
        const form = event.currentTarget
        setSending(true)
        setStatus('Sending…')
        try {
            const response = await fetch(form.action, {
                method: 'POST', body: new URLSearchParams(new FormData(form)), signal: AbortSignal.timeout(15000),
            })
            if (!response.ok || !response.headers.get('content-type')?.startsWith('text/plain')) throw Error()
            setStatus('Thanks for getting in touch. Your message was sent.')
            form.reset()
        } catch {
            setStatus('Couldn’t send your message. Try again later or reach me on LinkedIn.')
        } finally {
            setSending(false)
        }
    }

    return (
        <section id="contact" className="split">
            <div>
                <h2>Get in touch</h2>
                <a href="https://www.linkedin.com/in/willsabol">LinkedIn <svg aria-hidden="true"><use href="#arrow"/></svg></a>
                <a href="https://github.com/wsabol">GitHub <svg aria-hidden="true"><use href="#arrow"/></svg></a>
            </div>
            <form onSubmit={send} method="post" action="/api/contact/">
                <div className="columns">
                    <div className="column">
                        <label className="label" htmlFor="sender">Name</label>
                        <input className="input" id="sender" name="name" autoComplete="name" required maxLength={100}/>
                    </div>
                    <div className="column">
                        <label className="label" htmlFor="email">Email</label>
                        <input className="input" id="email" name="email" type="email" autoComplete="email" required maxLength={254}/>
                    </div>
                </div>
                <label className="label" htmlFor="message">Message</label>
                <textarea className="textarea" id="message" name="message" required maxLength={3000}></textarea>
                <button className="button is-rounded mt-5" disabled={sending}>Send message <svg aria-hidden="true"><use href="#arrow"/></svg></button>
                <p role="status" className="mt-3">{status}</p>
            </form>
        </section>
    )
}

export default function App({ project }) {
    return (
        <>
            <a className="skip" href="#main">Skip to content</a>
            <Header/>
            <main id="main">
                {project ? <ProjectDetail project={project}/> : <>
                    <Hero/>
                    <div className="container">
                        <About/>
                        <Experience/>
                        <Projects/>
                        <Contact/>
                    </div>
                </>}
            </main>
            <footer className="container section-head">
                <p>© Will Sabol</p>
                <a href="#home">Back to top <svg aria-hidden="true"><use href="#down"/></svg></a>
            </footer>
        </>
    )
}
