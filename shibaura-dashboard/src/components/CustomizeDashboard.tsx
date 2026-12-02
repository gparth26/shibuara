import { useEffect, useMemo, useState } from 'react'
import { Loader2, RotateCcw, Save, Search, X } from 'lucide-react'
import { PARAMETER_CATEGORIES } from '../data/parameterCatalog'
import type { MachineParameter, ParameterCategory } from '../types'

export type PreferenceSyncStatus = 'loading' | 'synced' | 'defaults' | 'error'

interface CustomizeDashboardProps {
  open: boolean
  machineName: string
  parameters: MachineParameter[]
  selected: string[]
  dirty: boolean
  saving: boolean
  syncStatus: PreferenceSyncStatus
  syncError: string
  onChange: (next: string[]) => void
  onSave: () => void
  onReset: () => void
  onClose: () => void
}

type CategoryFilter = 'All' | ParameterCategory

export function CustomizeDashboard({
  open, machineName, parameters, selected, dirty, saving, syncStatus, syncError,
  onChange, onSave, onReset, onClose,
}: CustomizeDashboardProps) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<CategoryFilter>('All')

  // Close with the Escape key
  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const selectedSet = useMemo(() => new Set(selected), [selected])

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return parameters.filter(p =>
      (category === 'All' || p.category === category) &&
      (!term || `${p.name} ${p.description} ${p.category}`.toLowerCase().includes(term)),
    )
  }, [parameters, search, category])

  const groups = PARAMETER_CATEGORIES
    .map(name => ({ name, items: filtered.filter(p => p.category === name) }))
    .filter(group => group.items.length > 0)

  const toggle = (id: string) => {
    onChange(selectedSet.has(id) ? selected.filter(x => x !== id) : [...selected, id])
  }

  const setGroup = (items: MachineParameter[], checked: boolean) => {
    const ids = items.filter(p => p.available).map(p => p.id)
    if (checked) onChange(Array.from(new Set([...selected, ...ids])))
    else onChange(selected.filter(id => !ids.includes(id)))
  }

  const countFor = (name: ParameterCategory) => {
    const inCategory = parameters.filter(p => p.category === name && p.available)
    return `${inCategory.filter(p => selectedSet.has(p.id)).length}/${inCategory.length}`
  }

  if (!open) return null

  const statusText =
    saving ? 'Saving…'
    : syncStatus === 'loading' ? 'Loading saved preferences…'
    : syncStatus === 'error' ? 'Not synced with Firestore'
    : dirty ? 'Unsaved changes'
    : syncStatus === 'defaults' ? 'Using default layout'
    : 'Saved'

  return (
    <div className="drawer-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
      <aside className="drawer" role="dialog" aria-modal="true" aria-label="Customize dashboard">
        <div className="drawer-header">
          <div>
            <span className="eyebrow">DASHBOARD LAYOUT</span>
            <h2>Customize dashboard</h2>
            <p>{machineName} · changes show on the dashboard straight away</p>
          </div>
          <button className="icon-button" title="Close" onClick={onClose}><X size={18} /></button>
        </div>

        <div className="drawer-tools">
          <div className="search-box drawer-search">
            <Search size={15} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search parameters..." autoFocus />
            {search && <button className="clear-search" title="Clear search" onClick={() => setSearch('')}><X size={13} /></button>}
          </div>
          <div className="category-chips">
            <button className={`chip ${category === 'All' ? 'active' : ''}`} onClick={() => setCategory('All')}>All</button>
            {PARAMETER_CATEGORIES.map(name => (
              <button key={name} className={`chip ${category === name ? 'active' : ''}`} onClick={() => setCategory(name)}>
                {name} <span>{countFor(name)}</span>
              </button>
            ))}
          </div>
        </div>

        {syncStatus === 'error' && syncError && <div className="drawer-error">{syncError}</div>}

        <div className="drawer-body">
          {groups.length === 0 && <p className="empty-state">No parameters match “{search}”.</p>}
          {groups.map(group => {
            const available = group.items.filter(p => p.available)
            const allOn = available.length > 0 && available.every(p => selectedSet.has(p.id))
            return (
              <section key={group.name} className="param-group">
                <div className="param-group-head">
                  <h3>{group.name}</h3>
                  {available.length > 0 && (
                    <button className="link-button" onClick={() => setGroup(group.items, !allOn)}>
                      {allOn ? 'Clear all' : 'Select all'}
                    </button>
                  )}
                </div>
                {group.items.map(p => (
                  <label key={p.id} className={`param-option ${p.available ? '' : 'disabled'}`}>
                    <input
                      type="checkbox"
                      checked={selectedSet.has(p.id)}
                      disabled={!p.available}
                      onChange={() => toggle(p.id)}
                    />
                    <span className="param-option-text">
                      <strong>{p.name}{p.unit && <em>{p.unit}</em>}</strong>
                      <small>{p.available ? p.description : 'Not available on this machine'}</small>
                    </span>
                  </label>
                ))}
              </section>
            )
          })}
        </div>

        <div className="drawer-footer">
          <div className="drawer-status">
            <strong>{selected.length} selected</strong>
            <small className={dirty || syncStatus === 'error' ? 'warn' : ''}>{statusText}</small>
          </div>
          <div className="drawer-actions">
            <button className="cancel-button" onClick={onReset} disabled={saving}><RotateCcw size={14} /> Reset defaults</button>
            <button className="primary-button" onClick={onSave} disabled={saving || syncStatus === 'loading' || (!dirty && syncStatus === 'synced')}>
              {saving ? <Loader2 size={14} className="spin" /> : <Save size={14} />} Save preferences
            </button>
          </div>
        </div>
      </aside>
    </div>
  )
}
