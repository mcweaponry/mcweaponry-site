<script>
  import { onMount, tick } from 'svelte';

  // 18+ click-through gate. It's a courtesy and a record of intent, not age
  // verification: nothing here checks anyone's age.
  //
  // How it fits together:
  // - The gate is pre-rendered into the page but hidden by default.
  // - An inline script in index.html adds `age-gate-open` to <html> before
  //   first paint unless the visitor said yes recently, so returning visitors
  //   never see it flash. The storage key and format below must match it.
  // - Visitors without JavaScript never get the class, so they see the page
  //   without the gate (they couldn't dismiss it anyway).
  // - While it's open, app.css locks scrolling, which also holds the
  //   scroll-driven logo intro until the visitor is in.
  const KEY = 'mcw-age-verified'; // value: expiry time in ms since epoch
  const REMEMBER_MS = 30 * 24 * 60 * 60 * 1000;

  let gate;
  let yesButton;
  let backButton;
  let declined = false;
  let remember = true;

  const html = () => document.documentElement;

  // Everything else in #app (header, page, footer). Made inert while the gate
  // is open so keyboard and screen-reader users can't reach it.
  function setBackgroundInert(inert) {
    for (const el of gate.parentElement.children) {
      if (el !== gate) el.inert = inert;
    }
  }

  onMount(() => {
    if (!html().classList.contains('age-gate-open')) return;
    setBackgroundInert(true);
    yesButton.focus();
  });

  function enter() {
    const until = String(Date.now() + REMEMBER_MS);
    try {
      // Unticked: remember only until this tab is closed.
      (remember ? localStorage : sessionStorage).setItem(KEY, until);
    } catch {
      // Storage blocked (some private modes): they'll see the gate next time.
    }
    setBackgroundInert(false);
    html().classList.remove('age-gate-open');
  }

  async function decline() {
    declined = true;
    await tick();
    backButton.focus();
  }

  async function goBack() {
    declined = false;
    await tick();
    yesButton.focus();
  }
</script>

<div
  class="age-gate"
  role="dialog"
  aria-modal="true"
  aria-labelledby="age-gate-title"
  aria-describedby="age-gate-desc"
  bind:this={gate}
>
  <div class="card">
    {#if declined}
      <h2 id="age-gate-title">Sorry</h2>
      <p id="age-gate-desc">You must be 18 or older to view this site.</p>
      <div class="actions">
        <button type="button" class="secondary" bind:this={backButton} on:click={goBack}>Go back</button>
      </div>
    {:else}
      <h2 id="age-gate-title">Are you 18 or older?</h2>
      <p id="age-gate-desc">
        This site features firearms and firearm-related services. You must be
        18 or older to enter.
      </p>
      <div class="actions">
        <button type="button" class="primary" bind:this={yesButton} on:click={enter}>Yes, I’m 18+</button>
        <button type="button" class="secondary" on:click={decline}>No</button>
      </div>
      <label class="remember">
        <input type="checkbox" bind:checked={remember} />
        Remember me for 30 days
      </label>
    {/if}
  </div>
</div>

<style>
  .age-gate {
    display: none;
    position: fixed;
    inset: 0;
    z-index: 10000; /* above the fixed header (999) and mobile menu */
    align-items: center;
    justify-content: center;
    padding: 1.5rem;
    box-sizing: border-box;
    overflow-y: auto; /* landscape phones: let the card scroll, not clip */
    overscroll-behavior: contain;
    background: rgba(14, 14, 14, 0.92);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
  }

  :global(html.age-gate-open) .age-gate {
    display: flex;
  }

  .card {
    width: 100%;
    max-width: 30rem;
    margin: auto; /* centres, and stays reachable when taller than the screen */
    padding: 2.5rem 2rem 2rem;
    box-sizing: border-box;
    text-align: center;
    background: #161616;
    border: 1px solid #2a2a2a;
    border-radius: 12px;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
  }

  h2 {
    font-size: 2rem;
  }

  p {
    font-size: 1rem;
  }

  .actions {
    display: flex;
    gap: 0.75rem;
    justify-content: center;
    flex-wrap: wrap;
    margin-top: 1.5rem;
  }

  button {
    min-width: 8rem;
    padding: 0.8rem 1.5rem;
    border-radius: 6px;
    font: 600 1rem 'Inter', sans-serif;
    cursor: pointer;
    transition: background-color 0.2s, border-color 0.2s;
  }

  .primary {
    background: #e63946;
    border: 1px solid #e63946;
    color: #fff;
  }

  .primary:hover {
    background: #c92f3b;
    border-color: #c92f3b;
  }

  .secondary {
    background: transparent;
    border: 1px solid #555;
    color: #f5f5f5;
  }

  .secondary:hover {
    border-color: #999;
  }

  button:focus-visible,
  .remember input:focus-visible {
    outline: 2px solid #f5f5f5;
    outline-offset: 2px;
  }

  .remember {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    margin-top: 1.5rem;
    font-size: 0.9rem;
    color: #bbb;
    cursor: pointer;
  }

  .remember input {
    width: 1rem;
    height: 1rem;
    margin: 0;
    accent-color: #e63946;
  }
</style>
