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
  appInfo: () => ipcRenderer.invoke(CHANNELS.appInfo),
  updatePreference: () => ipcRenderer.invoke(CHANNELS.updatePreference),
  setUpdatePreference: (value) => ipcRenderer.invoke(CHANNELS.setUpdatePreference, value),
  updateStatus: () => ipcRenderer.invoke(CHANNELS.updateStatus),
  checkForUpdates: () => ipcRenderer.invoke(CHANNELS.checkForUpdates),
  installUpdate: () => ipcRenderer.invoke(CHANNELS.installUpdate),
  openExternal: (url) => ipcRenderer.invoke(CHANNELS.openExternal, url),
  windowControl: (action) => ipcRenderer.invoke(CHANNELS.windowControl, action),
}

contextBridge.exposeInMainWorld('api', api)
