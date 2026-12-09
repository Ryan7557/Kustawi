# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

## Local development

From `Frontend`, copy `.env.example` to `.env.local` and fill in the values from the Supabase project and backend you want to use. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` for conversations saved to Supabase and available across devices. Without them, conversations are saved in this browser only.

The public site and chat can load without Supabase configured. Browser-local conversations are stored in this site's local storage and are not synced to other devices. Use only a Supabase publishable/anon key in frontend variables; never put service-role keys, Supabase secret keys, or AI provider keys in `.env.local`.

## Vercel deployment

Create a Vercel project for the frontend with **Root Directory** set to `Frontend`. The checked-in `vercel.json` builds the Vite app to `dist` and rewrites client-side routes to `index.html`.

Add these frontend environment variables in the Vercel project for every environment that should run the app. Copy the Supabase URL, project ID, and publishable/anon key from the same Supabase project:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PROJECT_ID`
- `VITE_SUPABASE_PUBLISHABLE_KEY`
- `VITE_API_BASE_URL` (backend admin API base URL, if used)
- `VITE_CHAT_API_URL` (backend chat endpoint, normally ending in `/api/chat`)

Vite embeds `VITE_` variables in the browser bundle. Only use them for public configuration such as a Supabase publishable key; never put service-role keys, Supabase secret keys, or AI provider keys in frontend variables. Configure the backend as a separate Vercel project rooted at `Backend`, and set its `CORS_ORIGIN` to the frontend's production origin.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
