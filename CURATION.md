# Weekly curation workflow

1. Review SSIA, EDB, official company newsrooms, university/research-facility pages, and official funding announcements.
2. Add or update source records first. Record the publication and access dates.
3. Update companies, facilities, metrics, and funding rounds. Every prospect tag must cite evidence.
4. Keep unconfirmed findings outside the production JSON files until reviewed.
5. Run `npm run validate:data`, `npm run test`, and `npm run build`.
6. Review the Git diff before committing. Live headlines are discovery signals only; promote a fact into the reviewed dataset manually.

Deep profiles older than 90 days are shown as due for review. Funding amounts preserve the announced currency and are never converted automatically.
