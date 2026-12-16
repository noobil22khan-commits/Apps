/* My Money · in-place screen updates
 * Instead of throwing the whole screen away on every save or refresh (which flashes, closes the
 * keyboard and loses scroll), morph() walks the old and new DOM side by side and only touches what
 * actually changed. Unchanged cards keep the same nodes, so nothing repaints.
 *
 * Rules:
 *  - elements with the same tag (and the same id, if any) are updated in place
 *  - an element with an id is moved into place if it exists further along
 *  - a field the user is typing in keeps its value; other fields follow the template only when the
 *    template's value changed (so half-typed drafts survive a background refresh)
 *  - an open <details> stays open
 */
(function () {
  'use strict';

  function sameKind(a, b) {
    if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName) return false;
    return a.nodeType !== 1 || (a.id || '') === (b.id || '');
  }

  function syncAttrs(from, to) {
    var fa = from.attributes, ta = to.attributes, i, n;
    for (i = fa.length - 1; i >= 0; i--) {
      n = fa[i].name;
      if (to.hasAttribute(n)) continue;
      if (n === 'open' && from.nodeName === 'DETAILS') continue;   // keep what the user expanded
      from.removeAttribute(n);
    }
    for (i = 0; i < ta.length; i++) {
      n = ta[i].name;
      if (from.getAttribute(n) !== ta[i].value) from.setAttribute(n, ta[i].value);
    }
  }

  var reset = false;   // true after a save: fields follow the new screen (a submitted form clears)

  function patch(from, to) {
    if (from.nodeType !== 1) {                                       // text / comment
      if (from.nodeValue !== to.nodeValue) from.nodeValue = to.nodeValue;
      return;
    }
    var tag = from.nodeName, field = tag === 'INPUT' || tag === 'TEXTAREA';
    var oldVal = field ? from.getAttribute('value') : null, oldChk = field ? from.hasAttribute('checked') : false;
    syncAttrs(from, to);
    if (field) {
      var newVal = to.getAttribute('value'), focused = document.activeElement === from;
      if (newVal == null) newVal = '';
      if (!focused && from.value !== newVal && (reset || oldVal !== to.getAttribute('value'))) from.value = newVal;
      var newChk = to.hasAttribute('checked');
      if (oldChk !== newChk || (reset && from.checked !== newChk)) from.checked = newChk;
      return;
    }
    patchChildren(from, to);
  }

  function patchChildren(from, to) {
    var cur = from.firstChild, next = to.firstChild;
    while (next) {
      var after = next.nextSibling, match = null;
      if (next.nodeType === 1 && next.id) {                          // keyed: find it further along
        for (var c = cur; c; c = c.nextSibling) if (c.nodeType === 1 && c.id === next.id) { match = c; break; }
        if (match && match !== cur) from.insertBefore(match, cur);
      } else if (cur && sameKind(cur, next)) match = cur;

      if (match) { patch(match, next); cur = match.nextSibling; }
      else from.insertBefore(next, cur);                             // new node: move it in from the template
      next = after;
    }
    while (cur) { var gone = cur; cur = cur.nextSibling; from.removeChild(gone); }
  }

  /** Update `el` so it matches `html` (a single root element). Returns false if it had to replace it.
   *  opts.reset: after a save, non-focused fields take the new screen's values (clears submitted forms). */
  function morph(el, html, opts) {
    var tpl = document.createElement('template');
    tpl.innerHTML = html;
    var nu = tpl.content.firstElementChild;
    if (!nu || nu.nodeName !== el.nodeName) { el.replaceWith(nu); return false; }
    reset = !!(opts && opts.reset);
    try { patch(el, nu); } finally { reset = false; }
    return true;
  }

  window.morph = morph;
})();
