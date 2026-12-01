# @agentic-ui/build-plugin

Adds two attributes to every host element (`<div>`, `<button>`, `<my-widget>`) in JSX, Vue and Svelte files at build time:

```html
<button data-source="src/ui/Button.tsx:4:5" data-component="Button" class="btn">Apply</button>
```

The Agentic UI extension reads them, so a note filed on staging names the component and the file and line, not just a selector. Production builds minify component names and drop source info, so without these attributes a staging ticket only has grep anchors.

- `data-source` is the path relative to the project root, then line and column.
- `data-component` is the component the element is written in: the enclosing function in JSX, the file name in `.vue` and `.svelte` files (`Card.vue` → `Card`, `Card/index.svelte` → `Card`). Nested components give the ticket a hierarchy, such as `OrdersPage › FilterPanel › Button`.
- Components (`<Button>`), fragments, member tags (`<motion.div>`), Vue `<slot>` and `<template>`, and Svelte `<svelte:…>` tags are left alone, so no props reach your components.
- `.vue` and `.svelte` files are parsed with the compiler your app already has (`vue/compiler-sfc`, `svelte/compiler`); this package doesn't install either. Templates in another language (`<template lang="pug">`) are skipped.
- Attributes you wrote by hand are kept.
- Server and client builds get the same attributes, so hydration still matches.

The plugin is **off in dev** by default. In dev the extension's React, Vue, Svelte and Angular adapters read components and sources from the framework itself.

## Install

```sh
npm i -D github:AmrEidAbdelrahman/agentic-ui-build#v0.3.0
```

Pin a tag so `npm ci` stays reproducible. pnpm and yarn take the same spec.

## Turn it on for staging only

These attributes put your file paths into the HTML. Gate the plugin to staging builds:

### Vite

```ts
import { agenticSource } from '@agentic-ui/build-plugin/vite';

export default defineConfig({
  plugins: [agenticSource({ enabled: process.env.APP_ENV === 'staging' }), react()],
});
```

Vue, Nuxt and SvelteKit use the same plugin. Put it **before** `vue()` or `svelte()`: it must see the file before the framework compiles it.

```ts
plugins: [agenticSource({ enabled: process.env.APP_ENV === 'staging' }), vue()]      // Vite + Vue
plugins: [agenticSource({ enabled: process.env.APP_ENV === 'staging' }), sveltekit()] // SvelteKit
// nuxt.config.ts
export default defineNuxtConfig({ vite: { plugins: [agenticSource({ enabled: process.env.APP_ENV === 'staging' })] } });
```

### Next.js (Turbopack or webpack)

```js
import { withAgenticSource } from '@agentic-ui/build-plugin/next';

export default withAgenticSource(nextConfig, { enabled: process.env.APP_ENV === 'staging' });
```

Works for `next build` and `next build --webpack`, and with a config written as a function.

### webpack

```js
const { AgenticSourcePlugin } = require('@agentic-ui/build-plugin/webpack');

module.exports = {
  plugins: [new AgenticSourcePlugin({ enabled: process.env.APP_ENV === 'staging' })],
};
```

The loader runs as a `pre` rule, before Babel, SWC or ts-loader. If you prefer to add a rule yourself, use `webpackRule(options)` or point at `@agentic-ui/build-plugin/loader`.

## The toolbar in your build: `agentic-ui.config.ts`

`agenticUI` (Vite), `withAgenticUI` (Next.js) and `AgenticUIPlugin` (webpack) do what the source plugin does, and also decide, per build, whether the npm toolbar is in it and what it can do. Declare it once:

```ts
// agentic-ui.config.ts
import { defineConfig } from '@agentic-ui/toolbar/config';

export default defineConfig({
  environments: ['development', 'staging'],    // other builds have no toolbar at all
  access: { mode: 'url-flag' },                 // open | url-flag (?feedback=on) | passcode; default open in development, url-flag elsewhere
  features: { areaNotes: false, screenshots: { max: 3 }, export: ['copy', 'pdf', 'csv'] },
  fields: { types: ['Bug', 'Change'], severities: ['Blocker', 'Major', 'Minor'] },
  privacy: { mask: ['[data-private]'], keepUrlParams: ['tab'] },
  ui: { theme: 'light', userCanChange: ['position'] },
  build: { version: 'env:GIT_SHA' },
});
```

```ts
// vite.config.ts
import { agenticUI } from '@agentic-ui/build-plugin/vite';
import uiConfig from './agentic-ui.config';
export default defineConfig({ plugins: [agenticUI({ config: uiConfig }), react()] });

// next.config.ts
import { withAgenticUI } from '@agentic-ui/build-plugin/next';
import uiConfig from './agentic-ui.config';
export default withAgenticUI(nextConfig, { config: uiConfig });
```

The page gets the result as `__AGENTIC_UI__`, the config or `false`. Load the toolbar behind it, so builds without it don't contain it:

```ts
// main.ts
if (__AGENTIC_UI__) void import('./agentic-ui.start').then((m) => m.run());

// agentic-ui.start.ts
import { start } from '@agentic-ui/toolbar';
export const run = () => start(__AGENTIC_UI__, { adapters: [react()], handlers: [clipboard()] });
```

For TypeScript, add `/// <reference types="@agentic-ui/toolbar/config" />` to a `.d.ts` file.

**Which environment a build is for:** `AGENTIC_UI_ENV`, else `APP_ENV`, else Vite's mode (`vite build --mode staging`), else development for `vite`/`next dev` and production for builds. `next build` is production unless `APP_ENV=staging`.

**Variables override the file** (and Vite's `.env.[mode]` files are read):

| Variable | Does |
|---|---|
| `AGENTIC_UI_ENABLED=true\|false` | Forces the toolbar in or out of this build |
| `AGENTIC_UI_ENV=staging` | The environment, over `APP_ENV` |
| `AGENTIC_UI_ACCESS=passcode` | Access mode |
| `AGENTIC_UI_PASSCODE=…` | The passcode. Only its hash reaches the page; keep it out of the committed file |
| `AGENTIC_UI_FEATURES=screenshots,-flow` | Turns features on, or off with `-` |
| `AGENTIC_UI_BADGE=QA` or `off` | Label on the bar (default: the environment's name) |
| `AGENTIC_UI_VERSION=…` | Build version shown in notes |

A typo or a wrong value stops the build and lists every mistake. Features the npm toolbar doesn't do yet (replay, flow, console, network, Improve) are accepted and warn that they have no effect for now.

Defaults differ outside development: there, the toolbar shows only after `?feedback=on` (`access.mode: 'url-flag'`), and coding agents (`features.agent`) are off. Screenshots are drawn from the page (no browser prompt); they're close to the real page but not pixel-exact, and images from other origins without CORS can come out blank. Notes download as PDF, spreadsheet, web page, Markdown or JSON from the Notes panel (`features.export`).

`npx @agentic-ui/cli init` writes `agentic-ui.config` and wires the plugin into `vite.config` or `next.config` for you.

The access gate keeps casual visitors out; it isn't security. Anything checked in the page can be got round, so put staging behind a login if it holds anything private. Nothing in this config may be secret: it ends up in the page.

## Options

| Option | Default | |
| --- | --- | --- |
| `enabled` | `true` | `false` turns the plugin off. |
| `dev` | `false` | Also tag elements in dev builds. |
| `root` | Vite root, webpack context, or the cwd | Paths are relative to this. |
| `sourceAttribute` | `'data-source'` | Change it only if you also change the extension's attributes adapter. |
| `componentAttribute` | `'data-component'` | `false` leaves it out. |
| `include` | `/\.(?:m?jsx?\|tsx\|vue\|svelte)$/` | Files to transform. |
| `exclude` | `/[\\/]node_modules[\\/]/` | Files to skip. |

Works with any JSX framework that passes host-element attributes to the DOM, such as React, Preact and Solid, and with Vue 3 and Svelte 4 and 5 templates.

## Angular

Angular isn't covered by this plugin: the Angular CLI compiles templates itself and offers no hook to change them. Instead, give staging a build configuration that keeps Angular's development mode. The extension's Angular adapter then reads component names and their `file:line` from the debug info the CLI emits.

```json
"configurations": {
  "staging": {
    "optimization": { "scripts": false, "styles": true, "fonts": true },
    "sourceMap": false,
    "outputHashing": "all"
  }
}
```

Then `ng build --configuration staging`. Scripts aren't minified, so the bundle is larger than production.
