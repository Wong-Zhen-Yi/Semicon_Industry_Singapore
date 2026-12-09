import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const storeRoot = join(process.cwd(), '.tmp', 'update-prefs-test')

vi.mock('electron', () => ({
  app: {
    isPackaged: false,
    getVersion: () => '0.1.0',
  },
}))

vi.mock('./annotations.js', () => ({
  annotationsPath: () => join(storeRoot, 'prospects.json'),
}))

describe('update preferences', () => {
  beforeEach(async () => {
    await rm(storeRoot, { recursive: true, force: true })
    await mkdir(storeRoot, { recursive: true })
    vi.resetModules()
  })

  afterEach(async () => {
    await rm(storeRoot, { recursive: true, force: true })
  })

  it('defaults autoCheck on and persists the toggle atomically', async () => {
    const updates = await import('./updates.js')
    expect(await updates.readUpdatePreference()).toEqual({ autoCheck: true })
    await updates.writeUpdatePreference({ autoCheck: false })
    const raw = JSON.parse(await readFile(join(storeRoot, 'update-preferences.json'), 'utf8'))
    expect(raw).toEqual({ version: 1, autoCheck: false })
    vi.resetModules()
    const again = await import('./updates.js')
    expect(await again.readUpdatePreference()).toEqual({ autoCheck: false })
  })

  it('reports unavailable status for developer runs', async () => {
    const updates = await import('./updates.js')
    const status = await updates.checkForUpdates()
    expect(status).toEqual({
      state: 'unavailable',
      reason: expect.stringMatching(/installed Windows build/i),
    })
  })

  it('rejects install before a successful packaged check', async () => {
    const updates = await import('./updates.js')
    const status = await updates.installUpdate()
    expect(status.state).toBe('unavailable')
  })

  it('recovers from a corrupt preference file', async () => {
    await mkdir(storeRoot, { recursive: true })
    await writeFile(join(storeRoot, 'update-preferences.json'), '{not-json', 'utf8')
    const updates = await import('./updates.js')
    expect(await updates.readUpdatePreference()).toEqual({ autoCheck: true })
    expect(dirname(updates.updatePreferencePath())).toBe(storeRoot)
  })
})
