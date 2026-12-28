(function () {
  const { SECTIONS, COLLEGE_SUBS } = Schema, { esc, brand, rail, foot } = Shell;
  const row = (f, sub) => {
    const key = `${f.label} ${f.tip || ''} ${(f.opts || []).join(' ')}`.toLowerCase();
    const opts = f.opts && f.opts.length > 1 && !(f.opts.length === 2 && f.opts[0] === 'Yes') ? `<details><summary>${f.opts.length} options</summary>${f.opts.map(esc).join('<br>')}</details>` : '';
    return `<tr class="${sub ? 'sub' : ''}" data-key="${esc(key)}"><td>${esc(f.label)}</td><td>${f.req ? '<span class="req">Required</span>' : 'Optional'}${f.when ? '<br><em>if shown</em>' : ''}</td><td>${esc(Rules.limitText(f))}${f.unsure ? '<br><span class="tag">Verify</span>' : ''}${opts}</td><td>${esc(f.tip || f.help || '')}</td></tr>` +
      (f.type === 'list' ? f.fields.map((x) => row(x, true)).join('') : '');
  };
  const sub = (s) => `<section class="block"><h3 id="${s.id}">${esc(s.title)}</h3><table><thead><tr><th>Field</th><th>Status</th><th>Limit or format</th><th>How to fill it out</th></tr></thead><tbody>${s.fields.filter((f) => f.type !== 'info').map((f) => row(f)).join('')}</tbody></table></section>`;
  const group = (id, t, subs) => `<section class="group"><h2 id="s-${id}">${esc(t)}</h2>${subs.map(sub).join('')}</section>`;
  const limits = [['Personal essay', '250–650 words'], ['Challenges and circumstances', '250 words'], ['Additional information', '300 words'], ['Activities', '10 entries'], ['Activity position', '50 characters'], ['Activity organization', '100 characters'], ['Activity description', '150 characters'], ['Honors', '5 entries, 100 characters each'], ['Change in progression', '250 words'], ['Siblings', '10 entries']];
  document.getElementById('app').innerHTML = `<div class="shell"><div class="side">${brand}<div class="cols">${rail('rules')}<nav class="menu" aria-label="Rule sections"><h2>Field rules</h2>${SECTIONS.map((s) => `<div class="sec"><a href="#s-${s.id}" style="padding-left:14px"><span class="t">${esc(s.title)}</span></a></div>`).join('')}<div class="sec"><a href="#s-colleges" style="padding-left:14px"><span class="t">My Colleges</span></a></div></nav></div></div>
    <main class="rules" tabindex="-1"><div class="wide-page"><h1>Field rules</h1><p>What each field accepts and how to fill it out, for the 2026–27 first-year application. Fields marked “if shown” appear only after certain answers.</p>
    <div class="callout">Items tagged <span class="tag">Verify</span> use wording, options or limits that couldn’t be confirmed against a 2026–27 source. Check those on the real form. College-specific questions differ for every college.</div>
    <h2>The limits that matter most</h2><table><tbody>${limits.map(([a, b]) => `<tr><td>${a}</td><td><strong>${b}</strong></td></tr>`).join('')}</tbody></table>
    <h2>General rules</h2><ul><li>A red <span class="req">*</span> means the question is required.</li><li>Character limits count spaces and punctuation. Word limits count anything separated by a space.</li><li>Use your legal name and normal capitalization, consistently.</li><li>Copy grades, courses and scores from official records, never from memory.</li><li>This app lets you type past a limit and shows how far over you are, so pasted text is never cut off. The page can’t be completed until you’re under.</li></ul>
    <div class="field"><label class="q" for="find">Find a field</label><input id="find" type="search" autocomplete="off"></div><p id="none" hidden>No fields match.</p>
    ${SECTIONS.map((s) => group(s.id, s.title, s.subs)).join('')}${group('colleges', 'My Colleges', COLLEGE_SUBS)}</div></main></div>${foot}`;
  document.getElementById('find').addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase(); let any = false;
    document.querySelectorAll('.block').forEach((b) => {
      let n = 0; b.querySelectorAll('tr[data-key]').forEach((r) => { r.hidden = !r.dataset.key.includes(q); n += !r.hidden; });
      b.hidden = !n; any = any || !!n;
    });
    document.querySelectorAll('.group').forEach((g) => { g.hidden = ![...g.querySelectorAll('.block')].some((b) => !b.hidden); });
    document.getElementById('none').hidden = any;
  });
  const jump = () => { const el = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (el) el.scrollIntoView(); };
  jump(); if (document.fonts) document.fonts.ready.then(jump);
})();
