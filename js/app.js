(function () {
  const { SECTIONS, COLLEGE_SUBS, COLLEGES, MAX_COLLEGES } = Schema;
  const { icon, esc, brand, rail, foot } = Shell;
  const R = Rules, KEY = 'common-app-practice';
  const root = document.getElementById('app');
  const core = SECTIONS.filter((s) => !s.optional);
  let data = load(), view = null, openSec = null, showErrors = false, query = '', saveFailed = false;
  const touched = new Set();

  function load() {
    try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && typeof d === 'object' && !Array.isArray(d)) return d; } catch (e) { /* start fresh */ }
    return {};
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); saveFailed = false; } catch (e) { saveFailed = true; }
    const w = document.getElementById('savefail'); if (w) w.hidden = !saveFailed;
  }
  const colleges = () => data.colleges || (data.colleges = []);

  /* --- paths such as "acts.0.role" within the current scope --- */
  function holder(path, create) {
    const parts = path.split('.'), last = parts.pop();
    let o = view.scope;
    parts.forEach((p, i) => { if (o && o[p] == null && create) o[p] = /^\d+$/.test(parts[i + 1] || '') ? [] : {}; o = o ? o[p] : o; });
    return [o || {}, last];
  }
  const set = (path, v) => { const [o, k] = holder(path, true); o[k] = v; save(); };
  function fieldAt(path) {
    let fields = view.sub.fields, f;
    path.split('.').forEach((p) => { if (/^\d+$/.test(p)) return; f = fields.find((x) => x.id === p); fields = (f && f.fields) || []; });
    return f;
  }

  /* --- form fields --- */
  const err = (path, f, d) => (showErrors || touched.has(path) ? R.fieldError(f, d) : '');
  function counter(f, d) {
    const v = d[f.id];
    if (f.max) { const n = R.chars(v); return `<div class="count ${n > f.max ? 'over' : ''}">${n} / ${f.max} characters</div>`; }
    const cap = f.wordsFrom ? +d[f.wordsFrom] : f.maxWords;
    if (cap) { const n = R.words(v); return `<div class="count ${n > cap || (f.minWords && n && n < f.minWords) ? 'over' : ''}">${n} / ${cap} words${f.minWords ? ` (minimum ${f.minWords})` : ''}</div>`; }
    if (f.wordsFrom) return `<div class="count">${R.words(v)} words</div>`;
    return '';
  }
  function field(f, d, pre) {
    if (!R.visible(f, d, view.scope)) return '';
    if (f.type === 'info') return f.html;
    const path = pre + f.id, id = 'f-' + path.replace(/\./g, '-'), v = d[f.id], e = err(path, f, d);
    const star = f.req ? ' <span class="req" aria-hidden="true">*</span><span class="sr"> required</span>' : '';
    const help = f.help ? `<p class="help">${esc(f.help)}</p>` : '';
    const error = `<div class="err" id="${id}-e" role="alert">${esc(e)}</div>`;
    const wrap = (tag, inner) => `<${tag} class="field ${e ? 'bad' : ''}" data-field="${path}">${inner}${error}</${tag}>`;
    const a = `id="${id}" data-path="${path}" aria-describedby="${id}-e"`;
    const lab = `<label class="q" for="${id}">${esc(f.label)}${star}</label>${help}`;
    const opts = (list, cur) => '<option value="">- Choose an option -</option>' + list.map((o) => `<option ${String(cur) === o ? 'selected' : ''}>${esc(o)}</option>`).join('');

    if (f.type === 'radio' || f.type === 'checks') {
      const many = f.type === 'checks', on = (o) => (many ? (v || []).includes(o) : v === o);
      return wrap('fieldset', `<legend>${esc(f.label)}${star}</legend>${help}` +
        f.opts.map((o, i) => `<label class="opt"><input type="${many ? 'checkbox' : 'radio'}" id="${id}-${i}" name="${id}" value="${esc(o)}" data-path="${path}" ${on(o) ? 'checked' : ''}><span>${esc(o)}</span></label>`).join('') +
        (!many && v ? `<button type="button" class="btn sm" data-act="clear" data-p="${path}">Clear answer</button>` : ''));
    }
    if (f.type === 'select') return wrap('div', `${lab}<select ${a}>${opts(f.opts, v)}</select>`);
    if (f.type === 'area') return wrap('div', `${lab}<textarea class="${f.short ? 'short' : ''}" ${a}>\n${esc(v)}</textarea>${counter(f, d)}`);
    if (f.type === 'list') {
      const list = R.items(f, d), add = f.mode === 'add';
      const nums = Array.from({ length: f.limit + 1 - (f.from || 0) }, (_, i) => String(i + (f.from || 0)));
      const btn = (act, i, t, label, off) => `<button type="button" class="btn sm" style="margin:0" data-act="${act}" data-p="${path}" data-i="${i}" aria-label="${label} ${esc(f.item)} ${i + 1}" ${off ? 'disabled' : ''}>${t}</button>`;
      const top = add ? `<div class="q">${esc(f.label)}${star}</div>${help}` : `${lab}<select id="${id}" data-path="${path}Count" aria-describedby="${id}-e">${opts(nums, d[f.id + 'Count'])}</select>`;
      return wrap('div', top) + list.map((it, i) => `<section class="item"><header><h3>${esc(f.item)} ${i + 1}</h3>${btn('up', i, '↑', 'Move up', !i)}${btn('down', i, '↓', 'Move down', i === list.length - 1)}${btn('del', i, 'Remove', 'Remove')}</header><div>${f.fields.map((x) => field(x, it || {}, `${path}.${i}.`)).join('')}</div></section>`).join('') +
        (add ? `<p><button type="button" class="btn line" data-act="add" data-p="${path}" ${list.length >= f.limit ? 'disabled' : ''}>+ Add ${esc(f.item.toLowerCase())}</button> <span class="count">${list.length} of ${f.limit}</span></p>` : '');
    }
    const type = { number: 'number', date: 'date', month: 'month', email: 'email', tel: 'tel' }[f.type] || 'text';
    const attr = f.type === 'number' ? `step="${f.step || 'any'}" ${f.min != null ? `min="${f.min}"` : ''}` : '';
    return wrap('div', `${lab}<input type="${type}" ${attr} ${a} value="${esc(v)}">${counter(f, d)}`);
  }

  /* --- pages --- */
  const st = (done, key = '') => `<span class="st ${done ? 'done' : ''}" ${key ? `data-st="${key}"` : ''}></span><span class="sr">${done ? 'Complete' : 'In progress'}</span>`;
  const cgCount = () => colleges().filter((c) => c.needsCG === 'Yes').length;
  const collegeDone = (c) => COLLEGE_SUBS.slice(1).every((s) => R.complete(s, c));

  function menuApp() {
    return `<h2>My Common Application</h2>` + SECTIONS.map((s) => {
      const open = openSec === s.id;
      return `<div class="sec"><button type="button" data-act="sec" data-p="${s.id}" id="sec-${s.id}" aria-expanded="${open}">${icon('chev', 'chev')}${st(R.sectionComplete(s, data), s.id)}<span>${esc(s.title)}${s.optional ? `<small>${cgCount()} college(s) require</small>` : ''}</span></button>` +
        (open ? R.subsOf(s, data).map((u) => `<a href="#/app/${s.id}/${u.id}" ${view.sub === u ? 'aria-current="page"' : ''}>${st(R.complete(u, data), s.id + '/' + u.id)}<span class="t">${esc(u.title)}</span></a>`).join('') : '') + '</div>';
    }).join('');
  }
  function menuColleges() {
    return `<h2>My Colleges</h2><div class="sec"><a href="#/colleges" ${!view.college ? 'aria-current="page"' : ''}><span class="t">Overview</span></a></div>` + colleges().map((c) => {
      const open = openSec === c.id;
      return `<div class="sec"><button type="button" data-act="sec" data-p="${c.id}" id="sec-${c.id}" aria-expanded="${open}">${icon('chev', 'chev')}<span>${esc(c.name)}</span></button>` +
        (open ? COLLEGE_SUBS.map((u) => `<a href="#/colleges/${c.id}/${u.id}" ${view.sub === u ? 'aria-current="page"' : ''}>${u.id === 'info' ? '' : st(R.complete(u, c), c.id + '/' + u.id)}<span class="t">${esc(u.title)}</span></a>`).join('') + `<a href="#/colleges/${c.id}/review" ${view.name === 'review' ? 'aria-current="page"' : ''}><span class="t">Review</span></a>` : '') + '</div>';
    }).join('');
  }

  function formPage() {
    const { sub, scope, crumb } = view, done = R.complete(sub, scope), probs = showErrors ? R.problems(sub, scope) : [];
    const shown = sub.fields.filter((f) => f.type !== 'info' && R.visible(f, scope));
    const tips = shown.flatMap((f) => [f, ...(f.type === 'list' && R.items(f, scope).length ? f.fields : [])]).filter((f) => f.tip);
    return `<div class="head"><div><div class="crumb">${esc(crumb)}</div><h1>${esc(sub.title)}</h1><div class="status">${st(done, 'page')}<span id="ptext">${done ? 'Complete' : 'In progress'}</span></div></div><a class="btn" href="#/preview">Preview</a></div>
      <div class="page"><form novalidate>${probs.length ? `<div class="callout warn" id="summary" tabindex="-1"><strong>${probs.length} answer(s) need attention</strong><ul>${probs.map((p) => `<li>${esc(p.label)}: ${esc(p.msg)}</li>`).join('')}</ul></div>` : ''}
      ${sub.intro ? `<p>${esc(sub.intro)}</p>` : ''}${sub.fields.map((f) => field(f, scope, '')).join('')}
      <button class="btn main">Continue</button></form>
      <aside class="support" aria-label="Help and support"><h2>Help &amp; Support</h2>${tips.length ? `<dl>${tips.map((f) => `<dt>${esc(f.label)}</dt><dd>${esc(f.tip)}</dd>`).join('')}</dl>` : ''}<a href="rules.html#${sub.id}">See all rules for this page</a></aside></div>`;
  }
  function dashboard() {
    const n = core.filter((s) => R.sectionComplete(s, data)).length;
    return `<h1>Dashboard</h1><section class="dash"><h2>My Common Application</h2><div class="count">${n}/${core.length} sections complete</div><div class="bar"><i style="width:${(n / core.length) * 100}%"></i></div>
      <div class="steps">${core.map((s) => `<a href="#/app/${s.id}/${s.subs[0].id}">${st(R.sectionComplete(s, data))}${esc(s.title)}</a>`).join('')}</div></section>
      <section class="dash"><h2>My Colleges</h2>${colleges().length ? collegeRows() : '<p>Nothing here yet! Add some colleges to your list to get started.</p>'}<div class="btns"><a class="btn line" href="#/search">${icon('search')}Search colleges</a></div></section>
      <section class="dash"><h2>Your data</h2><p>Answers save automatically in this browser only. Download a backup to keep them safe or move to another computer.</p><div class="btns"><button class="btn" data-act="export">Download backup</button><button class="btn" data-act="import">Restore backup</button><button class="btn" data-act="reset">Erase everything</button></div></section>`;
  }
  const collegeRows = () => colleges().map((c) => `<div class="row"><a href="#/colleges/${c.id}/info">${esc(c.name)}</a><span>${c.plan ? esc(c.plan) : ''}</span><span>${c.deadline ? 'Due ' + esc(c.deadline) : ''}</span><span class="status" style="margin:0">${st(collegeDone(c))}${collegeDone(c) ? 'Complete' : 'In progress'}</span><button class="btn sm" data-act="rmcollege" data-p="${c.id}" aria-label="Remove ${esc(c.name)}">Remove</button></div>`).join('');
  function results() {
    const q = query.trim(), terms = q.toLowerCase().split(',').map((s) => s.trim()).filter(Boolean);
    const mine = new Set(colleges().map((c) => c.name.toLowerCase())), full = colleges().length >= MAX_COLLEGES;
    const row = (n) => `<div class="row"><span>${esc(n)}</span>${mine.has(n.toLowerCase()) ? '<span>Added</span>' : `<button class="btn line sm" data-act="addcollege" data-p="${esc(n)}" ${full ? 'disabled' : ''}>+ Add</button>`}</div>`;
    const hit = COLLEGES.filter((n) => !terms.length || terms.some((t) => n.toLowerCase().includes(t)));
    const custom = q && !q.includes(',') && !COLLEGES.some((n) => n.toLowerCase() === q.toLowerCase());
    return `<p class="count">${colleges().length} of ${MAX_COLLEGES} colleges added</p>` + hit.map(row).join('') + (custom ? `<h3>Not in the list?</h3>${row(q)}` : '');
  }
  function answers(fields, d, top) {
    return fields.map((f) => {
      if (f.type === 'info' || !R.visible(f, d, top)) return '';
      if (f.type === 'list') return R.items(f, d).map((it, i) => `<tr><td colspan="2"><strong>${esc(f.item)} ${i + 1}</strong></td></tr>${answers(f.fields, it || {}, top)}`).join('');
      if (R.empty(d[f.id])) return f.req ? `<tr><td>${esc(f.label)}</td><td><span class="err">Not answered</span></td></tr>` : '';
      return `<tr><td>${esc(f.label)}</td><td class="answers">${esc(Array.isArray(d[f.id]) ? d[f.id].join('\n') : d[f.id])}</td></tr>`;
    }).join('');
  }
  const answerTable = (subs, d) => subs.map((s) => { const a = answers(s.fields, d, d); return a ? `<h3>${esc(s.title)}</h3><table><tbody>${a}</tbody></table>` : ''; }).join('');
  function preview() {
    return `<div class="head"><div><div class="crumb">My Common Application</div><h1>Preview</h1></div><button class="btn" data-act="print">Print or save as PDF</button></div>` +
      SECTIONS.filter((s) => !s.optional || data.haveTranscript).map((s) => `<h2>${esc(s.title)}</h2>${answerTable(R.subsOf(s, data), data)}`).join('');
  }
  function review() {
    const c = view.college;
    const todo = [...core.flatMap((s) => R.subsOf(s, data).filter((u) => !R.complete(u, data)).map((u) => [`#/app/${s.id}/${u.id}`, `${s.title}: ${u.title}`])),
      ...(c.needsCG === 'Yes' ? R.subsOf(SECTIONS.find((s) => s.optional), data).filter((u) => !R.complete(u, data)).map((u) => [`#/app/cg/${u.id}`, `Courses & Grades: ${u.title}`]) : []),
      ...COLLEGE_SUBS.slice(1).filter((u) => !R.complete(u, c)).map((u) => [`#/colleges/${c.id}/${u.id}`, u.title])];
    return `<div class="crumb">My Colleges | ${esc(c.name)}</div><h1>Review</h1><div class="callout ${todo.length ? 'warn' : ''}" style="margin-top:24px">${todo.length ? `<strong>${todo.length} page(s) still in progress</strong><ul>${todo.map(([h, t]) => `<li><a href="${h}">${esc(t)}</a></li>`).join('')}</ul>` : '<strong>Everything is complete.</strong><br>Copy your answers into the real application at apply.commonapp.org.'}</div><p>This practice copy never submits anything.</p>${answerTable(COLLEGE_SUBS, c)}`;
  }
  const external = {
    direct: '<h1>Direct admissions</h1><p>On the real site, colleges may proactively offer admission based on your completed profile. Those offers can’t appear in a practice copy.</p><p><a href="https://www.commonapp.org/directadmissions" target="_blank" rel="noopener">Read about direct admissions</a></p>',
    aid: '<h1>Financial aid</h1><p>Aid applications are separate from this form. Check each college’s deadlines.</p><ul><li><a href="https://studentaid.gov/h/apply-for-aid/fafsa" target="_blank" rel="noopener">FAFSA</a></li><li><a href="https://cssprofile.collegeboard.org" target="_blank" rel="noopener">CSS Profile</a></li></ul>',
  };

  /* --- routing and rendering --- */
  function route() {
    const [a, b, c] = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
    if (a === 'app') {
      const sec = SECTIONS.find((s) => s.id === b) || SECTIONS[0], subs = R.subsOf(sec, data);
      return { name: 'form', nav: 'app', sec, sub: subs.find((s) => s.id === c) || subs[0], scope: data, crumb: 'Complete your Common Application' };
    }
    if (a === 'colleges') {
      const college = colleges().find((x) => x.id === b);
      if (!college) return { name: 'colleges', nav: 'colleges' };
      if (c === 'review') return { name: 'review', nav: 'colleges', college };
      return { name: 'form', nav: 'colleges', college, sub: COLLEGE_SUBS.find((s) => s.id === c) || COLLEGE_SUBS[0], scope: college, crumb: 'My Colleges | ' + college.name };
    }
    if (['search', 'preview', 'direct', 'aid'].includes(a)) return { name: a, nav: a === 'preview' ? 'app' : a };
    return { name: 'home', nav: 'home' };
  }
  function body() {
    switch (view.name) {
      case 'form': return formPage();
      case 'review': return review();
      case 'preview': return preview();
      case 'colleges': return `<h1>My Colleges</h1><section class="dash">${colleges().length ? collegeRows() : '<p>Nothing here yet! Add some colleges to your list to get started.</p>'}<div class="btns"><a class="btn line" href="#/search">${icon('search')}Search colleges</a></div></section>`;
      case 'search': return `<h1>College search</h1><div class="field" style="margin-top:28px"><label class="q" for="q">College name</label><input id="q" data-search value="${esc(query)}"><p class="help" style="margin-top:6px">Separate multiple search terms with a comma. If a college isn’t listed, type its full name to add it.</p></div><div id="results">${results()}</div>`;
      case 'home': return dashboard();
      default: return external[view.name];
    }
  }
  function render() {
    const main = document.querySelector('main'), menu = document.querySelector('.menu');
    const top = main ? main.scrollTop : 0, mtop = menu ? menu.scrollTop : 0, focus = document.activeElement && document.activeElement.id;
    const side = view.nav === 'app' ? menuApp() : view.nav === 'colleges' ? menuColleges() : '';
    root.innerHTML = `<div class="shell"><div class="side">${brand}<div class="cols">${rail(view.nav, !side)}${side ? `<nav class="menu" aria-label="Sections">${side}</nav>` : ''}</div></div><main tabindex="-1"><div class="callout warn" id="savefail" role="alert" ${saveFailed ? '' : 'hidden'}>Your browser could not save your answers. Download a backup from the Dashboard before closing this page.</div>${body()}</main></div>${foot}`;
    document.querySelector('main').scrollTop = top;
    if (side) document.querySelector('.menu').scrollTop = mtop;
    const el = focus && document.getElementById(focus); if (el) el.focus({ preventScroll: true });
  }
  function go() {
    view = route(); showErrors = false; touched.clear();
    if (view.name === 'form') openSec = view.college ? view.college.id : view.sec.id;
    if (view.name === 'review') openSec = view.college.id;
    render();
    const m = document.querySelector('main'); m.scrollTop = 0; m.focus({ preventScroll: true });
    if (matchMedia('(max-width:820px)').matches && view.name === 'form') m.scrollIntoView();
    document.title = (view.sub ? view.sub.title + ' | ' : '') + 'Common App practice copy';
  }
  // Status icons update in place: re-rendering on blur would swallow the click that caused it.
  function refreshStatus() {
    const mark = (key, done) => { const el = document.querySelector(`[data-st="${key}"]`); if (el) { el.classList.toggle('done', done); el.nextElementSibling.textContent = done ? 'Complete' : 'In progress'; } };
    if (view.sec) { mark(view.sec.id, R.sectionComplete(view.sec, data)); R.subsOf(view.sec, data).forEach((u) => mark(`${view.sec.id}/${u.id}`, R.complete(u, data))); }
    if (view.college) mark(`${view.college.id}/${view.sub.id}`, R.complete(view.sub, view.scope));
    mark('page', R.complete(view.sub, view.scope));
  }

  /* --- events --- */
  root.addEventListener('input', (e) => {
    const t = e.target;
    if (t.matches('[data-search]')) { query = t.value; document.getElementById('results').innerHTML = results(); return; }
    if (!t.dataset.path || /^(radio|checkbox)$/.test(t.type) || t.tagName === 'SELECT') return;
    set(t.dataset.path, t.value);
    const [d] = holder(t.dataset.path), f = fieldAt(t.dataset.path), c = t.parentElement.querySelector('.count');
    if (c) c.outerHTML = counter(f, d);
    const limited = t.closest('.item') && t.closest('.item').querySelector(`[data-path="${t.dataset.path.replace(/[^.]+$/, 'answer')}"]`);
    if (limited && limited !== t) limited.parentElement.querySelector('.count').outerHTML = counter(fieldAt(limited.dataset.path), d);
    if (showErrors || touched.has(t.dataset.path)) showError(t, f, d);
    refreshStatus();
  });
  root.addEventListener('change', (e) => {
    const t = e.target, p = t.dataset.path;
    if (!p) return;
    if (t.type === 'checkbox') {
      const f = fieldAt(p), [d, k] = holder(p, true);
      let v = (d[k] || []).filter((x) => x !== t.value);
      if (t.checked) v = f.exclusive ? (t.value === f.exclusive ? [t.value] : [...v.filter((x) => x !== f.exclusive), t.value]) : [...v, t.value];
      set(p, f.opts.filter((o) => v.includes(o)));
    } else if (t.type === 'radio' || t.tagName === 'SELECT') set(p, t.value);
    else return;
    render();
  });
  root.addEventListener('focusout', (e) => {
    const p = e.target.dataset && e.target.dataset.path;
    if (!p || /^(radio|checkbox)$/.test(e.target.type) || e.target.tagName === 'SELECT' || !e.target.isConnected) return;
    if (e.target.validity && e.target.validity.badInput) return;
    const f = fieldAt(p), [d] = holder(p), box = e.target.closest('.field');
    if (!f || (R.empty(d[f.id]) && !showErrors)) return;
    touched.add(p);
    if (pointerDown) pending = () => { if (box.isConnected) showError(e.target, f, d); };
    else showError(e.target, f, d);
  });
  // A message that appears between mousedown and mouseup moves the page and the
  // click misses its target, so wait for the pointer to be released.
  let pointerDown = false, pending = null;
  const release = () => { pointerDown = false; setTimeout(() => { if (pending) pending(); pending = null; }); };
  window.addEventListener('pointerdown', () => { pointerDown = true; }, true);
  window.addEventListener('pointerup', release, true);
  window.addEventListener('pointercancel', release, true);
  function showError(el, f, d) {
    const box = el.closest('.field'), m = R.fieldError(f, d);
    box.classList.toggle('bad', !!m); box.querySelector('.err').textContent = m;
  }
  root.addEventListener('submit', (e) => {
    e.preventDefault();
    if (R.problems(view.sub, view.scope).length) { showErrors = true; render(); const s = document.getElementById('summary'); s.scrollIntoView({ block: 'center' }); s.focus({ preventScroll: true }); return; }
    (view.scope._seen = view.scope._seen || {})[view.sub.id] = true; save();
    const flat = view.college ? [...COLLEGE_SUBS.map((u) => `#/colleges/${view.college.id}/${u.id}`), `#/colleges/${view.college.id}/review`] : [...SECTIONS.flatMap((s) => R.subsOf(s, data).map((u) => `#/app/${s.id}/${u.id}`)), '#/'];
    const here = view.college ? `#/colleges/${view.college.id}/${view.sub.id}` : `#/app/${view.sec.id}/${view.sub.id}`;
    location.hash = flat[flat.indexOf(here) + 1];
  });
  const actions = {
    sec(p) { openSec = openSec === p ? null : p; render(); },
    clear(p) { set(p, ''); render(); },
    add(p) { const [d, k] = holder(p, true); d[k] = [...(d[k] || []), {}]; save(); render(); },
    del(p, i) {
      const f = fieldAt(p), [d, k] = holder(p, true);
      if (Object.keys((d[k] || [])[i] || {}).length && !confirm(`Remove ${f.item} ${i + 1} and its answers?`)) return;
      (d[k] || []).splice(i, 1);
      if (f.mode === 'count') { const n = +d[k + 'Count'] - 1; d[k + 'Count'] = n >= (f.from || 0) ? String(n) : ''; }
      touched.clear(); save(); render();
    },
    up(p, i) { swap(p, i, i - 1); }, down(p, i) { swap(p, i, i + 1); },
    addcollege(n) { if (colleges().length < MAX_COLLEGES) { colleges().push({ id: 'c' + Date.now().toString(36) + colleges().length, name: n.trim() }); save(); render(); } },
    rmcollege(id) { const c = colleges().find((x) => x.id === id); if (confirm(`Remove ${c.name} and all answers for it?`)) { data.colleges = colleges().filter((x) => x !== c); save(); render(); } },
    print() { window.print(); },
    reset() { if (confirm('Erase every answer in this browser? This can’t be undone.')) { data = {}; save(); go(); } },
    export() {
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
      a.download = 'common-app-practice-backup.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    },
    import() {
      const i = document.createElement('input'); i.type = 'file'; i.accept = '.json';
      i.onchange = async () => {
        try {
          const d = JSON.parse(await i.files[0].text());
          if (!d || typeof d !== 'object' || Array.isArray(d)) throw 0;
          if (Object.keys(data).some((k) => k !== 'colleges' || data.colleges.length) && !confirm('Replace your current answers with this backup?')) return;
          data = d; save(); go();
        } catch (e) { alert('That file isn’t a valid backup. Nothing was changed.'); }
      };
      i.click();
    },
  };
  function swap(p, i, j) {
    const [d, k] = holder(p, true), a = d[k] || (d[k] = []);
    [a[i], a[j]] = [a[j] || {}, a[i] || {}]; touched.clear(); save(); render();
  }
  root.addEventListener('click', (e) => { const b = e.target.closest('[data-act]'); if (b) actions[b.dataset.act](b.dataset.p, +b.dataset.i); });
  window.addEventListener('hashchange', go);
  window.addEventListener('storage', (e) => { if (e.key === KEY) { data = load(); go(); } }); // another tab saved
  go();
})();
