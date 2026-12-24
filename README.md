# LinkedIn Profile Rater

https://github.com/user-attachments/assets/f04b0f47-9c55-4964-bf66-0eba75fb18e7

[Watch the 8 second promo](./promo/promo.mp4)

Profile Workshop is a browser-only writing tool for LinkedIn profiles. Edit a fictional example or paste your headline, About and experience, then choose a target role. The score and up to three suggested edits update as you type. Save a draft as **Before** to compare it with your current text.

The score looks at the profile copy, not the person. It uses simple English-language rules for clarity (35%), role fit (30%) and evidence of impact (35%). For a custom role with no terms, the other two checks get equal weight. The score is not an employment decision, a hiring prediction or a check that your claims are true. Only include details you can stand behind.

## Screenshots

![Profile Workshop showing the built-in fictional draft beside its copy score and writing criteria](./profile-workshop.png)

The built-in fictional example in the editor and live report.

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

## Architecture

```mermaid
flowchart LR
    Editor[Svelte profile editor and role picker] --> Score[TypeScript scoring rules]
    Editor --> State[Current text and Before snapshot in memory]
    State --> Score
    Score --> Report[Score, suggested edits and Before comparison]
    State --> Preview[Profile preview]
```

The scoring code checks clarity, role fit and evidence of impact. Refreshing clears the working state. There is no backend or LinkedIn connection.

## Setup at a glance

```mermaid
flowchart TD
    Node[Use Node 22.12 or later on 22.x, or Node 24 or newer] --> Install[npm ci]
    Install --> Run[npm run dev and open the local URL]
    Install --> Test[npm test and npm run check]
    Test --> Build[npm run build]
    Build --> Output[Serve the build directory or run npm run preview]
```
