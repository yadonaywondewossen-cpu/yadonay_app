import { useEffect, useState } from 'react'
import profileImage from '../../profile.jpg'

const EMAIL = 'yadonaywondewossen@gmail.com'

const PROJECTS = [
  { id: 'sonder', name: 'Sonder', cat: 'Brand', type: 'Brand & digital experience', year: 2025, role: 'Strategy, design, development', desc: 'A thoughtful identity and online home for a new kind of neighborhood stay.', tags: ['Brand strategy', 'Web design', 'Development'] },
  { id: 'morrow', name: 'Morrow', cat: 'Product', type: 'Product design', year: 2025, role: 'Product design, prototyping', desc: 'Making personal finance feel a little more human, one small step at a time.', tags: ['Product design', 'Prototyping', 'Development'] },
  { id: 'field', name: 'Form & Field', cat: 'Web', type: 'E-commerce', year: 2024, role: 'Art direction, front end', desc: 'A considered shopping experience for objects made to last.', tags: ['Art direction', 'E-commerce', 'Development'] },
  { id: 'atlas', name: 'Atlas', cat: 'Product', type: 'Dashboard', year: 2024, role: 'UX, interface design', desc: 'A calm, readable dashboard for a small logistics team.', tags: ['UX', 'Data viz', 'Development'] },
]

function ProjectCard({ project, onOpen }) {
  return (
    <button className="card" type="button" aria-label={`Open ${project.name}`} onClick={() => onOpen(project)}>
      <div className={`art a-${project.id}`} aria-hidden="true">{project.name}</div>
      <div className="body">
        <h3>{project.name}</h3>
        <p>{project.desc}</p>
        <div className="tags">{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
      </div>
    </button>
  )
}

export default function PortfolioPage() {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'))
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeFilter, setActiveFilter] = useState('All')
  const [activeSection, setActiveSection] = useState('home')
  const [selectedProject, setSelectedProject] = useState(null)
  const [clock, setClock] = useState('')
  const [progress, setProgress] = useState(0)
  const [sent, setSent] = useState(false)
  const [errors, setErrors] = useState({})
  const [projectMessage, setProjectMessage] = useState('')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('theme', theme)
  }, [theme])

  useEffect(() => {
    const tick = () => setClock(new Date().toLocaleTimeString('en-GB', { timeZone: 'Africa/Addis_Ababa', hour: '2-digit', minute: '2-digit' }))
    tick()
    const timer = window.setInterval(tick, 30000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    const updateProgress = () => {
      const height = document.documentElement.scrollHeight - document.documentElement.clientHeight
      setProgress(height > 0 ? (document.documentElement.scrollTop / height) * 100 : 0)
    }
    updateProgress()
    window.addEventListener('scroll', updateProgress, { passive: true })
    return () => window.removeEventListener('scroll', updateProgress)
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActiveSection(entry.target.id)
      })
    }, { rootMargin: '-45% 0px -50% 0px' })
    document.querySelectorAll('main > section[id]').forEach((section) => {
      observer.observe(section)
    })
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const meterObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.width = `${entry.target.dataset.value}%`
          meterObserver.unobserve(entry.target)
        }
      })
    }, { threshold: 0.4 })
    document.querySelectorAll('.meter i').forEach((meter) => {
      meterObserver.observe(meter)
    })
    return () => meterObserver.disconnect()
  }, [])

  useEffect(() => {
    if (!selectedProject) return
    const dialog = document.querySelector('#project-dialog')
    if (dialog && !dialog.open) dialog.showModal()
  }, [selectedProject])

  const closeMenu = () => setMenuOpen(false)
  const filters = ['All', ...new Set(PROJECTS.map((project) => project.cat))]
  const visibleProjects = activeFilter === 'All' ? PROJECTS : PROJECTS.filter((project) => project.cat === activeFilter)

  const openProject = (project) => setSelectedProject(project)
  const closeProject = () => {
    const dialog = document.querySelector('#project-dialog')
    if (dialog?.open) dialog.close()
    setSelectedProject(null)
  }
  const askAboutProject = () => {
    setProjectMessage(`Hi Yadonay, I'd like to talk about ${selectedProject.name}.\n\n`)
    closeProject()
    window.setTimeout(() => document.querySelector('#message')?.focus(), 0)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const name = String(form.get('name') || '').trim()
    const email = String(form.get('email') || '').trim()
    const message = String(form.get('message') || '').trim()
    const nextErrors = {}
    if (name.length < 2) nextErrors.name = 'Enter your name.'
    if (!/^\S+@\S+\.\S+$/.test(email)) nextErrors.email = 'Enter a valid email address.'
    if (message.length < 15) nextErrors.message = 'Write at least a couple of sentences.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    const topic = String(form.get('topic'))
    const budget = String(form.get('budget'))
    const body = `${message}\n\n— ${name} (${email})\nBudget: ${budget}`
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Project enquiry: ${topic}`)}&body=${encodeURIComponent(body)}`
    setSent(true)
  }

  const navLinks = [['home', 'Home'], ['work', 'Work'], ['about', 'About'], ['services', 'Services'], ['contact', 'Contact']]

  return (
    <>
      <div id="bar" style={{ width: `${progress}%` }} />
      <header className="site-header">
        <div className="wrap">
          <a className="logo" href="#home" aria-label="Yadonay, home" onClick={closeMenu}>y<span>.</span></a>
          <nav id="nav" className={menuOpen ? 'open' : ''} aria-label="Main">
            {navLinks.map(([id, label]) => (
              <a key={id} href={`#${id}`} className={activeSection === id ? 'on' : ''} onClick={closeMenu}>{label}</a>
            ))}
          </nav>
          <div className="header-actions">
            <button className="pill" type="button" aria-label="Toggle dark mode" aria-pressed={theme === 'dark'} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
              {theme === 'dark' ? '☀ Light' : '☾ Dark'}
            </button>
            <button className="icon-btn menu-btn" type="button" aria-label="Open menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>☰</button>
          </div>
        </div>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="blob"><img src={profileImage} alt="Yadonay Wondewossen" /></div>
          <div className="wrap">
            <p><span className="dot" />Independent designer &amp; developer</p>
            <h1>Good design<br />makes you <span className="hl">feel.</span></h1>
            <p className="lead">I&apos;m Yadonay. I design and build thoughtful digital experiences for people and the ideas they believe in.</p>
            <div className="row"><a className="btn" href="#work">See my work</a><a className="btn ghost" href="#about">About me</a></div>
            <div className="meta"><span>Based in Arbaminch</span><span>Available worldwide</span></div>
          </div>
        </section>

        <section id="work">
          <div className="wrap">
            <h2>Selected work</h2>
            <p className="lead">Brands, products and shops made with care. Open a project for details.</p>
            <div className="filters" role="group" aria-label="Filter projects">
              {filters.map((filter) => <button key={filter} className="chip" type="button" aria-pressed={activeFilter === filter} onClick={() => setActiveFilter(filter)}>{filter}</button>)}
            </div>
            <div className="grid">
              {visibleProjects.length ? visibleProjects.map((project) => <ProjectCard key={project.id} project={project} onOpen={openProject} />) : <p>No projects in this category yet.</p>}
            </div>
          </div>
        </section>

        <section id="about">
          <div className="wrap">
            <h2 className="about-heading">Equal parts thinker and maker.</h2>
            <div className="split">
              <div className="portrait" aria-hidden="true">Y</div>
              <div>
                <p className="lead about-lede">The best work happens when good questions meet a bit of curiosity.</p>
                <p>I bring design and development together to turn complex ideas into simple, spirited experiences. From the first sketch to the final detail, I care about making things that work well and mean something to the people using them.</p>
                <p>When I&apos;m away from my desk, I&apos;m collecting inspiration, chasing a new idea, or enjoying a very good cup of coffee.</p>
                <h3 className="section-subhead">Skills</h3>
                <div className="skills">
                  {[['Interface design', 95], ['Front-end development', 90], ['Brand identity', 80], ['Prototyping', 85]].map(([label, value]) => (
                    <div className="skill" key={label}><div className="skill-label"><span>{label}</span><span>{value}%</span></div><div className="meter"><i data-value={value} /></div></div>
                  ))}
                </div>
                <h3 className="section-subhead">Path so far</h3>
                <div className="timeline">
                  <div><small>2024 – now</small><b>Independent designer &amp; developer</b><p>Working with small teams on brands, products and shops.</p></div>
                  <div><small>Earlier</small><b>Studio and freelance work</b><p>Building experience across design, development and creative direction.</p></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="services">
          <div className="wrap">
            <h2>Good things, made together.</h2><p className="lead">From a first spark to a finished product.</p>
            <div className="services-list">
              {[
                ['1', 'Digital experiences', 'Websites and products that feel clear, useful, and a little unexpected. Research, UX, interface design and launch.'],
                ['2', 'Visual identity', 'Logos, type, colour and guidelines, built as a system that works on every screen and surface.'],
                ['3', 'Creative development', 'Fast, accessible, responsive front ends that match the design down to the last detail.'],
              ].map(([number, title, text]) => <div className="svc" key={number}><span className="n">{number}</span><h3>{title}</h3><p>{text}</p></div>)}
            </div>
            <h3 className="section-subhead">How a project runs</h3>
            <div className="steps">
              {[['Talk', 'We discuss goals, audience and constraints.'], ['Shape', 'I propose direction, scope and a timeline.'], ['Make', 'Design and build, with check-ins along the way.'], ['Launch', 'We ship, test and hand over cleanly.']].map(([title, text]) => <div className="step" key={title}><h3>{title}</h3><p>{text}</p></div>)}
            </div>
            <h3 className="section-subhead">Questions</h3>
            <div className="faq">
              <details><summary>How long does a project take?</summary><p>Most websites take four to eight weeks, depending on scope.</p></details>
              <details><summary>Do you work with clients outside Ethiopia?</summary><p>Yes. I work remotely with clients worldwide.</p></details>
              <details><summary>Can you design and build?</summary><p>Yes. One person covering both keeps the result consistent.</p></details>
            </div>
          </div>
        </section>

        <section id="contact">
          <div className="wrap">
            <h2>Have a good feeling about this?</h2><p className="lead">Tell me what you're dreaming up. I'd love to hear about it.</p>
            <div className="contact-grid">
              <div className="contact-card">
                <div><small>Name</small><b>Yadonay Wondewossen</b></div>
                <div><small>Email</small><a href={`mailto:${EMAIL}`}>{EMAIL}</a></div>
                <div><small>GitHub</small><a href="https://github.com/yadonaywondewossen-cpu" target="_blank" rel="noreferrer">github.com/yadonaywondewossen-cpu</a></div>
                <div><small>Location</small>Arbaminch, Ethiopia · available worldwide</div>
              </div>
              <form id="contact-form" className="form" noValidate onSubmit={handleSubmit}>
                <div className="field"><label htmlFor="name">Name</label><input id="name" name="name" autoComplete="name" /><div className="err" role="alert">{errors.name}</div></div>
                <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="email" /><div className="err" role="alert">{errors.email}</div></div>
                <div className="field"><label htmlFor="topic">Project type</label><select id="topic" name="topic"><option>Website</option><option>Brand identity</option><option>Product design</option><option>Something else</option></select></div>
                <div className="field"><label htmlFor="budget">Budget</label><select id="budget" name="budget"><option>Not sure yet</option><option>Under $2,000</option><option>$2,000 – $5,000</option><option>$5,000+</option></select></div>
                <div className="field"><label htmlFor="message">Message</label><textarea id="message" name="message" rows="6" value={projectMessage} onChange={(event) => setProjectMessage(event.target.value)} /><div className="err" role="alert">{errors.message}</div></div>
                <button className="btn" type="submit">Send message</button>
                {sent && <div id="sent" className="ok">Your email app should open with the message ready to send.</div>}
              </form>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="wrap">
          <div><p>Have something in mind?</p><a className="big-mail" href={`mailto:${EMAIL}`}>{EMAIL}</a></div>
          <div className="footer-links">{navLinks.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}</div>
          <div><a href="https://github.com/yadonaywondewossen-cpu" target="_blank" rel="noreferrer">GitHub ↗</a><p className="footer-meta">Yadonay Wondewossen<br />Arbaminch · {clock}<br />© {new Date().getFullYear()}</p></div>
        </div>
      </footer>

      <dialog id="project-dialog" onCancel={closeProject}>
        {selectedProject && (
          <>
            <div className={`art a-${selectedProject.id}`} aria-hidden="true">{selectedProject.name}</div>
            <div className="body">
              <h2>{selectedProject.name}</h2><p className="lead dialog-lead">{selectedProject.desc}</p>
              <dl><dt>Type</dt><dd>{selectedProject.type}</dd><dt>Year</dt><dd>{selectedProject.year}</dd><dt>Role</dt><dd>{selectedProject.role}</dd></dl>
              <div className="row"><button className="btn" type="button" onClick={askAboutProject}>Ask about this project</button><button className="btn ghost" type="button" onClick={closeProject}>Close</button></div>
            </div>
          </>
        )}
      </dialog>
    </>
  )
}
