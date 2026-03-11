import { createSignal, createMemo, For, Show, onMount, onCleanup } from 'solid-js'
import './App.css'

// ─── Types ───────────────────────────────────────────────────────────────────

type SlideLayout = 'title' | 'content' | 'bullets' | 'two-column' | 'quote' | 'closing'

interface Slide {
  id: string
  layout: SlideLayout
  title: string
  subtitle: string
  body: string
  bullets: string[]
  quote: string
  author: string
  accent: string
}

// ─── Constants ───────────────────────────────────────────────────────────────

const ACCENTS = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#8b5cf6']

const LAYOUT_LABELS: Record<SlideLayout, string> = {
  title: 'Title',
  content: 'Content',
  bullets: 'Bullets',
  'two-column': 'Two Column',
  quote: 'Quote',
  closing: 'Closing',
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function uid(): string {
  return Math.random().toString(36).slice(2, 10)
}

function newSlide(layout: SlideLayout = 'content'): Slide {
  const base: Slide = {
    id: uid(), layout, title: '', subtitle: '', body: '',
    bullets: [], quote: '', author: '', accent: ACCENTS[0],
  }
  const defaults: Record<SlideLayout, Partial<Slide>> = {
    title:       { title: 'New Slide', subtitle: 'Your subtitle here' },
    content:     { title: 'New Slide', body: 'Add your content here.' },
    bullets:     { title: 'New Slide', bullets: ['Key point one', 'Key point two', 'Key point three'] },
    'two-column':{ title: 'New Slide', body: 'Left column text', bullets: ['Right point 1', 'Right point 2', 'Right point 3'] },
    quote:       { quote: 'Enter your quote here.', author: '— Author Name' },
    closing:     { title: 'Thank You', subtitle: 'hello@yourcompany.com' },
  }
  return { ...base, ...defaults[layout] }
}

const INITIAL_SLIDES: Slide[] = [
  { id: '1', layout: 'title',       title: 'Startup Name',          subtitle: 'The future of [industry] is here',   body: '', bullets: [],                                                              quote: '', author: '',           accent: '#6366f1' },
  { id: '2', layout: 'content',     title: 'The Problem',           subtitle: '',                                   body: '80% of companies struggle with [problem]. Current solutions are slow, expensive, and fail to scale — costing businesses billions annually.', bullets: [], quote: '', author: '', accent: '#6366f1' },
  { id: '3', layout: 'bullets',     title: 'Our Solution',          subtitle: '',                                   body: '', bullets: ['10x faster than existing solutions', 'Reduces costs by up to 60%', 'Scales to any size'],       quote: '', author: '',           accent: '#6366f1' },
  { id: '4', layout: 'two-column',  title: 'Market Opportunity',    subtitle: '',                                   body: '$50B total addressable market growing at 20% YoY. Targeting the underserved mid-market segment.', bullets: ['500M potential users', 'Growing 20% YoY', '$500 avg revenue/user'], quote: '', author: '', accent: '#6366f1' },
  { id: '5', layout: 'bullets',     title: 'Traction',              subtitle: '',                                   body: '', bullets: ['$500K ARR, growing 30% MoM', '50+ enterprise customers', 'Featured in TechCrunch'],           quote: '', author: '',           accent: '#6366f1' },
  { id: '6', layout: 'content',     title: 'The Ask',               subtitle: '',                                   body: 'We are raising a $5M seed round to expand our team, accelerate product development, and grow into new markets.', bullets: [], quote: '', author: '', accent: '#6366f1' },
  { id: '7', layout: 'closing',     title: "Let's Build Together",  subtitle: 'hello@startup.com',                  body: '', bullets: [],                                                              quote: '', author: '',           accent: '#6366f1' },
]

// ─── SlideView ────────────────────────────────────────────────────────────────

function SlideView(props: { slide: Slide }) {
  const s = () => props.slide
  const accentColor = () => ({ color: s().accent })
  const accentBg = () => ({ background: s().accent })

  return (
    <div class="slide-view">
      <div class="slide-bg" style={{ 'border-top': `4px solid ${s().accent}`, background: s().accent + '0d' }}>

        <Show when={s().layout === 'title'}>
          <div class="slide-layout-title">
            <div class="accent-bar" style={accentBg()} />
            <h1 class="slide-title-main">{s().title}</h1>
            <p class="slide-subtitle-text">{s().subtitle}</p>
          </div>
        </Show>

        <Show when={s().layout === 'content'}>
          <div class="slide-layout-content">
            <h2 class="slide-heading" style={accentColor()}>{s().title}</h2>
            <p class="slide-body-text">{s().body}</p>
          </div>
        </Show>

        <Show when={s().layout === 'bullets'}>
          <div class="slide-layout-bullets">
            <h2 class="slide-heading" style={accentColor()}>{s().title}</h2>
            <ul class="slide-bullet-list">
              <For each={s().bullets}>{(b) => (
                <li class="slide-bullet-item">
                  <span class="bullet-dot" style={accentBg()} />
                  <span>{b}</span>
                </li>
              )}</For>
            </ul>
          </div>
        </Show>

        <Show when={s().layout === 'two-column'}>
          <div class="slide-layout-two-col">
            <h2 class="slide-heading" style={accentColor()}>{s().title}</h2>
            <div class="slide-cols">
              <div class="slide-col">
                <p class="slide-body-text">{s().body}</p>
              </div>
              <div class="slide-col">
                <ul class="slide-bullet-list">
                  <For each={s().bullets}>{(b) => (
                    <li class="slide-bullet-item">
                      <span class="bullet-dot" style={accentBg()} />
                      <span>{b}</span>
                    </li>
                  )}</For>
                </ul>
              </div>
            </div>
          </div>
        </Show>

        <Show when={s().layout === 'quote'}>
          <div class="slide-layout-quote">
            <div class="quote-mark" style={accentColor()}>"</div>
            <blockquote class="slide-quote-text">{s().quote}</blockquote>
            <p class="slide-author-text" style={accentColor()}>{s().author}</p>
          </div>
        </Show>

        <Show when={s().layout === 'closing'}>
          <div class="slide-layout-closing">
            <div class="closing-bar" style={accentBg()} />
            <h1 class="slide-title-main">{s().title}</h1>
            <p class="slide-subtitle-text">{s().subtitle}</p>
          </div>
        </Show>

      </div>
    </div>
  )
}

// ─── SlideEditor ──────────────────────────────────────────────────────────────

function SlideEditor(props: { slide: Slide; onChange: (s: Slide) => void }) {
  const set = (key: keyof Slide, val: unknown) => props.onChange({ ...props.slide, [key]: val })
  const updateBullet = (i: number, val: string) => {
    const b = [...props.slide.bullets]; b[i] = val; set('bullets', b)
  }
  const addBullet = () => set('bullets', [...props.slide.bullets, 'New point'])
  const removeBullet = (i: number) => set('bullets', props.slide.bullets.filter((_, j) => j !== i))

  return (
    <div class="slide-editor">
      <div class="editor-section">
        <div class="editor-label">Layout</div>
        <div class="layout-grid">
          <For each={(['title', 'content', 'bullets', 'two-column', 'quote', 'closing'] as SlideLayout[])}>{(l) => (
            <button class={`layout-btn ${props.slide.layout === l ? 'active' : ''}`} onClick={() => set('layout', l)}>
              {LAYOUT_LABELS[l]}
            </button>
          )}</For>
        </div>
      </div>

      <div class="editor-section">
        <div class="editor-label">Accent Color</div>
        <div class="color-row">
          <For each={ACCENTS}>{(c) => (
            <button class={`color-swatch ${props.slide.accent === c ? 'active' : ''}`} style={{ background: c }} onClick={() => set('accent', c)} />
          )}</For>
        </div>
      </div>

      <Show when={props.slide.layout !== 'quote'}>
        <div class="editor-section">
          <div class="editor-label">Title</div>
          <input class="editor-input" value={props.slide.title} onInput={(e) => set('title', e.currentTarget.value)} placeholder="Slide title..." />
        </div>
      </Show>

      <Show when={props.slide.layout === 'title' || props.slide.layout === 'closing'}>
        <div class="editor-section">
          <div class="editor-label">Subtitle</div>
          <input class="editor-input" value={props.slide.subtitle} onInput={(e) => set('subtitle', e.currentTarget.value)} placeholder="Subtitle..." />
        </div>
      </Show>

      <Show when={props.slide.layout === 'content' || props.slide.layout === 'two-column'}>
        <div class="editor-section">
          <div class="editor-label">{props.slide.layout === 'two-column' ? 'Left Column' : 'Body'}</div>
          <textarea class="editor-textarea" value={props.slide.body} onInput={(e) => set('body', e.currentTarget.value)} placeholder="Content..." rows={4} />
        </div>
      </Show>

      <Show when={props.slide.layout === 'bullets' || props.slide.layout === 'two-column'}>
        <div class="editor-section">
          <div class="editor-label">{props.slide.layout === 'two-column' ? 'Right Column' : 'Bullet Points'}</div>
          <div class="bullets-editor">
            <For each={props.slide.bullets}>{(b, i) => (
              <div class="bullet-row">
                <input class="editor-input" value={b} onInput={(e) => updateBullet(i(), e.currentTarget.value)} />
                <button class="remove-btn" onClick={() => removeBullet(i())}>×</button>
              </div>
            )}</For>
            <button class="add-bullet-btn" onClick={addBullet}>+ Add point</button>
          </div>
        </div>
      </Show>

      <Show when={props.slide.layout === 'quote'}>
        <div class="editor-section">
          <div class="editor-label">Quote</div>
          <textarea class="editor-textarea" value={props.slide.quote} onInput={(e) => set('quote', e.currentTarget.value)} placeholder="Enter quote..." rows={3} />
        </div>
        <div class="editor-section">
          <div class="editor-label">Attribution</div>
          <input class="editor-input" value={props.slide.author} onInput={(e) => set('author', e.currentTarget.value)} placeholder="— Author Name" />
        </div>
      </Show>
    </div>
  )
}

// ─── PresentMode ──────────────────────────────────────────────────────────────

function PresentMode(props: { slides: Slide[]; startIndex: number; onClose: () => void }) {
  const [current, setCurrent] = createSignal(props.startIndex)
  const [scale, setScale] = createSignal(1)

  const computeScale = () => {
    setScale(Math.min((window.innerWidth * 0.92) / 800, (window.innerHeight - 80) / 450))
  }

  const prev = () => setCurrent(i => Math.max(0, i - 1))
  const next = () => setCurrent(i => Math.min(props.slides.length - 1, i + 1))

  const handleKey = (e: KeyboardEvent) => {
    if (['ArrowRight', 'ArrowDown', ' '].includes(e.key)) { e.preventDefault(); next() }
    if (['ArrowLeft', 'ArrowUp'].includes(e.key)) { e.preventDefault(); prev() }
    if (e.key === 'Escape') props.onClose()
  }

  onMount(() => {
    computeScale()
    window.addEventListener('resize', computeScale)
    window.addEventListener('keydown', handleKey)
  })
  onCleanup(() => {
    window.removeEventListener('resize', computeScale)
    window.removeEventListener('keydown', handleKey)
  })

  return (
    <div class="present-overlay" onClick={next}>
      <div
        class="present-stage"
        style={{ width: `${800 * scale()}px`, height: `${450 * scale()}px` }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ transform: `scale(${scale()})`, 'transform-origin': 'top left' }}>
          <SlideView slide={props.slides[current()]} />
        </div>
      </div>
      <div class="present-controls" onClick={(e) => e.stopPropagation()}>
        <button class="present-nav-btn" onClick={prev} disabled={current() === 0}>←</button>
        <span class="present-counter">{current() + 1} / {props.slides.length}</span>
        <button class="present-nav-btn" onClick={next} disabled={current() === props.slides.length - 1}>→</button>
        <button class="present-exit-btn" onClick={props.onClose}>✕ Exit</button>
      </div>
    </div>
  )
}

// ─── App ─────────────────────────────────────────────────────────────────────

function App() {
  const [slides, setSlides] = createSignal<Slide[]>(INITIAL_SLIDES)
  const [currentId, setCurrentId] = createSignal(INITIAL_SLIDES[0].id)
  const [presenting, setPresenting] = createSignal(false)
  const [showAddMenu, setShowAddMenu] = createSignal(false)

  const currentIndex = createMemo(() => slides().findIndex(s => s.id === currentId()))
  const currentSlide = createMemo(() => slides()[currentIndex()])

  const updateSlide = (updated: Slide) => setSlides(ss => ss.map(s => s.id === updated.id ? updated : s))

  const addSlide = (layout: SlideLayout) => {
    const slide = newSlide(layout)
    const idx = currentIndex()
    setSlides(ss => [...ss.slice(0, idx + 1), slide, ...ss.slice(idx + 1)])
    setCurrentId(slide.id)
    setShowAddMenu(false)
  }

  const deleteSlide = (id: string) => {
    if (slides().length === 1) return
    const idx = slides().findIndex(s => s.id === id)
    const next = slides().filter(s => s.id !== id)
    setSlides(next)
    setCurrentId(next[Math.max(0, idx - 1)].id)
  }

  const moveSlide = (id: string, dir: -1 | 1) => {
    const idx = slides().findIndex(s => s.id === id)
    const to = idx + dir
    if (to < 0 || to >= slides().length) return
    const ss = [...slides()]
    ;[ss[idx], ss[to]] = [ss[to], ss[idx]]
    setSlides(ss)
  }

  const handleDocClick = (e: MouseEvent) => {
    if (!(e.target as HTMLElement).closest('.add-slide-area')) setShowAddMenu(false)
  }
  onMount(() => document.addEventListener('click', handleDocClick))
  onCleanup(() => document.removeEventListener('click', handleDocClick))

  return (
    <div class="app">
      <header class="topbar">
        <div class="topbar-brand">
          <span class="brand-icon">◈</span>
          <span class="brand-name">DeckForge</span>
        </div>
        <div class="topbar-center">
          <span class="slide-counter">Slide {currentIndex() + 1} of {slides().length}</span>
        </div>
        <div class="topbar-actions">
          <button class="btn-present" onClick={() => setPresenting(true)}>▶ Present</button>
        </div>
      </header>

      <div class="workspace">
        <aside class="sidebar">
          <div class="slide-list">
            <For each={slides()}>{(slide, i) => (
              <div class={`thumb-card ${slide.id === currentId() ? 'active' : ''}`} onClick={() => setCurrentId(slide.id)}>
                <div class="thumb-index">{i() + 1}</div>
                <div class="thumb-frame">
                  <div class="thumb-scaler">
                    <SlideView slide={slide} />
                  </div>
                </div>
                <div class="thumb-actions">
                  <button class="thumb-btn" title="Move up" disabled={i() === 0} onClick={(e) => { e.stopPropagation(); moveSlide(slide.id, -1) }}>↑</button>
                  <button class="thumb-btn" title="Move down" disabled={i() === slides().length - 1} onClick={(e) => { e.stopPropagation(); moveSlide(slide.id, 1) }}>↓</button>
                  <button class="thumb-btn danger" title="Delete" onClick={(e) => { e.stopPropagation(); deleteSlide(slide.id) }}>×</button>
                </div>
              </div>
            )}</For>
          </div>

          <div class="add-slide-area">
            <Show when={showAddMenu()}>
              <div class="add-menu">
                <For each={(['title', 'content', 'bullets', 'two-column', 'quote', 'closing'] as SlideLayout[])}>{(layout) => (
                  <button class="add-menu-item" onClick={() => addSlide(layout)}>{LAYOUT_LABELS[layout]}</button>
                )}</For>
              </div>
            </Show>
            <button class="add-slide-btn" onClick={(e) => { e.stopPropagation(); setShowAddMenu(v => !v) }}>
              {showAddMenu() ? '✕ Cancel' : '+ Add Slide'}
            </button>
          </div>
        </aside>

        <main class="canvas">
          <div class="canvas-inner">
            <Show when={currentSlide()}>
              <div class="canvas-slide-wrap">
                <SlideView slide={currentSlide()} />
              </div>
            </Show>
          </div>
        </main>

        <aside class="editor-panel">
          <div class="panel-header">Edit Slide</div>
          <Show when={currentSlide()}>
            <SlideEditor slide={currentSlide()} onChange={updateSlide} />
          </Show>
        </aside>
      </div>

      <Show when={presenting()}>
        <PresentMode slides={slides()} startIndex={currentIndex()} onClose={() => setPresenting(false)} />
      </Show>
    </div>
  )
}

export default App
