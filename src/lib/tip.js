let el;
export function tip() {
  if (el) return api;
  el = document.createElement('div'); el.id = 'tip'; el.setAttribute('role', 'status');
  document.body.appendChild(el);
  return api;
}
const api = {
  show(html, x, y) {
    el.innerHTML = html; el.classList.add('on');
    const r = el.getBoundingClientRect();
    const px = Math.min(window.innerWidth - r.width - 8, Math.max(8, x + 14));
    const py = y + 18 + r.height > window.innerHeight ? y - r.height - 12 : y + 18;
    el.style.left = px + 'px'; el.style.top = py + 'px';
  },
  hide() { el.classList.remove('on'); },
};
