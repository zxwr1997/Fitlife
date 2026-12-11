// ==========================================
// 1. FitLife Class Booking & Keyword Filter Logic
// ==========================================
const classesData = [
    {
        id: 'c1',
        category: 'yoga',
        name: 'Morning Yoga',
        time: '08:00 AM',
        trainer: 'Alice (Certified Yoga Trainer)',
        capacity: 15,
        available: 5,
        keywords: ['Morning Yoga', 'Yoga Classes Near Me', 'Online Fitness Class Booking']
    },
    {
        id: 'c2',
        category: 'hiit',
        name: 'HIIT Extreme',
        time: '06:00 PM',
        trainer: 'Bob (Personal Trainer)',
        capacity: 20,
        available: 0,
        keywords: ['HIIT Workout', 'Fitness Classes Near Me', 'Gym Booking']
    },
    {
        id: 'c3',
        category: 'pilates',
        name: 'Core Pilates',
        time: '10:00 AM',
        trainer: 'Charlie (Pilates Specialist)',
        capacity: 12,
        available: 3,
        keywords: ['Pilates Class', 'Pilates Classes Near Me', 'Pilates for Beginners']
    }
];

let activeFilter = 'all';

function renderClasses(filter = activeFilter) {
    const classList = document.getElementById('classList');
    if (!classList) return;

    activeFilter = filter;
    const filtered = filter === 'all'
        ? classesData
        : classesData.filter(cls => cls.category === filter);

    classList.innerHTML = '';
    filtered.forEach(cls => {
        const isFull = cls.available === 0;
        const tagsHtml = cls.keywords
            .map(kw => `<span class="class-kw-tag">${kw}</span>`)
            .join('');

        classList.innerHTML += `
            <div class="class-card">
                <div>
                    <div class="class-kw-tags">${tagsHtml}</div>
                    <h3>${cls.name}</h3>
                    <div class="meta">
                        <p>🕒 ${cls.time}</p>
                        <p>👤 Trainer: ${cls.trainer}</p>
                        <p>🎟️ Seats: ${cls.available} / ${cls.capacity}</p>
                    </div>
                </div>
                <button class="btn" style="background-color: ${isFull ? '#95a5a6' : '#2ecc71'}"
                    ${isFull ? 'disabled' : ''}
                    onclick="bookClass('${cls.id}', '${cls.name}', '${cls.time}')">
                    ${isFull ? 'Sold Out' : 'Reserve Seat'}
                </button>
            </div>
        `;
    });
}

function filterClasses(category, btnEl) {
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    if (btnEl) {
        btnEl.classList.add('active');
    } else {
        const matchingBtn = document.querySelector(`.filter-btn[data-filter="${category}"]`);
        if (matchingBtn) matchingBtn.classList.add('active');
    }
    renderClasses(category);
}

function applyUrlFilter() {
    const classList = document.getElementById('classList');
    if (!classList) return;

    const params = new URLSearchParams(window.location.search);
    const filterParam = params.get('filter');
    if (filterParam && ['yoga', 'hiit', 'pilates'].includes(filterParam)) {
        filterClasses(filterParam);
    } else {
        renderClasses('all');
    }
}

function bookClass(id, name, time) {
    let bookings = JSON.parse(localStorage.getItem('fitlife_bookings') || '[]');
    if (bookings.find(b => b.id === id)) {
        alert("You have already booked this class!");
        return;
    }
    bookings.push({ id, name, time });
    localStorage.setItem('fitlife_bookings', JSON.stringify(bookings));
    alert(`Successfully reserved: ${name}\nGo to My Dashboard to view your pass.`);
    const cls = classesData.find(c => c.id === id);
    if (cls) cls.available--;
    renderClasses(activeFilter);
}

// ==========================================
// 2. Visitor Counter Method 1: Write Your Own
//    (Custom JavaScript + localStorage)
// ==========================================
function incrementCustomCounter() {
    const pageName = document.body.getAttribute('data-page') || 'home';
    const totalKey = 'fitlife_custom_total_visits';
    const pageKey = `fitlife_custom_visits_${pageName}`;

    const totalVisits = parseInt(localStorage.getItem(totalKey) || '0', 10) + 1;
    const pageVisits = parseInt(localStorage.getItem(pageKey) || '0', 10) + 1;

    localStorage.setItem(totalKey, String(totalVisits));
    localStorage.setItem(pageKey, String(pageVisits));

    const totalEl = document.getElementById('customTotalVisits');
    const pageEl = document.getElementById('customPageVisits');
    if (totalEl) totalEl.textContent = totalVisits;
    if (pageEl) pageEl.textContent = pageVisits;
}

function resetCustomCounter() {
    localStorage.removeItem('fitlife_custom_total_visits');
    localStorage.removeItem('fitlife_custom_visits_home');
    localStorage.removeItem('fitlife_custom_visits_classes');
    localStorage.removeItem('fitlife_custom_visits_dashboard');
    localStorage.removeItem('fitlife_custom_visits_tools');

    const totalEl = document.getElementById('customTotalVisits');
    const pageEl = document.getElementById('customPageVisits');
    if (totalEl) totalEl.textContent = '0';
    if (pageEl) pageEl.textContent = '0';
}

// ==========================================
// 3. Visitor Counter Method 2: Use API
//    (Clickable REST Counter API + Yandex.Metrika)
// ==========================================
async function hitApiCounter(isManualClick = false) {
    const apiEl = document.getElementById('apiGlobalVisits');
    const apiBtn = document.getElementById('apiCounterBtn');
    if (!apiEl) return;

    if (apiBtn) apiBtn.disabled = true;
    if (isManualClick) {
        apiEl.textContent = '...';
    }

    const endpoint = 'https://api.counterapi.dev/v1/zxwr1997-fitlife/visits/up';
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    try {
        const response = await fetch(endpoint, { signal: controller.signal, cache: 'no-store' });
        clearTimeout(timeoutId);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        const count = typeof data.count === 'number' ? data.count : data.value;
        apiEl.textContent = typeof count === 'number' ? count : 'Retry';
    } catch (error) {
        clearTimeout(timeoutId);
        console.warn('Counter API unavailable:', error);
        apiEl.textContent = 'Retry';
    } finally {
        if (apiBtn) apiBtn.disabled = false;
    }
}

// ==========================================
// 4. Initialize All Modules
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    applyUrlFilter();
    incrementCustomCounter();
    hitApiCounter(false);
    calculateMacros();
    resetIntervalTimer();
    renderDashboardData();
});


// ==========================================
// 5. Practical Utility 1: Daily Calorie & Macro Calculator
// ==========================================
let latestCalculatedMacros = null;

function calculateMacros() {
    const genderEl = document.getElementById('macroGender');
    if (!genderEl) return;

    const gender = genderEl.value;
    const age = parseFloat(document.getElementById('macroAge').value) || 23;
    const height = parseFloat(document.getElementById('macroHeight').value) || 175;
    const weight = parseFloat(document.getElementById('macroWeight').value) || 68;
    const activity = parseFloat(document.getElementById('macroActivity').value) || 1.375;
    const goal = document.getElementById('macroGoal').value;

    // Mifflin-St Jeor Equation
    const bmr = Math.round((10 * weight) + (6.25 * height) - (5 * age) + (gender === 'male' ? 5 : -161));
    const tdee = Math.round(bmr * activity);

    let targetCalories = tdee;
    let goalLabel = 'Body Recomp / Maintain';
    let classAdvice = 'Balance strength & cardio with 2x Core Pilates and 1x Morning Yoga per week.';

    if (goal === 'cut') {
        targetCalories = Math.max(1200, tdee - 400);
        goalLabel = 'Fat Loss (-400 kcal)';
        classAdvice = 'Pair this calorie deficit with 2x HIIT Extreme sessions and 1x Core Pilates weekly for maximum fat burn.';
    } else if (goal === 'bulk') {
        targetCalories = tdee + 300;
        goalLabel = 'Lean Muscle Gain (+300 kcal)';
        classAdvice = 'Support muscle recovery with 2x Core Pilates and 1x Morning Yoga mobility sessions alongside strength training.';
    }

    const proteinG = Math.round(weight * 1.8);
    const fatG = Math.round((targetCalories * 0.25) / 9);
    const carbsG = Math.max(50, Math.round((targetCalories - (proteinG * 4) - (fatG * 9)) / 4));

    const chickenG = Math.round((proteinG / 20) * 100);
    const riceG = Math.round((carbsG / 26) * 100);
    const oliveTbsp = (fatG / 14).toFixed(1);

    document.getElementById('resCalories').textContent = `${targetCalories.toLocaleString()} kcal`;
    document.getElementById('resBmr').textContent = `BMR: ${bmr.toLocaleString()} kcal`;
    document.getElementById('resProtein').textContent = `${proteinG} g`;
    document.getElementById('resChicken').textContent = `≈ ${chickenG}g chicken breast`;
    document.getElementById('resCarbs').textContent = `${carbsG} g`;
    document.getElementById('resRice').textContent = `≈ ${riceG}g cooked rice`;
    document.getElementById('resFat').textContent = `${fatG} g`;
    document.getElementById('resOlive').textContent = `≈ ${oliveTbsp} tbsp olive oil/nuts`;
    document.getElementById('resClassAdvice').innerHTML = `<strong>Recommended FitLife Class Pair:</strong> ${classAdvice}`;

    latestCalculatedMacros = {
        goalLabel,
        targetCalories,
        proteinG,
        carbsG,
        fatG,
        updatedAt: new Date().toLocaleDateString()
    };

    const statusEl = document.getElementById('macroSaveStatus');
    if (statusEl) statusEl.textContent = '';
}

function saveMacrosToDashboard() {
    if (!latestCalculatedMacros) calculateMacros();
    if (!latestCalculatedMacros) return;

    localStorage.setItem('fitlife_saved_macros', JSON.stringify(latestCalculatedMacros));
    const statusEl = document.getElementById('macroSaveStatus');
    if (statusEl) {
        statusEl.textContent = '✓ Saved! View it anytime on My Dashboard.';
    }
}

function renderDashboardData() {
    const bookingsList = document.getElementById('myBookingsList');
    if (bookingsList) {
        const bookings = JSON.parse(localStorage.getItem('fitlife_bookings') || '[]');
        if (bookings.length > 0) {
            bookingsList.innerHTML = '';
            bookings.forEach(b => {
                bookingsList.innerHTML += `<li><strong>${b.name}</strong> - ${b.time} <span class="badge green">Confirmed</span></li>`;
            });
        }
    }

    const macroBox = document.getElementById('savedMacroSummary');
    if (macroBox) {
        const saved = JSON.parse(localStorage.getItem('fitlife_saved_macros') || 'null');
        if (saved) {
            macroBox.innerHTML = `
                <p><strong>Goal:</strong> ${saved.goalLabel} <span class="badge green">${saved.targetCalories} kcal/day</span></p>
                <ul class="saved-macro-list">
                    <li>🥩 <strong>Protein:</strong> ${saved.proteinG} g / day</li>
                    <li>🍚 <strong>Carbs:</strong> ${saved.carbsG} g / day</li>
                    <li>🥑 <strong>Healthy Fats:</strong> ${saved.fatG} g / day</li>
                </ul>
                <p class="small-text">Last updated: ${saved.updatedAt} • <a href="tools.html#macro-tool" class="inline-link">Recalculate &rarr;</a></p>
            `;
        }
    }
}

// ==========================================
// 6. Practical Utility 2: Interactive HIIT & Rest Interval Timer
// ==========================================
let timerState = {
    intervalId: null,
    isRunning: false,
    phase: 'ready',
    currentRound: 1,
    totalRounds: 8,
    workSec: 20,
    restSec: 10,
    remainingSec: 20,
    phaseTotalSec: 20,
    presetTitle: 'Tabata Sprint (20s/10s)'
};

function playTimerBeep(freq = 880, duration = 0.18) {
    const toggle = document.getElementById('timerSoundToggle');
    if (toggle && !toggle.checked) return;

    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + duration);
    } catch (e) {
        // Ignore audio errors if blocked
    }
}

function formatClock(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function updateTimerUI() {
    const clockEl = document.getElementById('timerClockDisplay');
    const phaseEl = document.getElementById('timerPhaseLabel');
    const roundEl = document.getElementById('timerRoundDisplay');
    const barEl = document.getElementById('timerProgressBar');
    const panelEl = document.getElementById('timerPanel');
    if (!clockEl || !panelEl) return;

    clockEl.textContent = formatClock(timerState.remainingSec);
    panelEl.className = `timer-display-panel phase-${timerState.phase}`;

    if (timerState.phase === 'ready') {
        phaseEl.textContent = `READY • ${timerState.presetTitle.toUpperCase()}`;
        roundEl.textContent = `Round 1 of ${timerState.totalRounds} • Work ${timerState.workSec}s / Rest ${timerState.restSec}s`;
    } else if (timerState.phase === 'work') {
        phaseEl.textContent = '🔥 WORK INTERVAL • PUSH HARD!';
        roundEl.textContent = `Round ${timerState.currentRound} of ${timerState.totalRounds}`;
    } else if (timerState.phase === 'rest') {
        phaseEl.textContent = '💧 REST & RECOVER • BREATHE';
        roundEl.textContent = `Next: Round ${timerState.currentRound + 1} of ${timerState.totalRounds}`;
    } else if (timerState.phase === 'done') {
        phaseEl.textContent = '🏆 WORKOUT COMPLETE!';
        roundEl.textContent = `Completed all ${timerState.totalRounds} rounds (${timerState.presetTitle})`;
    }

    const pct = timerState.phaseTotalSec > 0
        ? Math.max(0, Math.min(100, (timerState.remainingSec / timerState.phaseTotalSec) * 100))
        : 100;
    barEl.style.width = `${pct}%`;
}

function applyTimerPreset(workSec, restSec, rounds, title, btnEl) {
    pauseIntervalTimer();
    document.querySelectorAll('.preset-bar .filter-btn').forEach(b => b.classList.remove('active'));
    if (btnEl) btnEl.classList.add('active');

    document.getElementById('timerWorkSec').value = workSec;
    document.getElementById('timerRestSec').value = restSec;
    document.getElementById('timerRounds').value = rounds;

    timerState.presetTitle = title;
    resetIntervalTimer();
}

function startIntervalTimer() {
    const clockEl = document.getElementById('timerClockDisplay');
    if (!clockEl || timerState.isRunning) return;

    if (timerState.phase === 'ready' || timerState.phase === 'done') {
        timerState.workSec = Math.max(5, parseInt(document.getElementById('timerWorkSec').value, 10) || 20);
        timerState.restSec = Math.max(5, parseInt(document.getElementById('timerRestSec').value, 10) || 10);
        timerState.totalRounds = Math.max(1, parseInt(document.getElementById('timerRounds').value, 10) || 8);
        timerState.currentRound = 1;
        timerState.phase = 'work';
        timerState.remainingSec = timerState.workSec;
        timerState.phaseTotalSec = timerState.workSec;
        playTimerBeep(980, 0.25);
    }

    timerState.isRunning = true;
    const startBtn = document.getElementById('timerStartBtn');
    if (startBtn) startBtn.textContent = 'Running...';
    updateTimerUI();

    timerState.intervalId = setInterval(() => {
        timerState.remainingSec--;

        if (timerState.remainingSec > 0 && timerState.remainingSec <= 3) {
            playTimerBeep(660, 0.12);
        }

        if (timerState.remainingSec <= 0) {
            if (timerState.phase === 'work') {
                if (timerState.currentRound >= timerState.totalRounds) {
                    pauseIntervalTimer();
                    timerState.phase = 'done';
                    timerState.remainingSec = 0;
                    playTimerBeep(1046, 0.45);
                    updateTimerUI();
                    return;
                }
                timerState.phase = 'rest';
                timerState.remainingSec = timerState.restSec;
                timerState.phaseTotalSec = timerState.restSec;
                playTimerBeep(523, 0.28);
            } else if (timerState.phase === 'rest') {
                timerState.currentRound++;
                timerState.phase = 'work';
                timerState.remainingSec = timerState.workSec;
                timerState.phaseTotalSec = timerState.workSec;
                playTimerBeep(980, 0.28);
            }
        }
        updateTimerUI();
    }, 1000);
}

function pauseIntervalTimer() {
    if (timerState.intervalId) {
        clearInterval(timerState.intervalId);
        timerState.intervalId = null;
    }
    timerState.isRunning = false;
    const startBtn = document.getElementById('timerStartBtn');
    if (startBtn) startBtn.textContent = timerState.phase === 'ready' ? 'Start Workout' : 'Resume';
}

function resetIntervalTimer() {
    pauseIntervalTimer();
    const workInput = document.getElementById('timerWorkSec');
    if (!workInput) return;

    timerState.workSec = Math.max(5, parseInt(workInput.value, 10) || 20);
    timerState.restSec = Math.max(5, parseInt(document.getElementById('timerRestSec').value, 10) || 10);
    timerState.totalRounds = Math.max(1, parseInt(document.getElementById('timerRounds').value, 10) || 8);
    timerState.currentRound = 1;
    timerState.phase = 'ready';
    timerState.remainingSec = timerState.workSec;
    timerState.phaseTotalSec = timerState.workSec;

    const startBtn = document.getElementById('timerStartBtn');
    if (startBtn) startBtn.textContent = 'Start Workout';
    updateTimerUI();
}


// ==========================================
// 7. FAQ & Feedback Page Logic
// ==========================================
let selectedFeedbackRating = 5;

function toggleFaq(btnEl) {
    const item = btnEl.closest('.faq-item');
    if (!item) return;
    const isOpen = item.classList.toggle('open');
    const icon = btnEl.querySelector('.faq-icon');
    if (icon) icon.textContent = isOpen ? '−' : '+';
}

function filterFaq(category, btnEl) {
    document.querySelectorAll('.page-banner .filter-btn').forEach(b => b.classList.remove('active'));
    if (btnEl) btnEl.classList.add('active');
    document.querySelectorAll('#faqList .faq-item').forEach(item => {
        const cat = item.getAttribute('data-cat');
        item.style.display = (category === 'all' || cat === category) ? '' : 'none';
    });
}

function setFeedbackRating(rating, btnEl) {
    selectedFeedbackRating = rating;
    document.querySelectorAll('#ratingGroup .rating-btn').forEach(b => b.classList.remove('active'));
    if (btnEl) btnEl.classList.add('active');
}

function renderFeedbackList() {
    const listEl = document.getElementById('feedbackList');
    if (!listEl) return;
    const items = JSON.parse(localStorage.getItem('fitlife_feedback_items') || '[]');
    if (items.length === 0) {
        listEl.innerHTML = '<li class="small-text">No feedback submitted yet.</li>';
        return;
    }
    listEl.innerHTML = items.map(entry => `
        <li class="feedback-entry">
            <div><strong>${escapeHtml(entry.name)}</strong> • <span class="badge">${escapeHtml(entry.topic)}</span> • <span>${'★'.repeat(entry.rating)}</span></div>
            <p class="small-text" style="margin-top:0.35rem;">${escapeHtml(entry.message)}</p>
        </li>
    `).join('');
}

function submitFeedback(event) {
    event.preventDefault();
    const nameInput = document.getElementById('fbName');
    const topicInput = document.getElementById('fbTopic');
    const msgInput = document.getElementById('fbMessage');
    const statusEl = document.getElementById('feedbackStatus');
    if (!nameInput || !msgInput) return;

    const entry = {
        name: nameInput.value.trim(),
        topic: topicInput ? topicInput.value : 'Online Class Booking',
        rating: selectedFeedbackRating,
        message: msgInput.value.trim()
    };
    const items = JSON.parse(localStorage.getItem('fitlife_feedback_items') || '[]');
    items.unshift(entry);
    localStorage.setItem('fitlife_feedback_items', JSON.stringify(items.slice(0, 20)));

    msgInput.value = '';
    if (statusEl) statusEl.textContent = '✓ Saved to list & localStorage.';
    renderFeedbackList();
}

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

// ==========================================
// 8. 8-Item Workout & Gym Entry Checklist Logic
// ==========================================
const DEFAULT_CHECKLIST_8 = [
    { id: 'c8_1', text: 'Reserve your class seat in advance on the Book Class page', cat: 'Booking', done: false },
    { id: 'c8_2', text: 'Confirm your booking status and class time in My Dashboard', cat: 'Booking', done: false },
    { id: 'c8_3', text: 'Open your Smart QR Code Gym Access pass on your phone', cat: 'Entry', done: false },
    { id: 'c8_4', text: 'Pack clean indoor training shoes and a workout towel', cat: 'Gear', done: false },
    { id: 'c8_5', text: 'Bring a reusable water bottle for hydration', cat: 'Gear', done: false },
    { id: 'c8_6', text: 'Pack yoga mat or non-slip grip socks if attending Yoga/Pilates', cat: 'Gear', done: false },
    { id: 'c8_7', text: 'Check your daily calorie & macro target before or after training', cat: 'Nutrition', done: false },
    { id: 'c8_8', text: 'Arrive 10 minutes early for check-in and warm-up', cat: 'Entry', done: false }
];

function getChecklistItems() {
    const raw = localStorage.getItem('fitlife_checklist_8_v13');
    if (!raw) {
        localStorage.setItem('fitlife_checklist_8_v13', JSON.stringify(DEFAULT_CHECKLIST_8));
        return DEFAULT_CHECKLIST_8.map(x => Object.assign({}, x));
    }
    try {
        return JSON.parse(raw);
    } catch (e) {
        return DEFAULT_CHECKLIST_8.map(x => Object.assign({}, x));
    }
}

function renderChecklist() {
    const listEl = document.getElementById('workoutChecklist');
    if (!listEl) return;

    const items = getChecklistItems();
    const doneCount = items.filter(i => i.done).length;
    const totalCount = items.length;
    const pct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

    const progText = document.getElementById('checklistProgressText');
    const progBar = document.getElementById('checklistProgressBar');
    if (progText) progText.textContent = `${doneCount} / ${totalCount} Completed (${pct}%)`;
    if (progBar) progBar.style.width = `${pct}%`;

    listEl.innerHTML = items.map(item => `
        <li class="checklist-row ${item.done ? 'done' : ''}">
            <label class="checklist-label-wrap">
                <input type="checkbox" ${item.done ? 'checked' : ''} onchange="toggleChecklistItem('${item.id}')">
                <span class="checklist-text">${escapeHtml(item.text)}</span>
            </label>
            <span class="checklist-cat-badge">${escapeHtml(item.cat)}</span>
        </li>
    `).join('');
}

function toggleChecklistItem(id) {
    const items = getChecklistItems().map(item =>
        item.id === id ? Object.assign({}, item, { done: !item.done }) : item
    );
    localStorage.setItem('fitlife_checklist_8_v13', JSON.stringify(items));
    renderChecklist();
}

function resetChecklistDefaults() {
    const fresh = DEFAULT_CHECKLIST_8.map(x => Object.assign({}, x, { done: false }));
    localStorage.setItem('fitlife_checklist_8_v13', JSON.stringify(fresh));
    renderChecklist();
}

document.addEventListener('DOMContentLoaded', () => {
    renderFeedbackList();
    renderChecklist();
});

function filterBlogTopic(topic, btnEl) {
    document.querySelectorAll('.page-banner .filter-btn').forEach(b => b.classList.remove('active'));
    if (btnEl) btnEl.classList.add('active');
    document.querySelectorAll('#blogGrid .cluster-section').forEach(section => {
        const sectionTopic = section.getAttribute('data-topic');
        section.style.display = (topic === 'all' || sectionTopic === topic) ? '' : 'none';
    });
}


// ==========================================
// 10. Full-Site Trilingual Engine (EN / ZH / RU) + Geo-IP Localization (v22)
// ==========================================
const PHRASE_DICT = {
    // 1. Navigation & Global Chrome
    ", and": { zh: "以及", ru: "и" },
    ", review your": { zh: "，查看您的", ru: ", проверяйте ваши" },
    "8-Item Workout &": { zh: "8 项训练与", ru: "8 пунктов тренировки и" },
    "Balance strength & cardio with 2x Core Pilates and 1x Morning Yoga per week.": {
        zh: "每周安排 2 次核心普拉提与 1 次晨间瑜伽，兼顾力量与柔韧。",
        ru: "Сбалансируйте нагрузку: 2 занятия пилатесом и 1 утренняя йога в неделю."
    },
    "HIIT Class Filtering &": { zh: "HIIT 课程筛选与", ru: "Фильтрация HIIT и" },
    "HIIT Interval Timer": { zh: "HIIT 间歇计时器", ru: "интервальный таймер HIIT" },
    "Recommended FitLife Class Pair:": { zh: "推荐 FitLife 课程搭配：", ru: "Рекомендуемые занятия FitLife:" },
    "Showing standard global fitness timetable, macro guidance, and studio options.": {
        zh: "当前展示全球默认团课课表、宏量营养参考与全部场馆服务。",
        ru: "Отображается стандартное глобальное расписание, рекомендации КБЖУ и сервисы студии."
    },
    "Weekly Yoga & Pilates": { zh: "每周瑜伽与普拉提", ru: "Недельный план йоги и пилатеса" },
    "Yandex.Metrika:": { zh: "Yandex.Metrika 统计：", ru: "Яндекс.Метрика:" },
    "and": { zh: "与", ru: "и" },
    "key": { zh: "键名", ru: "ключ" },
    "personal trainer": { zh: "私人教练", ru: "персональный тренер" },
    "Home": { zh: "首页", ru: "Главная" },
    "Book Class": { zh: "在线约课", ru: "Запись" },
    "Fitness Tools": { zh: "健身工具", ru: "Инструменты" },
    "FAQ & Feedback": { zh: "问答与反馈", ru: "FAQ и Отзывы" },
    "Checklist": { zh: "准备清单", ru: "Чек-лист" },
    "Blog": { zh: "健身博客", ru: "Блог" },
    "My Dashboard": { zh: "个人中心", ru: "Кабинет" },
    "Lang / Язык / 语言:": { zh: "语言 / Lang / Язык：", ru: "Язык / Lang / 语言:" },
    "Auto Detect IP": { zh: "自动检测 IP", ru: "Авто IP" },
    "Country / Group:": { zh: "国家 / 分组：", ru: "Страна / Группа:" },
    "Global Default": { zh: "全球默认（Global Default）", ru: "Глобальный (по умолчанию)" },
    "India (Single Country Rule)": { zh: "印度（单国家规则）", ru: "Индия (правило одной страны)" },
    "EU & UK (Country Group Rule)": { zh: "欧盟与英国（国家分组规则）", ru: "ЕС и Великобритания (группа стран)" },
    "APAC Group (Country Group Rule)": { zh: "亚太地区（国家分组规则）", ru: "АТР (группа стран)" },
    "Geo-IP Ready": { zh: "IP 定位就绪", ru: "Geo-IP готов" },
    "Custom JS Counter:": { zh: "自定义 JS 计数器：", ru: "Локальный JS-счётчик:" },
    "visits": { zh: "次访问", ru: "визитов" },
    "this page)": { zh: "本页）", ru: "эта стр.)" },
    "Reset": { zh: "重置", ru: "Сброс" },
    "API Counter (REST API):": { zh: "REST API 全局计数器：", ru: "API-счётчик (REST API):" },
    "global views": { zh: "次全局浏览", ru: "глоб. просмотров" },
    "Loading...": { zh: "加载中...", ru: "Загрузка..." },
    "Active (ID: 114398340) ↗": { zh: "运行中 (ID: 114398340) ↗", ru: "Активен (ID: 114398340) ↗" },
    "© 2026 FitLife Cloud Fitness Platform. Designed by Zhou Xiaoweiran.": {
        zh: "© 2026 FitLife 云端智能健身平台 · 设计：周小维然（Zhou Xiaoweiran）",
        ru: "© 2026 Облачная фитнес-платформа FitLife. Автор: Чжоу Сяовэйжань."
    },

    // 2. Home Page (index.html)
    "Cloud Fitness Management Platform": { zh: "云端智能健身管理平台", ru: "Облачная платформа управления фитнесом" },
    "FitLife Gym:": { zh: "FitLife 健身房：", ru: "FitLife Gym:" },
    "Online Fitness Class Booking": { zh: "在线健身课程预约", ru: "Онлайн-запись на фитнес-занятия" },
    "& Free Workout Tools": { zh: "与免费训练工具", ru: "и бесплатные фитнес-инструменты" },
    "Experience seamless": { zh: "体验流畅便捷的", ru: "Оцените удобную" },
    "gym booking": { zh: "健身房在线约课", ru: "запись в фитнес-клуб" },
    "for live": { zh: "实时预约热门", ru: "на живые" },
    "fitness classes": { zh: "健身团课", ru: "фитнес-занятия" },
    "—including": { zh: "——包括", ru: "— включая" },
    "morning yoga": { zh: "晨间瑜伽", ru: "утреннюю йогу" },
    "HIIT workout": { zh: "HIIT 高强度训练", ru: "HIIT-тренировки" },
    "pilates class": { zh: "核心普拉提", ru: "пилатес" },
    "sessions—plus free interactive": { zh: "课程——并免费使用交互式", ru: "— а также бесплатные интерактивные" },
    "calorie & macro calculator": { zh: "热量与宏量营养计算器", ru: "калькулятор калорий и БЖУ" },
    "HIIT interval timer": { zh: "HIIT 间歇计时器", ru: "интервальный таймер HIIT" },
    "tools.": { zh: "工具。", ru: "." },
    "Gym Booking": { zh: "健身约课", ru: "Запись в зал" },
    "Fitness Classes": { zh: "健身课程", ru: "Фитнес-классы" },
    "Calorie & Macro Calculator": { zh: "热量与宏量计算器", ru: "Калькулятор калорий и БЖУ" },
    "HIIT & Rest Timer": { zh: "HIIT 与休息计时器", ru: "Таймер HIIT и отдыха" },
    "Yoga Classes Near Me": { zh: "附近瑜伽课程", ru: "Йога рядом со мной" },
    "HIIT Workout": { zh: "HIIT 高强度训练", ru: "HIIT-тренировка" },
    "Smart QR Code Gym Access": { zh: "智能二维码入场", ru: "Умный QR-пропуск в зал" },
    "Personal Trainer": { zh: "私人教练", ru: "Персональный тренер" },
    "Book a Fitness Class Now": { zh: "立即预约健身课程", ru: "Записаться на занятие" },
    "Try Free Fitness Tools": { zh: "体验免费健身工具", ru: "Открыть фитнес-инструменты" },
    "Core Feature": { zh: "核心功能", ru: "Ключевая функция" },
    "Real-Time Gym Class Booking": { zh: "实时健身课程预约", ru: "Онлайн-запись в реальном времени" },
    "Our ACID-compliant": { zh: "我们的高可靠", ru: "Наша надёжная система" },
    "online fitness class booking": { zh: "在线健身课程预约", ru: "онлайн-записи на занятия" },
    "system makes": { zh: "系统让", ru: "делает" },
    "reliable and ensures you always get the workout seat you reserved without overbooking.": {
        zh: "稳定准确，确保您锁定的训练席位不会超售。",
        ru: "надёжным и гарантирует закреплённое за вами место без овербукинга."
    },
    "Free Utility Tools": { zh: "免费实用工具", ru: "Бесплатные инструменты" },
    "Macro Calculator & HIIT Timer": { zh: "宏量计算器与间歇计时器", ru: "Калькулятор БЖУ и таймер HIIT" },
    "Plan your nutrition with our": { zh: "使用我们的", ru: "Планируйте питание с помощью" },
    "daily calorie & macro calculator": { zh: "每日热量与宏量计算器", ru: "калькулятора калорий и БЖУ" },
    "and pace your workouts using our": { zh: "规划饮食，并通过", ru: "и контролируйте темп с помощью" },
    "interactive HIIT & rest timer": { zh: "交互式 HIIT 与休息计时器", ru: "интерактивного таймера HIIT и отдыха" },
    "—free for all visitors without sign-up.": { zh: "掌控训练节奏——无需注册即可免费使用。", ru: "— бесплатно и без регистрации." },
    "Open Fitness Tools →": { zh: "打开健身工具 →", ru: "Открыть инструменты →" },
    "Contactless Entry": { zh: "无接触入场", ru: "Бесконтактный вход" },
    "Generate your digital": { zh: "生成您的数字", ru: "Получите цифровой" },
    "gym membership": { zh: "健身会员", ru: "абонемент в зал" },
    "pass with": { zh: "通行证，支持", ru: "с функцией" },
    "smart QR code gym access": { zh: "智能二维码入场", ru: "умного QR-пропуска в зал" },
    "and save your nutrition targets directly inside your member dashboard.": {
        zh: "并将每日营养目标直接保存至会员个人中心。",
        ru: "и сохраняйте цели по питанию прямо в личном кабинете."
    },
    "Member Guides, FAQ & Feedback, Training Checklist & Fitness Blog": {
        zh: "会员指南、问答反馈、训练清单与健身博客",
        ru: "Руководства, FAQ и отзывы, чек-лист и фитнес-блог"
    },
    "Access interactive": { zh: "查看交互式", ru: "Изучайте ответы по" },
    "answers, submit": { zh: "解答、提交", ru: ", отправляйте" },
    "member feedback": { zh: "会员反馈", ru: "отзывы участников" },
    ", track your": { zh: "、勾选您的", ru: ", отмечайте" },
    "workout checklist": { zh: "训练准备清单", ru: "чек-лист тренировки" },
    ", and read our": { zh: "，并阅读我们的", ru: "и читайте наш" },
    "fitness blog": { zh: "健身博客", ru: "фитнес-блог" },
    "articles:": { zh: "文章：", ru: ":" },
    "1 & 2 • Support": { zh: "1 & 2 • 会员支持", ru: "1 и 2 • Поддержка" },
    "Answers on online class booking, QR turnstile entry, personal trainer inquiries, and visitor counters plus a live feedback form.": {
        zh: "涵盖在线约课、二维码闸机入场、私教咨询与访客计数器说明，并提供实时留言表单。",
        ru: "Ответы об онлайн-записи, QR-входе, консультациях тренера и счётчиках, а также форма обратной связи."
    },
    "Open FAQ & Feedback →": { zh: "打开问答与反馈 →", ru: "Открыть FAQ и отзывы →" },
    "3 • Prep Tracker": { zh: "3 • 准备追踪", ru: "3 • Подготовка" },
    "Workout Checklist": { zh: "训练准备清单", ru: "Чек-лист тренировки" },
    "8-item pre-class & gym entry checklist with automatic strikethrough, progress bar, and one-click reset.": {
        zh: "8 项课前与入场准备清单，勾选自动划线、实时更新进度条并支持一键重置。",
        ru: "Чек-лист из 8 пунктов перед тренировкой с автозачёркиванием, шкалой прогресса и сбросом в один клик."
    },
    "Open Checklist →": { zh: "打开准备清单 →", ru: "Открыть чек-лист →" },
    "4 • Articles": { zh: "4 • 专题文章", ru: "4 • Статьи" },
    "FitLife Blog": { zh: "FitLife 健身博客", ru: "Блог FitLife" },
    "3 fitness & smart booking articles with direct links to filtered class schedules or your member dashboard.": {
        zh: "精选健身与智能约课主题指南，附带直达筛选课表与会员中心的快捷入口。",
        ru: "Руководства по фитнесу и умной записи с прямыми ссылками на расписание и личный кабинет."
    },
    "Read Blog Posts →": { zh: "阅读博客文章 →", ru: "Читать статьи →" },
    "Explore Popular Fitness Searches & Free Utilities on FitLife": {
        zh: "探索 FitLife 热门健身检索与免费实用工具",
        ru: "Популярные фитнес-запросы и бесплатные сервисы FitLife"
    },
    "Quickly jump to our most requested": { zh: "快速直达最受欢迎的", ru: "Быстрый переход к популярным" },
    "workout calculators": { zh: "健身计算器", ru: "фитнес-калькуляторам" },
    "cloud fitness management platform": { zh: "云端健身管理平台", ru: "облачной фитнес-платформе" },
    "services:": { zh: "服务：", ru: ":" },
    "Popular Short-Tail Topics": { zh: "热门核心关键词", ru: "Популярные короткие запросы" },
    "Targeted Long-Tail Services": { zh: "精准长尾服务入口", ru: "Целевые длинные запросы" },
    "Macro Calculator": { zh: "宏量计算器", ru: "Калькулятор БЖУ" },
    "HIIT Timer": { zh: "HIIT 计时器", ru: "Таймер HIIT" },
    "Pilates Class": { zh: "普拉提课程", ru: "Занятия пилатесом" },
    "Gym Membership": { zh: "健身会员卡", ru: "Абонемент в зал" },
    "Daily Calorie & Macro Calculator": { zh: "每日热量与宏量营养素计算器", ru: "Калькулятор суточных калорий и БЖУ" },
    "Workout Rest & HIIT Interval Timer": { zh: "训练休息与 HIIT 间歇计时器", ru: "Таймер отдыха и интервалов HIIT" },
    "Pilates Classes Near Me": { zh: "附近普拉提课程", ru: "Пилатес рядом со мной" },

    // 3. Classes Page (classes.html)
    "Live Gym Timetable": { zh: "实时健身房课表", ru: "Актуальное расписание зала" },
    "Available": { zh: "可选", ru: "Доступные" },
    "Check real-time seat availability for": { zh: "实时查看", ru: "Проверьте наличие мест на" },
    "fitness classes near me": { zh: "附近热门健身课程", ru: "фитнес-занятия рядом" },
    "and complete your": { zh: "余位并在线完成", ru: "и оформите" },
    "online. Choose from": { zh: "。可选课程包括", ru: "онлайн. Выбирайте из" },
    "sessions led by certified trainers.": { zh: "等，由认证教练带队指导。", ru: "под руководством сертифицированных тренеров." },
    "All Fitness Classes": { zh: "全部健身课程", ru: "Все фитнес-занятия" },
    "Morning Yoga / Yoga Classes": { zh: "晨间瑜伽 / 瑜伽课", ru: "Утренняя йога / Йога" },
    "Core Pilates Class": { zh: "核心普拉提课程", ru: "Пилатес (Core Pilates)" },
    "Topic 1 Hub & Related:": { zh: "在线约课主题与关联页：", ru: "Раздел записи и связанные страницы:" },
    "Blog Booking Guides": { zh: "约课主题指南", ru: "Руководства по записи" },
    "8-Item Entry Checklist": { zh: "8 项入场准备清单", ru: "Чек-лист из 8 пунктов" },
    "My Dashboard & QR Pass": { zh: "个人中心与二维码", ru: "Кабинет и QR-пропуск" },
    "Booking & Trainer FAQ": { zh: "约课与私教问答", ru: "FAQ по записи и тренерам" },

    // 4. Tools Page (tools.html)
    "Free Interactive Fitness Utilities": { zh: "免费交互式健身工具", ru: "Бесплатные интерактивные фитнес-утилиты" },
    "Practical tools built for real training days: calculate your personalized": {
        zh: "专为日常训练打造的实用工具：计算您的个性化",
        ru: "Практичные инструменты для тренировок: рассчитайте персональные"
    },
    "daily calorie & macro targets": { zh: "每日热量与宏量营养目标", ru: "нормы калорий и БЖУ" },
    "with real-food meal equivalents, or pace your": { zh: "并换算为日常食物分量，或使用语音提示", ru: "с эквивалентами обычных продуктов или задайте ритм" },
    "and rest sets with our audio-guided": { zh: "和休息组数控制训练节奏——", ru: "и отдыха с помощью звукового" },
    "workout interval timer": { zh: "训练间歇计时器", ru: "интервального таймера" },
    "—no login required.": { zh: "无需登录即可使用。", ru: "— без входа в систему." },
    "1. Daily Calorie & Macro Calculator": { zh: "1. 每日热量与宏量计算器", ru: "1. Калькулятор калорий и БЖУ" },
    "2. Interactive HIIT & Rest Interval Timer": { zh: "2. 交互式 HIIT 间歇计时器", ru: "2. Интерактивный таймер HIIT" },
    "3. 8-Item Workout Checklist": { zh: "3. 8 项训练准备清单", ru: "3. Чек-лист из 8 пунктов" },
    "4. Saved Macros & Dashboard": { zh: "4. 已保存营养计划与个人中心", ru: "4. Сохранённый план БЖУ и кабинет" },
    "5. Topic 2 Guides": { zh: "5. 工具与准备主题指南", ru: "5. Руководства по инструментам" },
    "Utility 01 • Nutrition Planner": { zh: "工具 01 • 营养规划器", ru: "Утилита 01 • Планировщик питания" },
    "Unlike generic BMI calculators, FitLife converts your": { zh: "不同于普通 BMI 计算器，FitLife 将您的", ru: "В отличие от обычных калькуляторов ИМТ, FitLife переводит" },
    "TDEE & macro split": { zh: "TDEE 消耗与宏量配比", ru: "TDEE и баланс БЖУ" },
    "into practical daily food portions and recommends matching": { zh: "换算为直观的日常食物分量，并推荐匹配的", ru: "в понятные порции продуктов и подбирает подходящие" },
    "FitLife fitness classes": { zh: "FitLife 健身课程", ru: "занятия FitLife" },
    "Gender": { zh: "性别", ru: "Пол" },
    "Male": { zh: "男", ru: "Мужской" },
    "Female": { zh: "女", ru: "Женский" },
    "Age (years)": { zh: "年龄（岁）", ru: "Возраст (лет)" },
    "Height (cm)": { zh: "身高（cm）", ru: "Рост (см)" },
    "Weight (kg)": { zh: "体重（kg）", ru: "Вес (кг)" },
    "Weekly Activity Level": { zh: "每周活动水平", ru: "Уровень активности в неделю" },
    "Sedentary (Desk / Study, 0 workouts)": { zh: "久坐学习/办公（0 次训练）", ru: "Сидячий образ жизни (0 тренировок)" },
    "Lightly Active (1–3 classes/week)": { zh: "轻度活动（每周 1–3 节课）", ru: "Лёгкая активность (1–3 занятия/нед.)" },
    "Moderately Active (3–5 classes/week)": { zh: "中度活动（每周 3–5 节课）", ru: "Умеренная активность (3–5 занятий/нед.)" },
    "Very Active (6–7 intense sessions/week)": { zh: "高度活跃（每周 6–7 次高强度训练）", ru: "Высокая активность (6–7 тренировок/нед.)" },
    "Fitness Goal": { zh: "健身目标", ru: "Цель тренировок" },
    "Fat Loss (-400 kcal deficit)": { zh: "减脂塑形（每日 -400 kcal 热量缺口）", ru: "Снижение веса (-400 ккал дефицит)" },
    "Body Recomp / Maintain": { zh: "体态维持 / 身体重组", ru: "Поддержание формы / рекомпозиция" },
    "Lean Muscle Gain (+300 kcal surplus)": { zh: "精益增肌（每日 +300 kcal 热量盈余）", ru: "Набор мышечной массы (+300 ккал)" },
    "Calculate My Macros & Food Guide": { zh: "计算宏量目标与食物参考", ru: "Рассчитать КБЖУ и порции" },
    "Daily Target": { zh: "每日热量目标", ru: "Суточная норма" },
    "Protein": { zh: "蛋白质", ru: "Белки" },
    "Carbs": { zh: "碳水化合物", ru: "Углеводы" },
    "Healthy Fats": { zh: "健康脂肪", ru: "Полезные жиры" },
    "Save Plan to My Dashboard": { zh: "保存计划到个人中心", ru: "Сохранить план в кабинет" },
    "Utility 02 • Live Workout Pacer": { zh: "工具 02 • 实时训练节拍器", ru: "Утилита 02 • Таймер тренировки" },
    "Interactive HIIT & Rest Interval Timer": { zh: "交互式 HIIT 与休息间歇计时器", ru: "Интерактивный таймер интервалов HIIT и отдыха" },
    "Built-in": { zh: "内置", ru: "Встроенный" },
    "Tabata, HIIT & rest timer": { zh: "Tabata、HIIT 与休息计时器", ru: "таймер Tabata, HIIT и отдыха" },
    "with Web Audio countdown beeps and one-click presets matched to": { zh: "支持 Web Audio 倒计时提示音，并提供匹配", ru: "со звуковыми сигналами Web Audio и пресетами для" },
    "FitLife studio classes": { zh: "FitLife 团课节奏的一键预设", ru: "студийных занятий FitLife" },
    "Tabata (20s / 10s)": { zh: "Tabata 冲刺 (20秒 / 10秒)", ru: "Табата (20с / 10с)" },
    "HIIT Extreme (40s / 20s)": { zh: "HIIT 燃脂课 (40秒 / 20秒)", ru: "HIIT Экстрим (40с / 20с)" },
    "Core Pilates (45s / 15s)": { zh: "核心普拉提 (45秒 / 15秒)", ru: "Пилатес (45с / 15с)" },
    "Strength Set (60s / 30s)": { zh: "力量组间歇 (60秒 / 30秒)", ru: "Силовой сет (60с / 30с)" },
    "Work (sec)": { zh: "训练（秒）", ru: "Работа (сек)" },
    "Rest (sec)": { zh: "休息（秒）", ru: "Отдых (сек)" },
    "Rounds": { zh: "组数", ru: "Раунды" },
    "Start Workout": { zh: "开始训练", ru: "Старт" },
    "Pause": { zh: "暂停", ru: "Пауза" },
    "Audio Beep": { zh: "提示音", ru: "Звук" },

    // 5. FAQ & Feedback Page (faq-feedback.html)
    "Member Support • FAQ & Feedback": { zh: "会员支持 • 常见问题与反馈", ru: "Поддержка • FAQ и обратная связь" },
    "FAQ": { zh: "常见问题（FAQ）", ru: "Частые вопросы (FAQ)" },
    "Feedback Page": { zh: "会员反馈栏", ru: "Страница отзывов" },
    "Click any question in the": { zh: "点击", ru: "Нажмите на любой вопрос в разделе" },
    "section to expand or collapse answers covering": { zh: "中的问题即可展开或收起答案，内容涵盖", ru: ", чтобы раскрыть ответ по темам" },
    "consultations, and": { zh: "咨询以及", ru: "и" },
    "visitor counters": { zh: "访客计数器说明", ru: "счётчиков посещений" },
    ", or submit your note on the": { zh: "，也可在右侧", ru: ", или оставьте сообщение в" },
    "feedback page": { zh: "会员反馈表单", ru: "форме обратной связи" },
    "All FAQs": { zh: "全部问题", ru: "Все вопросы" },
    "Booking & Trainers": { zh: "约课与私教", ru: "Запись и тренеры" },
    "QR Pass & Counters": { zh: "二维码与计数器", ru: "QR-пропуск и счётчики" },
    "Expandable Q&A": { zh: "可展开问答", ru: "Раскрывающиеся вопросы" },
    "Frequently Asked Questions (FAQ)": { zh: "常见问题解答（FAQ）", ru: "Часто задаваемые вопросы (FAQ)" },
    "Click a question to expand or collapse its answer.": { zh: "点击任意问题展开或收起详细回答。", ru: "Нажмите на вопрос, чтобы показать или скрыть ответ." },
    "1. How does online fitness class booking work on FitLife?": {
        zh: "1. FitLife 的在线健身课程预约是如何运作的？",
        ru: "1. Как работает онлайн-запись на занятия в FitLife?"
    },
    "Visit": { zh: "前往", ru: "Перейдите в раздел" },
    "to view Morning Yoga, HIIT Extreme, and Core Pilates sessions, filter by style, and click": {
        zh: "查看晨间瑜伽、HIIT 高强度训练和核心普拉提课程，按类别筛选后点击",
        ru: ", чтобы посмотреть расписание йоги, HIIT и пилатеса, отфильтровать занятия и нажать"
    },
    "Reserve Seat": { zh: "立即预约", ru: "Забронировать место" },
    "while seats remain available. Confirmed bookings are saved in your browser and shown on": {
        zh: "即可锁定席位。已确认的预约会保存在浏览器中并显示在",
        ru: ", пока есть свободные места. Записи сохраняются в браузере и отображаются в"
    },
    "2. How do I use the Smart QR Code Gym Access pass for turnstile entry?": {
        zh: "2. 如何使用智能二维码入场通行证通过闸机？",
        ru: "2. Как использовать умный QR-пропуск для входа через турникет?"
    },
    "Open": { zh: "打开", ru: "Откройте" },
    "to view your": { zh: "查看您的", ru: ", чтобы открыть ваш" },
    "Smart QR Code Gym Access Pass": { zh: "智能二维码入场通行证", ru: "Умный QR-пропуск в зал" },
    "and scan it at the gym entrance for contactless check-in.": {
        zh: "并在健身房入口闸机扫码完成无接触入场。",
        ru: "и отсканируйте его на турникете при входе в зал."
    },
    "3. How can I inquire about a Personal Trainer or choose the right class?": {
        zh: "3. 如何咨询私人教练或选择适合自己的课程？",
        ru: "3. Как проконсультироваться с персональным тренером или выбрать занятие?"
    },
    "Each class card on": { zh: "在", ru: "На каждой карточке занятия в" },
    "lists its assigned instructor (such as certified yoga, personal training, or Pilates specialists), and you can also select": {
        zh: "页面中每张课程卡片均标注了授课教练（如认证瑜伽教练、私教或普拉提导师），您也可以在本页右侧反馈表单中选择",
        ru: "указан сертифицированный тренер, а также вы можете выбрать пункт"
    },
    "Personal Trainer Inquiry": { zh: "私教咨询（Personal Trainer Inquiry）", ru: "Консультация тренера (Personal Trainer Inquiry)" },
    "in the Feedback form on this page to request coaching guidance.": {
        zh: "提交您的训练咨询需求。",
        ru: "в форме обратной связи на этой странице."
    },
    "4. How do the Custom JS Counter, REST API Counter, and Yandex.Metrika work?": {
        zh: "4. 自定义 JS 计数器、REST API 计数器与 Yandex.Metrika 分别如何工作？",
        ru: "4. Как работают локальный JS-счётчик, REST API-счётчик и Яндекс.Метрика?"
    },
    "The footer displays a": { zh: "页脚展示了", ru: "В нижней части страницы отображаются" },
    "Custom JS Counter": { zh: "自定义 JS 计数器", ru: "локальный JS-счётчик" },
    "(stored locally per total and per-page visits in": { zh: "（按总访问与单页访问保存在浏览器", ru: "(хранит общие и постраничные визиты в" },
    "with a Reset button), a live": { zh: "中并带重置按钮）、实时", ru: "с кнопкой сброса), живой" },
    "REST API Counter": { zh: "REST API 全局计数器", ru: "счётчик REST API" },
    "global views), and": { zh: "全局浏览量）以及用于行为统计分析的", ru: "глобальные просмотры) и" },
    "Yandex.Metrika": { zh: "Yandex.Metrika 统计", ru: "Яндекс.Метрика" },
    ") for behavioral analytics.": { zh: "）。", ru: ") для поведенческой аналитики." },
    "Member Feedback": { zh: "会员反馈", ru: "Обратная связь" },
    "Member Feedback Form": { zh: "会员反馈表单", ru: "Форма обратной связи" },
    "Enter your name, topic, rating, and message—submissions appear immediately below and persist in": {
        zh: "填写姓名、主题、评分和留言——提交后会立即显示在下方列表中并持久化保存在",
        ru: "Укажите имя, тему, оценку и сообщение — отзыв сразу появится в списке ниже и сохранится в"
    },
    "Name": { zh: "姓名", ru: "Имя" },
    "Topic": { zh: "反馈主题", ru: "Тема" },
    "Online Class Booking": { zh: "在线课程预约", ru: "Онлайн-запись на занятия" },
    "QR Code Gym Access": { zh: "二维码入场通行", ru: "QR-пропуск в зал" },
    "Visitor Counters & Analytics": { zh: "访客计数器与数据分析", ru: "Счётчики и аналитика" },
    "Rating (1–5)": { zh: "整体评分（1–5 星）", ru: "Оценка (1–5)" },
    "Message": { zh: "留言内容", ru: "Сообщение" },
    "Submit Feedback": { zh: "提交反馈", ru: "Отправить отзыв" },
    "Submitted Feedback List": { zh: "已提交反馈列表", ru: "Список отправленных отзывов" },
    "No feedback submitted yet.": { zh: "暂未提交任何反馈。", ru: "Отзывов пока нет." },

    // 6. Checklist Page (checklist.html)
    "Pre-Class & Entry CheckList": { zh: "课前与入场准备清单", ru: "Чек-лист перед занятием" },
    "FitLife 8-Item": { zh: "FitLife 8 项", ru: "FitLife: 8 пунктов" },
    "Workout & Gym Entry Checklist": { zh: "训练与入场准备清单", ru: "Чек-лист тренировки и входа в зал" },
    "Check off each item before your": { zh: "在前往", ru: "Отмечайте пункты перед" },
    "session and": { zh: "课程以及使用", ru: "и входом по" },
    "check-in. Checked items automatically strike through, update the completion counter and progress bar, and save in your browser.": {
        zh: "入场前逐项核对。勾选后会自动添加删除线、更新完成数量与进度条，并保存在本地浏览器中。",
        ru: ". Отмеченные пункты зачёркиваются, обновляют счётчик и шкалу прогресса и сохраняются в браузере."
    },
    "One-Click Reset": { zh: "一键重置", ru: "Сбросить всё" },
    "Topic 2 Prep & Booking Links:": { zh: "训练准备与约课关联入口：", ru: "Ссылки на инструменты и запись:" },
    "8 Preparation Items": { zh: "8 项准备清单", ru: "8 пунктов подготовки" },
    "Pre-Class & Gym Entry Checklist": { zh: "课前与入场准备清单", ru: "Чек-лист подготовки к тренировке" },
    "Tap any checkbox or item row to toggle completion; click": { zh: "点击任意复选框或条目即可切换完成状态；点击", ru: "Нажмите на флажок или строку, чтобы отметить выполнение; нажмите" },
    "anytime to clear all checks.": { zh: "可随时清空全部勾选记录。", ru: ", чтобы очистить все отметки." },

    // 7. Blog & Subpages (blog.html & topic-*.html)
    "Fitness Guides & Topic Hub": { zh: "健身指南与主题中心", ru: "Руководства и разделы тем" },
    "FitLife Knowledge Hub • Class Booking & Training Guides": {
        zh: "FitLife 知识中心 • 在线约课与训练指南",
        ru: "База знаний FitLife • Запись на занятия и тренировки"
    },
    "Guides": { zh: "主题指南", ru: "Руководства" },
    "Browse our complete guides organized by core member workflows—from": {
        zh: "按会员核心训练流程浏览完整指南——从",
        ru: "Изучайте руководства по ключевым сценариям — от"
    },
    "and studio schedule filtering to": { zh: "与课表筛选，到", ru: "и фильтрации расписания до" },
    "daily macro calculation": { zh: "每日宏量营养计算", ru: "расчёта суточного КБЖУ" },
    "HIIT interval timing": { zh: "HIIT 间歇计时", ru: "интервального таймера HIIT" },
    ", and pre-arrival gym preparation.": { zh: "以及到馆前的准备清单。", ru: "и подготовки к визиту в зал." },
    "All Guides (2 Topics)": { zh: "全部指南（2 大主题）", ru: "Все руководства (2 темы)" },
    "Fitness Tools & Prep": { zh: "健身工具与准备", ru: "Инструменты и подготовка" },
    "Guide Pillar • Online Class Booking": { zh: "核心主题 • 在线课程预约", ru: "Основная тема • Онлайн-запись" },
    "Schedule Filtering & QR Entry": { zh: "课表筛选与二维码入场", ru: "Фильтрация и QR-вход" },
    "Online Class Booking & Studio Class Filtering": { zh: "在线课程预约与团课分类筛选", ru: "Онлайн-запись и фильтрация занятий" },
    "Learn how to discover live studio sessions, filter classes by intensity or training style, reserve available seats in real time, and verify your contactless QR pass before arrival.": {
        zh: "了解如何浏览实时团课、按训练强度或风格筛选课程、实时锁定空余席位，并在到店前核验无接触入场二维码。",
        ru: "Узнайте, как находить живые занятия, фильтровать их по стилю, бронировать места в реальном времени и проверять QR-пропуск."
    },
    "Open Live Class Timetable →": { zh: "打开实时课程表 →", ru: "Открыть расписание →" },
    "Class Filtering • HIIT": { zh: "课程筛选 • HIIT", ru: "Фильтр • HIIT" },
    "High-Intensity Training": { zh: "高强度间歇训练", ru: "Высокоинтенсивный тренинг" },
    "HIIT Class Filtering & High-Intensity Booking Guide": {
        zh: "HIIT 课程筛选与高强度训练预约指南",
        ru: "Фильтрация HIIT и руководство по записи"
    },
    "How to isolate HIIT Extreme sessions by keyword filter, check live seat availability out of 20, and review reservation rules and QR turnstile check-in steps.": {
        zh: "了解如何通过关键词筛选定位 HIIT Extreme 课程、查看 20 席中的实时余位，以及预约防重与闸机扫码入场规则。",
        ru: "Как отфильтровать занятия HIIT Extreme, проверить свободные места из 20 и пройти по QR-пропуску."
    },
    "Explore HIIT Booking Guide →": { zh: "查看 HIIT 预约指南 →", ru: "Открыть гид по HIIT →" },
    "QR Check-In & Seat Rules →": { zh: "二维码核销与席位规则 →", ru: "Правила мест и QR-входа →" },
    "Class Filtering • Mobility & Core": { zh: "课程筛选 • 柔韧与核心", ru: "Фильтр • Гибкость и кор" },
    "Yoga & Pilates": { zh: "瑜伽与普拉提", ru: "Йога и пилатес" },
    "Yoga & Pilates Weekly Class Filtering Guide": {
        zh: "瑜伽与普拉提每周课程筛选指南",
        ru: "Руководство по выбору йоги и пилатеса"
    },
    "Compare Morning Yoga and Core Pilates schedules, check certified trainer specialties, and view a balanced weekly rotation with studio mat guidelines.": {
        zh: "对比晨间瑜伽与核心普拉提排课时间、查看认证导师专长，并获取均衡的每周训练搭配与瑜伽垫使用规范。",
        ru: "Сравните расписание утренней йоги и пилатеса, изучите специализацию тренеров и недельный план."
    },
    "Explore Yoga & Pilates Guide →": { zh: "查看瑜伽与普拉提指南 →", ru: "Гид по йоге и пилатесу →" },
    "Weekly Rotation & Etiquette →": { zh: "周排课搭配与入场礼仪 →", ru: "Недельный план и этикет →" },
    "Guide Pillar • Fitness Tools & Prep": { zh: "核心主题 • 健身工具与准备", ru: "Основная тема • Инструменты и подготовка" },
    "Nutrition, Timing & Readiness": { zh: "营养规划、间歇计时与课前准备", ru: "Питание, тайминг и готовность" },
    "Fitness Tools & Pre-Workout Preparation": { zh: "健身工具与训练前准备指南", ru: "Фитнес-инструменты и подготовка к тренировке" },
    "Get more out of every training session with FitLife's free Daily Calorie & Macro Calculator, audio-guided HIIT Interval Timer, and interactive 8-item pre-class readiness checklist.": {
        zh: "借助 FitLife 免费的每日热量与宏量计算器、语音倒计时 HIIT 间歇计时器以及 8 项课前准备清单，提升每次训练效率。",
        ru: "Повышайте эффективность тренировок с помощью калькулятора КБЖУ, таймера HIIT и чек-листа из 8 пунктов."
    },
    "Open Interactive Fitness Tools →": { zh: "打开交互式健身工具 →", ru: "Открыть фитнес-инструменты →" },
    "Training Utilities • Nutrition & Pacing": { zh: "训练工具 • 营养与节奏", ru: "Утилиты • Питание и темп" },
    "Calculators & Timers": { zh: "计算器与计时器", ru: "Калькуляторы и таймеры" },
    "Daily Calorie & Macro Calculator + Interval Timer Guide": {
        zh: "每日热量宏量计算器与间歇计时器使用指南",
        ru: "Руководство по калькулятору КБЖУ и таймеру HIIT"
    },
    "Understand how TDEE macro targets convert into real-food portions, how HIIT timer presets pace sets, and how your nutrition plan syncs to My Dashboard.": {
        zh: "了解 TDEE 宏量目标如何换算为日常食物分量、HIIT 预设如何控制训练/休息节奏，以及营养计划如何同步至个人中心。",
        ru: "Узнайте, как цели КБЖУ переводятся в порции продуктов, как работают пресеты таймера и синхронизация с кабинетом."
    },
    "Explore Macro & Timer Guide →": { zh: "查看宏量与计时器指南 →", ru: "Гид по КБЖУ и таймеру →" },
    "Formulas & Dashboard Sync →": { zh: "计算公式与看板同步 →", ru: "Формулы и синхронизация →" },
    "Session Readiness • Gym Entry": { zh: "课前就绪 • 入场核验", ru: "Готовность • Вход в зал" },
    "8-Item Checklist": { zh: "8 项准备清单", ru: "Чек-лист из 8 пунктов" },
    "8-Item Workout & Gym Entry Preparation Guide": {
        zh: "8 项训练与健身房入场准备指南",
        ru: "Руководство по 8 пунктам подготовки к залу"
    },
    "Organize pre-workout preparation across Booking, Entry, Gear, and Nutrition checkpoints, plus review the complete 8-item verification and reset workflow.": {
        zh: "围绕预约、入场、装备与营养四大维度梳理课前准备，并查看完整的 8 项核验与一键重置流程。",
        ru: "Организуйте подготовку по категориям: запись, вход, экипировка и питание, а также правила сброса списка."
    },
    "Explore Workout Prep Guide →": { zh: "查看训练准备指南 →", ru: "Гид по подготовке →" },
    "Full 8-Item Breakdown →": { zh: "查看 8 项完整明细 →", ru: "Все 8 пунктов подробно →" },

    // Subpages breadcrumbs & buttons
    "Fitness Guides": { zh: "健身指南", ru: "Руководства" },
    "HIIT Class Filtering Guide": { zh: "HIIT 课程筛选指南", ru: "Фильтрация HIIT" },
    "HIIT Filtering Guide": { zh: "HIIT 筛选指南", ru: "Гид по HIIT" },
    "QR Check-In & Seat Rules": { zh: "二维码核销与席位规则", ru: "Правила мест и QR-входа" },
    "Yoga & Pilates Filtering Guide": { zh: "瑜伽与普拉提筛选指南", ru: "Фильтрация йоги и пилатеса" },
    "Yoga & Pilates Guide": { zh: "瑜伽与普拉提指南", ru: "Гид по йоге и пилатесу" },
    "Weekly Rotation & Etiquette": { zh: "周排课搭配与礼仪", ru: "Недельный план и этикет" },
    "Macro Calculator & Timer Guide": { zh: "宏量计算器与计时器指南", ru: "Гид по КБЖУ и таймеру" },
    "Macro & Timer Guide": { zh: "宏量与计时器指南", ru: "КБЖУ и таймер" },
    "Formulas & Dashboard Sync": { zh: "公式与看板同步", ru: "Формулы и синхронизация" },
    "8-Item Workout Prep Guide": { zh: "8 项训练准备指南", ru: "Гид по подготовке (8 пунктов)" },
    "8-Item Prep Guide": { zh: "8 项准备指南", ru: "Гид по подготовке" },
    "Full 8-Item Breakdown": { zh: "8 项完整明细", ru: "Подробный разбор 8 пунктов" },
    "← Back to Fitness Guides": { zh: "← 返回健身指南总览", ru: "← Назад к руководствам" },
    "← Back to HIIT Filtering Guide": { zh: "← 返回 HIIT 筛选指南", ru: "← Назад к гиду по HIIT" },
    "← Back to Yoga & Pilates Guide": { zh: "← 返回瑜伽与普拉提指南", ru: "← Назад к гиду по йоге и пилатесу" },
    "← Back to Macro & Timer Guide": { zh: "← 返回宏量与计时器指南", ru: "← Назад к гиду по КБЖУ и таймеру" },
    "← Back to 8-Item Prep Guide": { zh: "← 返回 8 项准备指南", ru: "← Назад к гиду по подготовке" },
    "↑ All Fitness Guides": { zh: "↑ 返回全部健身指南", ru: "↑ Все руководства" },
    "↑ Back to All Fitness Guides": { zh: "↑ 返回全部健身指南", ru: "↑ Назад ко всем руководствам" },
    "View QR Check-In & Seat Rules →": { zh: "查看二维码与席位规则 →", ru: "Правила мест и QR-входа →" },
    "Filter Live HIIT Classes →": { zh: "筛选实时 HIIT 课程 →", ru: "Показать занятия HIIT →" },
    "Read QR Check-In & Seat Rules →": { zh: "阅读二维码与席位规则 →", ru: "Читать правила QR-входа →" },
    "Open My Dashboard →": { zh: "打开个人中心 →", ru: "Открыть кабинет →" },
    "View Weekly Rotation & Etiquette →": { zh: "查看周排课与礼仪 →", ru: "Недельный план и этикет →" },
    "Filter Live Yoga Classes →": { zh: "筛选实时瑜伽课程 →", ru: "Показать занятия йогой →" },
    "Read Weekly Rotation & Etiquette →": { zh: "阅读周排课与礼仪 →", ru: "Читать недельный план →" },
    "Ask a Trainer (FAQ) →": { zh: "咨询教练（FAQ）→", ru: "Задать вопрос тренеру →" },
    "View Formulas & Dashboard Sync →": { zh: "查看公式与看板同步 →", ru: "Формулы и синхронизация →" },
    "Open Fitness Tools →": { zh: "打开健身工具 →", ru: "Открыть инструменты →" },
    "Read Formulas & Dashboard Sync →": { zh: "阅读公式与看板同步 →", ru: "Читать о формулах →" },
    "View Saved Macros on Dashboard →": { zh: "在个人中心查看已存营养计划 →", ru: "Посмотреть БЖУ в кабинете →" },
    "View Full 8-Item Breakdown →": { zh: "查看 8 项完整明细 →", ru: "Подробный разбор 8 пунктов →" },
    "Open Interactive 8-Item Checklist →": { zh: "打开交互式 8 项清单 →", ru: "Открыть интерактивный чек-лист →" },
    "Read Full 8-Item Breakdown →": { zh: "阅读 8 项完整明细 →", ru: "Читать все 8 пунктов →" },
    "Use Live Checklist →": { zh: "立即使用准备清单 →", ru: "Перейти к чек-листу →" },

    // Subpage detailed cards
    "Online Class Booking • HIIT Workout Guide": { zh: "在线课程预约 • HIIT 训练指南", ru: "Онлайн-запись • Руководство по HIIT" },
    "Online Booking Guide": { zh: "在线预约指南", ru: "Руководство по записи" },
    "Filter high-intensity studio sessions in seconds—see how keyword filters isolate HIIT workouts, verify remaining seats, and prepare for turnstile entry.": {
        zh: "几秒内筛选高强度团课——了解如何通过关键词筛选定位 HIIT 课程、核对余位并做好闸机入场准备。",
        ru: "Фильтруйте высокоинтенсивные тренировки за секунды — проверьте свободные места и подготовьтесь ко входу."
    },
    "Schedule Discovery": { zh: "课表筛选", ru: "Поиск в расписании" },
    "How HIIT Class Filtering Works": { zh: "HIIT 课程筛选如何工作", ru: "Как работает фильтрация HIIT" },
    "Instead of scanning every studio time slot, members filter directly by": { zh: "会员无需逐条翻阅全部排课，可直接通过", ru: "Вместо просмотра всего расписания можно сразу отфильтровать по" },
    "or click the HIIT Workout pill on the Book Class page.": { zh: "或点击“在线约课”页的 HIIT 筛选按钮快速定位。", ru: "или нажать кнопку фильтра HIIT на странице записи." },
    "Featured Session:": { zh: "代表课程：", ru: "Рекомендуемое занятие:" },
    "HIIT Extreme (06:00 PM • Bob, Personal Trainer)": { zh: "HIIT Extreme（18:00 • 私教 Bob）", ru: "HIIT Extreme (18:00 • Персональный тренер Боб)" },
    "Capacity Rule:": { zh: "名额规则：", ru: "Правило мест:" },
    "Displays remaining seats out of 20 and disables booking when Sold Out": { zh: "实时显示 20 个总席位中的剩余名额，满座后自动禁用预约按钮", ru: "Показывает остаток мест из 20 и блокирует запись при аншлаге" },
    "All Booking Guides:": { zh: "返回总览：", ru: "Все руководства:" },
    "Return anytime to": { zh: "可随时返回", ru: "Вернуться в" },
    "Online Class Booking Hub": { zh: "在线约课主题中心", ru: "Центр онлайн-записи" },
    "Step-by-Step Specification": { zh: "分步规范说明", ru: "Пошаговая спецификация" },
    "Reservation Rules & QR Turnstile Verification": { zh: "预约规则与二维码闸机核验", ru: "Правила бронирования и QR-проверки" },
    "Explore the complete reservation workflow, duplicate-booking protection, and contactless QR pass check-in details.": {
        zh: "查看完整的在线预约流程、重复预约拦截逻辑以及无接触二维码入场核验细节。",
        ru: "Изучите полный процесс бронирования, защиту от дублей и правила входа по QR-коду."
    },
    "HIIT Booking Specification • Turnstile & Seat Logic": { zh: "HIIT 预约规范 • 闸机与席位逻辑", ru: "Спецификация HIIT • Логика мест и турникета" },
    "HIIT Seat Reservation &": { zh: "HIIT 席位预约与", ru: "Бронирование HIIT и" },
    "QR Check-In Rules": { zh: "二维码核销规则", ru: "правила QR-входа" },
    "Complete operational breakdown of how FitLife validates seat availability, prevents duplicate bookings, and syncs your Smart QR Code Gym Access pass.": {
        zh: "完整拆解 FitLife 如何校验课程余位、防止重复预约并同步您的智能二维码入场通行证。",
        ru: "Подробный разбор проверки свободных мест, защиты от повторной записи и синхронизации QR-пропуска."
    },
    "End-to-End Booking Flow": { zh: "全流程预约闭环", ru: "Полный цикл записи" },
    "Seat Reservation & Turnstile Verification Rules": { zh: "席位预约与闸机核验规则", ru: "Правила бронирования мест и проверки на турникете" },
    "Every step from clicking Reserve Seat on": { zh: "从在", ru: "Каждый шаг от нажатия кнопки бронирования в" },
    "to scanning your digital QR code on": { zh: "点击“立即预约”到在", ru: "до сканирования QR-кода в" },
    "Step 1 — Duplicate Guard:": { zh: "步骤 1 — 防重复预约校验：", ru: "Шаг 1 — Защита от дублей:" },
    "Checks": { zh: "按课程 ID 检查", ru: "Проверяет ключ" },
    "by class ID so the same member cannot reserve the same session twice.": { zh: "记录，防止同一会员重复预约同一场次。", ru: "по ID занятия, исключая повторную бронь." },
    "Step 2 — Real-Time Seat Decrement:": { zh: "步骤 2 — 实时扣减余位：", ru: "Шаг 2 — Обновление мест:" },
    "Reduces available seat count immediately upon confirmation and updates the card state to Sold Out at 0 seats.": {
        zh: "确认预约后立即扣减剩余席位，余位为 0 时自动切换为“已满座”。",
        ru: "Сразу уменьшает число свободных мест и переводит карточку в статус «Мест нет» при 0."
    },
    "Step 3 — Dashboard Confirmation:": { zh: "步骤 3 — 个人中心同步确认：", ru: "Шаг 3 — Подтверждение в кабинете:" },
    "Syncs class name, start time, and a green": { zh: "将课程名称、开课时间及绿色", ru: "Синхронизирует название, время и зелёный статус" },
    "Confirmed": { zh: "已确认", ru: "Подтверждено" },
    "badge in My Upcoming Gym Bookings.": { zh: "标签同步至“我的近期课程预约”。", ru: "в списке ваших записей." },
    "Step 4 — Smart QR Code Gym Access:": { zh: "步骤 4 — 智能二维码入场：", ru: "Шаг 4 — Умный QR-пропуск:" },
    "Displays the member token QR code on My Dashboard for contactless gate entry.": {
        zh: "在个人中心生成会员专属二维码，闸机扫码即可快速入场。",
        ru: "Отображает персональный QR-код в кабинете для бесконтактного прохода."
    },

    "Online Class Booking • Yoga & Pilates Guide": { zh: "在线课程预约 • 瑜伽与普拉提指南", ru: "Онлайн-запись • Йога и пилатес" },
    "Morning Yoga &": { zh: "晨间瑜伽与", ru: "Утренняя йога и" },
    "Core Pilates Filtering Guide": { zh: "核心普拉提筛选指南", ru: "фильтрация пилатеса" },
    "Filter low-impact mobility and core classes—see how members switch between Morning Yoga and Core Pilates timetables and review instructor credentials.": {
        zh: "筛选低冲击柔韧与核心训练课程——了解如何在晨间瑜伽与核心普拉提课表间切换并查看导师资质。",
        ru: "Фильтруйте занятия на гибкость и кор — переключайтесь между йогой и пилатесом и изучайте профиль тренеров."
    },
    "Class Comparison": { zh: "课程对比", ru: "Сравнение занятий" },
    "Comparing Mobility & Core Sessions": { zh: "柔韧恢复与核心强化课程对比", ru: "Сравнение занятий на гибкость и кор" },
    "Members can switch between Morning Yoga and Core Pilates filters without reloading the timetable:": {
        zh: "无需刷新页面即可在晨间瑜伽与核心普拉提筛选之间自由切换：",
        ru: "Переключайтесь между фильтрами йоги и пилатеса без перезагрузки расписания:"
    },
    "Morning Yoga (08:00 AM):": { zh: "晨间瑜伽（08:00）：", ru: "Утренняя йога (08:00):" },
    "Led by Alice (Certified Yoga Trainer), 15 total capacity, ideal for flexibility and recovery.": {
        zh: "由认证瑜伽导师 Alice 执教，共 15 个席位，适合提升柔韧性与晨间唤醒。",
        ru: "Ведёт сертифицированный тренер Алиса, 15 мест, отлично подходит для гибкости и восстановления."
    },
    "Core Pilates (10:00 AM):": { zh: "核心普拉提（10:00）：", ru: "Пилатес (10:00):" },
    "Led by Charlie (Pilates Specialist), 12 total capacity, focused on core stability and posture.": {
        zh: "由普拉提导师 Charlie 执教，共 12 个席位，专注核心稳定与体态矫正。",
        ru: "Ведёт специалист по пилатесу Чарли, 12 мест, фокус на мышцах кора и осанке."
    },
    "Trainer Support:": { zh: "导师咨询：", ru: "Поддержка тренера:" },
    "Questions about trainer sessions link directly to": { zh: "如需咨询教练课程安排，可直接前往", ru: "Вопросы по занятиям с тренером можно задать в" },
    "Weekly Schedule & Etiquette": { zh: "每周排课与礼仪", ru: "Недельный план и этикет" },
    "Recommended Weekly Rotation & Studio Prep": { zh: "推荐每周训练搭配与课前准备", ru: "Рекомендуемый недельный план и подготовка" },
    "View a practical weekly pairing of Yoga and Pilates sessions along with mat, grip-sock, and early arrival guidelines.": {
        zh: "查看瑜伽与普拉提的每周训练搭配建议，以及瑜伽垫、防滑袜和提前到馆规范。",
        ru: "Изучите недельный план сочетания йоги и пилатеса, а также требования к коврику и носкам."
    },
    "Yoga & Pilates Schedule • Studio Guidelines": { zh: "瑜伽与普拉提排课 • 场馆规范", ru: "Расписание йоги и пилатеса • Правила студии" },
    "Rotation & Studio Etiquette": { zh: "每周搭配与场馆礼仪", ru: "Недельный план и этикет студии" },
    "Practical weekly class pairings, studio equipment notes, and instructions for submitting a Personal Trainer Inquiry.": {
        zh: "实用的每周课程搭配方案、场馆装备提示以及提交私教咨询的操作指引。",
        ru: "Практичный недельный план занятий, требования к экипировке и инструкция по запросу тренеру."
    },
    "Weekly Training Plan": { zh: "每周训练计划", ru: "Недельный план тренировок" },
    "Recommended Weekly Schedule & Studio Etiquette": { zh: "推荐每周课程表与场馆礼仪", ru: "Рекомендуемое расписание на неделю и этикет" },
    "Practical plan for balancing mobility, core strength, and recovery:": {
        zh: "兼顾身体柔韧、核心力量与训练恢复的实用安排：",
        ru: "Сбалансированный план для гибкости, силы кора и восстановления:"
    },
    "Monday & Thursday (08:00 AM — Morning Yoga):": { zh: "周一与周四（08:00 — 晨间瑜伽）：", ru: "Понедельник и четверг (08:00 — Утренняя йога):" },
    "45-minute mobility flow to improve joint range of motion before work or study.": {
        zh: "45 分钟柔韧流瑜伽，在工作或学习前打开关节活动度。",
        ru: "45-минутная практика для подвижности суставов перед работой или учёбой."
    },
    "Wednesday & Saturday (10:00 AM — Core Pilates):": { zh: "周三与周六（10:00 — 核心普拉提）：", ru: "Среда и суббота (10:00 — Пилатес):" },
    "Controlled core endurance and alignment training with Charlie.": {
        zh: "跟随 Charlie 进行核心耐力与身体控制力训练。",
        ru: "Контролируемая нагрузка на мышцы кора и осанку с тренером Чарли."
    },
    "Studio Equipment Note:": { zh: "装备提示：", ru: "Требования к экипировке:" },
    "Bring a personal yoga mat or non-slip grip socks and arrive 10 minutes early for floor setup.": {
        zh: "建议自备瑜伽垫或防滑袜，并提前 10 分钟到场完成热身准备。",
        ru: "Возьмите коврик или нескользящие носки и приходите за 10 минут до начала."
    },
    "Trainer Consultation:": { zh: "私教一对一咨询：", ru: "Консультация тренера:" },
    "Select": { zh: "在问答与反馈页选择", ru: "Выберите пункт" },
    "on the FAQ & Feedback page to request tailored adjustments.": {
        zh: "即可提交个性化训练调整申请。",
        ru: "на странице FAQ и отзывов для персональных рекомендаций."
    },

    "Fitness Tools & Prep • Nutrition & Pacing Guide": { zh: "健身工具与准备 • 营养与节奏指南", ru: "Инструменты и подготовка • Питание и темп" },
    "Daily Macro Calculator &": { zh: "每日宏量计算器与", ru: "Калькулятор БЖУ и" },
    "Interval Timer Guide": { zh: "间歇计时器指南", ru: "руководство по таймеру" },
    "Explore FitLife’s two free interactive utilities—calculating daily calorie and macro targets with food equivalents, and pacing work/rest sets with audio cues.": {
        zh: "深入了解 FitLife 两款免费交互工具——计算每日热量宏量目标与食物分量，以及带提示音的训练/休息间歇计时器。",
        ru: "Изучите две бесплатные утилиты FitLife — расчёт калорий и БЖУ с эквивалентами продуктов и таймер интервалов."
    },
    "Interactive Utilities": { zh: "交互式实用工具", ru: "Интерактивные утилиты" },
    "Two Core Training-Day Utilities": { zh: "两大训练日核心工具", ru: "Два ключевых инструмента для тренировок" },
    "Available on": { zh: "可在", ru: "Доступно на странице" },
    "without requiring login:": { zh: "页面免登录直接使用：", ru: "без регистрации:" },
    "Daily Calorie & Macro Calculator:": { zh: "每日热量与宏量计算器：", ru: "Калькулятор калорий и БЖУ:" },
    "Computes BMR, TDEE, protein, carbs, fats, and practical food equivalents.": {
        zh: "计算基础代谢 BMR、每日总消耗 TDEE、蛋白质、碳水、脂肪及日常食物换算。",
        ru: "Рассчитывает BMR, TDEE, белки, жиры, углеводы и эквиваленты обычных продуктов."
    },
    "HIIT & Rest Interval Timer:": { zh: "HIIT 与休息间歇计时器：", ru: "Таймер интервалов HIIT и отдыха:" },
    "Offers Tabata (20s/10s), HIIT Extreme (40s/20s), Core Pilates (45s/15s), and Strength (60s/30s) presets with Web Audio cues.": {
        zh: "提供 Tabata（20s/10s）、HIIT（40s/20s）、普拉提（45s/15s）和力量训练（60s/30s）预设与网页音频提示。",
        ru: "Пресеты Табата (20с/10с), HIIT (40с/20с), Пилатес (45с/15с) и Силовой (60с/30с) со звуковыми сигналами."
    },
    "Calculation & Storage": { zh: "计算公式与本地存储", ru: "Формулы и хранение" },
    "Formulas, Food Equivalents & Dashboard Sync": { zh: "计算公式、食物换算与个人中心同步", ru: "Формулы, порции продуктов и синхронизация" },
    "Inspect the Mifflin-St Jeor macro equations, food portion conversions, and My Dashboard storage workflow.": {
        zh: "查看 Mifflin-St Jeor 代谢公式、食物分量换算比例以及个人中心持久化存储机制。",
        ru: "Подробности формулы Миффлина — Сан-Жеора, расчёта порций и сохранения в личном кабинете."
    },
    "Nutrition & Timer Specs • Equations & Storage": { zh: "营养与计时器规范 • 公式与存储", ru: "Спецификация • Формулы и хранение" },
    "Macro Equations, Food Portions &": { zh: "宏量公式、食物分量与", ru: "Формулы БЖУ, порции и" },
    "Dashboard Sync Specs": { zh: "个人中心同步规范", ru: "синхронизация с кабинетом" },
    "Detailed look at the Mifflin-St Jeor calorie equations, everyday food portion conversions, and browser storage behind FitLife’s fitness utilities.": {
        zh: "详细解析 FitLife 健身工具背后的 Mifflin-St Jeor 热量公式、日常食物换算比例及浏览器存储逻辑。",
        ru: "Подробный обзор формулы калорийности, конвертации продуктов и хранения данных в браузере."
    },
    "Equations & Persistence": { zh: "计算公式与持久化", ru: "Формулы и сохранение" },
    "Calculation Formulas & Data Persistence": { zh: "计算公式与数据持久化逻辑", ru: "Формулы расчёта и сохранение данных" },
    "Exact logic powering": { zh: "驱动", ru: "Логика работы функций" },
    "BMR & TDEE:": { zh: "基础代谢与总消耗：", ru: "BMR и TDEE:" },
    "Uses the Mifflin-St Jeor equation multiplied by activity factor (1.2 to 1.725), adjusted by -400 kcal (Fat Loss) or +300 kcal (Muscle Gain).": {
        zh: "采用 Mifflin-St Jeor 公式乘以活动系数（1.2 至 1.725），并按减脂（-400 kcal）或增肌（+300 kcal）自动调整。",
        ru: "Формула Миффлина — Сан-Жеора с коэффициентом активности (1.2–1.725) и поправкой -400 или +300 ккал."
    },
    "Macro Split & Food Equivalents:": { zh: "营养配比与食物换算：", ru: "Баланс БЖУ и эквиваленты:" },
    "Protein is set at 1.8 g/kg (converted to chicken breast grams), healthy fats at 25% of calories, and remaining calories to carbs (converted to cooked rice grams).": {
        zh: "蛋白质按 1.8 g/kg 计算（换算为鸡胸肉克数），健康脂肪占总热量 25%，其余热量分配给碳水（换算为熟米饭克数）。",
        ru: "Белок — 1.8 г/кг (в пересчёте на куриную грудку), жиры — 25% калорий, остальное — углеводы (в пересчёте на рис)."
    },
    "Dashboard Sync:": { zh: "个人中心同步：", ru: "Синхронизация с кабинетом:" },
    "Clicking": { zh: "点击", ru: "Нажатие" },
    "writes JSON to": { zh: "会将 JSON 数据写入", ru: "записывает JSON в" },
    "so My Dashboard renders your target automatically.": { zh: "，从而在个人中心自动展示您的营养目标。", ru: ", чтобы личный кабинет автоматически отобразил цель." },
    "Web Audio Countdown:": { zh: "Web Audio 倒计时音：", ru: "Звуковой отсчёт Web Audio:" },
    "Synthesizes 660 Hz countdown beeps in the final 3 seconds and 980 Hz / 523 Hz phase transition tones.": {
        zh: "在最后 3 秒合成 660 Hz 提示音，并在训练/休息切换时发出 980 Hz / 523 Hz 提示音。",
        ru: "Генерирует сигналы 660 Гц в последние 3 секунды и тоны 980 / 523 Гц при смене фазы."
    },

    "Fitness Tools & Prep • Pre-Class Readiness Guide": { zh: "健身工具与准备 • 课前准备指南", ru: "Инструменты и подготовка • Готовность к занятию" },
    "Gym Entry Prep Guide": { zh: "健身房入场准备指南", ru: "Руководство по подготовке к залу" },
    "Organize pre-workout readiness across Booking, Entry, Gear, and Nutrition checkpoints so you never arrive without a confirmed seat or QR pass.": {
        zh: "围绕预约、入场、装备与营养四大检查点梳理课前准备，避免遗漏预约或入场二维码。",
        ru: "Организуйте подготовку по 4 категориям: запись, вход, экипировка и питание."
    },
    "Readiness Categories": { zh: "准备类别", ru: "Категории подготовки" },
    "4 Preparation Categories (8 Items)": { zh: "4 大准备类别（共 8 项）", ru: "4 категории подготовки (8 пунктов)" },
    "Designed so members never arrive without a confirmed seat, QR pass, or studio gear:": {
        zh: "帮助会员在出发前确认席位、入场码与训练装备：",
        ru: "Чтобы вы никогда не забыли бронь, QR-пропуск или экипировку:"
    },
    "Booking (2 items):": { zh: "预约确认（2 项）：", ru: "Запись (2 пункта):" },
    "Reserve seat in advance and verify class time on My Dashboard.": { zh: "提前预约课程席位并在个人中心核对开课时间。", ru: "Заранее забронируйте место и проверьте время в кабинете." },
    "Entry (2 items):": { zh: "入场核验（2 项）：", ru: "Вход (2 пункта):" },
    "Load Smart QR Code Gym Access pass and arrive 10 minutes early.": { zh: "打开智能二维码入场通行证并提前 10 分钟到馆。", ru: "Откройте QR-пропуск и приходите за 10 минут до начала." },
    "Gear & Nutrition (4 items):": { zh: "装备与营养（4 项）：", ru: "Экипировка и питание (4 пункта):" },
    "Indoor shoes/towel, water bottle, yoga mat/grip socks, and daily macro check.": { zh: "室内运动鞋与毛巾、水壶、瑜伽垫/防滑袜以及每日宏量目标核查。", ru: "Сменная обувь и полотенце, бутылка воды, коврик/носки и проверка КБЖУ." },
    "Item-by-Item Specification": { zh: "逐项明细规范", ru: "Детальная спецификация" },
    "Full 8-Item Verification & Reset Rules": { zh: "8 项完整核验与重置规则", ru: "Правила проверки и сброса всех 8 пунктов" },
    "Review every individual checklist item, automatic strikethrough state persistence, and one-click reset behavior.": {
        zh: "查看全部 8 个准备条目的具体内容、自动划线持久化保存以及一键重置逻辑。",
        ru: "Изучите каждый из 8 пунктов, сохранение статуса зачёркивания и сброс в один клик."
    },
    "Checklist Specification • All 8 Checkpoints": { zh: "准备清单规范 • 全部 8 项检查点", ru: "Спецификация чек-листа • Все 8 пунктов" },
    "Complete 8-Item": { zh: "完整 8 项", ru: "Полный разбор 8 пунктов" },
    "Pre-Class Checklist Breakdown": { zh: "课前准备清单明细", ru: "чек-листа перед занятием" },
    "Item-by-item breakdown of all 8 preparation checkpoints and how interactive progress tracking persists on": {
        zh: "逐条解析全部 8 项课前检查点，以及交互进度如何保存在",
        ru: "Пошаговый разбор всех 8 пунктов подготовки и сохранение прогресса на странице"
    },
    "All 8 Checkpoints & Interactive State Behavior": { zh: "全部 8 项检查点与交互状态机制", ru: "Все 8 пунктов и интерактивное сохранение" },
    "Checking any row applies strikethrough styling, updates the completion percentage bar, and saves to": {
        zh: "勾选任意条目均会自动添加删除线、更新完成百分比进度条并保存至",
        ru: "Отметка любого пункта зачёркивает текст, обновляет шкалу прогресса и сохраняется в"
    },
    "Items 1–2 (Booking):": { zh: "第 1–2 项（预约）：", ru: "Пункты 1–2 (Запись):" },
    "Reserve class seat on Book Class; confirm booking status and start time in My Dashboard.": {
        zh: "在“在线约课”页预约席位；在“个人中心”确认预约状态与开课时间。",
        ru: "Забронируйте место на странице записи; проверьте статус и время в кабинете."
    },
    "Items 3 & 8 (Entry):": { zh: "第 3 与第 8 项（入场）：", ru: "Пункты 3 и 8 (Вход):" },
    "Open Smart QR Code Gym Access pass on phone; arrive 10 minutes early for check-in and warm-up.": {
        zh: "在手机端打开智能二维码入场通行证；提前 10 分钟到馆签到并热身。",
        ru: "Откройте QR-пропуск на телефоне; приходите за 10 минут для входа и разминки."
    },
    "Items 4–6 (Gear):": { zh: "第 4–6 项（装备）：", ru: "Пункты 4–6 (Экипировка):" },
    "Pack clean indoor shoes and towel, reusable water bottle, and yoga mat or non-slip grip socks.": {
        zh: "备好干净室内运动鞋与毛巾、可重复使用水壶，以及瑜伽垫或防滑袜。",
        ru: "Возьмите чистую сменную обувь и полотенце, бутылку воды и коврик или носки."
    },
    "Item 7 (Nutrition):": { zh: "第 7 项（营养）：", ru: "Пункт 7 (Питание):" },
    "Review daily calorie and macro target before or after training; use": {
        zh: "在训练前后核对每日热量与宏量目标；下次训练前可使用",
        ru: "Проверьте суточную норму калорий и БЖУ до или после тренировки; используйте"
    },
    "before your next session.": { zh: "清空状态。", ru: "перед следующей тренировкой." },

    // 8. Dashboard Page (dashboard.html)
    "FitLife Gym Member Portal": { zh: "FitLife 会员门户中心", ru: "Портал участника FitLife Gym" },
    "FitLife Member Dashboard &": { zh: "FitLife 会员中心与", ru: "Личный кабинет FitLife и" },
    "Manage your active": { zh: "管理您的有效", ru: "Управляйте вашим" },
    "schedule, check your saved": { zh: "预约日程，查看已保存的", ru: ", проверяйте сохранённую" },
    "daily macro nutrition target": { zh: "每日宏量营养目标", ru: "суточную норму КБЖУ" },
    ", and scan your digital pass for contactless entry.": { zh: "，并出示数字二维码通行证实现无接触入场。", ru: "и сканируйте цифровой пропуск для входа." },
    "Membership Status:": { zh: "会员状态：", ru: "Статус абонемента:" },
    "Active": { zh: "有效（Active）", ru: "Активен" },
    "Gym Booking History": { zh: "课程预约记录", ru: "История бронирований" },
    "My Upcoming Gym Bookings": { zh: "我的近期课程预约", ru: "Мои предстоящие занятия" },
    "No upcoming classes.": { zh: "暂无已预约课程。", ru: "Нет предстоящих занятий." },
    "Book a fitness class now →": { zh: "立即前往预约课程 →", ru: "Записаться на занятие →" },
    "Saved Nutrition Plan": { zh: "已保存营养计划", ru: "Сохранённый план питания" },
    "My Daily Macro Target": { zh: "我的每日宏量目标", ru: "Моя суточная цель по КБЖУ" },
    "No macro plan saved yet. Use our free calculator to generate and save your daily protein, carb, and calorie targets.": {
        zh: "暂未保存宏量营养计划。使用免费计算器生成并保存您的每日蛋白质、碳水与热量目标。",
        ru: "План КБЖУ ещё не сохранён. Используйте бесплатный калькулятор, чтобы рассчитать и сохранить цели."
    },
    "Open Macro Calculator →": { zh: "打开宏量计算器 →", ru: "Открыть калькулятор БЖУ →" },
    "Contactless Turnstile Pass": { zh: "无接触闸机通行证", ru: "Бесконтактный пропуск" },
    "Scan this": { zh: "在 FitLife 健身房闸机处扫描此", ru: "Отсканируйте этот" },
    "pass at the FitLife Gym turnstile for instant entry.": { zh: "即可快速通行入场。", ru: "на турникете FitLife Gym для мгновенного входа." }
};

const PLACEHOLDER_DICT = {
    "e.g., Alex Chen": { zh: "例如：周小维然 / Alex Chen", ru: "например, Алексей Иванов" },
    "Write your feedback, trainer question, or suggestion...": {
        zh: "请输入您的反馈建议、私教咨询问题或功能意见...",
        ru: "Напишите ваш отзыв, вопрос тренеру или предложение..."
    }
};

const TITLE_DICT = {
    "FitLife Gym | Online Fitness Class Booking, Macro Calculator & Cloud Platform": {
        zh: "FitLife 健身平台 | 在线课程预约、宏量计算器与云端健身系统",
        ru: "FitLife Gym | Онлайн-запись на занятия, калькулятор БЖУ и облачная платформа"
    },
    "Book Fitness Classes Online | Yoga, HIIT & Pilates - FitLife": {
        zh: "在线预约健身课程 | 瑜伽、HIIT 与普拉提 - FitLife",
        ru: "Онлайн-запись на тренировки | Йога, HIIT и пилатес - FitLife"
    },
    "Free Fitness Tools | Calorie & Macro Calculator & HIIT Timer - FitLife": {
        zh: "免费健身工具 | 热量宏量计算器与 HIIT 间歇计时器 - FitLife",
        ru: "Бесплатные фитнес-инструменты | Калькулятор КБЖУ и таймер HIIT - FitLife"
    },
    "FAQ & Feedback Page | Class Booking, QR Pass, Trainers & Counters - FitLife": {
        zh: "问答与反馈页面 | 课程预约、二维码入场、私教与计数器 - FitLife",
        ru: "FAQ и отзывы | Запись, QR-пропуск, тренеры и счётчики - FitLife"
    },
    "Workout & Gym Entry Checklist (8 Items) | FitLife": {
        zh: "训练与入场准备清单（8 项）| FitLife",
        ru: "Чек-лист тренировки и входа в зал (8 пунктов) | FitLife"
    },
    "FitLife Fitness Guides | Online Class Booking & Workout Prep Hub": {
        zh: "FitLife 健身指南 | 在线约课与训练准备主题中心",
        ru: "Руководства FitLife | Онлайн-запись и подготовка к тренировкам"
    },
    "Member Dashboard, Saved Macro Plan & QR Gym Pass | FitLife Fitness": {
        zh: "会员个人中心、已存宏量计划与二维码通行证 | FitLife",
        ru: "Личный кабинет, план КБЖУ и QR-пропуск | FitLife"
    },
    "HIIT Class Filtering & Online Booking Guide | FitLife": {
        zh: "HIIT 课程筛选与在线预约指南 | FitLife",
        ru: "Фильтрация HIIT и руководство по записи | FitLife"
    },
    "HIIT Seat Reservation & QR Check-In Rules | FitLife": {
        zh: "HIIT 席位预约与二维码核销规则 | FitLife",
        ru: "Бронирование HIIT и правила QR-входа | FitLife"
    },
    "Yoga & Pilates Weekly Class Filtering Guide | FitLife": {
        zh: "瑜伽与普拉提每周课程筛选指南 | FitLife",
        ru: "Руководство по выбору йоги и пилатеса | FitLife"
    },
    "Weekly Yoga & Pilates Rotation & Studio Etiquette | FitLife": {
        zh: "每周瑜伽与普拉提排课搭配及场馆礼仪 | FitLife",
        ru: "Недельный план йоги и пилатеса и этикет студии | FitLife"
    },
    "Daily Macro Calculator & Interval Timer Guide | FitLife": {
        zh: "每日宏量计算器与间歇计时器指南 | FitLife",
        ru: "Руководство по калькулятору КБЖУ и таймеру | FitLife"
    },
    "Macro Formulas, Food Portions & Dashboard Sync | FitLife": {
        zh: "宏量公式、食物分量与个人中心同步 | FitLife",
        ru: "Формулы БЖУ, порции и синхронизация с кабинетом | FitLife"
    },
    "8-Item Workout & Gym Entry Preparation Guide | FitLife": {
        zh: "8 项训练与健身房入场准备指南 | FitLife",
        ru: "Руководство по 8 пунктам подготовки к залу | FitLife"
    },
    "Complete 8-Item Pre-Class Checklist Breakdown | FitLife": {
        zh: "完整 8 项课前准备清单明细 | FitLife",
        ru: "Полный разбор 8 пунктов чек-листа | FitLife"
    }
};

const REGION_CONFIGS = {
    global: {
        code: 'global',
        flag: '🌐',
        name: { en: 'Global / Default', zh: '全球默认（Global）', ru: 'Глобальный (по умолчанию)' },
        groupLabel: { en: 'Default Region Group', zh: '默认地区分组', ru: 'Базовая региональная группа' },
        notice: {
            en: 'Global Default: Showing standard full class timetable, macro guidance, and studio options.',
            zh: '全球默认视图：展示完整团课课表、标准宏量营养换算与全部场馆功能。',
            ru: 'Глобальный режим: отображается полное расписание занятий, расчёт КБЖУ и все сервисы.'
        },
        heroTitleHtml: {
            en: 'FitLife Gym: <span class="kw-hero">Online Fitness Class Booking</span> &amp; Free Workout Tools',
            zh: 'FitLife 健身房：<span class="kw-hero">在线健身课程预约</span> 与免费训练工具',
            ru: 'FitLife Gym: <span class="kw-hero">Онлайн-запись на занятия</span> и фитнес-инструменты'
        },
        heroSubHtml: {
            en: 'Book live <strong class="kw-hero-inline">fitness classes</strong>—including <strong class="kw-hero-inline">morning yoga</strong>, <strong class="kw-hero-inline">HIIT workout</strong>, and <strong class="kw-hero-inline">pilates class</strong>—or use our free <strong class="kw-hero-inline">calorie &amp; macro calculator</strong> and <strong class="kw-hero-inline">HIIT interval timer</strong>.',
            zh: '实时预约热门 <strong class="kw-hero-inline">健身团课</strong>（包括 <strong class="kw-hero-inline">晨间瑜伽</strong>、<strong class="kw-hero-inline">HIIT 高强度训练</strong> 与 <strong class="kw-hero-inline">核心普拉提</strong>），或免费使用 <strong class="kw-hero-inline">热量与宏量计算器</strong> 和 <strong class="kw-hero-inline">HIIT 间歇计时器</strong>。',
            ru: 'Бронируйте <strong class="kw-hero-inline">фитнес-занятия</strong> (<strong class="kw-hero-inline">утренняя йога</strong>, <strong class="kw-hero-inline">HIIT</strong>, <strong class="kw-hero-inline">пилатес</strong>) или используйте бесплатный <strong class="kw-hero-inline">калькулятор КБЖУ</strong> и <strong class="kw-hero-inline">таймер интервалов HIIT</strong>.'
        },
        hiddenClassCategories: [],
        unitLabel: { en: 'Metric (kg / cm / kcal)', zh: '公制单位 (kg / cm / kcal)', ru: 'Метрическая система (кг / см / ккал)' },
        promoNote: {
            en: 'Standard Global timetable & nutrition guidance active.',
            zh: '当前启用全球标准课表与营养指导规则。',
            ru: 'Активно стандартное глобальное расписание и рекомендации по питанию.'
        }
    },
    india: {
        code: 'india',
        flag: '🇮🇳',
        name: { en: 'India (Single Country)', zh: '印度（单国家规则）', ru: 'Индия (правило одной страны)' },
        groupLabel: { en: 'India Single-Country Rule', zh: '印度单国家本地化规则', ru: 'Локализация для Индии' },
        notice: {
            en: 'India Localized View: Headline adapted for India members, vegetarian protein swaps highlighted, and regional banner active.',
            zh: '印度本地化视图：已切换印度专属标语，突出素食蛋白替代（Paneer/扁豆）与瑜伽/普拉提课程建议。',
            ru: 'Локализация для Индии: адаптирован заголовок, добавлены вегетарианские источники белка (панир, дал).'
        },
        heroTitleHtml: {
            en: 'FitLife India: <span class="kw-hero">Morning Yoga, Pilates &amp; Class Booking</span>',
            zh: 'FitLife 印度专区：<span class="kw-hero">晨间瑜伽、普拉提与在线约课</span>',
            ru: 'FitLife Индия: <span class="kw-hero">Утренняя йога, пилатес и онлайн-запись</span>'
        },
        heroSubHtml: {
            en: 'Tailored for <strong class="kw-hero-inline">India</strong> members: reserve <strong class="kw-hero-inline">morning yoga</strong> and <strong class="kw-hero-inline">pilates class</strong> sessions, plan <strong class="kw-hero-inline">vegetarian-friendly macro targets</strong> (paneer, dal, tofu), and check in with <strong class="kw-hero-inline">QR gym access</strong>.',
            zh: '专为 <strong class="kw-hero-inline">印度</strong> 会员定制：在线预约 <strong class="kw-hero-inline">晨间瑜伽</strong> 与 <strong class="kw-hero-inline">普拉提</strong>，规划 <strong class="kw-hero-inline">素食友好型宏量目标</strong>（Paneer 奶酪、扁豆、豆腐），支持 <strong class="kw-hero-inline">智能二维码入场</strong>。',
            ru: 'Специально для участников из <strong class="kw-hero-inline">Индии</strong>: запись на <strong class="kw-hero-inline">утреннюю йогу</strong> и <strong class="kw-hero-inline">пилатес</strong>, расчёт <strong class="kw-hero-inline">вегетарианского КБЖУ</strong> (панир, дал, тофу) и <strong class="kw-hero-inline">QR-вход</strong>.'
        },
        hiddenClassCategories: [],
        unitLabel: { en: 'Metric + Veg Macro Guide (g / kcal)', zh: '公制 + 素食蛋白指南 (g / kcal)', ru: 'Метрика + вег-гид БЖУ (г / ккал)' },
        promoNote: {
            en: 'India Single-Country Rule: Vegetarian protein equivalents & yoga/pilates focus enabled.',
            zh: '印度单国家规则已生效：已启用素食蛋白等效换算与瑜伽/普拉提重点推荐。',
            ru: 'Правило для Индии: включены вегетарианские эквиваленты белка и акцент на йогу и пилатес.'
        }
    },
    eu_group: {
        code: 'eu_group',
        flag: '🇪🇺',
        name: { en: 'EU & UK Group (Multi-Country)', zh: '欧盟与英国（多国家分组）', ru: 'ЕС и Великобритания (группа стран)' },
        groupLabel: { en: 'EU & UK Multi-Country Group', zh: '欧盟与英国多国家分组规则', ru: 'Группа стран ЕС и Великобритании' },
        notice: {
            en: 'EU & UK Group View: European studio schedule & privacy-first local storage banner active across pages.',
            zh: '欧盟与英国分组视图：已启用欧洲场馆排课规则与隐私优先的本地浏览器存储提示。',
            ru: 'Режим ЕС и Великобритании: активны европейские стандарты расписания и локального хранения данных.'
        },
        heroTitleHtml: {
            en: 'FitLife EU &amp; UK: <span class="kw-hero">Smart Studio Booking &amp; Workout Tools</span>',
            zh: 'FitLife 欧盟与英国专区：<span class="kw-hero">智能场馆约课与训练工具</span>',
            ru: 'FitLife ЕС и Великобритания: <span class="kw-hero">Умная запись и фитнес-утилиты</span>'
        },
        heroSubHtml: {
            en: 'Built for the <strong class="kw-hero-inline">EU &amp; UK country group</strong>: book <strong class="kw-hero-inline">fitness classes</strong>, track <strong class="kw-hero-inline">HIIT &amp; rest intervals</strong>, and store preferences locally in your browser.',
            zh: '面向 <strong class="kw-hero-inline">欧盟与英国国家分组</strong> 打造：便捷预约 <strong class="kw-hero-inline">健身团课</strong>，精准控制 <strong class="kw-hero-inline">HIIT 与休息间歇</strong>，并在本地浏览器安全保存偏好。',
            ru: 'Создано для <strong class="kw-hero-inline">группы стран ЕС и Великобритании</strong>: бронируйте <strong class="kw-hero-inline">занятия</strong>, отслеживайте <strong class="kw-hero-inline">интервалы HIIT</strong> и храните настройки локально.'
        },
        hiddenClassCategories: [],
        unitLabel: { en: 'EU Metric Standard (kg / cm / kcal)', zh: '欧洲公制标准 (kg / cm / kcal)', ru: 'Европейский стандарт (кг / см / ккал)' },
        promoNote: {
            en: 'EU & UK Multi-Country Rule: Local-only browser storage & metric standards highlighted.',
            zh: '欧盟与英国国家分组规则已生效：突出本地浏览器隐私存储与公制单位标准。',
            ru: 'Правило группы ЕС и Великобритании: локальное хранение в браузере и метрические единицы.'
        }
    },
    apac_group: {
        code: 'apac_group',
        flag: '🌏',
        name: { en: 'APAC Group (Multi-Country)', zh: '亚太地区（多国家分组）', ru: 'АТР (группа стран)' },
        groupLabel: { en: 'APAC Multi-Country Group', zh: '亚太地区多国家分组规则', ru: 'Группа стран Азиатско-Тихоокеанского региона' },
        notice: {
            en: 'APAC Group View: Evening HIIT Extreme hidden by country-group schedule rule; morning & core sessions prioritized.',
            zh: '亚太分组视图：已按国家分组规则隐藏晚间 HIIT Extreme 课程，优先展示晨间瑜伽与核心普拉提。',
            ru: 'Режим АТР: вечерняя тренировка HIIT Extreme скрыта правилом группы стран; приоритет утренним занятиям.'
        },
        heroTitleHtml: {
            en: 'FitLife APAC: <span class="kw-hero">Morning &amp; Midday Fitness Classes</span>',
            zh: 'FitLife 亚太专区：<span class="kw-hero">晨间与日间精选健身课程</span>',
            ru: 'FitLife АТР: <span class="kw-hero">Утренние и дневные фитнес-занятия</span>'
        },
        heroSubHtml: {
            en: 'Localized for <strong class="kw-hero-inline">APAC countries</strong>: <strong class="kw-hero-inline">Morning Yoga (08:00 AM)</strong> and <strong class="kw-hero-inline">Core Pilates (10:00 AM)</strong> highlighted while evening <strong class="kw-hero-inline">HIIT Extreme</strong> is filtered out.',
            zh: '专为 <strong class="kw-hero-inline">亚太国家分组</strong> 本地化：重点展示 <strong class="kw-hero-inline">晨间瑜伽 (08:00)</strong> 与 <strong class="kw-hero-inline">核心普拉提 (10:00)</strong>，晚间 <strong class="kw-hero-inline">HIIT Extreme</strong> 已按分组规则过滤隐藏。',
            ru: 'Локализация для <strong class="kw-hero-inline">стран АТР</strong>: приоритет <strong class="kw-hero-inline">утренней йоге (08:00)</strong> и <strong class="kw-hero-inline">пилатесу (10:00)</strong>, вечерний <strong class="kw-hero-inline">HIIT Extreme</strong> скрыт.'
        },
        hiddenClassCategories: ['hiit'],
        unitLabel: { en: 'APAC Daylight Schedule Mode', zh: '亚太日间排课模式', ru: 'Дневное расписание АТР' },
        promoNote: {
            en: 'APAC Multi-Country Rule: Evening HIIT Extreme hidden; morning/midday slots emphasized.',
            zh: '亚太国家分组规则已生效：晚间 HIIT Extreme 已隐藏，优先展示日间时段课程。',
            ru: 'Правило группы АТР: вечерний HIIT Extreme скрыт; акцент на утренние и дневные слоты.'
        }
    }
};

const DYNAMIC_I18N = {
    en: {
        trainerLabel: 'Trainer:',
        seatsLabel: 'Seats:',
        reserveBtn: 'Reserve Seat',
        soldOutBtn: 'Sold Out',
        noSessions: 'No sessions available under this filter for the selected country/region group.',
        classes: {
            c1: { name: 'Morning Yoga', time: '08:00 AM', trainer: 'Alice (Certified Yoga Trainer)' },
            c2: { name: 'HIIT Extreme', time: '06:00 PM', trainer: 'Bob (Personal Trainer)' },
            c3: { name: 'Core Pilates', time: '10:00 AM', trainer: 'Charlie (Pilates Specialist)' }
        },
        checklist: {
            c8_1: { text: 'Reserve your class seat in advance on the Book Class page', cat: 'Booking' },
            c8_2: { text: 'Confirm your booking status and class time in My Dashboard', cat: 'Booking' },
            c8_3: { text: 'Open your Smart QR Code Gym Access pass on your phone', cat: 'Entry' },
            c8_4: { text: 'Pack clean indoor training shoes and a workout towel', cat: 'Gear' },
            c8_5: { text: 'Bring a reusable water bottle for hydration', cat: 'Gear' },
            c8_6: { text: 'Pack yoga mat or non-slip grip socks if attending Yoga/Pilates', cat: 'Gear' },
            c8_7: { text: 'Check your daily calorie & macro target before or after training', cat: 'Nutrition' },
            c8_8: { text: 'Arrive 10 minutes early for check-in and warm-up', cat: 'Entry' }
        },
        completedFmt: (d, t, p) => `${d} / ${t} Completed (${p}%)`,
        noFeedback: 'No feedback submitted yet.',
        savedListMsg: '✓ Saved to list & localStorage.',
        savedMacroMsg: '✓ Saved! View it anytime on My Dashboard.',
        macroGoalLabel: 'Goal:',
        kcalDay: 'kcal/day',
        dayUnit: 'g / day',
        lastUpdated: 'Last updated:',
        recalcLink: 'Recalculate →',
        confirmedBadge: 'Confirmed',
        activeRulePrefix: 'Active Localization Rule',
        ipReady: 'Geo-IP Ready',
        ipDetecting: 'Detecting IP country...',
        ipUnavailable: 'Auto IP Unavailable • Manual Select Ready',
        ipAutoPrefix: 'Auto IP:',
        timerStart: 'Start Workout',
        timerResume: 'Resume',
        timerRunning: 'Running...',
        timerReadyTitle: (title) => `READY • ${title.toUpperCase()}`,
        timerReadyMeta: (r, w, rest) => `Round 1 of ${r} • Work ${w}s / Rest ${rest}s`,
        timerWorkTitle: '🔥 WORK INTERVAL • PUSH HARD!',
        timerWorkMeta: (c, r) => `Round ${c} of ${r}`,
        timerRestTitle: '💧 REST & RECOVER • BREATHE',
        timerRestMeta: (n, r) => `Next: Round ${n} of ${r}`,
        timerDoneTitle: '🏆 WORKOUT COMPLETE!',
        timerDoneMeta: (r, title) => `Completed all ${r} rounds (${title})`
    },
    zh: {
        trainerLabel: '教练：',
        seatsLabel: '剩余名额：',
        reserveBtn: '立即预约',
        soldOutBtn: '已满座',
        noSessions: '当前所选国家/分组规则下暂无此筛选类别的课程。',
        classes: {
            c1: { name: '晨间瑜伽（Morning Yoga）', time: '08:00 AM（上午）', trainer: 'Alice（认证瑜伽导师）' },
            c2: { name: 'HIIT 极限燃脂（HIIT Extreme）', time: '06:00 PM（傍晚）', trainer: 'Bob（私人教练）' },
            c3: { name: '核心普拉提（Core Pilates）', time: '10:00 AM（上午）', trainer: 'Charlie（普拉提专家）' }
        },
        checklist: {
            c8_1: { text: '提前在“在线约课”页面预约课程席位', cat: '预约' },
            c8_2: { text: '在“个人中心”核对预约状态与开课时间', cat: '预约' },
            c8_3: { text: '在手机端打开智能二维码入场通行证', cat: '入场' },
            c8_4: { text: '准备干净的室内运动鞋与训练毛巾', cat: '装备' },
            c8_5: { text: '携带可重复使用的运动水壶及时补水', cat: '装备' },
            c8_6: { text: '参加瑜伽或普拉提时携带瑜伽垫或防滑袜', cat: '装备' },
            c8_7: { text: '训练前后核对每日热量与宏量营养素目标', cat: '营养' },
            c8_8: { text: '提前 10 分钟到达场馆完成签到与热身', cat: '入场' }
        },
        completedFmt: (d, t, p) => `已完成 ${d} / ${t} 项 (${p}%)`,
        noFeedback: '暂未提交任何反馈。',
        savedListMsg: '✓ 已保存至下方列表与本地浏览器。',
        savedMacroMsg: '✓ 已保存！可随时在“个人中心”查看。',
        macroGoalLabel: '当前目标：',
        kcalDay: '千卡/天',
        dayUnit: '克 / 天',
        lastUpdated: '最近更新：',
        recalcLink: '重新计算 →',
        confirmedBadge: '已确认',
        activeRulePrefix: '当前生效本地化规则',
        ipReady: 'IP 定位就绪',
        ipDetecting: '正在自动识别访问者国家 IP...',
        ipUnavailable: '自动 IP 暂不可用 • 可手动切换',
        ipAutoPrefix: '自动识别 IP：',
        timerStart: '开始训练',
        timerResume: '继续训练',
        timerRunning: '计时中...',
        timerReadyTitle: (title) => `准备就绪 • ${title}`,
        timerReadyMeta: (r, w, rest) => `第 1 / ${r} 组 • 训练 ${w}秒 / 休息 ${rest}秒`,
        timerWorkTitle: '🔥 训练阶段 • 全力冲刺！',
        timerWorkMeta: (c, r) => `第 ${c} / ${r} 组`,
        timerRestTitle: '💧 休息恢复 • 调整呼吸',
        timerRestMeta: (n, r) => `下一组：第 ${n} / ${r} 组`,
        timerDoneTitle: '🏆 训练全部完成！',
        timerDoneMeta: (r, title) => `已完成全部 ${r} 组 (${title})`
    },
    ru: {
        trainerLabel: 'Тренер:',
        seatsLabel: 'Места:',
        reserveBtn: 'Забронировать место',
        soldOutBtn: 'Мест нет',
        noSessions: 'Для выбранного региона и фильтра нет доступных занятий.',
        classes: {
            c1: { name: 'Утренняя йога (Morning Yoga)', time: '08:00 AM', trainer: 'Алиса (сертифицированный тренер йоги)' },
            c2: { name: 'HIIT Экстрим (HIIT Extreme)', time: '06:00 PM', trainer: 'Боб (персональный тренер)' },
            c3: { name: 'Пилатес (Core Pilates)', time: '10:00 AM', trainer: 'Чарли (специалист по пилатесу)' }
        },
        checklist: {
            c8_1: { text: 'Заранее забронируйте место на странице «Запись»', cat: 'Запись' },
            c8_2: { text: 'Проверьте статус записи и время занятия в «Кабинете»', cat: 'Запись' },
            c8_3: { text: 'Откройте умный QR-пропуск в зал на телефоне', cat: 'Вход' },
            c8_4: { text: 'Возьмите чистую сменную обувь и полотенце', cat: 'Экипировка' },
            c8_5: { text: 'Возьмите бутылку воды для поддержания водного баланса', cat: 'Экипировка' },
            c8_6: { text: 'Возьмите коврик или нескользящие носки для йоги/пилатеса', cat: 'Экипировка' },
            c8_7: { text: 'Проверьте суточную норму калорий и БЖУ до или после занятия', cat: 'Питание' },
            c8_8: { text: 'Приходите за 10 минут до начала для входа и разминки', cat: 'Вход' }
        },
        completedFmt: (d, t, p) => `Выполнено ${d} из ${t} (${p}%)`,
        noFeedback: 'Отзывов пока нет.',
        savedListMsg: '✓ Сохранено в список и localStorage.',
        savedMacroMsg: '✓ Сохранено! Посмотреть можно в «Кабинете».',
        macroGoalLabel: 'Цель:',
        kcalDay: 'ккал/день',
        dayUnit: 'г / день',
        lastUpdated: 'Обновлено:',
        recalcLink: 'Пересчитать →',
        confirmedBadge: 'Подтверждено',
        activeRulePrefix: 'Активное правило локализации',
        ipReady: 'Geo-IP готов',
        ipDetecting: 'Определение страны по IP...',
        ipUnavailable: 'Авто-IP недоступен • Выберите вручную',
        ipAutoPrefix: 'Авто IP:',
        timerStart: 'Старт',
        timerResume: 'Продолжить',
        timerRunning: 'Идёт тренировка...',
        timerReadyTitle: (title) => `ГОТОВО • ${title.toUpperCase()}`,
        timerReadyMeta: (r, w, rest) => `Раунд 1 из ${r} • Работа ${w}с / Отдых ${rest}с`,
        timerWorkTitle: '🔥 РАБОЧИЙ ИНТЕРВАЛ • МАКСИМУМ УСИЛИЙ!',
        timerWorkMeta: (c, r) => `Раунд ${c} из ${r}`,
        timerRestTitle: '💧 ОТДЫХ И ВОССТАНОВЛЕНИЕ • ДЫШИТЕ',
        timerRestMeta: (n, r) => `Далее: Раунд ${n} из ${r}`,
        timerDoneTitle: '🏆 ТРЕНИРОВКА ЗАВЕРШЕНА!',
        timerDoneMeta: (r, title) => `Выполнены все ${r} раундов (${title})`
    }
};

const capturedTextNodes = [];
let nodesCaptured = false;

function captureOriginalTextNodes() {
    if (nodesCaptured) return;
    nodesCaptured = true;
    document.title_en = document.title;

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
            if (!node.parentElement) return NodeFilter.FILTER_REJECT;
            const tag = node.parentElement.tagName;
            if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT') return NodeFilter.FILTER_REJECT;
            if (node.parentElement.closest('#classList, #workoutChecklist, #feedbackList, #myBookingsList, #savedMacroSummary, #geoDetectedBadge, #geoNoticeText, #geoActiveRuleBox, #timerPhaseLabel, #timerRoundDisplay, #resCalories, #resBmr, #resProtein, #resChicken, #resCarbs, #resRice, #resFat, #resOlive, #resClassAdvice, #checklistProgressText')) {
                return NodeFilter.FILTER_REJECT;
            }
            const clean = node.nodeValue.replace(/\s+/g, ' ').trim();
            if (!clean) return NodeFilter.FILTER_REJECT;
            return NodeFilter.FILTER_ACCEPT;
        }
    });

    let cur;
    while ((cur = walker.nextNode())) {
        const leading = cur.nodeValue.match(/^\s*/)[0];
        const trailing = cur.nodeValue.match(/\s*$/)[0];
        const core = cur.nodeValue.replace(/\s+/g, ' ').trim();
        capturedTextNodes.push({ node: cur, leading, trailing, core });
    }

    document.querySelectorAll('input[placeholder], textarea[placeholder]').forEach(el => {
        el.setAttribute('data-en-placeholder', el.getAttribute('placeholder'));
    });
}

function getCurrentLang() {
    const saved = localStorage.getItem('fitlife_lang_v22');
    return (saved && ['en', 'zh', 'ru'].includes(saved)) ? saved : 'en';
}

function getCurrentRegionKey() {
    const saved = localStorage.getItem('fitlife_region_v22');
    return (saved && REGION_CONFIGS[saved]) ? saved : 'global';
}

function translateAllStaticNodes(lang) {
    captureOriginalTextNodes();
    document.documentElement.setAttribute('lang', lang);

    if (document.title_en) {
        if (lang === 'en') {
            document.title = document.title_en;
        } else if (TITLE_DICT[document.title_en] && TITLE_DICT[document.title_en][lang]) {
            document.title = TITLE_DICT[document.title_en][lang];
        }
    }

    capturedTextNodes.forEach(item => {
        if (lang === 'en') {
            item.node.nodeValue = item.leading + item.core + item.trailing;
        } else {
            const entry = PHRASE_DICT[item.core];
            if (entry && entry[lang]) {
                item.node.nodeValue = item.leading + entry[lang] + item.trailing;
            } else {
                item.node.nodeValue = item.leading + item.core + item.trailing;
            }
        }
    });

    document.querySelectorAll('[data-en-placeholder]').forEach(el => {
        const enPh = el.getAttribute('data-en-placeholder');
        if (lang === 'en') {
            el.setAttribute('placeholder', enPh);
        } else if (PLACEHOLDER_DICT[enPh] && PLACEHOLDER_DICT[enPh][lang]) {
            el.setAttribute('placeholder', PLACEHOLDER_DICT[enPh][lang]);
        }
    });

    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-lang') === lang);
    });
}

function applyRegionAndLanguage() {
    const lang = getCurrentLang();
    const regionKey = getCurrentRegionKey();
    const cfg = REGION_CONFIGS[regionKey];
    const dyn = DYNAMIC_I18N[lang];

    // 1. Translate all static HTML text nodes & placeholders
    translateAllStaticNodes(lang);

    // 2. Sync region dropdown & Geo-IP bar in active language
    const selectEl = document.getElementById('geoRegionSelect');
    if (selectEl && selectEl.value !== regionKey) {
        selectEl.value = regionKey;
    }

    const badgeEl = document.getElementById('geoDetectedBadge');
    if (badgeEl) {
        badgeEl.textContent = `${cfg.flag} ${cfg.name[lang]} • ${cfg.groupLabel[lang]}`;
    }

    const noticeEl = document.getElementById('geoNoticeText');
    if (noticeEl) {
        noticeEl.textContent = cfg.notice[lang];
    }

    // 3. Home Hero title & subtitle in active language + region
    const heroH1 = document.querySelector('.hero-content h1');
    if (heroH1) {
        heroH1.innerHTML = cfg.heroTitleHtml[lang];
    }
    const heroSub = document.querySelector('.hero-subtitle');
    if (heroSub) {
        heroSub.innerHTML = cfg.heroSubHtml[lang];
    }

    // 4. Active region callout box inside .page-banner
    const banner = document.querySelector('.container .page-banner');
    if (banner) {
        let box = document.getElementById('geoActiveRuleBox');
        if (!box) {
            box = document.createElement('div');
            box.id = 'geoActiveRuleBox';
            box.className = 'geo-rule-callout';
            banner.appendChild(box);
        }
        box.innerHTML = `<strong>${dyn.activeRulePrefix} (${cfg.flag} ${cfg.name[lang]}):</strong> ${cfg.promoNote[lang]} <span class="geo-pill-mini">${cfg.unitLabel[lang]}</span>`;
    }

    // 5. Re-render dynamic modules in active language & region
    if (document.getElementById('classList')) renderClasses(activeFilter);
    if (document.getElementById('workoutChecklist')) renderChecklist();
    if (document.getElementById('feedbackList')) renderFeedbackList();
    if (document.getElementById('myBookingsList') || document.getElementById('savedMacroSummary')) renderDashboardData();
    if (document.getElementById('macroGender')) calculateMacros();
    if (document.getElementById('timerClockDisplay')) updateTimerUI();
}

function setSiteLanguage(langKey, shouldPersist = true) {
    const key = ['en', 'zh', 'ru'].includes(langKey) ? langKey : 'en';
    if (shouldPersist) {
        localStorage.setItem('fitlife_lang_v22', key);
    }
    applyRegionAndLanguage();
}

function setRegionGroup(regionKey, shouldPersist = true) {
    const key = REGION_CONFIGS[regionKey] ? regionKey : 'global';
    if (shouldPersist) {
        localStorage.setItem('fitlife_region_v22', key);
    }
    applyRegionAndLanguage();
}

// Override renderClasses for trilingual + region visibility
renderClasses = function(filter = activeFilter) {
    const classList = document.getElementById('classList');
    if (!classList) return;

    activeFilter = filter;
    const lang = getCurrentLang();
    const dyn = DYNAMIC_I18N[lang];
    const regionKey = getCurrentRegionKey();
    const hiddenCats = (REGION_CONFIGS[regionKey] && REGION_CONFIGS[regionKey].hiddenClassCategories) || [];

    const filtered = classesData.filter(cls => {
        if (hiddenCats.includes(cls.category)) return false;
        return filter === 'all' ? true : cls.category === filter;
    });

    classList.innerHTML = '';
    if (filtered.length === 0) {
        classList.innerHTML = `<div class="card"><p class="small-text">${dyn.noSessions}</p></div>`;
        return;
    }

    filtered.forEach(cls => {
        const isFull = cls.available === 0;
        const localizedCls = dyn.classes[cls.id] || cls;
        const tagsHtml = cls.keywords
            .map(kw => {
                const trKw = (lang !== 'en' && PHRASE_DICT[kw] && PHRASE_DICT[kw][lang]) ? PHRASE_DICT[kw][lang] : kw;
                return `<span class="class-kw-tag">${trKw}</span>`;
            })
            .join('');

        classList.innerHTML += `
            <div class="class-card">
                <div>
                    <div class="class-kw-tags">${tagsHtml}</div>
                    <h3>${localizedCls.name}</h3>
                    <div class="meta">
                        <p>🕒 ${localizedCls.time}</p>
                        <p>👤 ${dyn.trainerLabel} ${localizedCls.trainer}</p>
                        <p>🎟️ ${dyn.seatsLabel} ${cls.available} / ${cls.capacity}</p>
                    </div>
                </div>
                <button class="btn" style="background-color: ${isFull ? '#95a5a6' : '#2ecc71'}"
                    ${isFull ? 'disabled' : ''}
                    onclick="bookClass('${cls.id}', '${cls.name}', '${cls.time}')">
                    ${isFull ? dyn.soldOutBtn : dyn.reserveBtn}
                </button>
            </div>
        `;
    });
};

// Override calculateMacros for trilingual food equivalents & class advice
const _baseCalculateMacros = calculateMacros;
calculateMacros = function() {
    const genderEl = document.getElementById('macroGender');
    if (!genderEl) return;
    _baseCalculateMacros();

    const lang = getCurrentLang();
    const regionKey = getCurrentRegionKey();
    const goal = document.getElementById('macroGoal').value;
    const protText = document.getElementById('resProtein')?.textContent || '122 g';
    const carbText = document.getElementById('resCarbs')?.textContent || '296 g';
    const fatText = document.getElementById('resFat')?.textContent || '62 g';
    const calText = document.getElementById('resCalories')?.textContent || '2,226 kcal';
    const bmrText = document.getElementById('resBmr')?.textContent || 'BMR: 1,619 kcal';

    const pG = parseInt(protText, 10) || 122;
    const cG = parseInt(carbText, 10) || 296;
    const fG = parseInt(fatText, 10) || 62;
    const chickenG = Math.round((pG / 20) * 100);
    const vegG = Math.round((pG / 18) * 100);
    const riceG = Math.round((cG / 26) * 100);
    const oliveTbsp = (fG / 14).toFixed(1);

    const chickenSub = document.getElementById('resChicken');
    const riceSub = document.getElementById('resRice');
    const oliveSub = document.getElementById('resOlive');
    const adviceEl = document.getElementById('resClassAdvice');

    if (lang === 'zh') {
        document.getElementById('resCalories').textContent = calText.replace('kcal', '千卡');
        document.getElementById('resBmr').textContent = bmrText.replace('BMR:', '基础代谢 BMR：').replace('kcal', '千卡');
        document.getElementById('resProtein').textContent = `${pG} 克`;
        document.getElementById('resCarbs').textContent = `${cG} 克`;
        document.getElementById('resFat').textContent = `${fG} 克`;
        if (chickenSub) {
            chickenSub.textContent = regionKey === 'india'
                ? `≈ ${vegG}g 奶酪/扁豆（素食）或 ${chickenG}g 鸡胸肉`
                : `≈ ${chickenG}g 鸡胸肉`;
        }
        if (riceSub) riceSub.textContent = `≈ ${riceG}g 熟米饭`;
        if (oliveSub) oliveSub.textContent = `≈ ${oliveTbsp} 汤匙橄榄油/坚果`;
        if (adviceEl) {
            if (regionKey === 'india') {
                adviceEl.innerHTML = '<strong>印度本地化建议：</strong>推荐搭配扁豆、Paneer 奶酪或豆腐蛋白，并预约晨间瑜伽（08:00）与核心普拉提（10:00）。';
            } else if (regionKey === 'apac_group') {
                adviceEl.innerHTML = '<strong>亚太分组建议：</strong>晚间 HIIT Extreme 已按地区规则隐藏，建议安排日间晨间瑜伽与核心普拉提。';
            } else if (goal === 'cut') {
                adviceEl.innerHTML = '<strong>推荐 FitLife 课程搭配：</strong>减脂期建议每周搭配 2 次 HIIT 燃脂课与 1 次核心普拉提。';
            } else if (goal === 'bulk') {
                adviceEl.innerHTML = '<strong>推荐 FitLife 课程搭配：</strong>增肌期建议每周搭配 2 次核心普拉提与 1 次晨间瑜伽放松。';
            } else {
                adviceEl.innerHTML = '<strong>推荐 FitLife 课程搭配：</strong>每周安排 2 次核心普拉提与 1 次晨间瑜伽，兼顾力量与柔韧。';
            }
        }
    } else if (lang === 'ru') {
        document.getElementById('resCalories').textContent = calText.replace('kcal', 'ккал');
        document.getElementById('resBmr').textContent = bmrText.replace('BMR:', 'BMR:').replace('kcal', 'ккал');
        document.getElementById('resProtein').textContent = `${pG} г`;
        document.getElementById('resCarbs').textContent = `${cG} г`;
        document.getElementById('resFat').textContent = `${fG} г`;
        if (chickenSub) {
            chickenSub.textContent = regionKey === 'india'
                ? `≈ ${vegG}г панира/чечевицы или ${chickenG}г курицы`
                : `≈ ${chickenG}г куриной грудки`;
        }
        if (riceSub) riceSub.textContent = `≈ ${riceG}г варёного риса`;
        if (oliveSub) oliveSub.textContent = `≈ ${oliveTbsp} ст. л. оливкового масла/орехов`;
        if (adviceEl) {
            if (regionKey === 'india') {
                adviceEl.innerHTML = '<strong>Рекомендация для Индии:</strong> Сочетайте белок из дала, панира или тофу с утренней йогой (08:00) и пилатесом (10:00).';
            } else if (regionKey === 'apac_group') {
                adviceEl.innerHTML = '<strong>Рекомендация для АТР:</strong> Вечерний HIIT скрыт правилом региона; выбирайте утреннюю йогу и дневной пилатес.';
            } else if (goal === 'cut') {
                adviceEl.innerHTML = '<strong>Рекомендуемые занятия FitLife:</strong> Для снижения веса сочетайте дефицит калорий с 2 занятиями HIIT и 1 пилатесом в неделю.';
            } else if (goal === 'bulk') {
                adviceEl.innerHTML = '<strong>Рекомендуемые занятия FitLife:</strong> Для набора массы добавьте 2 занятия пилатесом и 1 утреннюю йогу в неделю.';
            } else {
                adviceEl.innerHTML = '<strong>Рекомендуемые занятия FitLife:</strong> Сбалансируйте нагрузку: 2 занятия пилатесом и 1 утренняя йога в неделю.';
            }
        }
    } else {
        if (chickenSub && regionKey === 'india') {
            chickenSub.textContent = `≈ ${vegG}g paneer/dal (Veg) or ${chickenG}g chicken`;
        }
        if (adviceEl) {
            if (regionKey === 'india') {
                adviceEl.innerHTML = '<strong>India Localization Tip:</strong> Pair daily dal, paneer, or tofu protein goals with Morning Yoga (08:00 AM) and Core Pilates (10:00 AM).';
            } else if (regionKey === 'apac_group') {
                adviceEl.innerHTML = '<strong>APAC Group Tip:</strong> Focus on Morning Yoga and Core Pilates daytime sessions while evening HIIT Extreme is hidden by region rule.';
            } else if (regionKey === 'eu_group') {
                adviceEl.innerHTML = '<strong>EU &amp; UK Group Tip:</strong> All macro targets use metric kg/cm/kcal units and stay stored locally in your browser.';
            }
        }
    }
};

// Override updateTimerUI for trilingual timer phase labels
updateTimerUI = function() {
    const clockEl = document.getElementById('timerClockDisplay');
    const phaseEl = document.getElementById('timerPhaseLabel');
    const roundEl = document.getElementById('timerRoundDisplay');
    const barEl = document.getElementById('timerProgressBar');
    const panelEl = document.getElementById('timerPanel');
    if (!clockEl || !panelEl) return;

    const dyn = DYNAMIC_I18N[getCurrentLang()];
    clockEl.textContent = formatClock(timerState.remainingSec);
    panelEl.className = `timer-display-panel phase-${timerState.phase}`;

    if (timerState.phase === 'ready') {
        phaseEl.textContent = dyn.timerReadyTitle(timerState.presetTitle);
        roundEl.textContent = dyn.timerReadyMeta(timerState.totalRounds, timerState.workSec, timerState.restSec);
    } else if (timerState.phase === 'work') {
        phaseEl.textContent = dyn.timerWorkTitle;
        roundEl.textContent = dyn.timerWorkMeta(timerState.currentRound, timerState.totalRounds);
    } else if (timerState.phase === 'rest') {
        phaseEl.textContent = dyn.timerRestTitle;
        roundEl.textContent = dyn.timerRestMeta(timerState.currentRound + 1, timerState.totalRounds);
    } else if (timerState.phase === 'done') {
        phaseEl.textContent = dyn.timerDoneTitle;
        roundEl.textContent = dyn.timerDoneMeta(timerState.totalRounds, timerState.presetTitle);
    }

    const startBtn = document.getElementById('timerStartBtn');
    if (startBtn) {
        if (timerState.isRunning) startBtn.textContent = dyn.timerRunning;
        else startBtn.textContent = timerState.phase === 'ready' ? dyn.timerStart : dyn.timerResume;
    }

    const pct = timerState.phaseTotalSec > 0
        ? Math.max(0, Math.min(100, (timerState.remainingSec / timerState.phaseTotalSec) * 100))
        : 100;
    barEl.style.width = `${pct}%`;
};

// Override renderChecklist for trilingual 8 items
renderChecklist = function() {
    const listEl = document.getElementById('workoutChecklist');
    if (!listEl) return;

    const dyn = DYNAMIC_I18N[getCurrentLang()];
    const items = getChecklistItems();
    const doneCount = items.filter(i => i.done).length;
    const totalCount = items.length;
    const pct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

    const progText = document.getElementById('checklistProgressText');
    const progBar = document.getElementById('checklistProgressBar');
    if (progText) progText.textContent = dyn.completedFmt(doneCount, totalCount, pct);
    if (progBar) progBar.style.width = `${pct}%`;

    listEl.innerHTML = items.map(item => {
        const loc = dyn.checklist[item.id] || { text: item.text, cat: item.cat };
        return `
            <li class="checklist-row ${item.done ? 'done' : ''}">
                <label class="checklist-label-wrap">
                    <input type="checkbox" ${item.done ? 'checked' : ''} onchange="toggleChecklistItem('${item.id}')">
                    <span class="checklist-text">${escapeHtml(loc.text)}</span>
                </label>
                <span class="checklist-cat-badge">${escapeHtml(loc.cat)}</span>
            </li>
        `;
    }).join('');
};

// Override renderFeedbackList & submitFeedback for trilingual status
renderFeedbackList = function() {
    const listEl = document.getElementById('feedbackList');
    if (!listEl) return;
    const lang = getCurrentLang();
    const dyn = DYNAMIC_I18N[lang];
    const items = JSON.parse(localStorage.getItem('fitlife_feedback_items') || '[]');
    if (items.length === 0) {
        listEl.innerHTML = `<li class="small-text">${dyn.noFeedback}</li>`;
        return;
    }
    listEl.innerHTML = items.map(entry => {
        const trTopic = (lang !== 'en' && PHRASE_DICT[entry.topic] && PHRASE_DICT[entry.topic][lang])
            ? PHRASE_DICT[entry.topic][lang]
            : entry.topic;
        return `
            <li class="feedback-entry">
                <div><strong>${escapeHtml(entry.name)}</strong> • <span class="badge">${escapeHtml(trTopic)}</span> • <span>${'★'.repeat(entry.rating)}</span></div>
                <p class="small-text" style="margin-top:0.35rem;">${escapeHtml(entry.message)}</p>
            </li>
        `;
    }).join('');
};

submitFeedback = function(event) {
    event.preventDefault();
    const nameInput = document.getElementById('fbName');
    const topicInput = document.getElementById('fbTopic');
    const msgInput = document.getElementById('fbMessage');
    const statusEl = document.getElementById('feedbackStatus');
    if (!nameInput || !msgInput) return;

    const entry = {
        name: nameInput.value.trim(),
        topic: topicInput ? topicInput.value : 'Online Class Booking',
        rating: selectedFeedbackRating,
        message: msgInput.value.trim()
    };
    const items = JSON.parse(localStorage.getItem('fitlife_feedback_items') || '[]');
    items.unshift(entry);
    localStorage.setItem('fitlife_feedback_items', JSON.stringify(items.slice(0, 20)));

    msgInput.value = '';
    if (statusEl) statusEl.textContent = DYNAMIC_I18N[getCurrentLang()].savedListMsg;
    renderFeedbackList();
};

saveMacrosToDashboard = function() {
    if (!latestCalculatedMacros) calculateMacros();
    if (!latestCalculatedMacros) return;

    localStorage.setItem('fitlife_saved_macros', JSON.stringify(latestCalculatedMacros));
    const statusEl = document.getElementById('macroSaveStatus');
    if (statusEl) {
        statusEl.textContent = DYNAMIC_I18N[getCurrentLang()].savedMacroMsg;
    }
};

renderDashboardData = function() {
    const lang = getCurrentLang();
    const dyn = DYNAMIC_I18N[lang];
    const bookingsList = document.getElementById('myBookingsList');
    if (bookingsList) {
        const bookings = JSON.parse(localStorage.getItem('fitlife_bookings') || '[]');
        if (bookings.length > 0) {
            bookingsList.innerHTML = '';
            bookings.forEach(b => {
                const trName = (dyn.classes[b.id] && dyn.classes[b.id].name) || b.name;
                bookingsList.innerHTML += `<li><strong>${trName}</strong> - ${b.time} <span class="badge green">${dyn.confirmedBadge}</span></li>`;
            });
        }
    }

    const macroBox = document.getElementById('savedMacroSummary');
    if (macroBox) {
        const saved = JSON.parse(localStorage.getItem('fitlife_saved_macros') || 'null');
        if (saved) {
            const trGoal = (lang !== 'en' && PHRASE_DICT[saved.goalLabel] && PHRASE_DICT[saved.goalLabel][lang])
                ? PHRASE_DICT[saved.goalLabel][lang]
                : saved.goalLabel;
            const pLbl = (lang !== 'en' && PHRASE_DICT['Protein']) ? PHRASE_DICT['Protein'][lang] : 'Protein';
            const cLbl = (lang !== 'en' && PHRASE_DICT['Carbs']) ? PHRASE_DICT['Carbs'][lang] : 'Carbs';
            const fLbl = (lang !== 'en' && PHRASE_DICT['Healthy Fats']) ? PHRASE_DICT['Healthy Fats'][lang] : 'Healthy Fats';
            macroBox.innerHTML = `
                <p><strong>${dyn.macroGoalLabel}</strong> ${trGoal} <span class="badge green">${saved.targetCalories} ${dyn.kcalDay}</span></p>
                <ul class="saved-macro-list">
                    <li>🥩 <strong>${pLbl}:</strong> ${saved.proteinG} ${dyn.dayUnit}</li>
                    <li>🍚 <strong>${cLbl}:</strong> ${saved.carbsG} ${dyn.dayUnit}</li>
                    <li>🥑 <strong>${fLbl}:</strong> ${saved.fatG} ${dyn.dayUnit}</li>
                </ul>
                <p class="small-text">${dyn.lastUpdated} ${saved.updatedAt} • <a href="tools.html#macro-tool" class="inline-link">${dyn.recalcLink}</a></p>
            `;
        }
    }
};

function mapCountryCodeToRegion(cc) {
    const code = String(cc || '').trim().toUpperCase();
    const euSet = new Set(['DE','FR','IT','ES','NL','BE','AT','PL','SE','FI','DK','IE','PT','CZ','GR','HU','RO','BG','SK','SI','HR','EE','LV','LT','CY','LU','MT','GB']);
    const apacSet = new Set(['JP','KR','SG','AU','NZ','TH','VN','MY','ID','PH']);
    if (code === 'IN') return 'india';
    if (euSet.has(code)) return 'eu_group';
    if (apacSet.has(code)) return 'apac_group';
    return 'global';
}

async function fetchJsonWithTimeout(url, timeoutMs = 3500) {
    const controller = new AbortController();
    const tid = setTimeout(() => controller.abort(), timeoutMs);
    try {
        const resp = await fetch(url, { signal: controller.signal, cache: 'no-store' });
        clearTimeout(tid);
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        return await resp.json();
    } catch (err) {
        clearTimeout(tid);
        throw err;
    }
}

async function detectGeoIpRegion(forceAutoDetect = false) {
    const statusEl = document.getElementById('geoIpSource');
    const dyn = DYNAMIC_I18N[getCurrentLang()];
    const saved = localStorage.getItem('fitlife_region_v22');
    if (!forceAutoDetect && saved && REGION_CONFIGS[saved]) {
        applyRegionAndLanguage();
    }

    if (statusEl) statusEl.textContent = dyn.ipDetecting;

    const providers = [
        async () => {
            const d = await fetchJsonWithTimeout('https://ipapi.co/json/', 3500);
            return { ip: d.ip || '', cc: d.country_code || '', country: d.country_name || '' };
        },
        async () => {
            const d = await fetchJsonWithTimeout('https://ipwho.is/', 3500);
            if (d.success === false) throw new Error('ipwho.is failed');
            return { ip: d.ip || '', cc: d.country_code || '', country: d.country || '' };
        },
        async () => {
            const d = await fetchJsonWithTimeout('https://freeipapi.com/api/json/', 3500);
            return { ip: d.ipAddress || '', cc: d.countryCode || '', country: d.countryName || '' };
        }
    ];

    for (const runProvider of providers) {
        try {
            const loc = await runProvider();
            if (loc && loc.cc) {
                const mapped = mapCountryCodeToRegion(loc.cc);
                if (statusEl) {
                    const ipPart = loc.ip ? `${loc.ip} • ` : '';
                    const namePart = loc.country ? ` (${loc.country})` : '';
                    statusEl.textContent = `${DYNAMIC_I18N[getCurrentLang()].ipAutoPrefix} ${ipPart}${loc.cc.toUpperCase()}${namePart}`;
                }
                if (forceAutoDetect || !saved) {
                    localStorage.setItem('fitlife_region_v22', mapped);
                    applyRegionAndLanguage();
                }
                return;
            }
        } catch (e) {}
    }

    if (statusEl) statusEl.textContent = DYNAMIC_I18N[getCurrentLang()].ipUnavailable;
    if (!saved) applyRegionAndLanguage();
}

document.addEventListener('DOMContentLoaded', () => {
    applyRegionAndLanguage();
    detectGeoIpRegion(false);
});
