import { app, BrowserWindow, shell } from 'electron'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { registerIpcHandlers } from './services/ipc.js'
import { maybeAutoCheck } from './services/updates.js'

const dirname = fileURLToPath(new URL('.', import.meta.url))
const isDev = !app.isPackaged
let dispose: (() => void) | null = null

function createWindow(): BrowserWindow {
  const window = new BrowserWindow({
    width: 1600,
    height: 1000,
    minWidth: 1280,
    minHeight: 720,
    show: false,
    backgroundColor: '#071019',
    title: 'Singapore Semiconductor Terminal',
    frame: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: join(dirname, '../preload/preload.mjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  })
  window.once('ready-to-show', () => window.show())
  window.webContents.setWindowOpenHandler(({ url }) => {
    if (isSafeUrl(url)) void shell.openExternal(url)
    return { action: 'deny' }
  })
  window.webContents.on('will-navigate', (event) => event.preventDefault())
  const devUrl = process.env.ELECTRON_RENDERER_URL
  if (isDev && devUrl) void window.loadURL(devUrl)
  else void window.loadFile(join(dirname, '../renderer/index.html'))
  return window
}

function isSafeUrl(value: string): boolean {
  try { return ['https:', 'http:'].includes(new URL(value).protocol) } catch { return false }
}

app.setAppUserModelId('com.singapore.semiconductor.terminal')

app.whenReady().then(() => {
  dispose = registerIpcHandlers()
  createWindow()
  void maybeAutoCheck()
  app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) createWindow() })
})

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit() })
app.on('will-quit', () => { dispose?.(); dispose = null })
