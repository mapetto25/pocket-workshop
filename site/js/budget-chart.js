/* 予算消費の円グラフ（依存なしSVG）。 renderBudgetChart(containerEl, data) */
(function (global) {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var MARKS = ['●', '■', '▲', '◆'];
  var REST_COLOR = '#c9ced6';

  function usd(n) { return '$' + (Math.round(n * 100) / 100).toFixed(2); }
  function pct(n) { return (Math.round(n * 10) / 10).toFixed(1) + '%'; }
  function el(tag, attrs, text) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    return e;
  }
  function html(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function renderBudgetChart(container, data) {
    var budget = Number(data.budget_usd) || 0;
    var members = (data.members || []).map(function (m) {
      return { id: m.id, name: m.name, role: m.role, color: m.color,
               value: Math.max(0, Number(m.spent_usd) || 0), source: m.source };
    });
    var total = members.reduce(function (s, m) { return s + m.value; }, 0);
    var remaining = Math.max(0, budget - total);
    var over = total > budget;
    var denom = Math.max(budget, total) || 1;

    var slices = members.concat([{ id: 'rest', name: '残り予算', role: '', color: REST_COLOR, value: remaining }]);
    slices.forEach(function (s, i) { s.mark = MARKS[i % MARKS.length]; s.pct = s.value / denom * 100; });

    var label = '予算' + usd(budget) + 'の消費内訳。' + slices.map(function (s) {
      return s.name + ' ' + usd(s.value) + '（' + pct(s.pct) + '）';
    }).join('、') + '。合計消費 ' + usd(total) + '、残り ' + usd(remaining) + '。' + (data.note || '') + 'です。';

    var R = 100, C = 110, size = 220;
    var svg = el('svg', { viewBox: '0 0 ' + size + ' ' + size, role: 'img', 'aria-label': label, 'class': 'bc-svg', width: size, height: size });
    var angle = -Math.PI / 2;
    slices.forEach(function (s) {
      if (s.value <= 0) return;
      var frac = s.value / denom;
      var g = el('g', {});
      g.appendChild(el('title', {}, s.name + ' ' + usd(s.value) + '（' + pct(s.pct) + '）'));
      var mid;
      if (frac >= 0.9999) {
        g.appendChild(el('circle', { cx: C, cy: C, r: R, fill: s.color, stroke: '#fff', 'stroke-width': 2 }));
        mid = -Math.PI / 2;
      } else {
        var a2 = angle + frac * 2 * Math.PI;
        var x1 = C + R * Math.cos(angle), y1 = C + R * Math.sin(angle);
        var x2 = C + R * Math.cos(a2), y2 = C + R * Math.sin(a2);
        g.appendChild(el('path', {
          d: 'M' + C + ' ' + C + ' L' + x1 + ' ' + y1 + ' A' + R + ' ' + R + ' 0 ' + (frac > 0.5 ? 1 : 0) + ' 1 ' + x2 + ' ' + y2 + ' Z',
          fill: s.color, stroke: '#fff', 'stroke-width': 2 }));
        mid = (angle + a2) / 2;
        angle = a2;
      }
      if (frac >= 0.06 || frac >= 0.9999) {
        var tx = frac >= 0.9999 ? C : C + R * 0.62 * Math.cos(mid);
        var ty = frac >= 0.9999 ? C - 10 : C + R * 0.62 * Math.sin(mid);
        g.appendChild(el('text', { x: tx, y: ty + 5, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700,
          fill: s.id === 'rest' ? '#333' : '#fff', 'aria-hidden': 'true' }, s.mark + ' ' + (s.id === 'rest' ? '残' : s.name.charAt(0))));
      }
      svg.appendChild(g);
    });

    container.textContent = '';
    var wrap = html('div', 'bc-wrap');
    wrap.style.cssText = 'display:flex;flex-wrap:wrap;gap:1.5rem;align-items:center';
    wrap.appendChild(svg);

    var side = html('div', 'bc-side');
    var ul = html('ul', 'bc-legend');
    ul.style.cssText = 'list-style:none;margin:0 0 1rem;padding:0';
    slices.forEach(function (s) {
      var li = html('li', 'bc-item');
      li.style.cssText = 'display:flex;gap:.5rem;align-items:baseline;margin:.25rem 0';
      var sw = html('span', 'bc-mark', s.mark);
      sw.style.color = s.color; sw.setAttribute('aria-hidden', 'true');
      li.appendChild(sw);
      var name = s.name + (s.role ? '（' + s.role + '）' : '') + (s.source === 'actual' ? ' 実測' : '');
      li.appendChild(html('span', 'bc-name', name));
      li.appendChild(html('span', 'bc-amount', usd(s.value) + ' / ' + pct(s.pct)));
      ul.appendChild(li);
    });
    side.appendChild(ul);

    var sum = html('p', 'bc-summary');
    sum.appendChild(document.createTextNode('合計消費 ' + usd(total) + ' ／ 残り ' + usd(remaining) + ' ／ 予算 ' + usd(budget)));
    if (over) sum.appendChild(html('strong', 'bc-over', '（予算超過）'));
    side.appendChild(sum);
    side.appendChild(html('p', 'bc-note', '※' + (data.note || '概算値') + 'です。' + (data.updated ? '更新日 ' + data.updated : '')));
    wrap.appendChild(side);
    container.appendChild(wrap);
  }

  global.renderBudgetChart = renderBudgetChart;
})(window);
