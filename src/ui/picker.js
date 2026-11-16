// Temporary style picker so Tina can choose palette and type in context.
const GROUPS = [
  { key: 'palette', label: 'Colour', opts: [['toybox', 'Prototype brights'], ['muted', 'Muted']] },
  { key: 'type', label: 'Fonts', opts: [['rounded', 'A Fredoka + Figtree'], ['grotesque', 'B Bricolage + Source Sans'], ['editorial', 'C Fraunces + Figtree'], ['manual', 'D Space Mono + Plex']] },
  { key: 'draft', label: 'Draft markers', opts: [['on', 'On'], ['off', 'Off']] },
];
export function picker() {
  const bar = document.createElement('div'); bar.id = 'picker'; bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'Style options');
  for (const g of GROUPS) {
    const grp = document.createElement('div'); grp.className = 'grp';
    grp.innerHTML = `<span class="lab">${g.label}</span>`;
    for (const [val, name] of g.opts) {
      const b = document.createElement('button'); b.type = 'button'; b.innerHTML = g.key === 'type' ? `${name[0]}<span>${name.slice(1)}</span>` : name; b.title = name;
      b.setAttribute('aria-pressed', String(document.body.dataset[g.key] === val));
      b.onclick = () => {
        document.body.dataset[g.key] = val;
        grp.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      };
      grp.appendChild(b);
    }
    bar.appendChild(grp);
  }
  document.body.prepend(bar);
}
