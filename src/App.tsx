import { createSignal, createMemo, For, Show, Switch, Match } from 'solid-js'
import {
  contacts, addContact, updateContact, deleteContact, addNote, deleteNote,
  type Contact, type Status,
} from './store'
import './App.css'

const STATUS_LABELS: Record<Status, string> = {
  lead: 'Lead',
  prospect: 'Prospect',
  customer: 'Customer',
  churned: 'Churned',
}

const STATUS_ORDER: Status[] = ['lead', 'prospect', 'customer', 'churned']

function statusColor(s: Status) {
  return { lead: '#6366f1', prospect: '#f59e0b', customer: '#10b981', churned: '#6b7280' }[s]
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

// ── Contact Form ─────────────────────────────────────────────────────────────

interface FormData { name: string; email: string; phone: string; company: string; status: Status }

function ContactForm(props: {
  initial?: FormData
  onSave: (d: FormData) => void
  onCancel: () => void
}) {
  const blank: FormData = { name: '', email: '', phone: '', company: '', status: 'lead' }
  const init = props.initial ?? blank
  const [form, setForm] = createSignal<FormData>({ ...init })
  const set = (k: keyof FormData) => (e: Event) =>
    setForm(f => ({ ...f, [k]: (e.target as HTMLInputElement).value }))

  const handleSubmit = (e: Event) => {
    e.preventDefault()
    const f = form()
    if (!f.name.trim()) return
    props.onSave(f)
  }

  return (
    <form class="crm-form" onSubmit={handleSubmit}>
      <div class="form-row">
        <label>Name *</label>
        <input value={form().name} onInput={set('name')} placeholder="Full name" required />
      </div>
      <div class="form-row">
        <label>Email</label>
        <input type="email" value={form().email} onInput={set('email')} placeholder="email@example.com" />
      </div>
      <div class="form-row">
        <label>Phone</label>
        <input value={form().phone} onInput={set('phone')} placeholder="+1 555-0000" />
      </div>
      <div class="form-row">
        <label>Company</label>
        <input value={form().company} onInput={set('company')} placeholder="Company name" />
      </div>
      <div class="form-row">
        <label>Status</label>
        <select value={form().status} onChange={set('status') as any}>
          <For each={STATUS_ORDER}>{s => <option value={s}>{STATUS_LABELS[s]}</option>}</For>
        </select>
      </div>
      <div class="form-actions">
        <button type="button" class="btn-secondary" onClick={props.onCancel}>Cancel</button>
        <button type="submit" class="btn-primary">Save</button>
      </div>
    </form>
  )
}

// ── Contact Detail ────────────────────────────────────────────────────────────

function ContactDetail(props: { contact: Contact; onBack: () => void; onEdit: () => void }) {
  const [note, setNote] = createSignal('')

  const submitNote = (e: Event) => {
    e.preventDefault()
    const t = note().trim()
    if (!t) return
    addNote(props.contact.id, t)
    setNote('')
  }

  return (
    <div class="detail-view">
      <div class="detail-header">
        <button class="btn-back" onClick={props.onBack}>← Back</button>
        <div class="detail-header-actions">
          <button class="btn-secondary" onClick={props.onEdit}>Edit</button>
          <button class="btn-danger" onClick={() => {
            if (confirm(`Delete ${props.contact.name}?`)) {
              deleteContact(props.contact.id)
              props.onBack()
            }
          }}>Delete</button>
        </div>
      </div>

      <div class="detail-card">
        <div class="detail-avatar">{props.contact.name[0].toUpperCase()}</div>
        <div class="detail-info">
          <h2>{props.contact.name}</h2>
          <Show when={props.contact.company}>
            <p class="detail-company">{props.contact.company}</p>
          </Show>
          <span class="status-badge" style={{ background: statusColor(props.contact.status) }}>
            {STATUS_LABELS[props.contact.status]}
          </span>
        </div>
      </div>

      <div class="detail-fields">
        <Show when={props.contact.email}>
          <div class="detail-field">
            <span class="field-label">Email</span>
            <a href={`mailto:${props.contact.email}`}>{props.contact.email}</a>
          </div>
        </Show>
        <Show when={props.contact.phone}>
          <div class="detail-field">
            <span class="field-label">Phone</span>
            <a href={`tel:${props.contact.phone}`}>{props.contact.phone}</a>
          </div>
        </Show>
        <div class="detail-field">
          <span class="field-label">Added</span>
          <span>{formatDate(props.contact.createdAt)}</span>
        </div>
      </div>

      <div class="notes-section">
        <h3>Notes</h3>
        <form class="note-form" onSubmit={submitNote}>
          <input
            value={note()}
            onInput={e => setNote(e.currentTarget.value)}
            placeholder="Add a note…"
          />
          <button type="submit" class="btn-primary">Add</button>
        </form>
        <div class="notes-list">
          <Show when={props.contact.notes.length === 0}>
            <p class="empty-notes">No notes yet.</p>
          </Show>
          <For each={[...props.contact.notes].reverse()}>
            {n => (
              <div class="note-item">
                <p class="note-text">{n.text}</p>
                <div class="note-meta">
                  <span>{formatDate(n.createdAt)}</span>
                  <button class="btn-link-danger" onClick={() => deleteNote(props.contact.id, n.id)}>
                    Delete
                  </button>
                </div>
              </div>
            )}
          </For>
        </div>
      </div>
    </div>
  )
}

// ── Contact List ──────────────────────────────────────────────────────────────

function ContactList(props: { onSelect: (id: string) => void; onAdd: () => void }) {
  const [search, setSearch] = createSignal('')
  const [filterStatus, setFilterStatus] = createSignal<Status | 'all'>('all')

  const filtered = createMemo(() => {
    const q = search().toLowerCase()
    const s = filterStatus()
    return contacts.filter(c => {
      const matchStatus = s === 'all' || c.status === s
      const matchSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q)
      return matchStatus && matchSearch
    })
  })

  const stats = createMemo(() =>
    STATUS_ORDER.reduce((acc, s) => {
      acc[s] = contacts.filter(c => c.status === s).length
      return acc
    }, {} as Record<Status, number>)
  )

  return (
    <div class="list-view">
      <div class="crm-header">
        <div>
          <h1 class="crm-title">Contacts</h1>
          <p class="crm-subtitle">{contacts.length} total contacts</p>
        </div>
        <button class="btn-primary" onClick={props.onAdd}>+ Add Contact</button>
      </div>

      <div class="stats-row">
        <For each={STATUS_ORDER}>
          {s => (
            <button
              class={`stat-chip ${filterStatus() === s ? 'active' : ''}`}
              style={{ '--chip-color': statusColor(s) } as any}
              onClick={() => setFilterStatus(f => f === s ? 'all' : s)}
            >
              <span class="stat-count">{stats()[s]}</span>
              <span class="stat-label">{STATUS_LABELS[s]}</span>
            </button>
          )}
        </For>
      </div>

      <div class="search-bar">
        <input
          value={search()}
          onInput={e => setSearch(e.currentTarget.value)}
          placeholder="Search contacts…"
          class="search-input"
        />
        <Show when={search() || filterStatus() !== 'all'}>
          <button class="btn-link" onClick={() => { setSearch(''); setFilterStatus('all') }}>
            Clear
          </button>
        </Show>
      </div>

      <div class="contacts-table">
        <div class="table-header">
          <span>Name</span>
          <span>Company</span>
          <span>Email</span>
          <span>Status</span>
          <span>Added</span>
        </div>
        <Show when={filtered().length === 0}>
          <div class="empty-state">
            <p>No contacts found.</p>
            <button class="btn-primary" onClick={props.onAdd}>Add your first contact</button>
          </div>
        </Show>
        <For each={filtered()}>
          {c => (
            <div class="table-row" onClick={() => props.onSelect(c.id)}>
              <span class="contact-name">
                <span class="avatar-sm">{c.name[0].toUpperCase()}</span>
                {c.name}
              </span>
              <span class="text-muted">{c.company || '—'}</span>
              <span class="text-muted">{c.email || '—'}</span>
              <span>
                <span class="status-badge" style={{ background: statusColor(c.status) }}>
                  {STATUS_LABELS[c.status]}
                </span>
              </span>
              <span class="text-muted">{formatDate(c.createdAt)}</span>
            </div>
          )}
        </For>
      </div>
    </div>
  )
}

// ── App Shell ─────────────────────────────────────────────────────────────────

type View = 'list' | 'detail' | 'add' | 'edit'

export default function App() {
  const [view, setView] = createSignal<View>('list')
  const [selectedId, setSelectedId] = createSignal<string | null>(null)

  const selected = createMemo(() => contacts.find(c => c.id === selectedId()))

  const goList = () => setView('list')

  const goDetail = (id: string) => {
    setSelectedId(id)
    setView('detail')
  }

  const goAdd = () => {
    setSelectedId(null)
    setView('add')
  }

  const goEdit = () => setView('edit')

  return (
    <div class="crm-app">
      <aside class="sidebar">
        <div class="sidebar-brand">
          <span class="brand-icon">◈</span>
          <span class="brand-name">CRM</span>
        </div>
        <nav class="sidebar-nav">
          <button class={`nav-item ${view() === 'list' || view() === 'detail' || view() === 'add' || view() === 'edit' ? 'active' : ''}`} onClick={goList}>
            Contacts
          </button>
        </nav>
      </aside>

      <main class="main-content">
        <Switch>
          <Match when={view() === 'list'}>
            <ContactList onSelect={goDetail} onAdd={goAdd} />
          </Match>
          <Match when={view() === 'detail' && selected()}>
            <ContactDetail
              contact={selected()!}
              onBack={goList}
              onEdit={goEdit}
            />
          </Match>
          <Match when={view() === 'add'}>
            <div class="form-page">
              <div class="form-page-header">
                <button class="btn-back" onClick={goList}>← Back</button>
                <h2>New Contact</h2>
              </div>
              <ContactForm
                onSave={data => {
                  const c = addContact(data)
                  goDetail(c.id)
                }}
                onCancel={goList}
              />
            </div>
          </Match>
          <Match when={view() === 'edit' && selected()}>
            <div class="form-page">
              <div class="form-page-header">
                <button class="btn-back" onClick={goDetail.bind(null, selectedId()!)}>← Back</button>
                <h2>Edit Contact</h2>
              </div>
              <ContactForm
                initial={{
                  name: selected()!.name,
                  email: selected()!.email,
                  phone: selected()!.phone,
                  company: selected()!.company,
                  status: selected()!.status,
                }}
                onSave={data => {
                  updateContact(selectedId()!, data)
                  goDetail(selectedId()!)
                }}
                onCancel={() => goDetail(selectedId()!)}
              />
            </div>
          </Match>
        </Switch>
      </main>
    </div>
  )
}
