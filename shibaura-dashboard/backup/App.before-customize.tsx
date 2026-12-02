import { db, auth } from "./lib/firebase";
import { collection, getDocs } from "firebase/firestore";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";

import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  Activity, AlertTriangle, ArrowDownRight, ArrowUpRight, Bell, Check,
  ChevronDown, CircleHelp, Clock3, Cpu, Gauge, LayoutDashboard, ListChecks,
  Pencil, Power, RefreshCw, Search, Settings2, ShieldCheck, Thermometer,
  Wifi, X, Zap
} from 'lucide-react'
import { machines as initialMachines, parameters as initialParameters } from './data/mockData'
import type { Machine, Parameter } from './types'

function App() {
  const [user, setUser] = useState<User | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')
  const [authLoading, setAuthLoading] = useState(false)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, currentUser => {
      setUser(currentUser)
      setAuthReady(true)
    })
    return unsubscribe
  }, [])

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setAuthError('')
    setAuthLoading(true)
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password)
    } catch (error) {
      console.error('Login failed:', error)
      setAuthError('Login failed. Check your email and password, and confirm Email/Password sign-in is enabled in Firebase.')
    } finally {
      setAuthLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      await signOut(auth)
    } catch (error) {
      console.error('Sign-out failed:', error)
      setNotice('Could not sign out. Please try again.')
    }
  }

  const [selectedMachineId, setSelectedMachineId] = useState(initialMachines[0].id)
  const [machines] = useState<Machine[]>(initialMachines)
  const [params, setParams] = useState<Parameter[]>(initialParameters)
  const [editing, setEditing] = useState<Parameter | null>(null)
  const [newValue, setNewValue] = useState('')
  const [confirmWrite, setConfirmWrite] = useState(false)
  const [notice, setNotice] = useState('')
  const [search, setSearch] = useState('')
  const [lastRefresh] = useState(new Date())

  const selectedMachine = machines.find(m => m.id === selectedMachineId) ?? machines[0]
  const visibleParams = useMemo(
    () => params.filter(p => `${p.name} ${p.nodeId}`.toLowerCase().includes(search.toLowerCase())),
    [params, search],
  )

  const openEditor = (parameter: Parameter) => {
    if (!parameter.writable) return
    setEditing(parameter)
    setNewValue(String(parameter.value))
    setConfirmWrite(false)
  }

  const testFirebase = async () => {
    try {
      const snapshot = await getDocs(collection(db, "machines"));
      console.log("Firebase connected!");
      console.log("Machines found:", snapshot.size);
      setNotice(`Firebase connected successfully. ${snapshot.size} machine documents found.`);
    } catch (error) {
      console.error("Firebase test failed:", error);
      setNotice("Firebase test failed. Check the browser Console for details.");
    }
  };

  const requestWrite = () => {
    if (!editing) return
    const value = Number(newValue)
    if (!Number.isFinite(value) || value < editing.min || value > editing.max) {
      setNotice(`Enter a value between ${editing.min} and ${editing.max} ${editing.unit}.`)
      return
    }
    setConfirmWrite(true)
  }

  const applyDemoWrite = () => {
    if (!editing) return
    const value = Number(newValue)
    setParams(current => current.map(p => p.id === editing.id ? { ...p, value } : p))
    setEditing(null)
    setConfirmWrite(false)
    setNotice('Demo value updated in this browser only. No machine was changed.')
  }

  if (!authReady) {
    return <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', fontFamily: 'Arial, sans-serif' }}>Checking login...</div>
  }

  if (!user) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: '24px', background: '#f3f6fb', fontFamily: 'Arial, sans-serif' }}>
        <form onSubmit={handleLogin} style={{ width: '100%', maxWidth: '400px', padding: '32px', background: '#ffffff', borderRadius: '14px', boxShadow: '0 12px 40px rgba(15, 23, 42, 0.10)' }}>
          <div style={{ fontSize: '13px', fontWeight: 700, letterSpacing: '2px', color: '#2563eb', marginBottom: '10px' }}>FORGEMON · INDUSTRIAL SYSTEMS</div>
          <h1 style={{ margin: '0 0 8px', color: '#111827', fontSize: '26px' }}>Sign in</h1>
          <p style={{ margin: '0 0 24px', color: '#64748b', fontSize: '14px' }}>Sign in to access the machine monitoring dashboard.</p>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '7px', color: '#334155' }}>Email</label>
          <input type="email" required autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@example.com" style={{ boxSizing: 'border-box', width: '100%', padding: '12px', border: '1px solid #cbd5e1', borderRadius: '8px', marginBottom: '16px', fontSize: '14px' }} />
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '7px', color: '#334155' }}>Password</label>
          <input type="password" required autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password" style={{ boxSizing: 'border-box', width: '100%', padding: '12px', border: '1px solid #cbd5e1', borderRadius: '8px', marginBottom: '16px', fontSize: '14px' }} />
          {authError && <p role="alert" style={{ color: '#b91c1c', background: '#fef2f2', padding: '10px', borderRadius: '7px', fontSize: '13px' }}>{authError}</p>}
          <button type="submit" disabled={authLoading} style={{ width: '100%', padding: '12px', border: 0, borderRadius: '8px', background: authLoading ? '#94a3b8' : '#2563eb', color: '#fff', fontWeight: 700, cursor: authLoading ? 'wait' : 'pointer' }}>{authLoading ? 'Signing in...' : 'Sign in'}</button>
        </form>
      </div>
    )
  }

  return (

    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><Cpu size={21} /></div>
          <div><strong>FORGE<span>MON</span></strong><small>INDUSTRIAL SYSTEMS</small></div>
        </div>
        <div className="site-label">WORKSPACE</div>
        <button className="nav-item active"><LayoutDashboard size={17} /> Overview</button>
        <button className="nav-item" onClick={() => document.getElementById('parameters')?.scrollIntoView({ behavior: 'smooth' })}><Settings2 size={17} /> Parameters</button>
        <button className="nav-item" onClick={() => setNotice('Alarm history will be added in a later phase.')}><Bell size={17} /> Alarm history <span className="nav-count">1</span></button>
        <button className="nav-item" onClick={() => setNotice('User management and role assignment will be added in the next phase.')}><ShieldCheck size={17} /> User access</button>
        <div className="sidebar-bottom">
          <div className="connection-card">
            <div className="connection-top"><span className="pulse-dot" /> Demo environment</div>
            <p>Values shown are sample data. OPC UA is not connected.</p>
          </div>
          <div className="user-profile">
            <div className="avatar">AD</div>
            <div><strong>{user.email ?? 'Signed-in user'}</strong><small>Authenticated user</small></div>
            <ChevronDown size={15} className="muted-icon" />
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> <strong>Machine overview</strong></div>
          <div className="top-actions">
            <div className="environment"><span className="pulse-dot" /> DEMO MODE</div>
            <button className="icon-button" title="Help" onClick={() => setNotice('This dashboard currently uses sample data.')}><CircleHelp size={18} /></button>
            <button className="icon-button notification" title="Notifications" onClick={() => setNotice('No new notifications.')}><Bell size={18} /></button>
            <span style={{ fontSize: '12px', color: '#64748b' }}>{user.email}</span>
            <button className="icon-button" title="Sign out" onClick={handleLogout}>Sign out</button>
            <div className="top-avatar">{(user.email?.[0] ?? 'U').toUpperCase()}</div>
          </div>
        </header>

        <div className="content">
          <section className="page-heading">
            <div>
              <div className="eyebrow">FACTORY MONITORING</div>
              <h1>Machine overview</h1>
              <p>Monitor machine health, review live values and manage approved parameters.</p>
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                onClick={testFirebase}
                style={{
                  padding: '10px 14px',
                  borderRadius: '8px',
                  border: '1px solid #2563eb',
                  background: '#2563eb',
                  color: '#ffffff',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Test Firebase Connection
              </button>
              <button className="refresh-button" onClick={() => setNotice('Demo data refreshed. Live refresh will be connected later.')}><RefreshCw size={15} /> Refresh data</button>
            </div>
          </section>

          <section className="status-strip">
            <div className="status-main"><span className="status-icon"><Wifi size={17} /></span><div><strong>Cloud connection: Demo</strong><small>Not connected to factory gateway or OPC UA</small></div></div>
            <div className="status-right"><span className="demo-tag">SIMULATED DATA</span><span className="updated">Last refresh {lastRefresh.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span></div>
          </section>

          <section className="section-block">
            <div className="section-heading"><div><h2>Machines</h2><p>Select a machine to view its operating values</p></div><span className="machine-total">{machines.length} MACHINES</span></div>
            <div className="machine-grid">
              {machines.map(machine => (
                <button key={machine.id} className={`machine-card ${selectedMachineId === machine.id ? 'selected' : ''}`} onClick={() => setSelectedMachineId(machine.id)}>
                  <div className="machine-card-top"><span className="machine-id">{machine.id}</span><span className={`status-pill ${machine.status.toLowerCase()}`}><i />{machine.status}</span></div>
                  <h3>{machine.name}</h3><p>{machine.model}</p>
                  <div className="machine-card-bottom"><span>Production today</span><strong>{machine.production.toLocaleString()} <small>/ {machine.target.toLocaleString()}</small></strong></div>
                  <div className="progress-track"><div style={{ width: `${Math.min(100, machine.production / machine.target * 100)}%` }} /></div>
                </button>
              ))}
            </div>
          </section>

          <section className="section-block">
            <div className="section-heading"><div><h2>{selectedMachine.name}</h2><p>{selectedMachine.id} <span className="dot-separator">•</span> {selectedMachine.model}</p></div><span className={`status-pill ${selectedMachine.status.toLowerCase()}`}><i />{selectedMachine.status}</span></div>
            <div className="metrics-grid">
              <Metric icon={<Activity size={17} />} label="Cycle time" value={selectedMachine.cycleTime ? selectedMachine.cycleTime.toFixed(1) : '—'} unit="sec" trend="−2.4%" positive />
              <Metric icon={<Thermometer size={17} />} label="Barrel temperature" value={selectedMachine.temperature} unit="°C" trend="+1.2%" />
              <Metric icon={<Gauge size={17} />} label="Injection pressure" value={selectedMachine.pressure} unit="bar" trend="Stable" />
              <Metric icon={<Zap size={17} />} label="Production today" value={selectedMachine.production.toLocaleString()} unit={`of ${selectedMachine.target.toLocaleString()}`} trend={`${Math.round(selectedMachine.production / selectedMachine.target * 100)}% target`} positive />
            </div>
          </section>

          <section className="section-block parameter-section" id="parameters">
            <div className="section-heading parameter-heading">
              <div><h2>Machine parameters</h2><p>Review current values and edit approved settings</p></div>
              <div className="parameter-tools"><div className="search-box"><Search size={15} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search parameters..." /></div><button className="filter-button"><ListChecks size={15} /> All values <ChevronDown size={14} /></button></div>
            </div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>PARAMETER</th><th>NODE IDENTIFIER</th><th>CURRENT VALUE</th><th>ACCESS</th><th></th></tr></thead>
                <tbody>
                  {visibleParams.map(parameter => (
                    <tr key={parameter.id}>
                      <td><strong>{parameter.name}</strong><small>{parameter.description}</small></td>
                      <td><code>{parameter.nodeId}</code></td>
                      <td><span className="value-cell">{parameter.value.toLocaleString()} <small>{parameter.unit}</small></span></td>
                      <td>{parameter.writable ? <span className="access writable"><Pencil size={12} /> Writable</span> : <span className="access readonly"><ShieldCheck size={12} /> Read only</span>}</td>
                      <td>{parameter.writable ? <button className="edit-button" onClick={() => openEditor(parameter)}><Pencil size={13} /> Edit</button> : <span className="dash">—</span>}</td>
                    </tr>
                  ))}
                  {visibleParams.length === 0 && <tr><td colSpan={5} className="empty-state">No matching parameters.</td></tr>}
                </tbody>
              </table>
            </div>
            <div className="table-foot"><span>Showing {visibleParams.length} of {params.length} parameters</span><span><ShieldCheck size={13} /> Write access will be restricted by user role and machine safety rules.</span></div>
          </section>

          <footer><span>FORGEMON <b>•</b> INDUSTRIAL MACHINE MONITORING</span><span>Dashboard prototype · v0.1.0</span></footer>
        </div>
      </main>

      {notice && <div className="toast"><span><Check size={16} /></span>{notice}<button onClick={() => setNotice('')}><X size={15} /></button></div>}

      {editing && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setEditing(null) }}>
        <div className="modal">
          <div className="modal-header"><div><span className="eyebrow">PARAMETER CONTROL</span><h2>Edit {editing.name}</h2></div><button className="icon-button" onClick={() => setEditing(null)}><X size={18} /></button></div>
          {!confirmWrite ? <>
            <div className="warning-box"><AlertTriangle size={17} /><p><strong>Demo mode only</strong><br />This changes the value displayed in this browser. It does not write to the machine.</p></div>
            <label className="field-label">New value <span>Range: {editing.min}–{editing.max} {editing.unit}</span></label>
            <div className="value-input"><input type="number" min={editing.min} max={editing.max} step="any" value={newValue} onChange={e => setNewValue(e.target.value)} autoFocus /><span>{editing.unit}</span></div>
            <div className="node-reference"><small>OPC UA NODE</small><code>{editing.nodeId}</code></div>
            <div className="modal-actions"><button className="cancel-button" onClick={() => setEditing(null)}>Cancel</button><button className="primary-button" onClick={requestWrite}>Review change <ArrowUpRight size={15} /></button></div>
          </> : <>
            <div className="confirm-icon"><AlertTriangle size={22} /></div>
            <h3>Confirm parameter update</h3>
            <p className="confirm-copy">You are changing <strong>{editing.name}</strong> on <strong>{selectedMachine.name}</strong>.</p>
            <div className="change-summary"><div><small>Current value</small><strong>{editing.value} {editing.unit}</strong></div><ArrowDownRight size={18} /><div><small>New value</small><strong>{Number(newValue)} {editing.unit}</strong></div></div>
            <p className="confirm-note">In the connected version, this step will require server-side permission checks, machine-state validation and read-back verification.</p>
            <div className="modal-actions"><button className="cancel-button" onClick={() => setConfirmWrite(false)}>Go back</button><button className="primary-button" onClick={applyDemoWrite}>Apply demo change <Check size={15} /></button></div>
          </>}
        </div>
      </div>}
    </div>
  )
}

function Metric({ icon, label, value, unit, trend, positive = false }: { icon: React.ReactNode; label: string; value: string | number; unit: string; trend: string; positive?: boolean }) {
  return <div className="metric-card"><div className="metric-top"><span className="metric-icon">{icon}</span><span className="metric-label">{label}</span></div><div className="metric-value">{value}<small>{unit}</small></div><div className={`metric-trend ${positive ? 'positive' : ''}`}>{positive ? <ArrowDownRight size={13} /> : <Clock3 size={12} />}{trend} <span>{positive ? 'vs previous shift' : 'current reading'}</span></div></div>
}

export default App
