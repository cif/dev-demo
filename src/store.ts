import { createStore, produce } from 'solid-js/store'

export type Status = 'lead' | 'prospect' | 'customer' | 'churned'

export interface Note {
  id: string
  text: string
  createdAt: string
}

export interface Contact {
  id: string
  name: string
  email: string
  phone: string
  company: string
  status: Status
  notes: Note[]
  createdAt: string
}

const STORAGE_KEY = 'crm-contacts'

const SAMPLE_CONTACTS: Contact[] = [
  {
    id: '1',
    name: 'Alice Johnson',
    email: 'alice@acme.com',
    phone: '+1 555-0101',
    company: 'Acme Corp',
    status: 'customer',
    notes: [{ id: 'n1', text: 'Signed annual contract in January.', createdAt: '2026-01-15T10:00:00Z' }],
    createdAt: '2026-01-10T09:00:00Z',
  },
  {
    id: '2',
    name: 'Bob Martinez',
    email: 'bob@startupxyz.io',
    phone: '+1 555-0202',
    company: 'StartupXYZ',
    status: 'prospect',
    notes: [{ id: 'n2', text: 'Had a great demo call. Following up next week.', createdAt: '2026-02-20T14:00:00Z' }],
    createdAt: '2026-02-15T11:00:00Z',
  },
  {
    id: '3',
    name: 'Carol White',
    email: 'carol@bigco.com',
    phone: '+1 555-0303',
    company: 'BigCo Inc',
    status: 'lead',
    notes: [],
    createdAt: '2026-03-01T08:00:00Z',
  },
]

function loadContacts(): Contact[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  return SAMPLE_CONTACTS
}

function saveContacts(contacts: Contact[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts))
}

const [contacts, setContacts] = createStore<Contact[]>(loadContacts())

function persist() {
  saveContacts(contacts)
}

export { contacts }

export function addContact(data: Omit<Contact, 'id' | 'notes' | 'createdAt'>) {
  const contact: Contact = {
    ...data,
    id: crypto.randomUUID(),
    notes: [],
    createdAt: new Date().toISOString(),
  }
  setContacts(produce(c => { c.push(contact) }))
  persist()
  return contact
}

export function updateContact(id: string, data: Partial<Omit<Contact, 'id' | 'notes' | 'createdAt'>>) {
  setContacts(c => c.id === id, produce(c => { Object.assign(c, data) }))
  persist()
}

export function deleteContact(id: string) {
  setContacts(c => c.filter(x => x.id !== id))
  persist()
}

export function addNote(contactId: string, text: string) {
  const note: Note = { id: crypto.randomUUID(), text, createdAt: new Date().toISOString() }
  setContacts(c => c.id === contactId, 'notes', produce(n => { n.push(note) }))
  persist()
}

export function deleteNote(contactId: string, noteId: string) {
  setContacts(c => c.id === contactId, 'notes', n => n.filter(x => x.id !== noteId))
  persist()
}
