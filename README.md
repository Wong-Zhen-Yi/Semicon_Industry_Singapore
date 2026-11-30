# Singapore Semiconductor Terminal

A Windows Electron research terminal for mapping Singapore's semiconductor ecosystem and identifying prospects for maskless lithography and optical/surface metrology equipment.

## Run

```powershell
npm install
npm run dev
```

On Windows, you can also double-click `Singapore Semiconductor Terminal.cmd`.

## Verify

```powershell
npm run check
```

The reviewed industry records live in `data/`. Live RSS headlines are deliberately separate and never alter reviewed facts.

Fab Map uses Singapore Land Authority OneMap tiles. During an outage it shows a bundled, simplified copy of URA's [Master Plan 2025 planning area boundaries without sea areas](https://data.gov.sg/datasets/d_2cc750190544007400b2cfd5d7f53209/view), published under the Singapore Open Data Licence.

See [CURATION.md](CURATION.md) for the weekly update process.
