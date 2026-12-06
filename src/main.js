import { hydrate, mount } from 'svelte'
import './app.css'
import App from './App.svelte'

// In a production build the page is pre-rendered into index.html (see
// scripts/prerender.js), so attach to that markup. The dev server serves an
// empty #app, so render from scratch there.
const target = document.getElementById('app')
const app = target.hasChildNodes() ? hydrate(App, { target }) : mount(App, { target })

export default app
