// Server-side entry used only at build time by scripts/prerender.js.
import { render } from 'svelte/server'
import App from './App.svelte'

export function renderApp() {
  return render(App)
}
