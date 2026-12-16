import { SKILLS, WORK } from './data.js';

// Renders the skill modules and an inspector that traces each skill to the work that uses it.
export function initArsenal(container, inspector) {
  if (!container || !inspector) return;
  const chips = [];

  SKILLS.forEach((mod, mi) => {
    const section = document.createElement('div');
    section.className = 'module';
    const head = document.createElement('div');
    head.className = 'module-head';
    const name = document.createElement('h3');
    name.className = 'module-name';
    name.textContent = mod.name;
    const id = document.createElement('span');
    id.className = 'module-id';
    id.textContent = `0${mi + 1}/${mod.id}`;
    head.append(name, id);

    const list = document.createElement('div');
    list.className = 'chips';
    list.setAttribute('role', 'group');
    list.setAttribute('aria-label', mod.name);
    for (const [skill, refs] of mod.items) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip' + (refs.length ? ' has-evidence' : '');
      b.textContent = skill;
      b.setAttribute('aria-pressed', 'false');
      if (refs.length) b.setAttribute('aria-describedby', 'evidence-hint');
      b.addEventListener('click', () => select(b, skill, mod, refs));
      list.append(b);
      chips.push(b);
    }
    section.append(head, list);
    container.append(section);
  });

  const hint = document.createElement('span');
  hint.id = 'evidence-hint';
  hint.className = 'sr-only';
  hint.textContent = 'Used in work shown on this page';
  container.append(hint);

  function select(btn, skill, mod, refs) {
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c === btn)));
    inspector.textContent = '';
    const title = el('p', 'insp-name', skill);
    const cat = el('p', 'insp-cat', `category: ${mod.name}`);
    inspector.append(title, cat);
    if (refs.length) {
      inspector.append(el('p', 'insp-label', `Used in · ${refs.length}`));
      const ul = el('ul', 'insp-list');
      for (const r of refs) {
        const w = WORK[r];
        if (!w) continue;
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = `#${r}`;
        a.append(el('b', '', w.title), el('span', '', w.line));
        li.append(a);
        ul.append(li);
      }
      inspector.append(ul);
    } else {
      inspector.append(el('p', 'insp-label', 'Status'));
      inspector.append(el('p', 'insp-empty', 'Part of my toolkit, but not yet showcased in a featured project on this page.'));
    }
  }

  const first = chips.find((c) => c.textContent === 'Python') || chips[0];
  first?.click();
}

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}
