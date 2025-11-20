// script.js - FitConnect prototype logic
// Uses localStorage to persist user entries on the client.

// Helper: localStorage keys
const STORAGE_KEYS = {
  workouts: 'fitconnect_workouts',
  nutrition: 'fitconnect_nutrition',
  feed: 'fitconnect_feed',
  leaderboard: 'fitconnect_leaderboard'
};

// load saved arrays or default
function load(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}
function save(key, val) {
  localStorage.setItem(key, JSON.stringify(val));
}

/* ------------------------------
   Initial demo data (if empty)
   ------------------------------ */
if (!localStorage.getItem(STORAGE_KEYS.workouts)) {
  save(STORAGE_KEYS.workouts, [
    { type: 'Running', duration: 25, date: todayISO(2), notes: 'Easy pace' },
    { type: 'Basketball', duration: 75, date: todayISO(3), notes: 'Pickup game' }
  ]);
}
if (!localStorage.getItem(STORAGE_KEYS.nutrition)) {
  save(STORAGE_KEYS.nutrition, [
    { food: 'Oatmeal', calories: 350, date: todayISO(2), notes: 'With banana' },
    { food: 'Chicken Salad', calories: 420, date: todayISO(3), notes: '' }
  ]);
}
if (!localStorage.getItem(STORAGE_KEYS.feed)) {
  save(STORAGE_KEYS.feed, [
    { name: 'Asha', text: 'Hit a new PR on squats today! 👊', date: new Date().toISOString() }
  ]);
}
if (!localStorage.getItem(STORAGE_KEYS.leaderboard)) {
  save(STORAGE_KEYS.leaderboard, [
    { name: 'Asha', points: 320 },
    { name: 'Rohit', points: 290 },
    { name: 'Yash', points: 250 }
  ]);
}

/* ------------------------------
   DOM references
   ------------------------------ */
const workoutList = document.getElementById('workoutList');
const nutritionList = document.getElementById('nutritionList');
const workoutCount = document.getElementById('workoutCount');
const nutritionCount = document.getElementById('nutritionCount');
const caloriesToday = document.getElementById('caloriesToday');
const workoutsThisWeek = document.getElementById('workoutsThisWeek');
const leaderboardEl = document.getElementById('leaderboard');
const feedEl = document.getElementById('feed');

/* ------------------------------
   Forms
   ------------------------------ */
document.getElementById('workoutForm').addEventListener('submit', function (e) {
  e.preventDefault();
  const workouts = load(STORAGE_KEYS.workouts);
  const entry = {
    type: document.getElementById('workoutType').value,
    duration: Number(document.getElementById('workoutDuration').value),
    date: document.getElementById('workoutDate').value || todayISO(0),
    notes: document.getElementById('workoutNotes').value || ''
  };
  workouts.push(entry);
  save(STORAGE_KEYS.workouts, workouts);
  bootstrap.Modal.getInstance(document.getElementById('addWorkoutModal')).hide();
  renderAll();
});

document.getElementById('nutritionForm').addEventListener('submit', function (e) {
  e.preventDefault();
  const nutrition = load(STORAGE_KEYS.nutrition);
  const entry = {
    food: document.getElementById('foodName').value,
    calories: Number(document.getElementById('foodCalories').value),
    date: document.getElementById('nutritionDate').value || todayISO(0),
    notes: document.getElementById('nutritionNotes').value || ''
  };
  nutrition.push(entry);
  save(STORAGE_KEYS.nutrition, nutrition);
  bootstrap.Modal.getInstance(document.getElementById('addNutritionModal')).hide();
  renderAll();
});

document.getElementById('postForm').addEventListener('submit', function (e) {
  e.preventDefault();
  const name = document.getElementById('posterName').value.trim() || 'Student';
  const text = document.getElementById('postText').value.trim();
  if (!text) return;
  const feed = load(STORAGE_KEYS.feed);
  feed.unshift({ name, text, date: new Date().toISOString() });
  save(STORAGE_KEYS.feed, feed);
  document.getElementById('postText').value = '';
  renderAll();
});

document.getElementById('clearFeedBtn').addEventListener('click', function () {
  save(STORAGE_KEYS.feed, []);
  renderAll();
});

document.getElementById('joinChallengeBtn').addEventListener('click', function () {
  // simple gamification: add points to demo user
  const lb = load(STORAGE_KEYS.leaderboard);
  const idx = lb.findIndex(i => i.name === 'You');
  if (idx === -1) {
    lb.push({ name: 'You', points: 50 });
  } else {
    lb[idx].points += 50;
  }
  save(STORAGE_KEYS.leaderboard, lb);
  alert('You joined the challenge — +50 points!');
  renderAll();
});

/* Download sample program (creates a small text file) */
document.getElementById('downloadSampleProgram').addEventListener('click', function () {
  const sample = [
    '7-day Student Fitness Program (Sample)',
    '',
    'Day 1: Full Body HIIT (20 min)',
    'Day 2: Mobility + Stretch (15 min)',
    'Day 3: Strength (legs + core)',
    'Day 4: Active Recovery (walk/yoga)',
    'Day 5: Explosive (plyos + sprints)',
    'Day 6: Upper body strength',
    'Day 7: Rest'
  ].join('\n');
  const blob = new Blob([sample], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'FitConnect_SampleProgram.txt';
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
});

/* Click resource video -> open in new tab */
document.querySelectorAll('.resource-link').forEach(a => {
  a.addEventListener('click', function (e) {
    e.preventDefault();
    const url = e.currentTarget.getAttribute('data-video');
    window.open(url, '_blank');
  });
});

/* ------------------------------
   Rendering UI pieces
   ------------------------------ */
function renderWorkouts() {
  const workouts = load(STORAGE_KEYS.workouts).slice().reverse();
  workoutList.innerHTML = '';
  workouts.forEach((w, idx) => {
    const li = document.createElement('li');
    li.className = 'list-group-item d-flex justify-content-between align-items-start';
    li.innerHTML = `
      <div class="ms-2 me-auto">
        <div class="fw-bold">${escapeHTML(w.type)} — ${escapeHTML(w.duration)} min</div>
        <small class="text-muted">${formatDate(w.date)} ${w.notes ? ' · ' + escapeHTML(w.notes) : ''}</small>
      </div>
      <div>
        <button class="btn btn-sm btn-outline-danger remove-workout" data-i="${idx}"><i class="bi bi-trash"></i></button>
      </div>
    `;
    workoutList.appendChild(li);
  });

  // Remove handlers
  Array.from(workoutList.querySelectorAll('.remove-workout')).forEach(btn => {
    btn.addEventListener('click', function () {
      const i = Number(this.dataset.i);
      const arr = load(STORAGE_KEYS.workouts);
      // idx from reversed array -> map
      arr.splice(arr.length - 1 - i, 1);
      save(STORAGE_KEYS.workouts, arr);
      renderAll();
    });
  });

  workoutCount.textContent = `${load(STORAGE_KEYS.workouts).length} entries`;
}

function renderNutrition() {
  const nutrition = load(STORAGE_KEYS.nutrition).slice().reverse();
  nutritionList.innerHTML = '';
  nutrition.forEach((n, idx) => {
    const li = document.createElement('li');
    li.className = 'list-group-item d-flex justify-content-between align-items-start';
    li.innerHTML = `
      <div class="ms-2 me-auto">
        <div class="fw-bold">${escapeHTML(n.food)} — ${escapeHTML(n.calories)} kcal</div>
        <small class="text-muted">${formatDate(n.date)} ${n.notes ? ' · ' + escapeHTML(n.notes) : ''}</small>
      </div>
      <div>
        <button class="btn btn-sm btn-outline-danger remove-nutrition" data-i="${idx}"><i class="bi bi-trash"></i></button>
      </div>
    `;
    nutritionList.appendChild(li);
  });

  Array.from(nutritionList.querySelectorAll('.remove-nutrition')).forEach(btn => {
    btn.addEventListener('click', function () {
      const i = Number(this.dataset.i);
      const arr = load(STORAGE_KEYS.nutrition);
      arr.splice(arr.length - 1 - i, 1);
      save(STORAGE_KEYS.nutrition, arr);
      renderAll();
    });
  });

  nutritionCount.textContent = `${load(STORAGE_KEYS.nutrition).length} entries`;

  // calories today:
  const today = new Date().toISOString().slice(0,10);
  const total = load(STORAGE_KEYS.nutrition).filter(x => x.date === today).reduce((s, x) => s + Number(x.calories || 0), 0);
  caloriesToday.textContent = `${total} kcal`;
}

function renderLeaderboard() {
  const lb = load(STORAGE_KEYS.leaderboard).slice().sort((a,b) => b.points - a.points);
  leaderboardEl.innerHTML = '';
  lb.forEach(item => {
    const li = document.createElement('li');
    li.className = 'list-group-item';
    li.innerHTML = `<div class="d-flex justify-content-between"><span>${escapeHTML(item.name)}</span><span class="text-muted">${item.points} pts</span></div>`;
    leaderboardEl.appendChild(li);
  });
}

function renderFeed() {
  const feed = load(STORAGE_KEYS.feed);
  feedEl.innerHTML = '';
  feed.forEach(item => {
    const col = document.createElement('div');
    col.className = 'col-12';
    const html = `
      <div class="feed-post">
        <div class="d-flex justify-content-between">
          <strong>${escapeHTML(item.name)}</strong>
          <small class="text-muted">${timeAgo(item.date)}</small>
        </div>
        <div class="mt-1">${escapeHTML(item.text)}</div>
      </div>
    `;
    col.innerHTML = html;
    feedEl.appendChild(col);
  });
}

/* ------------------------------
   Activity Chart (weekly)
   ------------------------------ */
let activityChart = null;
function renderActivityChart() {
  const workouts = load(STORAGE_KEYS.workouts);
  // Create past 7 days labels
  const labels = [];
  const durations = [];
  for (let d = 6; d >= 0; d--) {
    const iso = todayISO(d);
    labels.push(iso);
    const total = workouts.filter(w => w.date === iso).reduce((s, w) => s + Number(w.duration || 0), 0);
    durations.push(total);
  }

  const ctx = document.getElementById('activityChart').getContext('2d');
  if (activityChart) {
    activityChart.data.labels = labels.map(l => shortDate(l));
    activityChart.data.datasets[0].data = durations;
    activityChart.update();
    return;
  }
  activityChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels.map(l => shortDate(l)),
      datasets: [{
        label: 'Minutes active',
        data: durations,
        backgroundColor: undefined // Chart.js will use default palette
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: { beginAtZero: true }
      }
    }
  });
}

/* Count workouts this week */
function calcWorkoutsThisWeek() {
  const start = new Date();
  start.setDate(start.getDate() - 6);
  const isoStart = start.toISOString().slice(0,10);
  const count = load(STORAGE_KEYS.workouts).filter(w => w.date >= isoStart).length;
  workoutsThisWeek.textContent = count;
}

/* Render all UI */
function renderAll() {
  renderWorkouts();
  renderNutrition();
  renderLeaderboard();
  renderFeed();
  renderActivityChart();
  calcWorkoutsThisWeek();
}
renderAll();

/* ------------------------------
   Utilities
   ------------------------------ */
function todayISO(offsetDays=0) {
  const d = new Date();
  d.setDate(d.getDate() - offsetDays);
  return d.toISOString().slice(0,10);
}
function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleDateString();
}
function shortDate(iso) {
  return iso.slice(5);
}
function escapeHTML(s) {
  return String(s).replace(/[&<>"']/g, (m) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}
function timeAgo(iso) {
  const diff = Math.floor((Date.now() - new Date(iso)) / 1000);
  if (diff < 60) return `${diff}s`;
  if (diff < 3600) return `${Math.floor(diff/60)}m`;
  if (diff < 86400) return `${Math.floor(diff/3600)}h`;
  return `${Math.floor(diff/86400)}d`;
}
