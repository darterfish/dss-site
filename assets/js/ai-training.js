/* AI Training: play the answer card once, copy the setup prompt, open Gilfoyle when he is available. */
(() => {
  const cards = document.querySelectorAll('.gf-card');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('gf-play'); io.unobserve(e.target); }
    }), { threshold: 0.35 });
    cards.forEach((c) => io.observe(c));
  }

  const prompt = document.getElementById('setup-prompt');
  const details = document.getElementById('prompt-details');
  const statuses = document.querySelectorAll('.ait-status');
  const say = (target, text) => statuses.forEach((s) => { s.textContent = s === target ? text : ''; });
  document.querySelectorAll('[data-copy-prompt]').forEach((b) => b.addEventListener('click', async () => {
    try {
      if (!navigator.clipboard) throw new Error('no clipboard');
      await navigator.clipboard.writeText(prompt.value);
      say(document.getElementById(b.getAttribute('data-copy-prompt')), 'Full prompt copied. Paste it into a new AI project.');
    } catch (_) {
      details.open = true;
      prompt.focus();
      prompt.select();
      prompt.scrollIntoView({ block: 'center' });
      say(document.getElementById('copy-status'), 'Prompt selected. Press Ctrl+C or Command+C to copy it.');
    }
  }));

  /* The widget hides its own launcher while the Gilfoyle service is offline. The page buttons follow it. */
  const asks = document.querySelectorAll('[data-ask-gilfoyle]');
  if (!asks.length) return;
  let launcher = null;
  const sync = () => asks.forEach((a) => { a.hidden = !launcher || launcher.hidden; });
  const find = () => {
    launcher = document.getElementById('dss-gf-launcher');
    if (!launcher) return false;
    new MutationObserver(sync).observe(launcher, { attributes: true, attributeFilter: ['hidden'] });
    sync();
    return true;
  };
  if (!find()) {
    const wait = new MutationObserver(() => { if (find()) wait.disconnect(); });
    wait.observe(document.body, { childList: true });
  }
  asks.forEach((a) => a.addEventListener('click', () => {
    const panel = document.getElementById('dss-gf-panel');
    if (launcher && panel && panel.hidden) launcher.click();
  }));
})();
