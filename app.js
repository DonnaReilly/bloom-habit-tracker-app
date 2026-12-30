(() => {
  const KEY = 'bloom_demo_v1';
  const moods = [
    { v: 5, label: 'Radiant', color: '#7C3AED', bg: '#F3E8FF' },
    { v: 4, label: 'Calm', color: '#10B981', bg: '#ECFDF5' },
    { v: 3, label: 'Steady', color: '#3B82F6', bg: '#EFF6FF' },
    { v: 2, label: 'Tired', color: '#F59E0B', bg: '#FFFBEB' },
    { v: 1, label: 'Low', color: '#EC4899', bg: '#FDF2F8' }
  ];
  const defaultState = {
    todayMood: 5,
    note: 'Morning walk in crisp winter sunshine and a focused deep-work block.',
    habits: [
      { id: 'h1', name: '10-minute morning stretch', cat: 'Movement', streak: 14, done: true },
      { id: 'h2', name: 'Drink 2L of water', cat: 'Health', streak: 9, done: true },
      { id: 'h3', name: '25-minute distraction-free reading', cat: 'Learning', streak: 11, done: true },
      { id: 'h4', name: 'Evening gratitude journal (3 lines)', cat: 'Mindfulness', streak: 6, done: false },
      { id: 'h5', name: 'Screens off 45 mins before sleep', cat: 'Health', streak: 4, done: false }
    ],
    calendar: [4,5,4,3,4,5,5,4,3,2,4,4,5,4,3,4,5,5,4,4,3,4,5,4,5,4,3,4,5,5]
  };

  let state = load();
  function load() {
    try { const r = localStorage.getItem(KEY); if (r) return JSON.parse(r); } catch {}
    return structuredClone(defaultState);
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} }

  function faceSvg(v, color) {
    const mouth = v === 5 ? 'M9 15c1.5 2.5 4.5 2.5 6 0' : v === 4 ? 'M9.5 15.5c1.5 1.4 3.5 1.4 5 0' : v === 3 ? 'M9.5 15.5h5' : v === 2 ? 'M9.5 16.5c1.5-1 3.5-1 5 0' : 'M9 17c1.5-2.2 4.5-2.2 6 0';
    return `<svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="${color}" opacity="0.18" stroke="${color}" stroke-width="1.8"/><circle cx="9" cy="10" r="1.2" fill="${color}"/><circle cx="15" cy="10" r="1.2" fill="${color}"/><path d="${mouth}" stroke="${color}" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>`;
  }

  function render() {
    const done = state.habits.filter(h => h.done).length;
    const total = state.habits.length;
    const pct = total ? done / total : 0;
    const r = 42, c = 2 * Math.PI * r;
    document.getElementById('habit-ring').innerHTML = `<svg width="104" height="104" viewBox="0 0 104 104">
      <circle cx="52" cy="52" r="${r}" fill="none" stroke="#efe9fa" stroke-width="10"/>
      <circle cx="52" cy="52" r="${r}" fill="none" stroke="#7c3aed" stroke-width="10" stroke-linecap="round"
        stroke-dasharray="${(pct * c).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 52 52)"/>
      <text x="52" y="57" text-anchor="middle" font-size="18" font-weight="800" fill="#1e1b4b">${Math.round(pct * 100)}%</text>
    </svg>`;
    document.getElementById('habit-headline').textContent = `${done} of ${total} habits done`;
    const best = Math.max(...state.habits.map(h => h.streak), 0);
    document.getElementById('best-streak').textContent = `Best streak: ${best} days`;

    document.getElementById('mood-picker').innerHTML = moods.map(m => `<button class="mood-btn ${state.todayMood === m.v ? 'active' : ''}" data-mood="${m.v}" role="radio" aria-checked="${state.todayMood === m.v}">
      ${faceSvg(m.v, m.color)}<span>${m.label}</span>
    </button>`).join('');
    document.getElementById('mood-note').value = state.note || '';

    document.getElementById('habit-list').innerHTML = state.habits.map(h => `<div class="habit-item ${h.done ? 'done' : ''}">
      <button class="h-check" data-toggle="${h.id}" aria-label="Complete ${h.name}">${h.done ? '✓' : ''}</button>
      <div class="h-info"><strong>${h.name}</strong><span>${h.cat}</span></div>
      <span class="h-streak">🔥 ${h.streak}d</span>
    </div>`).join('');

    // Calendar
    document.getElementById('mood-legend').innerHTML = moods.map(m => `<span><i class="dot" style="background:${m.color}"></i>${m.label}</span>`).join('');
    document.getElementById('cal-grid').innerHTML = state.calendar.map((val, idx) => {
      const m = moods.find(x => x.v === val) || moods[2];
      return `<button class="cal-cell" style="background:${m.bg};border-color:${m.color}44" data-cal="${idx}" title="Dec ${idx + 1}: ${m.label}">
        <span>${idx + 1}</span><i class="dot" style="background:${m.color}"></i>
      </button>`;
    }).join('');

    // Insights chart
    const last14 = state.calendar.slice(-14);
    const W = 440, H = 180, padL = 28, padR = 14, padT = 18, padB = 26;
    const pts = last14.map((v, i) => ({
      x: padL + (i / 13) * (W - padL - padR),
      y: padT + (1 - (v - 1) / 4) * (H - padT - padB),
      v, d: 17 + i
    }));
    const dPath = pts.map((p, i) => (i === 0 ? 'M' : 'L') + p.x.toFixed(1) + ',' + p.y.toFixed(1)).join(' ');
    document.getElementById('mood-chart').innerHTML = `<svg viewBox="0 0 ${W} ${H}">
      <path d="${dPath}" fill="none" stroke="#7c3aed" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      ${pts.map(p => `<circle cx="${p.x}" cy="${p.y}" r="4.5" fill="#fff" stroke="#ec4899" stroke-width="2.5"/>
        <text x="${p.x}" y="${H - 6}" text-anchor="middle" fill="#6b6787" font-size="10">${p.d}</text>`).join('')}
    </svg>`;

    const maxS = Math.max(...state.habits.map(h => h.streak), 15);
    document.getElementById('consistency-bars').innerHTML = state.habits.map(h => `<div class="bar-row">
      <div class="bar-top"><span>${h.name}</span><span>${h.streak} days</span></div>
      <div class="bar-track"><div class="bar-fill" style="width:${Math.min(100, Math.round((h.streak / maxS) * 100))}%"></div></div>
    </div>`).join('');
  }

  document.querySelectorAll('.seg-tab').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('.seg-tab').forEach(x => x.classList.toggle('active', x === b));
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + b.dataset.view));
  }));

  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-toggle]');
    if (t) {
      const h = state.habits.find(x => x.id === t.dataset.toggle);
      if (h) { h.done = !h.done; h.streak += h.done ? 1 : -1; save(); render(); }
    }
    const md = e.target.closest('[data-mood]');
    if (md) {
      state.todayMood = Number(md.dataset.mood);
      state.calendar[state.calendar.length - 1] = state.todayMood;
      save(); render();
    }
    const cal = e.target.closest('[data-cal]');
    if (cal) {
      const i = Number(cal.dataset.cal);
      state.calendar[i] = state.calendar[i] >= 5 ? 1 : state.calendar[i] + 1;
      save(); render();
    }
    if (e.target.closest('[data-close]')) e.target.closest('dialog')?.close();
  });

  document.getElementById('save-note-btn').addEventListener('click', () => {
    state.note = document.getElementById('mood-note').value.trim();
    save();
  });

  document.getElementById('add-habit-btn').addEventListener('click', () => {
    document.getElementById('habit-form').reset();
    document.getElementById('habit-modal').showModal();
  });
  document.getElementById('habit-form').addEventListener('submit', (e) => {
    e.preventDefault();
    state.habits.push({
      id: 'h-' + Date.now(),
      name: document.getElementById('h-name').value.trim(),
      cat: document.getElementById('h-cat').value,
      streak: 1,
      done: false
    });
    save(); render();
    document.getElementById('habit-modal').close();
  });

  render();
})();
