import { app } from 'electron'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { z } from 'zod'
import type { UpdatePreference, UpdateStatus } from '../shared/contract.js'
import { annotationsPath } from './annotations.js'

const preferenceSchema = z.object({
  version: z.literal(1),
  autoCheck: z.boolean(),
})

const defaultPreference: UpdatePreference = { autoCheck: true }

let preference: UpdatePreference | null = null
let status: UpdateStatus = { state: 'idle' }
let configured = false
let updaterPromise: Promise<import('electron-updater').AppUpdater | null> | null = null
let writeChain: Promise<void> = Promise.resolve()

export function updatePreferencePath(): string {
  return join(dirname(annotationsPath()), 'update-preferences.json')
}

export function getUpdateStatus(): UpdateStatus {
  return status
}

export function setUpdateStatus(next: UpdateStatus): UpdateStatus {
  status = next
  return status
}

export async function readUpdatePreference(): Promise<UpdatePreference> {
  if (preference) return preference
  try {
    const parsed = preferenceSchema.safeParse(JSON.parse(await readFile(updatePreferencePath(), 'utf8')))
    preference = parsed.success ? { autoCheck: parsed.data.autoCheck } : { ...defaultPreference }
  } catch (error) {
    if (!error || typeof error !== 'object' || !('code' in error) || error.code !== 'ENOENT') {
      if (!(error instanceof SyntaxError)) throw error
    }
    preference = { ...defaultPreference }
  }
  return preference
}

async function persistPreference(value: UpdatePreference): Promise<void> {
  const target = updatePreferencePath()
  await mkdir(dirname(target), { recursive: true })
  const temporary = `${target}.${process.pid}.tmp`
  await writeFile(temporary, JSON.stringify({ version: 1, autoCheck: value.autoCheck }, null, 2), 'utf8')
  await rename(temporary, target)
}

export async function writeUpdatePreference(value: UpdatePreference): Promise<UpdatePreference> {
  const next = { autoCheck: Boolean(value.autoCheck) }
  const run = writeChain.then(async () => {
    await persistPreference(next)
    preference = next
  })
  writeChain = run.then(() => undefined, () => undefined)
  await run
  return next
}

export function unavailableReason(): string {
  if (!app.isPackaged) return 'Update checks work on the installed Windows build. This developer run cannot download releases.'
  return 'Update checks are not available in this build.'
}

function statusVersion(): string {
  return status.state === 'available' || status.state === 'downloading' || status.state === 'ready' || status.state === 'up-to-date'
    ? status.version
    : app.getVersion()
}

async function ensureUpdater(): Promise<import('electron-updater').AppUpdater | null> {
  if (!app.isPackaged) return null
  if (!updaterPromise) {
    updaterPromise = import('electron-updater').then(({ autoUpdater }) => {
      if (!configured) {
        autoUpdater.autoDownload = false
        autoUpdater.autoInstallOnAppQuit = false
        autoUpdater.on('checking-for-update', () => { status = { state: 'checking' } })
        autoUpdater.on('update-available', (info) => { status = { state: 'available', version: String(info.version) } })
        autoUpdater.on('update-not-available', (info) => { status = { state: 'up-to-date', version: String(info.version ?? app.getVersion()) } })
        autoUpdater.on('download-progress', (progress) => {
          status = { state: 'downloading', percent: Math.round(progress.percent), version: statusVersion() }
        })
        autoUpdater.on('update-downloaded', (info) => { status = { state: 'ready', version: String(info.version) } })
        autoUpdater.on('error', (error) => { status = { state: 'error', message: error instanceof Error ? error.message : String(error) } })
        configured = true
      }
      return autoUpdater
    })
  }
  return updaterPromise
}

export async function checkForUpdates(): Promise<UpdateStatus> {
  const updater = await ensureUpdater()
  if (!updater) {
    status = { state: 'unavailable', reason: unavailableReason() }
    return status
  }
  status = { state: 'checking' }
  try {
    const result = await updater.checkForUpdates()
    if (!result) {
      status = { state: 'error', message: 'No update feed responded. Publish a Windows release, then try again.' }
      return status
    }
    if (status.state === 'checking') status = { state: 'up-to-date', version: app.getVersion() }
    return status
  } catch (error) {
    status = { state: 'error', message: error instanceof Error ? error.message : String(error) }
    return status
  }
}

export async function installUpdate(): Promise<UpdateStatus> {
  const updater = await ensureUpdater()
  if (!updater) {
    status = { state: 'unavailable', reason: unavailableReason() }
    return status
  }
  if (status.state !== 'available' && status.state !== 'ready' && status.state !== 'downloading') {
    status = { state: 'error', message: 'Check for updates first, then install when a newer build is available.' }
    return status
  }
  const version = statusVersion()
  if (status.state !== 'ready') {
    status = { state: 'downloading', percent: status.state === 'downloading' ? status.percent : 0, version }
    try {
      await updater.downloadUpdate()
      status = { state: 'ready', version }
    } catch (error) {
      status = { state: 'error', message: error instanceof Error ? error.message : String(error) }
      return status
    }
  }
  updater.quitAndInstall(false, true)
  return status
}

export async function maybeAutoCheck(): Promise<void> {
  const prefs = await readUpdatePreference()
  if (!prefs.autoCheck || !app.isPackaged) return
  await checkForUpdates()
}
