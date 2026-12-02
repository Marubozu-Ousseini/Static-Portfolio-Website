#!/usr/bin/env node
/**
 * Prerender the JavaScript-built sections of index.html into static HTML.
 *
 * Why: the client outcomes, projects, certifications and skills are built in
 * the browser by app.js from config.js. Google renders JavaScript, but most AI
 * crawlers (ChatGPT, Claude, Perplexity and others) read only the raw HTML.
 * Writing the same markup into index.html makes that content visible to them.
 *
 * It reuses app.js's own card builders, so the output matches the live page,
 * and app.js still re-renders these sections normally in the browser.
 *
 * Run after editing config.js:  npm run prerender
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

// Minimal DOM shim: just enough for app.js's render functions.
function makeElement(tag) {
  return {
    tag, className: '', open: false, innerHTML: '', style: {}, children: [],
    appendChild(child) { this.children.push(child); return child; },
    setAttribute() {}, addEventListener() {}, classList: { add() {}, remove() {}, toggle() {} },
  };
}
const containers = {};
['clients-grid', 'projects-grid', 'certifications-grid', 'skills-container'].forEach((id) => { containers[id] = makeElement('div'); });

const context = {
  console,
  document: {
    getElementById: (id) => containers[id] || null,
    querySelector: () => null,
    querySelectorAll: () => [],
    createElement: makeElement,
    addEventListener() {},
  },
  addEventListener() {},
  matchMedia: () => ({ matches: true }),
};
context.window = context;
vm.createContext(context);
vm.runInContext(read('config.js'), context, { filename: 'config.js' });
vm.runInContext(read('app.js'), context, { filename: 'app.js' });

const serialize = (el) => el.children
  .map((c) => `<${c.tag} class="${c.className}"${c.open ? ' open' : ''}>${c.innerHTML.trim()}</${c.tag}>`)
  .join('\n');

(async () => {
  context.loadClientOutcomes();
  context.loadProjects();
  context.loadSkills();
  await context.loadCertifications();

  let html = read('index.html');
  for (const [id, el] of Object.entries(containers)) {
    const marker = new RegExp(`(<!-- prerender:${id}:start -->)[\\s\\S]*?(<!-- prerender:${id}:end -->)`);
    if (!marker.test(html)) throw new Error(`Missing prerender markers for #${id}`);
    html = html.replace(marker, (_, start, end) => `${start}\n${serialize(el)}\n${end}`);
    console.log(`#${id}: ${el.children.length} items`);
  }

  // Keep plain-text fields in the HTML in sync with config.js.
  const p = context.siteContent.personalInfo || {};
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const syncText = (id, value) => {
    if (!value) return;
    const re = new RegExp(`(id="${id}"[^>]*>)[^<]*(<)`);
    if (re.test(html)) html = html.replace(re, (_, a, b) => `${a}${esc(value)}${b}`);
  };
  syncText('hero-title', p.title);
  syncText('hero-subtitle', p.subtitle);
  syncText('about-description', p.description);
  syncText('contact-email', p.email);
  syncText('contact-phone', p.phone);

  fs.writeFileSync(path.join(root, 'index.html'), html);
  console.log('index.html prerendered');
})().catch((err) => { console.error(err); process.exit(1); });
