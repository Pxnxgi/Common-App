/* Navigation chrome shared by index.html and rules.html. */
(function (g) {
  const P = {
    home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', doc: '<path d="M6 3h8l4 4v14H6zM9 11h6M9 15h6"/>',
    cap: '<path d="M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5M22 9v6"/>', search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>',
    mail: '<path d="M3 11l9 6 9-6v10H3zM6 13V3h12v10M9 7h6M9 10h6"/>', money: '<path d="M9 3h6l-2 4h-2zM11 7c-5 3-7 7-7 10 0 3 2 4 8 4s8-1 8-4c0-3-2-7-7-10M12 11v7M14 12.500c-1-1-4-1-4 .5s4 1 4 2.500-3 1.500-4 .5"/>',
    rules: '<path d="M4 4h16v16H4zM8 9l1.500 1.500L12 8M14 9.500h3M8 15l1.500 1.500L12 14M14 15.500h3"/>', chev: '<path d="M6 9l6 6 6-6"/>',
  };
  const icon = (n, c = 'ic') => `<svg class="${c === 'ic' ? 'ic' : 'ic ' + c}" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const brand = '<a class="brand" href="index.html#/"><b>common<br>app</b><span>practice copy</span></a>';
  function rail(cur, wide) {
    const a = (k, href, ic, t) => `<a href="${href}" title="${t}" ${k === cur ? 'aria-current="page"' : ''}>${icon(ic)}<span class="t">${t}</span></a>`;
    return `<nav class="rail ${wide ? 'wide' : ''}" aria-label="Main">${a('home', 'index.html#/', 'home', 'Dashboard')}<hr><div class="cap">APPLY</div>${a('app', 'index.html#/app', 'doc', 'My Common Application')}${a('colleges', 'index.html#/colleges', 'cap', 'My Colleges')}<hr><div class="cap">EXPLORE</div>${a('search', 'index.html#/search', 'search', 'College search')}${a('direct', 'index.html#/direct', 'mail', 'Direct admissions')}${a('aid', 'index.html#/aid', 'money', 'Financial aid')}<hr><div class="cap">HELP</div>${a('rules', 'rules.html', 'rules', 'Field rules')}</nav>`;
  }
  const foot = '<footer class="foot"><a href="rules.html">Need help?</a><span>Unofficial personal practice copy. Not affiliated with Common App. Nothing is submitted.</span></footer>';
  g.Shell = { icon, esc, brand, rail, foot };
})(this);
