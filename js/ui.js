/**
 * BoardPulse — Modular View Renderers
 * Clean, accessible HTML generation with strict output escaping and zero static pills.
 */

import {
  buildGoogleCalendarUrl,
  calculateOverallReadiness,
  calculateReadinessScore,
  calculateStatsData,
  calculateStreak,
  calculateSubjectProgress,
  calendarDaysUntil,
  detectSmartWarnings,
  generateTodayPlan,
  getBacklogChapters,
  getCountdown,
  getDailyGreeting,
  getMonthCalendarMatrix,
  getNextUpcomingExam,
  parseLocalDateTime,
  sortExamsChronologically,
  toDateKey,
} from './logic.js';
import { getBoardLogoSvg } from './logos.js';

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatReadableDate(dateStr) {
  const dt = parseLocalDateTime(dateStr, '12:00');
  if (!dt) return dateStr || 'TBD';
  return dt.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(dateStr) {
  const dt = parseLocalDateTime(dateStr, '12:00');
  if (!dt) return dateStr || 'TBD';
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatReadableTime(timeStr = '10:30') {
  const [h = 10, m = 30] = timeStr.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return timeStr;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

export function formatMinutes(mins) {
  const total = Math.max(0, Number(mins) || 0);
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

function toneClass(tone) {
  if (tone === 'danger') return 'tone-danger';
  if (tone === 'warning') return 'tone-warning';
  if (tone === 'success') return 'tone-success';
  return 'tone-neutral';
}

function progressFillClass(tone) {
  if (tone === 'danger') return 'is-danger';
  if (tone === 'warning') return 'is-warning';
  if (tone === 'success') return 'is-success';
  return '';
}

const CHART_PALETTE = [
  '#4f46e5',
  '#0284c7',
  '#059669',
  '#d97706',
  '#db2777',
  '#7c3aed',
  '#0d9488',
  '#ea580c',
];

/**
 * Pure SVG donut/pie chart generator (zero external charting libraries).
 */
function renderDonutChartSvg(segments, centerValue, centerLabel, ariaLabel) {
  const size = 164;
  const cx = size / 2;
  const cy = size / 2;
  const r = 58;
  const strokeWidth = 22;
  const circumference = 2 * Math.PI * r;
  const total = segments.reduce((sum, s) => sum + Math.max(0, Number(s.value) || 0), 0);

  let cumulative = 0;
  const slicesHtml =
    total > 0
      ? segments
          .filter((s) => (Number(s.value) || 0) > 0)
          .map((seg) => {
            const val = Number(seg.value) || 0;
            const fraction = val / total;
            const dash = Math.max(1.5, fraction * circumference);
            const offset = -cumulative * circumference;
            cumulative += fraction;
            return `
              <circle
                cx="${cx}"
                cy="${cy}"
                r="${r}"
                fill="none"
                stroke="${escapeHtml(seg.color)}"
                stroke-width="${strokeWidth}"
                stroke-dasharray="${dash.toFixed(2)} ${circumference.toFixed(2)}"
                stroke-dashoffset="${offset.toFixed(2)}"
                transform="rotate(-90 ${cx} ${cy})"
              >
                <title>${escapeHtml(seg.label)}: ${escapeHtml(seg.valueLabel ?? String(val))}</title>
              </circle>
            `;
          })
          .join('')
      : `
        <circle
          cx="${cx}"
          cy="${cy}"
          r="${r}"
          fill="none"
          stroke="var(--border-strong)"
          stroke-width="${strokeWidth}"
        />
      `;

  return `
    <svg class="pie-svg" viewBox="0 0 ${size} ${size}" role="img" aria-label="${escapeHtml(ariaLabel)}">
      <circle
        cx="${cx}"
        cy="${cy}"
        r="${r}"
        fill="none"
        stroke="var(--bg-subtle)"
        stroke-width="${strokeWidth}"
      />
      ${slicesHtml}
      <text x="${cx}" y="${cy - 4}" text-anchor="middle" class="pie-center-value">${escapeHtml(centerValue)}</text>
      <text x="${cx}" y="${cy + 15}" text-anchor="middle" class="pie-center-label">${escapeHtml(centerLabel)}</text>
    </svg>
  `;
}

/**
 * Uiverse-inspired animated SVG checkmark checkbox (native accessible <input type="checkbox"> underneath).
 */
function renderUiverseCheckbox({ checked = false, attrs = '', ariaLabel = '' }) {
  return `
    <label class="uiverse-check">
      <input type="checkbox" ${checked ? 'checked' : ''} ${attrs} aria-label="${escapeHtml(ariaLabel)}" />
      <span class="uiverse-check-box" aria-hidden="true">
        <svg viewBox="0 0 18 18" fill="none">
          <path d="M4 9.5L7.5 13L14.5 5.5" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </span>
    </label>
  `;
}

/**
 * View 1: Today's Study Brief (Default Landing View)
 */
export function renderTodayView(state, now = new Date(), uiState = {}) {
  const nextExam = getNextUpcomingExam(state.exams, now);
  const overall = calculateOverallReadiness(state.exams, now);
  const streak = calculateStreak(state.studyLog, now);
  const warnings = detectSmartWarnings(state.exams, state.milestones, now);
  const todayPlan = generateTodayPlan(state.exams, now, state.dailyMinutesBudget);
  const sortedExams = sortExamsChronologically(state.exams);
  const greeting = getDailyGreeting(state.studentName, now, uiState.quoteOffset || 0);

  const greetingBannerHtml = uiState.editingName
    ? `
      <section class="greeting-banner" data-testid="greeting-banner" aria-label="Personal greeting">
        <form id="edit-name-form" class="greeting-name-form">
          <label for="inline-student-name" class="form-label">Update your name</label>
          <div class="greeting-name-row">
            <input
              type="text"
              id="inline-student-name"
              class="form-input"
              value="${escapeHtml(state.studentName || '')}"
              placeholder="Enter your name"
              maxlength="40"
              required
            />
            <button type="submit" class="btn btn-primary btn-sm">Save</button>
            <button type="button" class="btn btn-ghost btn-sm" data-action="cancel-edit-name">Cancel</button>
          </div>
        </form>
      </section>
    `
    : `
      <section class="greeting-banner" data-testid="greeting-banner" aria-label="Personal greeting and daily motivation">
        <div class="greeting-copy">
          <div class="greeting-title-row">
            <h2 class="greeting-headline" data-testid="greeting-headline">${escapeHtml(greeting.headline)}</h2>
            <button type="button" class="btn btn-ghost btn-xs" data-action="edit-name" aria-label="Edit your name">
              ${state.studentName ? 'Edit name' : 'Add your name'}
            </button>
          </div>
          <blockquote class="greeting-quote" data-testid="motivation-quote">
            “${escapeHtml(greeting.quote.text)}” <cite class="greeting-author">— ${escapeHtml(greeting.quote.author)}</cite>
          </blockquote>
        </div>
        <button type="button" class="btn btn-secondary btn-sm uiverse-refresh-btn" data-action="next-quote" aria-label="Show another motivational quote">
          <svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="23 4 23 10 17 10"></polyline>
            <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path>
          </svg>
          <span>New Quote</span>
        </button>
      </section>
    `;

  // Upcoming milestones (max 4 uncompleted or soonest)
  const upcomingMilestones = [...state.milestones]
    .filter((m) => !m.completed && calendarDaysUntil(m.date, now) >= 0)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 4);

  // Hero section
  let heroHtml = '';
  if (nextExam) {
    const cd = getCountdown(nextExam.date, nextExam.time, now);
    const prog = calculateSubjectProgress(nextExam, now);
    const readiness = calculateReadinessScore(nextExam, now);
    heroHtml = `
      <section class="hero-countdown" aria-label="Next board exam countdown">
        <div>
          <p class="hero-kicker">Next Upcoming Board Exam · ${escapeHtml(state.boardName)}</p>
          <h1 class="hero-title">${escapeHtml(nextExam.subject)}</h1>
          <div class="hero-meta">
            <span>${escapeHtml(formatReadableDate(nextExam.date))}</span>
            <span aria-hidden="true">·</span>
            <span>${escapeHtml(formatReadableTime(nextExam.time))}</span>
            ${nextExam.code ? `<span aria-hidden="true">·</span><span>Code ${escapeHtml(nextExam.code)}</span>` : ''}
            <span aria-hidden="true">·</span>
            <span>${prog.percent}% syllabus done (${readiness.status})</span>
          </div>
          <div class="hero-actions">
            <button type="button" class="btn btn-hero btn-sm" data-open-syllabus="${escapeHtml(nextExam.id)}">
              Open ${escapeHtml(nextExam.subject)} Syllabus
            </button>
            <button type="button" class="btn btn-hero-ghost btn-sm" data-view-jump="exams">
              All ${state.exams.length} Exams
            </button>
          </div>
        </div>

        <div class="countdown-clock" data-countdown-kind="hero" data-countdown-date="${escapeHtml(nextExam.date)}" data-countdown-time="${escapeHtml(nextExam.time)}">
          <div class="clock-unit">
            <span class="clock-num" data-unit="days">${String(cd.days).padStart(2, '0')}</span>
            <span class="clock-label">Days</span>
          </div>
          <div class="clock-unit">
            <span class="clock-num" data-unit="hours">${String(cd.hours).padStart(2, '0')}</span>
            <span class="clock-label">Hours</span>
          </div>
          <div class="clock-unit">
            <span class="clock-num" data-unit="minutes">${String(cd.minutes).padStart(2, '0')}</span>
            <span class="clock-label">Minutes</span>
          </div>
          <div class="clock-unit">
            <span class="clock-num" data-unit="seconds">${String(cd.seconds).padStart(2, '0')}</span>
            <span class="clock-label">Seconds</span>
          </div>
        </div>
      </section>
    `;
  } else {
    heroHtml = `
      <section class="hero-countdown" aria-label="No upcoming exams">
        <div>
          <p class="hero-kicker">${escapeHtml(state.boardName)}</p>
          <h1 class="hero-title">No upcoming board exams scheduled</h1>
          <p class="hero-meta">Add your exam timetable manually or load a CBSE / ISC board preset to start your countdown.</p>
          <div class="hero-actions">
            <button type="button" class="btn btn-hero btn-sm" data-action="open-add-exam">+ Add Your First Exam</button>
            <button type="button" class="btn btn-hero-ghost btn-sm" data-action="open-presets">Load Board Preset</button>
          </div>
        </div>
      </section>
    `;
  }

  // KPI strip
  const kpiHtml = `
    <section class="kpi-strip" aria-label="Preparation summary">
      <div class="kpi-cell">
        <p class="kpi-label">Overall Readiness</p>
        <p class="kpi-value">${overall.score}/100</p>
        <p class="kpi-sub">${overall.completedChapters} of ${overall.totalChapters} chapters done (${overall.percent}%)</p>
      </div>
      <div class="kpi-cell">
        <p class="kpi-label">Today's Study Queue</p>
        <p class="kpi-value">${todayPlan.tasks.length} topics</p>
        <p class="kpi-sub">${formatMinutes(todayPlan.totalMinutes)} planned · ${todayPlan.overdueCount} overdue</p>
      </div>
      <div class="kpi-cell">
        <p class="kpi-label">Study Streak</p>
        <p class="kpi-value">${streak.currentStreak} ${streak.currentStreak === 1 ? 'day' : 'days'}</p>
        <p class="kpi-sub">${streak.todayCount} completed today · ${streak.weekTotal} this week</p>
      </div>
      <div class="kpi-cell">
        <p class="kpi-label">Active Alerts</p>
        <p class="kpi-value">${warnings.length}</p>
        <p class="kpi-sub">${warnings.length === 0 ? 'Schedule looks balanced' : 'Tight gaps or overdue dates'}</p>
      </div>
    </section>
  `;

  // Smart warnings (top 2 on Today view, full list on Readiness view)
  const topWarnings = warnings.slice(0, 2);
  const warningsHtml =
    topWarnings.length > 0
      ? `
        <section class="warnings-list" aria-label="Smart schedule warnings">
          ${topWarnings
            .map(
              (w) => `
            <div class="warning-banner ${w.severity === 'danger' ? 'is-danger' : ''}">
              <div class="warning-copy">
                <p class="warning-meta">${escapeHtml(w.category)}</p>
                <p class="warning-title">${escapeHtml(w.title)}</p>
                <p class="warning-detail">${escapeHtml(w.detail)}</p>
              </div>
              <button
                type="button"
                class="btn btn-secondary btn-sm"
                data-warning-view="${escapeHtml(w.actionView)}"
                data-warning-exam="${escapeHtml(w.actionExamId || '')}"
              >
                ${escapeHtml(w.actionLabel)}
              </button>
            </div>
          `
            )
            .join('')}
        </section>
      `
      : '';

  // Budget buttons
  const budgets = [
    { mins: 120, label: '2h' },
    { mins: 180, label: '3h' },
    { mins: 240, label: '4h' },
    { mins: 360, label: '6h' },
  ];

  // Today study tasks
  const tasksHtml =
    todayPlan.tasks.length > 0
      ? `
        <div class="study-list" data-testid="today-study-list">
          ${todayPlan.tasks
            .map(
              (task) => `
            <div class="study-row">
              ${renderUiverseCheckbox({
                checked: false,
                attrs: `data-toggle-chapter="${escapeHtml(task.chapterId)}" data-exam-id="${escapeHtml(task.examId)}"`,
                ariaLabel: `Mark ${task.chapterTitle} complete`,
              })}
              <div class="study-row-body">
                <p class="study-row-title">${escapeHtml(task.chapterTitle)}</p>
                <div class="study-row-meta">
                  <span>${escapeHtml(task.subject)}</span>
                  <span class="meta-sep" aria-hidden="true">·</span>
                  <span class="${toneClass(task.priorityTone)}">${escapeHtml(task.priorityLevel)}</span>
                  <span class="meta-sep" aria-hidden="true">·</span>
                  <span>${escapeHtml(task.reason)}</span>
                </div>
              </div>
              <span class="study-row-time">${formatMinutes(task.estMinutes)}</span>
            </div>
          `
            )
            .join('')}
        </div>
      `
      : `
        <div class="empty-state">
          <p class="empty-title">All caught up for today</p>
          <p class="empty-desc">Every chapter across your upcoming board exams is completed, or no chapters are added yet.</p>
          <button type="button" class="btn btn-secondary btn-sm" data-view-jump="syllabus">Manage Syllabus</button>
        </div>
      `;

  // Rail: Upcoming Important Dates
  const datesRailHtml =
    upcomingMilestones.length > 0
      ? `
        <div class="rail-list">
          ${upcomingMilestones
            .map((m) => {
              const days = calendarDaysUntil(m.date, now);
              const label = days === 0 ? 'Today' : `${days}d left`;
              return `
                <div class="rail-row">
                  <div>
                    <p class="rail-row-title">${escapeHtml(m.title)}</p>
                    <p class="rail-row-meta">${escapeHtml(m.category)} · ${escapeHtml(formatShortDate(m.date))}</p>
                  </div>
                  <span class="rail-row-right ${days <= 7 ? 'tone-warning' : ''}">${label}</span>
                </div>
              `;
            })
            .join('')}
        </div>
      `
      : `<p class="panel-subtitle">No upcoming milestones. Add practicals or admit card dates in Important Dates.</p>`;

  // Rail: Subject readiness quick scan
  const subjectRailHtml =
    sortedExams.length > 0
      ? `
        <div class="rail-list">
          ${sortedExams
            .map((exam) => {
              const prog = calculateSubjectProgress(exam, now);
              const readiness = calculateReadinessScore(exam, now);
              return `
                <div class="rail-row">
                  <div style="flex:1;min-width:0;">
                    <div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:6px;">
                      <button type="button" class="btn-ghost" style="padding:0;min-height:auto;border:none;font-size:0.875rem;font-weight:600;color:var(--text-primary);text-align:left;" data-open-syllabus="${escapeHtml(exam.id)}">
                        ${escapeHtml(exam.subject)}
                      </button>
                      <span class="tabular" style="font-size:0.8rem;color:var(--text-secondary);">${prog.percent}%</span>
                    </div>
                    <div class="progress-track">
                      <div class="progress-fill ${progressFillClass(readiness.tone)}" style="width:${prog.percent}%"></div>
                    </div>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      `
      : `<p class="panel-subtitle">Add subjects to monitor readiness here.</p>`;

  // 7-Day Streak Bars
  const maxDayCount = Math.max(1, ...streak.last7Days.map((d) => d.count));
  const streakBarsHtml = `
    <div class="streak-bars" aria-label="7-day study activity">
      ${streak.last7Days
        .map((day) => {
          const heightPct = day.count === 0 ? 10 : Math.max(22, Math.round((day.count / maxDayCount) * 100));
          const cls = day.isToday && day.count > 0 ? 'is-today' : day.count > 0 ? 'has-activity' : '';
          return `
            <div class="streak-col" title="${escapeHtml(day.dateKey)}: ${day.count} chapters completed">
              <div class="streak-bar-wrap">
                <div class="streak-bar ${cls}" style="height:${heightPct}%"></div>
              </div>
              <span class="streak-day-label">${escapeHtml(day.label)}</span>
            </div>
          `;
        })
        .join('')}
    </div>
  `;

  return `
    <div class="view-panel">
      ${greetingBannerHtml}
      ${heroHtml}
      ${kpiHtml}
      ${warningsHtml}

      <div class="today-layout">
        <div class="today-main">
          <section class="surface-panel" aria-labelledby="today-plan-heading">
            <div class="panel-header">
              <div>
                <h2 class="panel-title" id="today-plan-heading">What to Study Today</h2>
                <p class="panel-subtitle">Auto-prioritized by exam countdown, overdue targets, and pending syllabus. Checking a topic updates your plan live.</p>
              </div>
              <div class="segmented-bar" role="group" aria-label="Daily study budget">
                ${budgets
                  .map(
                    (b) => `
                  <button
                    type="button"
                    class="segment-btn ${state.dailyMinutesBudget === b.mins ? 'is-active' : ''}"
                    data-set-budget="${b.mins}"
                  >
                    ${b.label}
                  </button>
                `
                  )
                  .join('')}
              </div>
            </div>
            ${tasksHtml}
          </section>
        </div>

        <aside class="today-rail">
          <section class="surface-panel" aria-labelledby="rail-dates-heading">
            <div class="panel-header">
              <div>
                <h2 class="panel-title" id="rail-dates-heading">Upcoming Important Dates</h2>
                <p class="panel-subtitle">Practicals, admit cards, and pre-boards</p>
              </div>
              <button type="button" class="btn btn-ghost btn-sm" data-view-jump="dates">View All</button>
            </div>
            ${datesRailHtml}
          </section>

          <section class="surface-panel" aria-labelledby="rail-streak-heading">
            <div class="panel-header">
              <div>
                <h2 class="panel-title" id="rail-streak-heading">7-Day Study Consistency</h2>
                <p class="panel-subtitle">${streak.weekTotal} chapters completed over the past 7 days</p>
              </div>
              <span class="tabular tone-success" style="font-size:0.85rem;font-weight:700;">${streak.currentStreak}d streak</span>
            </div>
            ${streakBarsHtml}
          </section>

          <section class="surface-panel" aria-labelledby="rail-subjects-heading">
            <div class="panel-header">
              <div>
                <h2 class="panel-title" id="rail-subjects-heading">Syllabus Progress</h2>
                <p class="panel-subtitle">Click any subject to manage chapters</p>
              </div>
              <button type="button" class="btn btn-ghost btn-sm" data-view-jump="syllabus">Syllabus</button>
            </div>
            ${subjectRailHtml}
          </section>
        </aside>
      </div>
    </div>
  `;
}

/**
 * View 2: Exams Schedule & Individual Countdowns
 */
export function renderExamsView(state, uiState, now = new Date()) {
  const query = (uiState.examSearch || '').trim().toLowerCase();
  const sorted = sortExamsChronologically(state.exams);
  const filtered = query
    ? sorted.filter(
        (e) =>
          e.subject.toLowerCase().includes(query) ||
          (e.code && e.code.toLowerCase().includes(query))
      )
    : sorted;

  // Compute tight gaps lookup so cards can show a clean contextual warning note
  const gapNotes = new Map();
  for (let i = 0; i < sorted.length - 1; i++) {
    const a = sorted[i];
    const b = sorted[i + 1];
    const d1 = calendarDaysUntil(a.date, now);
    const d2 = calendarDaysUntil(b.date, now);
    const diff = d2 - d1;
    if (d1 >= 0 && diff <= 2) {
      gapNotes.set(
        b.id,
        diff === 0
          ? `Same day as ${a.subject}`
          : `Only ${diff} day${diff === 1 ? '' : 's'} after ${a.subject}`
      );
    }
  }

  const cardsHtml =
    filtered.length > 0
      ? `
        <div class="exams-grid" data-testid="exams-grid">
          ${filtered
            .map((exam) => {
              const cd = getCountdown(exam.date, exam.time, now);
              const prog = calculateSubjectProgress(exam, now);
              const readiness = calculateReadinessScore(exam, now);
              const gapNote = gapNotes.get(exam.id);
              const gcalUrl = buildGoogleCalendarUrl({
                title: `${exam.subject} Board Exam`,
                date: exam.date,
                time: exam.time,
                durationHours: 3,
                details: `${state.boardName}${exam.code ? ` · Subject Code ${exam.code}` : ''}. Syllabus: ${prog.done}/${prog.total} chapters.`,
              });

              return `
                <article class="exam-card">
                  <div class="exam-card-head">
                    <div>
                      <h2 class="exam-subject-name">${escapeHtml(exam.subject)}</h2>
                      <p class="exam-meta-line">
                        ${escapeHtml(formatReadableDate(exam.date))} · ${escapeHtml(formatReadableTime(exam.time))}${exam.code ? ` · Code ${escapeHtml(exam.code)}` : ''}
                      </p>
                    </div>
                    <span class="${toneClass(readiness.tone)}" style="font-size:0.8rem;white-space:nowrap;">${escapeHtml(readiness.status)}</span>
                  </div>

                  <div class="exam-countdown-strip">
                    <span
                      class="exam-countdown-value"
                      data-countdown-kind="compact"
                      data-countdown-date="${escapeHtml(exam.date)}"
                      data-countdown-time="${escapeHtml(exam.time)}"
                    >
                      ${escapeHtml(cd.compactLabel)}
                    </span>
                    <span class="exam-countdown-label">${cd.isPast ? 'Exam date passed' : 'Time remaining'}</span>
                  </div>

                  <div class="exam-progress-block">
                    <div class="exam-progress-row">
                      <span style="color:var(--text-secondary);">${prog.done} of ${prog.total} chapters done</span>
                      <span class="tabular" style="font-weight:700;">${prog.percent}%</span>
                    </div>
                    <div class="progress-track">
                      <div class="progress-fill ${progressFillClass(readiness.tone)}" style="width:${prog.percent}%"></div>
                    </div>
                    ${
                      gapNote
                        ? `<p class="tone-warning" style="font-size:0.78rem;margin-top:2px;">Tight gap: ${escapeHtml(gapNote)}</p>`
                        : prog.overdueCount > 0
                        ? `<p class="tone-danger" style="font-size:0.78rem;margin-top:2px;">${prog.overdueCount} chapter target${prog.overdueCount > 1 ? 's' : ''} overdue</p>`
                        : `<p style="font-size:0.78rem;color:var(--text-muted);margin-top:2px;">Readiness score: ${readiness.score}/100</p>`
                    }
                  </div>

                  <div class="exam-card-footer">
                    <div class="exam-card-links">
                      <button type="button" class="btn btn-secondary btn-sm" data-open-syllabus="${escapeHtml(exam.id)}">
                        Syllabus
                      </button>
                      <a
                        href="${escapeHtml(gcalUrl)}"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="btn btn-ghost btn-sm"
                        aria-label="Add ${escapeHtml(exam.subject)} to Google Calendar"
                      >
                        Google Cal
                      </a>
                    </div>
                    <div class="exam-card-links">
                      <button
                        type="button"
                        class="btn btn-ghost btn-sm"
                        data-edit-exam="${escapeHtml(exam.id)}"
                        aria-label="Edit ${escapeHtml(exam.subject)} exam"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        class="btn btn-danger-ghost btn-sm"
                        data-delete-exam="${escapeHtml(exam.id)}"
                        aria-label="Delete ${escapeHtml(exam.subject)} exam"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      `
      : `
        <div class="empty-state">
          <p class="empty-title">${query ? 'No exams match your search' : 'No board exams added yet'}</p>
          <p class="empty-desc">${query ? 'Try clearing the search filter.' : 'Add your exam dates manually or load a CBSE / ISC board timetable preset.'}</p>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <button type="button" class="btn btn-primary btn-sm" data-action="open-add-exam">+ Add Exam</button>
            <button type="button" class="btn btn-secondary btn-sm" data-action="open-presets">Load Board Preset</button>
          </div>
        </div>
      `;

  const source = state.sourceMeta;
  const sourceLine =
    source && source.url
      ? ` · Official 2027 datesheet via <a class="source-inline-link" href="${escapeHtml(source.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(source.hostLabel)}</a> (${escapeHtml(source.circularDate)})`
      : '';

  return `
    <div class="view-panel">
      <div class="section-header-bar">
        <div class="board-heading-lockup">
          <span class="board-heading-logo" aria-hidden="true">${getBoardLogoSvg(state.boardId, 38)}</span>
          <div>
            <h1 class="section-title">Board Exam Schedule</h1>
            <p class="section-subtitle">${escapeHtml(state.boardName)}${sourceLine}</p>
          </div>
        </div>
        <div class="toolbar-row">
          <input
            type="search"
            class="form-input search-input"
            id="exam-search-input"
            value="${escapeHtml(uiState.examSearch || '')}"
            placeholder="Filter subjects..."
            aria-label="Filter subjects"
          />
          <button type="button" class="btn btn-secondary btn-sm" data-action="open-presets">Board Setup Wizard</button>
        </div>
      </div>

      ${cardsHtml}
    </div>
  `;
}

/**
 * View 2B: Study Timetable Calendar & Backlog Area
 * Shows each calendar day color-coded (Green = all done, Yellow = some left, Red = none done),
 * lets the student pick any date to mark topics done or move topics, and provides a Backlog Area
 * with a one-click button to replan all backlogs into the current syllabus.
 */
export function renderTimetableView(state, uiState, now = new Date()) {
  const year = typeof uiState.calendarYear === 'number' ? uiState.calendarYear : now.getFullYear();
  const monthIndex = typeof uiState.calendarMonth === 'number' ? uiState.calendarMonth : now.getMonth();
  const selectedDate = uiState.selectedDate || toDateKey(now);
  const allRevisions = Array.isArray(state.revisions) ? state.revisions : [];

  const cal = getMonthCalendarMatrix(year, monthIndex, state.exams, state.milestones, now, allRevisions);
  const backlogs = getBacklogChapters(state.exams, now);

  const selectedChapters = cal.index.chaptersByDate.get(selectedDate) || [];
  const selectedRevisions = cal.index.revisionsByDate.get(selectedDate) || [];
  const selectedExams = cal.index.examsByDate.get(selectedDate) || [];
  const selectedMilestones = cal.index.milestonesByDate.get(selectedDate) || [];

  const combinedItems = [...selectedChapters, ...selectedRevisions];
  const doneTodaySel = combinedItems.filter((c) => c.done).length;
  const totalTodaySel = combinedItems.length;
  const selectedStatus =
    totalTodaySel === 0
      ? { cls: 'tone-neutral', label: 'No tasks scheduled' }
      : doneTodaySel === totalTodaySel
      ? { cls: 'tone-success', label: 'All done' }
      : doneTodaySel > 0
      ? { cls: 'tone-warning', label: `${totalTodaySel - doneTodaySel} left` }
      : { cls: 'tone-danger', label: 'Nothing done yet' };

  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const calendarCellsHtml = cal.cells
    .map((cell) => {
      if (cell.empty) {
        return `<div class="cal-cell-empty" aria-hidden="true"></div>`;
      }
      const isSelected = cell.dateKey === selectedDate;
      const hasExam = cell.exams.length > 0;
      const hasRev = cell.revisions && cell.revisions.length > 0;
      const hasMilestone = cell.milestones.length > 0;
      const statusCls = cell.status !== 'empty' ? `status-${cell.status}` : '';
      const eventHint = hasExam ? 'Exam' : hasRev ? 'Rev' : hasMilestone ? 'Date' : '';
      const eventCls = hasExam ? 'is-exam' : hasRev ? 'is-rev' : 'is-milestone';

      return `
        <button
          type="button"
          class="cal-day-btn ${statusCls} ${isSelected ? 'is-selected' : ''} ${cell.isToday ? 'is-today' : ''}"
          data-cal-select="${escapeHtml(cell.dateKey)}"
          data-day-status="${escapeHtml(cell.status)}"
          aria-pressed="${isSelected ? 'true' : 'false'}"
          aria-label="${escapeHtml(formatReadableDate(cell.dateKey))}, ${escapeHtml(cell.statusLabel)}${cell.totalCount > 0 ? `, ${cell.doneCount} of ${cell.totalCount} items done` : ''}"
        >
          <span class="cal-day-top">
            <span class="cal-day-num tabular">${cell.day}</span>
            ${eventHint ? `<span class="cal-event-flag ${eventCls}">${eventHint}</span>` : ''}
          </span>
          ${
            cell.totalCount > 0
              ? `
                <span class="cal-day-meta">
                  <span class="cal-day-fraction tabular">${cell.doneCount}/${cell.totalCount}</span>
                  <span class="cal-status-bar" aria-hidden="true"></span>
                </span>
              `
              : `<span class="cal-day-meta cal-day-empty-meta">&nbsp;</span>`
          }
        </button>
      `;
    })
    .join('');

  // Pending chapters across all exams for quick assignment to selected date
  const sortedExams = sortExamsChronologically(state.exams);
  const assignablePending = [];
  for (const exam of sortedExams) {
    for (const ch of exam.chapters || []) {
      if (!ch.done && ch.targetDate !== selectedDate) {
        assignablePending.push({
          value: `${exam.id}::${ch.id}`,
          label: `${exam.subject} — ${ch.title} (${formatShortDate(ch.targetDate)})`,
        });
      }
    }
  }

  const selectedEventsHtml =
    selectedExams.length > 0 || selectedMilestones.length > 0
      ? `
        <div class="day-events-strip">
          ${selectedExams
            .map(
              (ex) => `
            <div class="day-event-row is-exam">
              <span class="day-event-type">Board Exam</span>
              <span class="day-event-title">${escapeHtml(ex.subject)}</span>
              <span class="day-event-time tabular">${escapeHtml(formatReadableTime(ex.time))}</span>
            </div>
          `
            )
            .join('')}
          ${selectedMilestones
            .map(
              (ms) => `
            <div class="day-event-row is-milestone">
              <span class="day-event-type">${escapeHtml(ms.category)}</span>
              <span class="day-event-title">${escapeHtml(ms.title)}</span>
            </div>
          `
            )
            .join('')}
        </div>
      `
      : '';

  const selectedRevisionsHtml =
    selectedRevisions.length > 0
      ? `
        <div class="study-list" data-testid="day-revisions-list">
          ${selectedRevisions
            .map(
              (rev) => `
            <div class="study-row is-revision-row ${rev.done ? 'is-done' : ''}">
              ${renderUiverseCheckbox({
                checked: rev.done,
                attrs: `data-toggle-revision="${escapeHtml(rev.id)}"`,
                ariaLabel: `Mark revision ${rev.title} complete`,
              })}
              <div class="study-row-body">
                <p class="study-row-title ${rev.done ? 'text-strike' : ''}">${escapeHtml(rev.title)}</p>
                <div class="study-row-meta">
                  <span class="tone-revision">Revision</span>
                  <span class="meta-sep" aria-hidden="true">·</span>
                  <span>${escapeHtml(rev.subject || 'General')}</span>
                  <span class="meta-sep" aria-hidden="true">·</span>
                  <span class="${rev.done ? 'tone-success' : 'tone-neutral'}">${rev.done ? 'Completed' : 'Planned'}</span>
                </div>
              </div>
              <div class="rev-row-right">
                <span class="study-row-time">${formatMinutes(rev.estMinutes || 45)}</span>
                <button
                  type="button"
                  class="btn btn-danger-ghost btn-xs"
                  data-delete-revision="${escapeHtml(rev.id)}"
                  aria-label="Remove revision ${escapeHtml(rev.title)}"
                >
                  &times;
                </button>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      `
      : `<p class="day-sub-empty">No revision sessions planned for ${escapeHtml(formatShortDate(selectedDate))}.</p>`;

  const selectedTopicsHtml =
    selectedChapters.length > 0
      ? `
        <div class="study-list" data-testid="day-topics-list">
          ${selectedChapters
            .map(
              (ch) => `
            <div class="study-row ${ch.done ? 'is-done' : ''}">
              ${renderUiverseCheckbox({
                checked: ch.done,
                attrs: `data-toggle-chapter="${escapeHtml(ch.id)}" data-exam-id="${escapeHtml(ch.examId)}"`,
                ariaLabel: `Mark ${ch.title} complete`,
              })}
              <div class="study-row-body">
                <p class="study-row-title ${ch.done ? 'text-strike' : ''}">${escapeHtml(ch.title)}</p>
                <div class="study-row-meta">
                  <span>${escapeHtml(ch.subject)}</span>
                  <span class="meta-sep" aria-hidden="true">·</span>
                  <span class="${ch.done ? 'tone-success' : 'tone-neutral'}">${ch.done ? 'Completed' : 'Pending'}</span>
                </div>
              </div>
              <span class="study-row-time">${formatMinutes(ch.estMinutes || 45)}</span>
            </div>
          `
            )
            .join('')}
        </div>
      `
      : `
        <div class="day-empty-box">
          <p class="day-empty-title">No syllabus chapters on ${escapeHtml(formatShortDate(selectedDate))}</p>
          <p class="day-empty-sub">Schedule a pending topic or add a revision session below.</p>
        </div>
      `;

  const subjectOptionsHtml =
    sortedExams.length > 0
      ? sortedExams.map((e) => `<option value="${escapeHtml(e.subject)}">${escapeHtml(e.subject)}</option>`).join('')
      : `<option value="General Revision">General Revision</option>`;

  const addRevisionFormHtml = `
    <form id="add-revision-form" class="day-assign-form">
      <label for="rev-title-input" class="form-label">Add a Revision Session on ${escapeHtml(formatShortDate(selectedDate))}</label>
      <div class="day-rev-grid">
        <select id="rev-subject-select" name="subject" class="form-input" aria-label="Revision subject">
          ${subjectOptionsHtml}
        </select>
        <input
          type="text"
          id="rev-title-input"
          name="title"
          class="form-input"
          placeholder="e.g. Formula Sheet & PYQs"
          maxlength="80"
          required
        />
        <button type="submit" class="btn btn-primary btn-sm">+ Add Revision</button>
      </div>
    </form>
  `;

  const assignFormHtml =
    assignablePending.length > 0
      ? `
        <form id="assign-day-chapter-form" class="day-assign-form">
          <label for="assign-chapter-select" class="form-label">Move a pending syllabus topic to ${escapeHtml(formatShortDate(selectedDate))}</label>
          <div class="day-assign-row">
            <select id="assign-chapter-select" name="chapterRef" class="form-input" aria-label="Select pending chapter to schedule on selected date">
              ${assignablePending
                .map((opt) => `<option value="${escapeHtml(opt.value)}">${escapeHtml(opt.label)}</option>`)
                .join('')}
            </select>
            <button type="submit" class="btn btn-secondary btn-sm">Add to Day</button>
          </div>
        </form>
      `
      : '';

  const backlogListHtml =
    backlogs.length > 0
      ? `
        <div class="study-list" data-testid="backlog-list">
          ${backlogs
            .map(
              (item) => `
            <div class="study-row">
              ${renderUiverseCheckbox({
                checked: false,
                attrs: `data-toggle-chapter="${escapeHtml(item.chapterId)}" data-exam-id="${escapeHtml(item.examId)}"`,
                ariaLabel: `Mark backlog ${item.title} complete`,
              })}
              <div class="study-row-body">
                <p class="study-row-title">${escapeHtml(item.title)}</p>
                <div class="study-row-meta">
                  <span>${escapeHtml(item.subject)}</span>
                  <span class="meta-sep" aria-hidden="true">·</span>
                  <span class="tone-danger">Overdue by ${item.overdueDays}d</span>
                  <span class="meta-sep" aria-hidden="true">·</span>
                  <span>Was due ${escapeHtml(formatShortDate(item.targetDate))}</span>
                </div>
              </div>
              <span class="study-row-time">${formatMinutes(item.estMinutes)}</span>
            </div>
          `
            )
            .join('')}
        </div>
      `
      : `
        <div class="backlog-clear-state">
          <p class="tone-success" style="font-weight:700;font-size:0.92rem;">Zero backlogs</p>
          <p class="panel-subtitle">All remaining chapters are scheduled on or after today. Keep up the steady pace.</p>
        </div>
      `;

  return `
    <div class="view-panel">
      <div class="section-header-bar">
        <div>
          <h1 class="section-title">Study Timetable, Revisions &amp; Backlogs</h1>
          <p class="section-subtitle">Select any calendar day to check off topics and revisions. Green = all done · Yellow = some left · Red = nothing done.</p>
        </div>
        <div class="toolbar-row">
          <button type="button" class="btn btn-secondary btn-sm" data-cal-nav="today">Jump to Today</button>
          <button
            type="button"
            class="btn btn-primary btn-sm"
            data-action="replan-backlogs"
            ${backlogs.length === 0 ? 'disabled' : ''}
          >
            Replan All Backlogs (${backlogs.length})
          </button>
        </div>
      </div>

      <div class="timetable-layout">
        <section class="surface-panel" aria-labelledby="calendar-month-heading">
          <div class="calendar-nav-bar">
            <button type="button" class="btn btn-secondary btn-sm" data-cal-nav="prev" aria-label="Previous month">
              &larr; Prev
            </button>
            <h2 class="calendar-month-label" id="calendar-month-heading">${escapeHtml(cal.monthLabel)}</h2>
            <button type="button" class="btn btn-secondary btn-sm" data-cal-nav="next" aria-label="Next month">
              Next &rarr;
            </button>
          </div>

          <div class="calendar-legend" aria-label="Calendar color key">
            <span class="legend-item"><span class="legend-swatch is-green"></span>All done</span>
            <span class="meta-sep" aria-hidden="true">·</span>
            <span class="legend-item"><span class="legend-swatch is-yellow"></span>Some left</span>
            <span class="meta-sep" aria-hidden="true">·</span>
            <span class="legend-item"><span class="legend-swatch is-red"></span>Nothing done</span>
            <span class="meta-sep" aria-hidden="true">·</span>
            <span class="legend-item"><span class="legend-swatch is-rev"></span>Revision</span>
            <span class="meta-sep" aria-hidden="true">·</span>
            <span class="legend-item"><span class="legend-swatch is-exam"></span>Board Exam</span>
          </div>

          <div class="calendar-weekdays" aria-hidden="true">
            ${weekdays.map((w) => `<span>${w}</span>`).join('')}
          </div>

          <div class="calendar-grid" data-testid="timetable-calendar-grid">
            ${calendarCellsHtml}
          </div>
        </section>

        <aside class="surface-panel day-detail-panel" data-testid="selected-day-panel" aria-labelledby="selected-day-heading">
          <div class="day-detail-head">
            <div>
              <p class="kpi-label">Selected Date</p>
              <h2 class="panel-title" id="selected-day-heading">${escapeHtml(formatReadableDate(selectedDate))}</h2>
            </div>
            <span class="day-status-text ${selectedStatus.cls}" data-testid="selected-day-status">
              ${escapeHtml(selectedStatus.label)}
            </span>
          </div>

          ${selectedEventsHtml}

          <div class="day-section-label">
            <span>Revisions for This Day (${selectedRevisions.filter((r) => r.done).length}/${selectedRevisions.length})</span>
          </div>
          ${selectedRevisionsHtml}

          <div class="day-section-label">
            <span>Syllabus Topics for This Day (${selectedChapters.filter((c) => c.done).length}/${selectedChapters.length})</span>
          </div>
          ${selectedTopicsHtml}

          ${addRevisionFormHtml}
          ${assignFormHtml}
        </aside>
      </div>

      <section class="surface-panel backlog-panel" data-testid="backlog-panel" aria-labelledby="backlog-heading">
        <div class="panel-header">
          <div>
            <h2 class="panel-title" id="backlog-heading">Backlog Area (${backlogs.length})</h2>
            <p class="panel-subtitle">Missed or overdue topics from earlier dates. Mark them done here or rebalance every backlog automatically into your current syllabus before exams.</p>
          </div>
          <button
            type="button"
            class="btn btn-primary btn-sm"
            data-action="replan-backlogs"
            data-testid="btn-replan-backlogs"
            ${backlogs.length === 0 ? 'disabled' : ''}
          >
            Replan All Backlogs with Current Syllabus
          </button>
        </div>
        ${backlogListHtml}
      </section>
    </div>
  `;
}

/**
 * View 3: Syllabus Preparation Timeline per Subject
 */
export function renderSyllabusView(state, uiState, now = new Date()) {
  const sorted = sortExamsChronologically(state.exams);
  if (sorted.length === 0) {
    return `
      <div class="view-panel">
        <div class="section-header-bar">
          <div>
            <h1 class="section-title">Syllabus Preparation Timeline</h1>
            <p class="section-subtitle">Track chapters, target completion dates, and subject readiness.</p>
          </div>
        </div>
        <div class="empty-state">
          <p class="empty-title">Add an exam first to plan its syllabus</p>
          <p class="empty-desc">Each subject holds its own chapter checklist, target dates, and adaptive daily priorities.</p>
          <button type="button" class="btn btn-primary btn-sm" data-action="open-add-exam">+ Add Exam</button>
        </div>
      </div>
    `;
  }

  const selectedExam = sorted.find((e) => e.id === uiState.selectedExamId) || sorted[0];
  const prog = calculateSubjectProgress(selectedExam, now);
  const readiness = calculateReadinessScore(selectedExam, now);
  const filter = uiState.chapterFilter || 'all';
  const todayKey = toDateKey(now);

  const tabsHtml = `
    <div class="subject-tabs" role="tablist" aria-label="Select subject syllabus">
      ${sorted
        .map((exam) => {
          const p = calculateSubjectProgress(exam, now);
          const active = exam.id === selectedExam.id;
          return `
            <button
              type="button"
              role="tab"
              aria-selected="${active ? 'true' : 'false'}"
              class="subject-tab ${active ? 'is-active' : ''}"
              data-select-subject="${escapeHtml(exam.id)}"
            >
              <span>${escapeHtml(exam.subject)}</span>
              <span class="subject-tab-pct">${p.percent}%</span>
            </button>
          `;
        })
        .join('')}
    </div>
  `;

  const allChapters = [...(selectedExam.chapters || [])].sort((a, b) =>
    (a.targetDate || '9999-12-31').localeCompare(b.targetDate || '9999-12-31')
  );

  const visibleChapters = allChapters.filter((c) => {
    if (filter === 'pending') return !c.done;
    if (filter === 'done') return c.done;
    if (filter === 'overdue') return !c.done && c.targetDate && c.targetDate < todayKey;
    return true;
  });

  // Default target date for inline add form: 5 days from today or exam date if sooner
  const defaultTarget = selectedExam.date > todayKey ? todayKey : selectedExam.date;

  const chaptersHtml =
    visibleChapters.length > 0
      ? `
        <div class="chapter-list" data-testid="chapter-list">
          ${visibleChapters
            .map((ch) => {
              const delta = ch.targetDate ? calendarDaysUntil(ch.targetDate, now) : null;
              let statusText = 'Scheduled';
              let statusCls = 'tone-neutral';
              if (ch.done) {
                statusText = 'Completed';
                statusCls = 'tone-success';
              } else if (delta !== null && delta < 0) {
                statusText = `Overdue by ${Math.abs(delta)}d`;
                statusCls = 'tone-danger';
              } else if (delta === 0) {
                statusText = 'Due today';
                statusCls = 'tone-warning';
              } else if (delta !== null) {
                statusText = `Due in ${delta}d`;
                statusCls = 'tone-neutral';
              }

              return `
                <div class="chapter-row ${ch.done ? 'is-done' : ''}">
                  <label class="check-control">
                    <input
                      type="checkbox"
                      ${ch.done ? 'checked' : ''}
                      data-toggle-chapter="${escapeHtml(ch.id)}"
                      data-exam-id="${escapeHtml(selectedExam.id)}"
                      aria-label="Mark ${escapeHtml(ch.title)} complete"
                    />
                  </label>
                  <div>
                    <p class="chapter-title-text">${escapeHtml(ch.title)}</p>
                    <p class="chapter-sub-text">
                      <span class="${statusCls}">${escapeHtml(statusText)}</span>
                      <span class="meta-sep" aria-hidden="true">·</span>
                      <span>${formatMinutes(ch.estMinutes || 45)} est.</span>
                    </p>
                  </div>
                  <div class="chapter-date-cell">${escapeHtml(formatShortDate(ch.targetDate))}</div>
                  <div class="chapter-date-cell">${formatMinutes(ch.estMinutes || 45)}</div>
                  <div class="chapter-actions">
                    <button
                      type="button"
                      class="btn btn-danger-ghost btn-sm"
                      data-delete-chapter="${escapeHtml(ch.id)}"
                      data-exam-id="${escapeHtml(selectedExam.id)}"
                      aria-label="Delete chapter ${escapeHtml(ch.title)}"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      `
      : `
        <div class="empty-state">
          <p class="empty-title">No chapters in this filter</p>
          <p class="empty-desc">Add a chapter above or switch filters to see the full preparation timeline.</p>
        </div>
      `;

  return `
    <div class="view-panel">
      <div class="section-header-bar">
        <div>
          <h1 class="section-title">Syllabus Preparation Timeline</h1>
          <p class="section-subtitle">Target dates, chapter completion, and auto-balanced schedules per subject.</p>
        </div>
        <div class="toolbar-row">
          <button type="button" class="btn btn-secondary btn-sm" data-auto-schedule="${escapeHtml(selectedExam.id)}">
            Auto-Schedule Pending Dates
          </button>
        </div>
      </div>

      ${tabsHtml}

      <section class="surface-panel">
        <div class="syllabus-summary">
          <div>
            <p class="kpi-label">${escapeHtml(selectedExam.subject)} Progress</p>
            <p class="kpi-value" data-testid="subject-progress-pct">${prog.percent}%</p>
            <p class="kpi-sub">${prog.done} of ${prog.total} chapters done</p>
          </div>
          <div>
            <p class="kpi-label">Readiness Score</p>
            <p class="kpi-value">${readiness.score}/100</p>
            <p class="kpi-sub ${toneClass(readiness.tone)}">${escapeHtml(readiness.status)}</p>
          </div>
          <div>
            <p class="kpi-label">Exam Date</p>
            <p class="kpi-value">${readiness.daysLeft}d</p>
            <p class="kpi-sub">${escapeHtml(formatShortDate(selectedExam.date))} · ${escapeHtml(formatReadableTime(selectedExam.time))}</p>
          </div>
          <div>
            <p class="kpi-label">Schedule Health</p>
            <p class="kpi-value">${prog.overdueCount}</p>
            <p class="kpi-sub">${prog.overdueCount === 0 ? 'All pending on track' : 'Overdue target dates'}</p>
          </div>
        </div>

        <div style="margin-bottom:20px;">
          <div class="progress-track">
            <div class="progress-fill ${progressFillClass(readiness.tone)}" style="width:${prog.percent}%"></div>
          </div>
        </div>

        <form class="inline-add-form" id="add-chapter-form" data-exam-id="${escapeHtml(selectedExam.id)}" novalidate>
          <div>
            <label for="chapter-title-input" class="form-label" style="display:block;margin-bottom:4px;">Add Chapter or Topic</label>
            <input
              type="text"
              id="chapter-title-input"
              name="title"
              class="form-input"
              placeholder="e.g. Semiconductor Electronics"
              required
            />
            <p class="form-error" id="chapter-title-error" role="alert"></p>
          </div>
          <div>
            <label for="chapter-date-input" class="form-label" style="display:block;margin-bottom:4px;">Target Date</label>
            <input
              type="date"
              id="chapter-date-input"
              name="targetDate"
              class="form-input"
              value="${escapeHtml(defaultTarget)}"
              required
            />
            <p class="form-error" id="chapter-date-error" role="alert"></p>
          </div>
          <div>
            <label for="chapter-mins-input" class="form-label" style="display:block;margin-bottom:4px;">Minutes</label>
            <input
              type="number"
              id="chapter-mins-input"
              name="estMinutes"
              class="form-input"
              value="60"
              min="15"
              max="480"
              step="15"
              required
            />
          </div>
          <div style="padding-top:23px;">
            <button type="submit" class="btn btn-primary">+ Add Chapter</button>
          </div>
        </form>

        <div class="panel-header" style="margin-bottom:12px;">
          <h2 class="panel-title">Chapters (${visibleChapters.length})</h2>
          <div class="segmented-bar" role="group" aria-label="Filter chapters">
            ${[
              { id: 'all', label: 'All' },
              { id: 'pending', label: 'Pending' },
              { id: 'overdue', label: 'Overdue' },
              { id: 'done', label: 'Completed' },
            ]
              .map(
                (f) => `
              <button
                type="button"
                class="segment-btn ${filter === f.id ? 'is-active' : ''}"
                data-chapter-filter="${f.id}"
              >
                ${f.label}
              </button>
            `
              )
              .join('')}
          </div>
        </div>

        ${chaptersHtml}
      </section>
    </div>
  `;
}

/**
 * View 4: Important Dates (Practicals, Admit Cards, Pre-Boards, Result Day)
 */
export function renderDatesView(state, uiState, now = new Date()) {
  const category = uiState.dateCategory || 'All';
  const categories = ['All', 'Practicals', 'Admit Card', 'Pre-Boards', 'Result Day', 'Submission'];

  const sorted = [...state.milestones].sort((a, b) => a.date.localeCompare(b.date));
  const filtered = category === 'All' ? sorted : sorted.filter((m) => m.category === category);

  const listHtml =
    filtered.length > 0
      ? `
        <div class="milestones-list" data-testid="milestones-list">
          ${filtered
            .map((m) => {
              const days = calendarDaysUntil(m.date, now);
              const cdText = m.completed
                ? 'Completed'
                : days < 0
                ? `${Math.abs(days)}d ago`
                : days === 0
                ? 'Today'
                : `In ${days} day${days === 1 ? '' : 's'}`;
              const cdTone = m.completed
                ? 'tone-success'
                : days < 0
                ? 'tone-neutral'
                : days <= 7
                ? 'tone-warning'
                : 'tone-neutral';
              const gcalUrl = buildGoogleCalendarUrl({
                title: `[${m.category}] ${m.title}`,
                date: m.date,
                time: '09:00',
                durationHours: 2,
                details: m.notes || `${state.boardName} milestone`,
              });

              return `
                <div class="milestone-row ${m.completed ? 'is-done' : ''}">
                  <label class="check-control">
                    <input
                      type="checkbox"
                      ${m.completed ? 'checked' : ''}
                      data-toggle-milestone="${escapeHtml(m.id)}"
                      aria-label="Mark ${escapeHtml(m.title)} complete"
                    />
                  </label>
                  <div>
                    <p class="milestone-title">${escapeHtml(m.title)}</p>
                    <p class="milestone-meta">${escapeHtml(m.category)} · ${escapeHtml(formatReadableDate(m.date))}</p>
                    ${m.notes ? `<p class="milestone-notes">${escapeHtml(m.notes)}</p>` : ''}
                  </div>
                  <div class="milestone-countdown tabular ${cdTone}" style="font-size:0.85rem;font-weight:700;">
                    ${escapeHtml(cdText)}
                  </div>
                  <div class="milestone-actions" style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;">
                    <a
                      href="${escapeHtml(gcalUrl)}"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="btn btn-ghost btn-sm"
                      aria-label="Add ${escapeHtml(m.title)} to Google Calendar"
                    >
                      Google Cal
                    </a>
                    <button
                      type="button"
                      class="btn btn-ghost btn-sm"
                      data-edit-milestone="${escapeHtml(m.id)}"
                      aria-label="Edit ${escapeHtml(m.title)}"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      class="btn btn-danger-ghost btn-sm"
                      data-delete-milestone="${escapeHtml(m.id)}"
                      aria-label="Delete ${escapeHtml(m.title)}"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      `
      : `
        <div class="empty-state">
          <p class="empty-title">No dates in ${escapeHtml(category)}</p>
          <p class="empty-desc">Track practical examinations, admit card collection, pre-boards, and result day here.</p>
          <button type="button" class="btn btn-primary btn-sm" data-action="open-add-milestone">+ Add Important Date</button>
        </div>
      `;

  return `
    <div class="view-panel">
      <div class="section-header-bar">
        <div>
          <h1 class="section-title">Important Dates &amp; Milestones</h1>
          <p class="section-subtitle">Keep practicals, admit cards, pre-boards, and result day in one timeline.</p>
        </div>
        <div class="toolbar-row">
          <button type="button" class="btn btn-secondary btn-sm" data-action="export-ics">Download .ics</button>
          <button type="button" class="btn btn-primary btn-sm" data-action="open-add-milestone">+ Add Important Date</button>
        </div>
      </div>

      <section class="surface-panel">
        <div class="panel-header">
          <div class="segmented-bar" role="group" aria-label="Filter milestone categories">
            ${categories
              .map(
                (cat) => `
              <button
                type="button"
                class="segment-btn ${category === cat ? 'is-active' : ''}"
                data-date-category="${escapeHtml(cat)}"
              >
                ${escapeHtml(cat)}
              </button>
            `
              )
              .join('')}
          </div>
        </div>
        ${listHtml}
      </section>
    </div>
  `;
}

/**
 * View 5: Readiness Dashboard, Smart Warnings, Reminders & Backup
 */
export function renderReadinessView(state, now = new Date()) {
  const sorted = sortExamsChronologically(state.exams);
  const overall = calculateOverallReadiness(state.exams, now);
  const streak = calculateStreak(state.studyLog, now);
  const warnings = detectSmartWarnings(state.exams, state.milestones, now);
  const stats = calculateStatsData(state.exams, now);

  const notifSupported = typeof window !== 'undefined' && 'Notification' in window;
  const notifPermission = notifSupported ? window.Notification.permission : 'unsupported';

  // Bar graph rows for subjects
  const subjectBarsHtml =
    stats.subjectBars.length > 0
      ? `
        <div class="bar-chart-list" data-testid="subject-bar-chart">
          ${stats.subjectBars
            .map(
              (bar) => `
            <div class="bar-chart-item">
              <div class="bar-chart-head">
                <button type="button" class="btn-ghost bar-subject-link" data-open-syllabus="${escapeHtml(bar.id)}">
                  ${escapeHtml(bar.subject)}
                </button>
                <span class="bar-chart-numbers tabular">
                  <span>${bar.percent}% syllabus</span>
                  <span class="meta-sep" aria-hidden="true">·</span>
                  <span class="${toneClass(bar.tone)}">${bar.readinessScore}/100 readiness</span>
                </span>
              </div>
              <div class="bar-dual-group" aria-label="${escapeHtml(bar.subject)}: ${bar.percent}% syllabus completed, readiness score ${bar.readinessScore} out of 100">
                <div class="bar-track-row">
                  <span class="bar-row-label">Syllabus</span>
                  <div class="bar-track">
                    <div class="bar-fill is-syllabus" style="width:${bar.percent}%"></div>
                  </div>
                  <span class="bar-row-val tabular">${bar.done}/${bar.total}</span>
                </div>
                <div class="bar-track-row">
                  <span class="bar-row-label">Readiness</span>
                  <div class="bar-track">
                    <div class="bar-fill ${progressFillClass(bar.tone)}" style="width:${bar.readinessScore}%"></div>
                  </div>
                  <span class="bar-row-val tabular">${bar.readinessScore}</span>
                </div>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      `
      : `<p class="panel-subtitle">Add subjects and chapters to view progress bar graphs.</p>`;

  // Pie Chart 1: Syllabus Breakdown (Completed / Scheduled / Backlog)
  const pieTotal = stats.syllabusPie.total;
  const syllabusSegments = [
    {
      label: 'Completed',
      value: stats.syllabusPie.completed,
      color: 'var(--success)',
      pct: pieTotal > 0 ? Math.round((stats.syllabusPie.completed / pieTotal) * 100) : 0,
      valueLabel: `${stats.syllabusPie.completed} chapters`,
    },
    {
      label: 'Scheduled',
      value: stats.syllabusPie.scheduled,
      color: 'var(--accent)',
      pct: pieTotal > 0 ? Math.round((stats.syllabusPie.scheduled / pieTotal) * 100) : 0,
      valueLabel: `${stats.syllabusPie.scheduled} chapters`,
    },
    {
      label: 'Backlog (Overdue)',
      value: stats.syllabusPie.backlog,
      color: 'var(--danger)',
      pct: pieTotal > 0 ? Math.round((stats.syllabusPie.backlog / pieTotal) * 100) : 0,
      valueLabel: `${stats.syllabusPie.backlog} chapters`,
    },
  ];
  const syllabusPieSvg = renderDonutChartSvg(
    syllabusSegments,
    `${overall.percent}%`,
    'Completed',
    `Syllabus completion pie chart: ${stats.syllabusPie.completed} completed, ${stats.syllabusPie.scheduled} scheduled, ${stats.syllabusPie.backlog} overdue`
  );

  // Pie Chart 2: Remaining Study Hours by Subject
  const hourSegments = stats.hoursBySubject
    .filter((h) => h.remainingMinutes > 0)
    .map((h, idx) => ({
      label: h.subject,
      value: h.remainingMinutes,
      color: CHART_PALETTE[idx % CHART_PALETTE.length],
      pct: h.sharePct,
      valueLabel: `${h.remainingHours}h`,
    }));

  const hoursPieSvg = renderDonutChartSvg(
    hourSegments,
    `${stats.totalRemainingHours}h`,
    'Remaining',
    `Remaining study hours by subject pie chart: ${stats.totalRemainingHours} hours left across ${hourSegments.length} subjects`
  );

  const tableRowsHtml =
    sorted.length > 0
      ? sorted
          .map((exam) => {
            const prog = calculateSubjectProgress(exam, now);
            const r = calculateReadinessScore(exam, now);
            return `
              <tr>
                <td>
                  <button type="button" class="btn-ghost" style="padding:0;min-height:auto;border:none;font-weight:600;color:var(--text-primary);" data-open-syllabus="${escapeHtml(exam.id)}">
                    ${escapeHtml(exam.subject)}
                  </button>
                </td>
                <td class="col-num">${r.daysLeft}d</td>
                <td class="col-num">${prog.done}/${prog.total} (${prog.percent}%)</td>
                <td class="col-num ${prog.overdueCount > 0 ? 'tone-danger' : ''}">${prog.overdueCount}</td>
                <td class="col-num" style="font-weight:700;">${r.score}/100</td>
                <td class="${toneClass(r.tone)}">${escapeHtml(r.status)}</td>
              </tr>
            `;
          })
          .join('')
      : `<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:24px;">No subjects available.</td></tr>`;

  const warningsHtml =
    warnings.length > 0
      ? `
        <div class="warnings-list" style="margin-bottom:0;">
          ${warnings
            .map(
              (w) => `
            <div class="warning-banner ${w.severity === 'danger' ? 'is-danger' : ''}">
              <div class="warning-copy">
                <p class="warning-meta">${escapeHtml(w.category)}</p>
                <p class="warning-title">${escapeHtml(w.title)}</p>
                <p class="warning-detail">${escapeHtml(w.detail)}</p>
              </div>
              <button
                type="button"
                class="btn btn-secondary btn-sm"
                data-warning-view="${escapeHtml(w.actionView)}"
                data-warning-exam="${escapeHtml(w.actionExamId || '')}"
              >
                ${escapeHtml(w.actionLabel)}
              </button>
            </div>
          `
            )
            .join('')}
        </div>
      `
      : `<p class="panel-subtitle tone-success">No schedule risks detected. All exam gaps and chapter targets are currently healthy.</p>`;

  const leadOptions = [7, 3, 1];

  return `
    <div class="view-panel">
      <div class="section-header-bar">
        <div class="board-heading-lockup">
          <span class="board-heading-logo" aria-hidden="true">${getBoardLogoSvg(state.boardId, 38)}</span>
          <div>
            <h1 class="section-title">Statistics &amp; Readiness</h1>
            <p class="section-subtitle">Visual subject bar graphs, syllabus pie charts, smart risk warnings, reminders, and backup.</p>
          </div>
        </div>
        <div class="toolbar-row">
          <button type="button" class="btn btn-secondary btn-sm" data-action="export-ics">Download .ics Calendar</button>
        </div>
      </div>

      <section class="kpi-strip" aria-label="Readiness overview">
        <div class="kpi-cell">
          <p class="kpi-label">Composite Readiness</p>
          <p class="kpi-value">${overall.score}/100</p>
          <p class="kpi-sub">Weighted by completion, schedule &amp; pace</p>
        </div>
        <div class="kpi-cell">
          <p class="kpi-label">Syllabus Coverage</p>
          <p class="kpi-value">${overall.percent}%</p>
          <p class="kpi-sub">${overall.completedChapters} / ${overall.totalChapters} chapters complete</p>
        </div>
        <div class="kpi-cell">
          <p class="kpi-label">Study Load Left</p>
          <p class="kpi-value">${stats.totalRemainingHours}h</p>
          <p class="kpi-sub">${stats.syllabusPie.backlog} overdue · ${stats.syllabusPie.scheduled} upcoming</p>
        </div>
        <div class="kpi-cell">
          <p class="kpi-label">Current Streak</p>
          <p class="kpi-value">${streak.currentStreak}d</p>
          <p class="kpi-sub">${streak.weekTotal} topics done in 7 days</p>
        </div>
      </section>

      <section class="surface-panel stats-bar-panel" aria-labelledby="stats-bar-heading">
        <div class="panel-header">
          <div>
            <h2 class="panel-title" id="stats-bar-heading">Subject Progress &amp; Readiness Bar Graph</h2>
            <p class="panel-subtitle">Compare syllabus completion against readiness score for every board subject.</p>
          </div>
          <div class="chart-key-inline">
            <span class="legend-item"><span class="legend-swatch is-indigo"></span>Syllabus %</span>
            <span class="meta-sep" aria-hidden="true">·</span>
            <span class="legend-item"><span class="legend-swatch is-green"></span>Readiness</span>
          </div>
        </div>
        ${subjectBarsHtml}
      </section>

      <div class="pie-charts-grid">
        <section class="surface-panel pie-card" data-testid="syllabus-pie-chart" aria-labelledby="pie-syllabus-heading">
          <div class="panel-header">
            <div>
              <h2 class="panel-title" id="pie-syllabus-heading">Syllabus Status Distribution</h2>
              <p class="panel-subtitle">Completed chapters vs. scheduled upcoming vs. backlog.</p>
            </div>
          </div>
          <div class="pie-layout">
            ${syllabusPieSvg}
            <div class="pie-legend">
              ${syllabusSegments
                .map(
                  (seg) => `
                <div class="pie-legend-row">
                  <span class="pie-legend-left">
                    <span class="pie-swatch" style="background:${seg.color}"></span>
                    <span class="pie-legend-label">${escapeHtml(seg.label)}</span>
                  </span>
                  <span class="pie-legend-val tabular">${seg.value} (${seg.pct}%)</span>
                </div>
              `
                )
                .join('')}
            </div>
          </div>
        </section>

        <section class="surface-panel pie-card" data-testid="hours-pie-chart" aria-labelledby="pie-hours-heading">
          <div class="panel-header">
            <div>
              <h2 class="panel-title" id="pie-hours-heading">Remaining Study Load by Subject</h2>
              <p class="panel-subtitle">Estimated study hours left across each subject.</p>
            </div>
          </div>
          <div class="pie-layout">
            ${hoursPieSvg}
            <div class="pie-legend">
              ${
                hourSegments.length > 0
                  ? hourSegments
                      .map(
                        (seg) => `
                      <div class="pie-legend-row">
                        <span class="pie-legend-left">
                          <span class="pie-swatch" style="background:${seg.color}"></span>
                          <span class="pie-legend-label">${escapeHtml(seg.label)}</span>
                        </span>
                        <span class="pie-legend-val tabular">${escapeHtml(seg.valueLabel)} (${seg.pct}%)</span>
                      </div>
                    `
                      )
                      .join('')
                  : `<p class="panel-subtitle tone-success">All scheduled study hours completed.</p>`
              }
            </div>
          </div>
        </section>
      </div>

      <section class="surface-panel" style="margin-bottom:24px;">
        <div class="panel-header">
          <div>
            <h2 class="panel-title">Subject Readiness Matrix</h2>
            <p class="panel-subtitle">Transparent 0–100 score combining syllabus progress (70%), schedule adherence (20%), and revision buffer (10%).</p>
          </div>
        </div>
        <div class="chapter-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Subject</th>
                <th class="col-num">Days Left</th>
                <th class="col-num">Chapters</th>
                <th class="col-num">Overdue</th>
                <th class="col-num">Readiness</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${tableRowsHtml}
            </tbody>
          </table>
        </div>
      </section>

      <section class="surface-panel">
        <div class="panel-header">
          <div>
            <h2 class="panel-title">Smart Warnings (${warnings.length})</h2>
            <p class="panel-subtitle">Detects exams packed within 2 days, overdue chapters, high daily workloads, and imminent milestones.</p>
          </div>
        </div>
        ${warningsHtml}
      </section>

      <div class="settings-grid">
        <section class="surface-panel">
          <div class="panel-header">
            <div>
              <h2 class="panel-title">Exam &amp; Study Reminders</h2>
              <p class="panel-subtitle">Browser alerts for upcoming board dates and daily study check-ins.</p>
            </div>
          </div>

          <p style="font-size:0.84rem;color:var(--text-secondary);">
            Status: <strong>${state.reminders.enabled ? 'Enabled' : 'Paused'}</strong> · Browser permission: <strong>${escapeHtml(notifPermission)}</strong>
          </p>

          <div class="checkbox-row" role="group" aria-label="Reminder lead times">
            ${leadOptions
              .map(
                (days) => `
              <label class="checkbox-label">
                <input
                  type="checkbox"
                  data-reminder-lead="${days}"
                  ${state.reminders.daysBefore.includes(days) ? 'checked' : ''}
                />
                <span>${days} day${days === 1 ? '' : 's'} before</span>
              </label>
            `
              )
              .join('')}
          </div>

          <div class="toolbar-row">
            <button type="button" class="btn btn-primary btn-sm" data-action="toggle-reminders">
              ${state.reminders.enabled ? 'Pause Reminders' : 'Enable Reminders'}
            </button>
            <button type="button" class="btn btn-secondary btn-sm" data-action="test-reminder">
              Send Test Alert
            </button>
          </div>
        </section>

        <section class="surface-panel">
          <div class="panel-header">
            <div>
              <h2 class="panel-title">Calendar Export &amp; Local Backup</h2>
              <p class="panel-subtitle">All data saves automatically in your browser. Export anytime for Calendar apps or backup.</p>
            </div>
          </div>

          <div class="toolbar-row" style="margin-top:8px;">
            <button type="button" class="btn btn-primary btn-sm" data-action="export-ics">Download .ics File</button>
            <button type="button" class="btn btn-secondary btn-sm" data-action="export-json">Backup JSON</button>
            <label class="btn btn-secondary btn-sm" style="cursor:pointer;">
              Restore JSON
              <input type="file" id="import-json-input" accept="application/json" style="display:none;" />
            </label>
            <button type="button" class="btn btn-ghost btn-sm" data-action="open-presets">Run Setup Wizard</button>
          </div>
        </section>
      </div>
    </div>
  `;
}
