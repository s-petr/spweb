# Sergei Petrov - Personal Website

A modern, responsive personal website and web development toolkit built with React, TypeScript, and Tailwind CSS.

## Visit

[spweb.dev](https://spweb.dev) or [petrovsergei.com](https://petrovsergei.com)

## Features

- **Home Page**: Personal profile and links page
- **Code Formatter**: Universal text formatter/prettier supporting popular data formats. Automatic formatting of text using AI supported via a backend function call.
- **Timestamp Tool**: Convert and compare dates, timezones and Unix timestamps.
- **Bulk Link Builder**: Generate lists of hyperlinks from templates

## Tech Stack

- [React](https://react.dev/) - Frontend Framework (running latest React 19 with React Compiler enabled)
- [TypeScript](https://www.typescriptlang.org/) - Type safety
- [Vite](https://vitejs.dev/) - Build tool and bundler for React
- [TanStack Router](https://tanstack.com/router) - Modern type-safe router for React
- [TailwindCSS](https://tailwindcss.com/) - Utility-first CSS framework
- [shadcn/ui](https://ui.shadcn.com/) - React component library based on TailwindCSS and Radix UI
- [React Syntax Highlighter](https://www.npmjs.com/package/react-syntax-highlighter) - Code syntax highlighting for React. Used for the code formatter app.
- [JSON Repair](https://www.npmjs.com/package/jsonrepair) - Repair invalid and incomplete JSON. Used for the code formatter app.
- [Biome](https://biomejs.dev/) - Lints and formats the project source.
- [Prettier](https://prettier.io/) - Formats user input in the browser for the Code Formatter feature, including PHP and XML through plugins.

## Development

Install the locked dependencies with `bun install --frozen-lockfile`.

- `bun run lint` type-checks the app and Vite configuration, then runs Biome's lint rules on `src`.
- `bun run pretty` formats `src` in place, organizes imports, removes unused imports, and sorts Tailwind classes using the theme in `src/styles.css`.
- `bun run build` runs lint and creates the production bundle.
- `bun run test:formatter` runs the local formatter tests.
- `bun run test:ai` runs the AI formatter test. Environment variable `VITE_AI_FORMATTER_URL` must be set.

Source formatting and lint rules live in `biome.json`. The React Compiler still runs during the Vite build. Some previous ESLint checks, including compiler-specific diagnostics and the custom JSX prop ordering, have no direct Biome equivalent.
