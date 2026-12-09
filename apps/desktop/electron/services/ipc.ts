import { app, BrowserWindow, dialog, ipcMain, shell } from 'electron'
import { writeFile } from 'node:fs/promises'
import type { ProspectMutation, UpdatePreference, WindowAction } from '../shared/contract.js'
import { CHANNELS } from '../shared/contract.js'
import { failed, ok } from '../shared/envelope.js'
import { exportAnnotationsSnapshot, mutateAnnotation, readAnnotations } from './annotations.js'
import { getDataset, getIndustry } from './dataset.js'
import { getNews, resetNewsCache } from './news.js'
import { exportShortlistText } from './shortlist-export.js'
import { checkForUpdates, getUpdateStatus, installUpdate, readUpdatePreference, writeUpdatePreference } from './updates.js'

function safeExternal(value: string): boolean {
  try { return ['https:', 'http:'].includes(new URL(value).protocol) } catch { return false }
}

export function registerIpcHandlers(): () => void {
  ipcMain.handle(CHANNELS.industry, () => ok(getIndustry(), 'bundled reviewed dataset'))
  ipcMain.handle(CHANNELS.annotations, async () => ok(await readAnnotations(), 'local prospect store'))
  ipcMain.handle(CHANNELS.annotationMutate, async (_event, mutation: ProspectMutation) => ok(await mutateAnnotation(mutation), 'local prospect store'))
  ipcMain.handle(CHANNELS.news, async (_event, force: boolean) => {
    try {
      const result = await getNews(force)
      return { data: result.payload, meta: { source: 'configured RSS feeds', freshness: result.stale ? 'stale' as const : 'fresh' as const, fetchedAt: Date.now(), failureReason: result.reason || undefined }, errors: result.reason ? [{ source: 'RSS', operation: 'refresh', reason: result.reason }] : [] }
    } catch (error) { return failed({ articles: [], feeds: [] }, 'configured RSS feeds', error instanceof Error ? error.message : String(error)) }
  })
  ipcMain.handle(CHANNELS.resetNewsCache, () => { resetNewsCache(); return ok({ cleared: true }, 'news cache') })
  ipcMain.handle(CHANNELS.appInfo, () => ok({ version: app.getVersion(), packaged: app.isPackaged }, 'app runtime'))
  ipcMain.handle(CHANNELS.updatePreference, async () => ok(await readUpdatePreference(), 'update preferences'))
  ipcMain.handle(CHANNELS.setUpdatePreference, async (_event, value: UpdatePreference) => ok(await writeUpdatePreference(value), 'update preferences'))
  ipcMain.handle(CHANNELS.updateStatus, () => ok(getUpdateStatus(), 'update status'))
  ipcMain.handle(CHANNELS.checkForUpdates, async () => ok(await checkForUpdates(), 'update check'))
  ipcMain.handle(CHANNELS.installUpdate, async () => ok(await installUpdate(), 'update install'))
  ipcMain.handle(CHANNELS.openExternal, async (_event, url: string) => { if (safeExternal(url)) await shell.openExternal(url) })
  ipcMain.handle(CHANNELS.exportShortlist, async (event, format: 'csv' | 'markdown') => {
    const window = BrowserWindow.fromWebContents(event.sender)
    const extension = format === 'csv' ? 'csv' : 'md'
    const result = window ? await dialog.showSaveDialog(window, { defaultPath: `singapore-semiconductor-shortlist.${extension}` }) : await dialog.showSaveDialog({ defaultPath: `singapore-semiconductor-shortlist.${extension}` })
    if (result.canceled || !result.filePath) return null
    await writeFile(result.filePath, exportShortlistText(format, getDataset().companies, await exportAnnotationsSnapshot()), 'utf8')
    return result.filePath
  })
  ipcMain.handle(CHANNELS.windowControl, (event, action: WindowAction) => {
    const window = BrowserWindow.fromWebContents(event.sender)
    if (!window) return
    if (action === 'minimize') window.minimize()
    else if (action === 'close') window.close()
    else if (window.isMaximized()) window.unmaximize()
    else window.maximize()
  })
  return () => { for (const channel of Object.values(CHANNELS)) ipcMain.removeHandler(channel) }
}
