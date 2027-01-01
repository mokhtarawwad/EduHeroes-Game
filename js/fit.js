/**
 * Every game fits the screen. Canvas games take the room that is there; a game made of cards and buttons
 * that is still taller than its room is drawn a little smaller, so nothing hides below and no one has to scroll.
 */
(function () {
  'use strict';
  const mount = document.getElementById('gameMountContainer'); if (!mount) return; const LOW = 0.58; let wait = 0; let busy = false; let last = '';
  // These draw on a canvas and measure their own room.
  const own = (r) => r.matches('.runner-root, .quest-root, iframe') || !!r.querySelector('iframe, .runner-stage, .quest-stage');
  const over = () => { const box = mount.getBoundingClientRect(); let low = mount.scrollHeight - mount.clientHeight; for (const r of mount.children) if (/auto|scroll/.test(getComputedStyle(r).overflowY)) low = Math.max(low, r.scrollHeight - r.clientHeight); mount.querySelectorAll('button, .anthropic-card, .memory-card-wrap, [class*="footer"], [class*="tray"]').forEach((e) => { if (e.offsetParent) low = Math.max(low, e.getBoundingClientRect().bottom - box.bottom); }); return low; };
  function fit() {
    wait = 0; const r = [...mount.children].find((x) => x.offsetHeight && !x.matches('canvas, .living-back, style')); if (r && r.matches('.quest-root')) { r.classList.remove('tight'); r.classList.toggle('tight', r.scrollHeight > r.clientHeight + 2); return; } if (!r || own(r)) return; busy = true;
    r.style.zoom = ''; if (over() > 2) { let a = LOW; let b = 1; for (let i = 0; i < 6; i++) { const k = (a + b) / 2; r.style.zoom = k; if (over() > 2) b = k; else a = k; } r.style.zoom = a.toFixed(3); }
    const now = `${r.className}|${r.style.zoom}`; const changed = now !== last; last = now; setTimeout(() => { busy = false; }, 0); if (changed) window.dispatchEvent(new Event('fitted'));
  }
  const ask = () => { if (!wait && !busy) wait = requestAnimationFrame(fit); };
  new ResizeObserver(ask).observe(mount); new MutationObserver((l) => { if (!busy && l.some((m) => m.type === 'childList' && !(m.target.closest && m.target.closest('svg, .chalk-sparkle')))) ask(); }).observe(mount, { childList: true, subtree: true }); document.fonts && document.fonts.ready.then(ask); ask();
  // The page itself never moves: a focused button must not push the top of the game away.
  addEventListener('scroll', () => { if (document.body.classList.contains('h-screen') && (scrollY || document.body.scrollTop)) { scrollTo(0, 0); document.body.scrollTop = 0; } }, true);
})();
