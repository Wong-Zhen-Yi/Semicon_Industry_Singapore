# Singapore Semiconductor Terminal

A Windows Electron research terminal for mapping Singapore's semiconductor ecosystem and identifying prospects for maskless lithography and optical/surface metrology equipment.

## Install and update (day-to-day use)

1. Prefer the **installed Windows build** when your team publishes one. Open it from the Start menu or desktop shortcut — you do not need Node.js or a terminal.
2. Open **Settings → Updates** to see your Terminal version, check for a newer setup, and choose whether the Terminal checks on startup. Updates notify you; they do not silently replace the app.
3. Shortlist notes stay on this PC and keep working after you install a newer Terminal build.
4. Live news refreshes inside the app. **Clear news cache** only resets headlines; it does not uninstall the Terminal or change the bundled dataset.

## Run from source (maintainers)

```powershell
npm install
npm run dev
```

On Windows you can also double-click `Singapore Semiconductor Terminal.cmd`. That launcher checks for Node.js, installs dependencies on first run, and pauses with a plain-language error if something is missing. Day-to-day users should still prefer the installed Windows build when available.

### Windows installer

```powershell
npm run dist
```

This builds an NSIS setup under `apps/desktop/release/`. Publishing a GitHub Release with that artifact enables **Check for updates** for installed builds (`GH_TOKEN` required for `electron-builder --publish`).

## Verify

```powershell
npm run check
```

The reviewed industry records live in `data/`. Live RSS headlines are deliberately separate and never alter reviewed facts.

Fab Map uses Singapore Land Authority OneMap tiles. During an outage it shows a bundled, simplified copy of URA's [Master Plan 2025 planning area boundaries without sea areas](https://data.gov.sg/datasets/d_2cc750190544007400b2cfd5d7f53209/view), published under the Singapore Open Data Licence.

See [CURATION.md](CURATION.md) for the weekly update process.
