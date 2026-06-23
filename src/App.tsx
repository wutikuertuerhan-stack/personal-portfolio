import { useEffect, useState, type MouseEvent } from 'react'
import {
  initWildWestEntrance,
  readWildWestSkipAnimations,
  setWildWestSkipAnimations,
} from './wildWestEntrance'

const profile = {
  name: 'Lin',
  email: 'hello@lin-studio.com',
  location: 'Tokyo · Shanghai',
  availability: 'Available for selected projects · 2026',
}

const projects = [
  {
    index: '01',
    title: 'AERA',
    type: 'AI Art Direction · 2026',
    description: 'A generative visual world where organic calm meets machine precision.',
    className: 'project-aera',
    image: '/assets/hero-poster.png',
    featured: true,
  },
  {
    index: '02',
    title: 'MORI',
    type: 'Brand Identity · 2025',
    description: 'A quiet identity system for a new kind of urban retreat.',
    className: 'project-mori',
  },
  {
    index: '03',
    title: 'KINO',
    type: 'Digital Experience · 2025',
    description: 'An adaptive cultural platform designed around rhythm and discovery.',
    className: 'project-kino',
  },
  {
    index: '04',
    title: 'FORM / 08',
    type: 'Campaign & Image · 2024',
    description: 'Objects, images and a campaign language for slower everyday rituals.',
    className: 'project-form',
  },
]

const strengths = [
  {
    number: '01',
    title: 'Brand Systems',
    copy: '从策略、命名到完整视觉语言，建立能长期生长的品牌系统。',
    tags: ['Strategy', 'Identity', 'Guidelines'],
  },
  {
    number: '02',
    title: 'AI Art Direction',
    copy: '把生成式工具变成创意伙伴，建立可控、独特且一致的视觉世界。',
    tags: ['Gen AI', 'Prompt Design', 'Campaign'],
  },
  {
    number: '03',
    title: 'Digital Experience',
    copy: '用清晰的信息结构和细腻动效，塑造有情绪的数字体验。',
    tags: ['Web', 'Motion', 'Prototype'],
  },
  {
    number: '04',
    title: 'Creative Direction',
    copy: '连接概念、影像与落地执行，让每一个触点说同一种语言。',
    tags: ['Concept', 'Visuals', 'Production'],
  },
]

function ArrowUpRight({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 19 19 5M8 5h11v11" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function SparkMark() {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M16 1c.3 9.9 5.1 14.7 15 15-9.9.3-14.7 5.1-15 15C15.7 21.1 10.9 16.3 1 16 10.9 15.7 15.7 10.9 16 1Z" fill="currentColor" />
    </svg>
  )
}

function ProjectArtwork({ project }: { project: (typeof projects)[number] }) {
  if (project.image) {
    return (
      <div className={`project-art ${project.className}`}>
        <img src={project.image} alt="AERA generative identity artwork" />
        <div className="aera-label">
          <span>Artificial<br />Ecologies</span>
          <span>001—024</span>
        </div>
      </div>
    )
  }

  if (project.className === 'project-mori') {
    return (
      <div className="project-art project-mori" aria-label="MORI brand packaging mockup">
        <div className="mori-shadow" />
        <div className="mori-box mori-box-back"><span>MORI</span></div>
        <div className="mori-box mori-box-front">
          <span className="mori-seal">森</span>
          <strong>MORI</strong>
          <small>Quiet matter<br />for daily life</small>
        </div>
        <span className="mori-caption">TOKYO / 35.6762° N</span>
      </div>
    )
  }

  if (project.className === 'project-kino') {
    return (
      <div className="project-art project-kino" aria-label="KINO digital experience concept">
        <div className="kino-orbit kino-orbit-one" />
        <div className="kino-orbit kino-orbit-two" />
        <div className="kino-word">KI<span>N</span>O</div>
        <div className="kino-meta"><span>NEW MEDIA<br />ARCHIVE</span><span>2025</span></div>
      </div>
    )
  }

  return (
    <div className="project-art project-form" aria-label="FORM 08 object campaign concept">
      <div className="form-poster form-poster-one"><span>08</span><small>STUDIES IN FORM</small></div>
      <div className="form-poster form-poster-two"><span>FORM</span><i /></div>
      <div className="form-object"><span /></div>
      <div className="form-stamp">LIMITED<br />OBJECTS</div>
    </div>
  )
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [skipAnimations, setSkipAnimationsState] = useState(() => readWildWestSkipAnimations())
  const [time, setTime] = useState('')

  useEffect(() => initWildWestEntrance(setSkipAnimationsState), [])

  useEffect(() => {
    const revealObserver = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add('is-visible')),
      { threshold: 0.12 },
    )

    document.querySelectorAll('[data-reveal]').forEach((element) => revealObserver.observe(element))
    const handleScroll = () => setScrolled(window.scrollY > 40)
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      revealObserver.disconnect()
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  useEffect(() => {
    const updateTime = () => {
      setTime(
        new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Tokyo',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).format(new Date()),
      )
    }
    updateTime()
    const interval = window.setInterval(updateTime, 30_000)
    return () => window.clearInterval(interval)
  }, [])

  const closeMenu = () => setMenuOpen(false)
  const handleMotionToggle = () => {
    const nextValue = !skipAnimations
    setWildWestSkipAnimations(nextValue)
    setSkipAnimationsState(nextValue)
  }

  const handleCardMove = (event: MouseEvent<HTMLElement>) => {
    const card = event.currentTarget
    const rect = card.getBoundingClientRect()
    card.style.setProperty('--mx', `${event.clientX - rect.left}px`)
    card.style.setProperty('--my', `${event.clientY - rect.top}px`)
  }

  return (
    <main className="ww-page" data-ww-page>
      <button
        className="motion-toggle"
        type="button"
        aria-pressed={skipAnimations}
        onClick={handleMotionToggle}
      >
        <span className="motion-toggle-track" aria-hidden="true"><i /></span>
        <span>{skipAnimations ? 'Motion off' : 'Motion on'}</span>
      </button>
      <section className="hero" id="home">
        <video className="hero-video" autoPlay muted loop playsInline poster="/assets/hero-poster.png">
          <source src="/assets/hero-loop.mp4" type="video/mp4" />
        </video>
        <div className="hero-wash" />
        <div className="film-grain" />

        <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
          <a className="brand" href="#home" aria-label="Back to home">
            <span>LIN</span><i />
          </a>
          <nav className={menuOpen ? 'is-open' : ''} aria-label="Main navigation">
            <a href="#about" onClick={closeMenu}>About</a>
            <a href="#work" onClick={closeMenu}>Selected Work</a>
            <a href="#strengths" onClick={closeMenu}>Capabilities</a>
          </nav>
          <a className="header-contact" href={`mailto:${profile.email}`}>
            Let’s talk <ArrowUpRight size={15} />
          </a>
          <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu" aria-expanded={menuOpen}>
            <span /><span />
          </button>
        </header>

        <div className="hero-content content-width">
          <div className="hero-kicker"><span className="status-dot" /> {profile.availability}</div>
          <h1 data-ww-focus data-ww-id="heroTitle">
            <span className="hero-line">Ideas into</span>
            <span className="hero-line hero-line-shift">identities<span className="hero-serif">,</span></span>
            <span className="hero-line hero-line-last">made to <em>feel.</em></span>
          </h1>
          <div className="hero-bottom">
            <p>Visual, AI & Brand Designer<br />creating distinct worlds for<br />forward-thinking people.</p>
            <div className="hero-coordinates">
              <span>BASED IN</span>
              <strong>{profile.location}</strong>
            </div>
          </div>
        </div>

        <a className="scroll-cue" href="#about" aria-label="Scroll to about section">
          <span>Scroll to explore</span>
          <i><span /></i>
        </a>
      </section>

      <section className="about section-pad" id="about">
        <div className="content-width">
          <div className="section-intro" data-reveal>
            <span className="section-index">01 / ABOUT</span>
            <h2>I turn complex ideas into<br /><em>clear, human experiences.</em></h2>
          </div>

          <div className="about-grid">
            <figure className="portrait-wrap reveal-up" data-reveal>
              <img src="/assets/portrait.png" alt="Portrait of visual designer Lin in a studio" />
              <figcaption><span>LIN — VISUAL / AI / BRAND</span><span>PORTRAIT, 2026</span></figcaption>
            </figure>

            <div className="about-copy reveal-up" data-reveal>
              <span className="mini-label">A little about me</span>
              <p className="about-lead">
                我是 Lin，一名视觉、AI 与品牌设计师。我的工作游走在策略与直觉之间——把模糊的想法变成能被看见、理解和记住的体验。
              </p>
              <p className="about-body">
                I work with culture-shaping founders and teams to build identities with both clarity and character. My approach blends thoughtful systems, image-making and emerging technology.
              </p>
              <div className="about-links">
                <a href={`mailto:${profile.email}`}>{profile.email}<ArrowUpRight size={16} /></a>
                <a href="#contact">Instagram <ArrowUpRight size={16} /></a>
                <a href="#contact">LinkedIn <ArrowUpRight size={16} /></a>
              </div>
            </div>
          </div>

          <div className="stats" data-reveal>
            <div><strong>06<sup>+</sup></strong><span>Years of<br />experience</span></div>
            <div><strong>48</strong><span>Selected<br />projects</span></div>
            <div><strong>12</strong><span>Brand<br />launches</span></div>
            <div><strong>08</strong><span>Countries<br />collaborated</span></div>
          </div>

          <div className="experience" data-reveal>
            <span className="mini-label">Selected experience</span>
            <div className="experience-list">
              <div><span>2024 — NOW</span><strong>Independent Designer</strong><em>Tokyo / Remote</em></div>
              <div><span>2022 — 2024</span><strong>Senior Brand Designer</strong><em>Creative Studio</em></div>
              <div><span>2019 — 2022</span><strong>Visual Designer</strong><em>Design Practice</em></div>
            </div>
          </div>
        </div>
      </section>

      <section className="work section-pad" id="work">
        <div className="content-width">
          <div className="work-heading" data-reveal>
            <div>
              <span className="section-index light">02 / SELECTED WORK</span>
              <h2>Built with intent.<br /><em>Made to resonate.</em></h2>
            </div>
            <p>A selection of identities, campaigns and digital experiences shaped from strategy to final detail.</p>
          </div>

          <div className="project-grid">
            {projects.map((project) => (
              <article
                className={`project-card ${project.featured ? 'project-featured' : ''}`}
                key={project.title}
                data-reveal
                onMouseMove={handleCardMove}
              >
                <ProjectArtwork project={project} />
                <div className="project-info">
                  <div><span>{project.index}</span><h3>{project.title}</h3></div>
                  <p>{project.description}</p>
                  <span className="project-type">{project.type}</span>
                  <button aria-label={`View ${project.title} case study`}><ArrowUpRight size={20} /></button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="strengths section-pad" id="strengths">
        <div className="content-width">
          <div className="section-intro strengths-intro" data-reveal>
            <span className="section-index">03 / CAPABILITIES</span>
            <div>
              <h2>Thinking across<br /><em>disciplines.</em></h2>
              <p>策略让作品清晰，直觉让它有生命。我的工作方式把两者放在同一张桌上。</p>
            </div>
          </div>

          <div className="strength-grid">
            {strengths.map((item) => (
              <article className="strength-card" key={item.title} data-reveal onMouseMove={handleCardMove}>
                <span className="strength-number">{item.number}</span>
                <div className="strength-icon"><SparkMark /></div>
                <h3>{item.title}</h3>
                <p>{item.copy}</p>
                <div className="strength-tags">{item.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <footer className="contact" id="contact">
        <div className="contact-orb contact-orb-one" />
        <div className="contact-orb contact-orb-two" />
        <div className="film-grain" />
        <div className="contact-inner content-width">
          <div className="contact-top">
            <span className="section-index light">04 / CONTACT</span>
            <span><i className="status-dot" /> Open for thoughtful collaborations</span>
          </div>
          <div className="contact-main" data-reveal>
            <p>Have an idea in mind?</p>
            <h2>Let’s make<br /><em>something felt.</em></h2>
            <a href={`mailto:${profile.email}`} className="contact-pill">
              <span>{profile.email}</span><i><ArrowUpRight size={26} /></i>
            </a>
          </div>
          <div className="contact-bottom">
            <div><span>LOCAL TIME</span><strong>Tokyo {time}</strong></div>
            <div className="footer-social"><a href="#contact">Instagram</a><a href="#contact">Behance</a><a href="#contact">LinkedIn</a></div>
            <span>© 2026 LIN STUDIO</span>
            <a href="#home">BACK TO TOP ↑</a>
          </div>
        </div>
      </footer>
    </main>
  )
}

export default App
