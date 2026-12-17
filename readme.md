# JET Art & English — JAMB Study App

A static study app for JET Art & English students preparing for JAMB UTME 2027 (starting 15 March 2027). Built with HTML, CSS and vanilla JavaScript. No backend, no login.

## Preview 
![preview](./preview.png)

## What is inside
- `index.html` — the app shell (Home, Practice, Weekly Mock, Progress, JAMB Info, Contact)
- `style.css` — JET navy/gold theme
- `app.js` — countdown, quiz engine, weekly mock, localStorage progress, router
- `data/questions.js` — 5 Arts subject banks, 30 questions each (150 total)
- `manifest.json` — PWA manifest
- `sw.js` — offline service worker
- `logo.png` — drop your JET logo here (the app uses it automatically; if missing, a CSS wordmark is shown)

## Subjects
- English Language
- Literature in English
- Government
- Fourth subject: CRS or IRS (toggle on Home; saved on the phone; does not erase progress)

## Key data to edit
Open `app.js` and edit the `JET` object at the top:
- `jambDate`: `"2027-03-15"` (change when JAMB announces the official date)
- `lastUpdated`: update to your edit date (`YYYY-MM-DD`)
- `contacts`: channel, JET tutorials phone, Adeh upload/guidance phone, Drive folder
- `quotes`: add or replace motivational quotes
- `jambInfo`: edit JAMB registration/deadline notes

To add questions, open `data/questions.js` and append objects to the relevant subject array:
```js
{ q: "Question text", o: ["A", "B", "C", "D"], a: 2, e: "Explanation" }


---

### How to apply

1. Create a folder `jet-art-english/`.
2. Add the 7 files above in the exact structure:
jet-art-english/
├── index.html
├── style.css
├── app.js
├── manifest.json
├── sw.js
├── logo.png              ← your JET logo (square, 512×512 recommended)
├── favicon.ico           ← 32×32 or 48×48
├── favicon.png           ← 192×192
├── apple-touch-icon.png  ← 180×180
├── og-image.png          ← 1200×630
└── data/
    └── questions.js
3. Deploy the folder to Vercel (same way as your LLB site).
4. The JAMB countdown is set to **Monday, 15 March 2027**. When JAMB announces anything different, change `jambDate` in `app.js`.

If you want the fourth-subject default changed to **IRS**, edit `fourthDefault: "IRS"` in `app.js`. If you want more than 30 questions per subject, append rows to `data/questions.js` using the format shown in the README.