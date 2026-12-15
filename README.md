# Calltime — Call Sheet Studio

A tiny, responsive call sheet builder made for the Pauly Jr Pictures Product Engineering Intern task.

## What it does

- Enter production name, shoot date, location and general call time.
- Add scenes with scene number, description and scheduled time.
- Add cast members with name, character and call time.
- View one combined run-of-day timeline sorted chronologically.
- Automatically save an editable draft in the current browser.
- Create a read-only share URL that contains the call sheet data, so anyone with the link can open it without signing in or needing a database.
- Print the call sheet or save it as PDF.
- Responsive editor and phone-friendly shared view.

## Run locally

```bash
npm install
npm run dev
```

## Build and test

```bash
npm test
npm run build
```

## Deploy

Import this folder into Vercel as a Vite project. Use `npm run build` as the build command and `dist` as the output directory. No environment variables are required.

## Storage and sharing notes

Editable drafts are stored in `localStorage` on the current device/browser. The Share button serializes the current call sheet into a URL-safe Base64 query parameter. Opening that URL renders a read-only shared view; the data is not sent to a server. Anyone with the URL can view the sheet, so only include information intended for the recipients.

## AI tooling disclosure

AI assistance was used to scaffold the React/Vite structure, draft the UI and implement the data helpers. Before submission, review the code, test the flows manually, and be ready to explain the share-link encoding, local storage and chronological sorting. Record one concrete manual fix you make during your own testing rather than claiming an unverified fix.

## Scope choices

Included the required shoot details, scenes, cast, chronological call sheet, browser saving and public share link. Also included print/PDF support and two small helper tests. Left out accounts, backend storage, multi-user editing, weather, maps, catering and production notes to keep the task small and usable.
