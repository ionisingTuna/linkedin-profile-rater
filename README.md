# LinkedIn Profile Rater

Profile Workshop is a browser-only writing tool for LinkedIn profiles. Edit a fictional example or paste your headline, About and experience, then choose a target role. The score and up to three suggested edits update as you type. Save a draft as **Before** to compare it with your current text.

The score looks at the profile copy, not the person. It uses simple English-language rules for clarity (35%), role fit (30%) and evidence of impact (35%). For a custom role with no terms, the other two checks get equal weight. The score is not an employment decision, a hiring prediction or a check that your claims are true. Only include details you can stand behind.

## Run locally

Use Node.js 22.12+ on the 22.x line, or Node.js 24+.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. To run tests, check types and preview the built site:

```sh
npm test
npm run check
npm run build
npm run preview
```

Svelte 5, SvelteKit, TypeScript, plain CSS and Vitest. The production build goes to `build/` and needs only a static web server. There is no API, LinkedIn login or scraping, database, external AI service, analytics, or local storage. Profile data and the before snapshot are held in memory in the tab. Refreshing the page resets them. LinkedIn does not operate or endorse this project.
