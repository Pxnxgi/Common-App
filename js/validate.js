/* Pure rules logic, shared by the form, the rules page and the tests. */
(function (g) {
  const words = (s) => (String(s || '').trim().match(/\S+/g) || []).length;
  const chars = (s) => [...String(s || '')].length;
  const empty = (v) => v == null || (Array.isArray(v) ? !v.length : !String(v).trim());
  const visible = (x, d, root) => !x.when || !!x.when(d, root || d);

  // Entries of a list that currently count. Count lists keep hidden entries, so
  // lowering the count and raising it again never loses what was typed.
  const items = (f, d) => {
    const all = d[f.id] || [];
    if (f.mode === 'add') return all;
    return Array.from({ length: +d[f.id + 'Count'] || 0 }, (_, i) => all[i] || {});
  };

  function fieldError(f, d) {
    if (f.type === 'info') return '';
    const v = d[f.id];
    if (f.type === 'list') {
      if (f.req && (f.mode === 'add' ? !items(f, d).length : empty(d[f.id + 'Count']))) return f.mode === 'add' ? `Add at least one ${f.item.toLowerCase()}.` : 'Please complete this required question.';
      if (items(f, d).length > f.limit) return `No more than ${f.limit} allowed.`;
      return '';
    }
    if (empty(v)) return f.req ? 'Please complete this required question.' : '';
    if (f.max && chars(v) > f.max) return `Must be ${f.max} characters or fewer. You are ${chars(v) - f.max} over.`;
    const n = words(v), cap = f.wordsFrom ? +d[f.wordsFrom] : f.maxWords;
    if (cap && n > cap) return `Must be ${cap} words or fewer. You are ${n - cap} over.`;
    if (f.minWords && n < f.minWords) return `Must be at least ${f.minWords} words. You need ${f.minWords - n} more.`;
    if (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Enter a valid email address.';
    if (f.type === 'tel' && (!/^\+?[\d\s().-]+$/.test(v) || !(v.replace(/\D/g, '').length >= 7 && v.replace(/\D/g, '').length <= 15))) return 'Enter a valid phone number (7 to 15 digits).';
    if (f.pattern && !new RegExp(f.pattern).test(String(v).trim())) return f.patternMsg;
    if (f.type === 'number') {
      const x = Number(v), hi = f.id === 'gpa' ? Number(d.gpaScale) : f.maxNum;
      if (!Number.isFinite(x)) return 'Enter a number.';
      if (f.min != null && x < f.min) return `Must be at least ${f.min}.`;
      if (hi != null && x > hi) return `Must be ${hi} or less.`;
      if (typeof f.step === 'number') { const q = (x - (f.min || 0)) / f.step; if (Math.abs(q - Math.round(q)) > 1e-9) return f.step === 1 ? 'Enter a whole number.' : `Must be in steps of ${f.step}.`; }
      if (f.atMost && !empty(d[f.atMost]) && x > +d[f.atMost]) return 'Can’t be larger than your class size.';
    }
    if (f.past && v > new Date().toISOString().slice(0, 10)) return 'This date must be in the past.';
    if (f.after && !empty(d[f.after]) && v < d[f.after]) return 'This date must be after the earlier date.';
    return '';
  }

  // Every visible problem on a page: [{path, label, msg}]
  function problems(sub, d) {
    const out = [];
    const walk = (fields, ctx, pre, prefix) => fields.forEach((f) => {
      if (f.type === 'info' || !visible(f, ctx, d)) return;
      const msg = fieldError(f, ctx);
      if (msg) out.push({ path: pre + f.id, label: prefix + f.label, msg });
      if (f.type === 'list') items(f, ctx).forEach((it, i) => walk(f.fields, it, `${pre}${f.id}.${i}.`, `${f.item} ${i + 1}: `));
    });
    walk(sub.fields, d, '', '');
    return out;
  }

  // A page with no required questions only counts once it has been continued past.
  const complete = (sub, d) => !problems(sub, d).length &&
    (sub.fields.some((f) => f.req && visible(f, d)) || !!(d._seen || {})[sub.id]);
  const subsOf = (sec, d) => sec.subs.filter((s) => visible(s, d));
  const sectionComplete = (sec, d) => subsOf(sec, d).every((s) => complete(s, d));

  function limitText(f) {
    const p = [];
    if (f.minWords) p.push(`${f.minWords}–${f.maxWords} words`); else if (f.maxWords) p.push(`Max ${f.maxWords} words`);
    if (f.wordsFrom) p.push('Word limit set by the college');
    if (f.max) p.push(`Max ${f.max} characters`);
    if (f.type === 'list') p.push(`${f.from ? f.from + '–' : 'Up to '}${f.limit} entries`);
    if (f.id === 'gpa') p.push('Number from 0 up to your GPA scale');
    else if (f.type === 'number') p.push((f.maxNum != null ? `Number, ${f.min}–${f.maxNum}` : 'Number') + (typeof f.step === 'number' && f.step !== 1 ? `, steps of ${f.step}` : ''));
    if (f.type === 'radio') p.push('Choose one');
    if (f.type === 'select') p.push('Choose one from menu');
    if (f.type === 'checks') p.push(f.opts.length > 1 ? 'Check all that apply' : 'Checkbox');
    if (f.type === 'date') p.push(f.past ? 'Past date' : 'Date');
    if (f.type === 'month') p.push('Month and year');
    if (f.type === 'email') p.push('Valid email address');
    if (f.type === 'tel') p.push('Phone number, 7–15 digits');
    if (f.pattern) p.push(f.patternMsg);
    return p.join('. ') || 'Text';
  }

  const api = { words, chars, empty, visible, items, fieldError, problems, complete, subsOf, sectionComplete, limitText };
  if (typeof module !== 'undefined') module.exports = api; else g.Rules = api;
})(this);
