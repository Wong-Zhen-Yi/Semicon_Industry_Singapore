import { contextBridge, ipcRenderer } from 'electron'
import type { DesktopApi } from './shared/contract.js'
import { CHANNELS } from './shared/contract.js'

const api: DesktopApi = {
  industry: () => ipcRenderer.invoke(CHANNELS.industry),
  news: (force = false) => ipcRenderer.invoke(CHANNELS.news, force),
  annotations: () => ipcRenderer.invoke(CHANNELS.annotations),
  mutateAnnotation: (mutation) => ipcRenderer.invoke(CHANNELS.annotationMutate, mutation),
  exportShortlist: (format) => ipcRenderer.invoke(CHANNELS.exportShortlist, format),
  resetNewsCache: () => ipcRenderer.invoke(CHANNELS.resetNewsCache),
  openExternal: (url) => ipcRenderer.invoke(CHANNELS.openExternal, url),
  windowControl: (action) => ipcRenderer.invoke(CHANNELS.windowControl, action),
}

contextBridge.exposeInMainWorld('api', api)
