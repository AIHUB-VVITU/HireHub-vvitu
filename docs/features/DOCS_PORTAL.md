# Docs portal

This portal reads markdown from the repo `docs/` folder and renders it in the app.

## How it works

```mermaid
flowchart LR
  MD[docs/*.md + nav.json] --> Static[/doc-files in Vite/nginx]
  Static --> Portal[/docs UI]
  Portal --> Sidebar[Left nav from nav.json]
  Portal --> Body[Markdown + Mermaid]
  Portal --> TOC[On this page]
```

## Add a page

1. Create `docs/<section>/YOUR_PAGE.md`
2. Add an item under the right section in `docs/nav.json`
3. Refresh `/docs`

## Landing entry

The **?** control on the HireHub landing page opens this portal in a new tab.
