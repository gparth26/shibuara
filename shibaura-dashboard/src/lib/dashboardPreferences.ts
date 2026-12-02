import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'
import { db } from './firebase'
import { sanitizeSelection } from '../data/parameterCatalog'
import type { DashboardPreferences } from '../types'

/**
 * Dashboard preferences
 * ---------------------
 * Firestore  = permanent storage (source of truth)
 *   users/{uid}/dashboardPreferences/{machineId}
 * localStorage = cache, only used to show the dashboard faster while
 *                Firestore is loading.
 */

const cacheKey = (uid: string, machineId: string) => `forgemon.dashboardPrefs.${uid}.${machineId}`

export function readCachedSelection(uid: string, machineId: string): string[] | null {
  try {
    const raw = window.localStorage.getItem(cacheKey(uid, machineId))
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<DashboardPreferences>
    return sanitizeSelection(machineId, parsed.selectedParameters)
  } catch {
    return null
  }
}

export function writeCachedSelection(uid: string, machineId: string, selectedParameters: string[]) {
  try {
    const value: DashboardPreferences = { machineId, selectedParameters, layout: 'grid' }
    window.localStorage.setItem(cacheKey(uid, machineId), JSON.stringify(value))
  } catch {
    // Storage full or blocked (private mode) — the cache is optional.
  }
}

export function clearCachedSelection(uid: string, machineId: string) {
  try {
    window.localStorage.removeItem(cacheKey(uid, machineId))
  } catch {
    // ignore
  }
}

const preferencesDoc = (uid: string, machineId: string) =>
  doc(db, 'users', uid, 'dashboardPreferences', machineId)

/** Returns the saved selection, or null if this user never saved one for this machine. */
export async function fetchSavedSelection(uid: string, machineId: string): Promise<string[] | null> {
  const snapshot = await getDoc(preferencesDoc(uid, machineId))
  if (!snapshot.exists()) return null
  return sanitizeSelection(machineId, snapshot.data().selectedParameters)
}

export async function saveSelection(uid: string, machineId: string, selectedParameters: string[]) {
  await setDoc(preferencesDoc(uid, machineId), {
    machineId,
    selectedParameters,
    layout: 'grid',
    updatedAt: serverTimestamp(),
  })
}

/** Turns a Firebase error into a message a person can act on. */
export function describeFirestoreError(error: unknown): string {
  const code = typeof error === 'object' && error !== null && 'code' in error ? String((error as { code: unknown }).code) : ''
  if (code === 'permission-denied') {
    return 'Firestore refused access to your dashboard preferences. The security rules for users/{uid}/dashboardPreferences have not been published yet (see firestore.rules).'
  }
  if (code === 'unavailable') {
    return 'Firestore is unreachable right now (offline?). Showing your cached or default layout.'
  }
  if (code === 'unauthenticated') {
    return 'Your login has expired. Please sign out and sign in again.'
  }
  return 'Could not reach Firestore for dashboard preferences. Check the browser Console for details.'
}
