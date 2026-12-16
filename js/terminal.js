import { PROFILE, WORK, SKILLS, EXPERIENCE, EDUCATION, CERTS } from './data.js';

const PROJECT_IDS = ['case-router', 'case-safewalk', 'case-ethics', 'case-anomaly', 'case-sidechannel', 'proj-traffic', 'proj-rag', 'proj-battleship', 'proj-malware'];

export function initTerminal(root, { resumeAvailable, reducedMotion }) {
  if (!root) return;
  const body = root.querySelector('.terminal-body');
  const output = root.querySelector('.terminal-output');
  const form = root.querySelector('.terminal-form');
  const input = root.querySelector('.terminal-input');
  const history = [];
  let hIndex = 0;
  let busy = false;

  // ---------- output helpers (DOM only; no HTML strings) ----------
  const seg = (text, cls, href) => ({ text, cls, href });
  function line(...parts) {
    const el = document.createElement('span');
    el.className = 't-line';
    for (const p of parts) {
      const part = typeof p === 'string' ? seg(p) : p;
      let node;
      if (part.href) {
        node = document.createElement('a');
        node.href = part.href;
        if (/^https?:/.test(part.href)) { node.target = '_blank'; node.rel = 'noopener'; }
      } else {
        node = document.createElement('span');
      }
      if (part.cls) node.className = part.cls;
      node.textContent = part.text;
      el.append(node);
    }
    output.append(el);
  }
  const blank = () => line(' ');
  const scroll = () => { body.scrollTop = body.scrollHeight; };
  const echo = (cmd) => line(seg('deepika@lab', 't-user'), seg(':', 't-dim'), seg('~', 't-path'), seg('$ ', 't-dim'), cmd);

  const goTo = (id) => {
    const target = document.getElementById(id);
    if (target) target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  };

  // ---------- commands ----------
  const commands = {
    help: {
      desc: 'list available commands',
      run() {
        line(seg('Available commands', 't-head'));
        const rows = Object.entries(commands).filter(([, c]) => !c.hidden);
        for (const [name, c] of rows) line(seg(name.padEnd(12), 't-accent'), seg(c.desc, 't-muted'));
        line(seg('Tip: ↑/↓ for history, Tab to autocomplete.', 't-dim'));
      },
    },
    whoami: {
      desc: 'who I am, in one screen',
      run() {
        line(seg(PROFILE.name, 't-head'), seg(` · ${PROFILE.role}`, 't-accent'));
        line(seg(PROFILE.degree, 't-muted'));
        blank();
        line('I build machine learning systems and the software around them:');
        line(seg('  › ', 't-dim'), 'LLM cost routing that saves 53.7% of spend at 95% quality');
        line(seg('  › ', 't-dim'), 'geospatial risk models for safer walking routes');
        line(seg('  › ', 't-dim'), 'research pipelines that parse 655 legal PDFs');
        blank();
        line(seg('next: ', 't-dim'), seg('projects', 't-accent'), seg('  ·  ', 't-dim'), seg('skills', 't-accent'), seg('  ·  ', 't-dim'), seg('contact', 't-accent'));
      },
    },
    about: { desc: 'jump to the About section', run() { line('Opening ', seg('#about', 't-accent'), ' …'); goTo('about'); } },
    skills: {
      desc: 'technical arsenal (try: skills ml)',
      run(arg) {
        const mods = arg ? SKILLS.filter((m) => m.id === arg || m.name.toLowerCase().includes(arg)) : SKILLS;
        if (!mods.length) { line(seg(`No category "${arg}". Try: ${SKILLS.map((m) => m.id).join(', ')}`, 't-err')); return; }
        for (const m of mods) {
          line(seg(`[${m.id}] `, 't-dim'), seg(m.name, 't-head'));
          line(seg('  ' + m.items.map(([n]) => n).join(' · '), 't-muted'));
        }
        line(seg('Explore interactively → ', 't-dim'), seg('#arsenal', 't-accent', '#arsenal'));
      },
    },
    projects: {
      desc: 'featured engineering work',
      run() {
        PROJECT_IDS.forEach((id, i) => {
          const p = WORK[id];
          line(seg(String(i + 1).padStart(2, '0') + '  ', 't-dim'), seg(p.title, 't-head'));
          line(seg('    ' + p.line, 't-muted'));
        });
        line(seg('Open one with ', 't-dim'), seg('open <number|name>', 't-accent'), seg(', e.g. open router', 't-dim'));
      },
    },
    open: {
      desc: 'open a project (open 1 · open safewalk)',
      run(arg) {
        if (!arg) { line(seg('usage: open <number|name>', 't-err')); return; }
        const n = Number(arg);
        const id = Number.isInteger(n) && n >= 1 && n <= PROJECT_IDS.length
          ? PROJECT_IDS[n - 1]
          : PROJECT_IDS.find((k) => WORK[k].short === arg || WORK[k].title.toLowerCase().includes(arg));
        if (!id) { line(seg(`No project matches "${arg}". Run `, 't-err'), seg('projects', 't-accent')); return; }
        const p = WORK[id];
        line(seg('→ ', 't-ok'), seg(p.title, 't-head'));
        if (p.repo) line(seg('  repo: ', 't-dim'), seg(p.repo.replace('https://', ''), '', p.repo));
        goTo(id);
      },
    },
    experience: {
      desc: 'roles and research',
      run() { for (const [when, role, org] of EXPERIENCE) { line(seg(when.padEnd(22), 't-dim'), seg(role, 't-head')); line(seg(' '.repeat(22) + org, 't-muted')); } },
    },
    education: {
      desc: 'degrees and programs',
      run() { for (const [when, deg, org] of EDUCATION) { line(seg(when.padEnd(22), 't-dim'), seg(deg, 't-head')); line(seg(' '.repeat(22) + org, 't-muted')); } },
    },
    certs: {
      desc: 'certifications',
      run() { for (const [name, when, href] of CERTS) line(seg('✓ ', 't-ok'), seg(name, '', href), seg(`  ${when}`, 't-dim')); },
    },
    contact: {
      desc: 'how to reach me',
      run() {
        line(seg('email    ', 't-dim'), seg(PROFILE.email, '', `mailto:${PROFILE.email}`));
        line(seg('linkedin ', 't-dim'), seg('in/deepika-gottam', '', PROFILE.linkedin));
        line(seg('github   ', 't-dim'), seg('@deepikagottam', '', PROFILE.github));
        if (resumeAvailable()) line(seg('resume   ', 't-dim'), seg('Deepika_Gottam_Resume.pdf', '', PROFILE.resume));
      },
    },
    resume: {
      desc: 'download my resume',
      run() {
        if (resumeAvailable()) { line(seg('↓ ', 't-ok'), seg('Deepika_Gottam_Resume.pdf', '', PROFILE.resume)); }
        else { line(seg('The resume PDF isn\'t published here yet. Email ', 't-muted'), seg(PROFILE.email, '', `mailto:${PROFILE.email}`), seg(' and I\'ll send it.', 't-muted')); }
      },
    },
    github: { desc: 'open GitHub profile', run() { line(seg('→ ', 't-ok'), seg(PROFILE.github, '', PROFILE.github)); window.open(PROFILE.github, '_blank', 'noopener'); } },
    linkedin: { desc: 'open LinkedIn profile', run() { line(seg('→ ', 't-ok'), seg(PROFILE.linkedin, '', PROFILE.linkedin)); window.open(PROFILE.linkedin, '_blank', 'noopener'); } },
    clear: { desc: 'clear the screen', run() { output.textContent = ''; } },
    history: { desc: 'command history', hidden: true, run() { history.forEach((h, i) => line(seg(String(i + 1).padStart(3) + '  ', 't-dim'), h)); } },
    ls: { desc: 'list sections', hidden: true, run() { line(seg('about/  arsenal/  work/  experience/  lab/  contact/', 't-accent')); } },
    sudo: { desc: '', hidden: true, run(arg) { if (/hire/.test(arg)) { line(seg('Permission granted. ', 't-ok'), 'Next step: ', seg(PROFILE.email, '', `mailto:${PROFILE.email}`)); } else { line(seg('sudo: nice try.', 't-err')); } } },
  };
  commands.man = { desc: '', hidden: true, run: commands.help.run };

  function run(raw) {
    const cmdLine = raw.trim();
    echo(cmdLine);
    if (cmdLine) {
      history.push(cmdLine);
      hIndex = history.length;
      const [name, ...rest] = cmdLine.split(/\s+/);
      const cmd = commands[name.toLowerCase()];
      if (cmd) cmd.run(rest.join(' ').toLowerCase());
      else line(seg(`command not found: ${name}. `, 't-err'), seg('Type ', 't-muted'), seg('help', 't-accent'), seg('.', 't-muted'));
    }
    blank();
    scroll();
  }

  // Types a command visibly, then runs it.
  async function typeAndRun(cmd) {
    if (busy) return;
    busy = true;
    if (!reducedMotion) {
      for (let i = 1; i <= cmd.length; i++) {
        input.value = cmd.slice(0, i);
        await new Promise((r) => setTimeout(r, 55 + Math.random() * 45));
      }
      await new Promise((r) => setTimeout(r, 160));
    }
    input.value = '';
    run(cmd);
    busy = false;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (busy) return;
    const v = input.value;
    input.value = '';
    run(v);
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp') {
      if (!history.length) return;
      e.preventDefault();
      hIndex = Math.max(0, hIndex - 1);
      input.value = history[hIndex];
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      hIndex = Math.min(history.length, hIndex + 1);
      input.value = history[hIndex] ?? '';
    } else if (e.key === 'Tab') {
      const v = input.value.trim().toLowerCase();
      if (!v || v.includes(' ')) return;
      const matches = Object.keys(commands).filter((c) => c.startsWith(v) && !commands[c].hidden);
      if (matches.length === 1) { e.preventDefault(); input.value = matches[0] + ' '; }
      else if (matches.length > 1) { e.preventDefault(); echo(v); line(seg(matches.join('  '), 't-accent')); scroll(); }
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      output.textContent = '';
    }
  });

  body.addEventListener('click', (e) => {
    if (!e.target.closest('a') && !window.getSelection().toString()) input.focus({ preventScroll: true });
  });

  root.querySelectorAll('[data-cmd]').forEach((btn) => {
    btn.addEventListener('click', () => typeAndRun(btn.dataset.cmd));
  });

  line(seg('Deepika Gottam — portfolio shell', 't-head'), seg('  v2.0', 't-dim'));
  line(seg('A working terminal. Type ', 't-muted'), seg('help', 't-accent'), seg(' or tap a command below.', 't-muted'));
  blank();
  setTimeout(() => typeAndRun('whoami'), reducedMotion ? 0 : 900);
}
