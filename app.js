(function () {
  const $ = (id) => document.getElementById(id);
  $('year').textContent = new Date().getFullYear();

  const menuBtn = $('menuBtn'), menu = $('menu');
  menuBtn.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
  });
  menu.addEventListener('click', () => menu.classList.remove('open'));

  // Study plan
  $('planForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const cur = +$('curScore').value, tgt = +$('tgtScore').value;
    const weeks = +$('weeks').value, hours = +$('hours').value;
    const out = $('planOut');
    if (tgt <= cur) {
      out.innerHTML = '<div class="card"><p>You are already at or above your target. Focus on timed full-length practice tests to stay sharp.</p></div>';
      return;
    }
    const gain = tgt - cur, total = weeks * hours;
    const perWeek = Math.ceil(gain / weeks);
    const phases = [
      ['Diagnose & learn', 'Take a full Bluebook practice test, log every miss, and review core content.'],
      ['Targeted practice', 'Drill weakest domains with untimed, then timed, sets. Keep an error log.'],
      ['Test simulation', 'Full-length timed tests; review mistakes within 24 hours.'],
    ];
    const n = Math.min(3, weeks);
    const per = Math.max(1, Math.floor(weeks / n));
    let html = `<div class="card"><h3>Your plan</h3>
      <p>Goal: +${gain} points in ${weeks} week(s) (~${perWeek} points/week). Total study time: ${total} hours.</p>
      ${gain > 200 && total < 40 ? '<p class="note">⚠ That is an ambitious jump for the time available; consider more hours or a later test date.</p>' : ''}
      </div><table><thead><tr><th>Phase</th><th>Weeks</th><th>Focus</th></tr></thead><tbody>`;
    let start = 1;
    for (let i = 0; i < n; i++) {
      const end = i === n - 1 ? weeks : start + per - 1;
      html += `<tr><td>${phases[i][0]}</td><td>${start}${end > start ? '–' + end : ''}</td><td>${phases[i][1]}</td></tr>`;
      start = end + 1;
    }
    html += `</tbody></table>
      <p><strong>Weekly split (${hours} h):</strong> Math ${(hours * 0.5).toFixed(1)} h · Reading &amp; Writing ${(hours * 0.4).toFixed(1)} h · Review ${(hours * 0.1).toFixed(1)} h.</p>`;
    out.innerHTML = html;
  });

  // Quiz
  const quiz = $('quiz'), bestEl = $('best');
  const key = 'arcsat-best';
  const showBest = () => {
    const b = localStorage.getItem(key);
    bestEl.textContent = b ? `Best score: ${b}%` : '';
  };
  showBest();

  const shuffle = (a) => {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  let list = [], idx = 0, score = 0;

  function render() {
    if (idx >= list.length) {
      const pct = Math.round((score / list.length) * 100);
      const best = +(localStorage.getItem(key) || 0);
      if (pct > best) localStorage.setItem(key, pct);
      showBest();
      quiz.innerHTML = `<div class="q"><h3>Done! ${score} / ${list.length} (${pct}%)</h3>
        <p>${pct >= 80 ? 'Excellent work!' : pct >= 50 ? 'Good progress — review the explanations and try again.' : 'Keep practicing — revisit the strategy sections above.'}</p></div>`;
      return;
    }
    const q = list[idx];
    quiz.innerHTML = `<progress max="${list.length}" value="${idx}"></progress>
      <div class="q"><div class="meta">${q.s === 'math' ? 'Math' : 'Reading & Writing'} · ${esc(q.topic)} · ${idx + 1}/${list.length}</div>
      <p>${esc(q.q)}</p>
      ${q.o.map((t, i) => `<button class="opt" data-i="${i}">${String.fromCharCode(65 + i)}. ${esc(t)}</button>`).join('')}
      <div id="fb"></div></div>`;
    quiz.querySelectorAll('.opt').forEach((b) => b.addEventListener('click', () => answer(+b.dataset.i)));
  }

  function answer(i) {
    const q = list[idx];
    const btns = quiz.querySelectorAll('.opt');
    btns.forEach((b) => (b.disabled = true));
    btns[q.a].classList.add('correct');
    if (i === q.a) score++; else btns[i].classList.add('wrong');
    $('fb').innerHTML = `<div class="explain"><strong>${i === q.a ? 'Correct!' : 'Incorrect.'}</strong> ${esc(q.e)}</div>
      <button class="btn" id="next">${idx + 1 === list.length ? 'Finish' : 'Next'}</button>`;
    $('next').addEventListener('click', () => { idx++; render(); });
    $('next').focus();
  }

  $('startQuiz').addEventListener('click', () => {
    const s = $('subject').value;
    list = shuffle(QUESTIONS.filter((q) => s === 'all' || q.s === s)).slice(0, 10);
    idx = 0; score = 0;
    render();
  });
})();
