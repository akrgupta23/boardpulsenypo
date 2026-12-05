/**
 * BoardPulse — Application Controller & Event Coordinator
 * Pure vanilla ES Module JavaScript — zero frameworks, zero Node runtime required.
 */

import { STREAMS_BY_BOARD, buildCustomBoardState } from './boardData2027.js';
import {
  autoScheduleChapters,
  calculateOverallReadiness,
  calculateStreak,
  detectSmartWarnings,
  generateICS,
  getBacklogChapters,
  getCountdown,
  replanAllBacklogs,
  sortExamsChronologically,
  toDateKey,
  validateChapterInput,
  validateExamInput,
  validateMilestoneInput,
} from './logic.js';
import { getBoardLogoSvg, getUiverseThemeSwitchInner } from './logos.js';
import { createWizardDraft, renderOnboardingWizard } from './onboarding.js';
import {
  createDefaultPresetState,
  exportStateJson,
  hasSavedState,
  loadState,
  parseImportedState,
  resolveEffectiveTheme,
  saveState,
} from './storage.js';
import {
  renderDatesView,
  renderExamsView,
  renderReadinessView,
  renderSyllabusView,
  renderTimetableView,
  renderTodayView,
} from './ui.js';

const VIEW_TITLES = {
  today: "Today's Study Brief",
  timetable: 'Study Timetable & Backlogs',
  exams: 'Board Exam Schedule',
  syllabus: 'Syllabus Preparation Timeline',
  dates: 'Important Dates & Milestones',
  readiness: 'Statistics & Readiness',
};

const params = new URLSearchParams(window.location.search);
const autoStartRequested = params.get('autostart') === '1';
const isFirstTimeVisitor = !hasSavedState();

let state = isFirstTimeVisitor ? createDefaultPresetState() : loadState();
if (isFirstTimeVisitor && autoStartRequested) {
  saveState(state);
}

const initNow = new Date();
const uiState = {
  activeView: 'today',
  selectedExamId: sortExamsChronologically(state.exams)[0]?.id || null,
  examSearch: '',
  chapterFilter: 'all',
  dateCategory: 'All',
  calendarYear: initNow.getFullYear(),
  calendarMonth: initNow.getMonth(),
  selectedDate: toDateKey(initNow),
  quoteOffset: 0,
  editingName: false,
};

let wizardDraft = null;

const mainEl = document.getElementById('main-content');
const topbarTitleEl = document.getElementById('topbar-title');
const sidebarBoardEl = document.getElementById('sidebar-board-name');
const toastRegionEl = document.getElementById('toast-region');
const onboardingRootEl = document.getElementById('onboarding-root');

// Modals
const examModal = document.getElementById('exam-modal');
const examForm = document.getElementById('exam-form');
const milestoneModal = document.getElementById('milestone-modal');
const milestoneForm = document.getElementById('milestone-form');

function createId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function showToast(message) {
  if (!toastRegionEl) return;
  while (toastRegionEl.children.length >= 2) {
    toastRegionEl.firstElementChild?.remove();
  }
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  toastRegionEl.appendChild(el);
  window.setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 180ms ease';
    window.setTimeout(() => el.remove(), 200);
  }, 2600);
}

function applyTheme(themePreference) {
  const effective = resolveEffectiveTheme(themePreference);
  document.documentElement.setAttribute('data-theme', effective);
  const toggleBtn = document.getElementById('btn-theme-toggle');
  if (toggleBtn) {
    const nextLabel = effective === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
    toggleBtn.innerHTML = getUiverseThemeSwitchInner(effective);
    toggleBtn.setAttribute('aria-label', nextLabel);
    toggleBtn.setAttribute('aria-pressed', effective === 'dark' ? 'true' : 'false');
    toggleBtn.setAttribute('title', nextLabel);
  }
}

function persistAndRender() {
  saveState(state);
  renderChrome();
  renderActiveView();
}

function renderChrome() {
  const now = new Date();
  const overall = calculateOverallReadiness(state.exams, now);
  const streak = calculateStreak(state.studyLog, now);
  const warnings = detectSmartWarnings(state.exams, state.milestones, now);
  const backlogs = getBacklogChapters(state.exams, now);

  if (sidebarBoardEl) sidebarBoardEl.textContent = state.boardName;
  const sidebarBoardLogoEl = document.getElementById('sidebar-board-logo');
  if (sidebarBoardLogoEl) {
    sidebarBoardLogoEl.innerHTML = getBoardLogoSvg(state.boardId, 26);
  }
  if (topbarTitleEl) topbarTitleEl.textContent = VIEW_TITLES[uiState.activeView] || 'BoardPulse';

  const setElText = (id, txt) => {
    const el = document.getElementById(id);
    if (el) el.textContent = txt;
  };

  setElText('nav-backlog-count', String(backlogs.length));
  setElText('nav-exams-count', String(state.exams.length));
  setElText('nav-syllabus-pct', `${overall.percent}%`);
  setElText('nav-dates-count', String(state.milestones.length));
  setElText('nav-warnings-count', String(warnings.length));
  setElText('sidebar-streak-value', `${streak.currentStreak} ${streak.currentStreak === 1 ? 'day' : 'days'}`);
  setElText(
    'sidebar-streak-sub',
    streak.todayCount > 0
      ? `${streak.todayCount} chapter${streak.todayCount === 1 ? '' : 's'} logged today`
      : 'Complete a chapter to extend today'
  );

  // Sync active nav buttons (desktop & mobile)
  document.querySelectorAll('[data-view]').forEach((btn) => {
    const isActive = btn.getAttribute('data-view') === uiState.activeView;
    btn.classList.toggle('is-active', isActive);
    if (isActive) {
      btn.setAttribute('aria-current', 'page');
    } else {
      btn.removeAttribute('aria-current');
    }
  });
}

function renderActiveView() {
  if (!mainEl) return;
  const now = new Date();

  switch (uiState.activeView) {
    case 'timetable':
      mainEl.innerHTML = renderTimetableView(state, uiState, now);
      break;
    case 'exams':
      mainEl.innerHTML = renderExamsView(state, uiState, now);
      break;
    case 'syllabus':
      mainEl.innerHTML = renderSyllabusView(state, uiState, now);
      break;
    case 'dates':
      mainEl.innerHTML = renderDatesView(state, uiState, now);
      break;
    case 'readiness':
      mainEl.innerHTML = renderReadinessView(state, now);
      break;
    case 'today':
    default:
      mainEl.innerHTML = renderTodayView(state, now, uiState);
      break;
  }
}

function switchView(viewName, examId = null) {
  if (!VIEW_TITLES[viewName]) return;
  uiState.activeView = viewName;
  if (examId) {
    uiState.selectedExamId = examId;
  }
  renderChrome();
  renderActiveView();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * Lightweight 1-second live countdown ticker — updates only countdown nodes in place.
 */
function tickCountdowns() {
  const now = new Date();
  document.querySelectorAll('[data-countdown-date]').forEach((el) => {
    const date = el.getAttribute('data-countdown-date');
    const time = el.getAttribute('data-countdown-time') || '10:30';
    const kind = el.getAttribute('data-countdown-kind');
    const cd = getCountdown(date, time, now);

    if (kind === 'hero') {
      const dEl = el.querySelector('[data-unit="days"]');
      const hEl = el.querySelector('[data-unit="hours"]');
      const mEl = el.querySelector('[data-unit="minutes"]');
      const sEl = el.querySelector('[data-unit="seconds"]');
      if (dEl) dEl.textContent = String(cd.days).padStart(2, '0');
      if (hEl) hEl.textContent = String(cd.hours).padStart(2, '0');
      if (mEl) mEl.textContent = String(cd.minutes).padStart(2, '0');
      if (sEl) sEl.textContent = String(cd.seconds).padStart(2, '0');
    } else if (kind === 'compact') {
      el.textContent = cd.compactLabel;
    }
  });
}

/* ==========================================================================
   First-Time Welcome & 2027 Board Setup Wizard Controller
   ========================================================================== */

function openOnboardingWizard(allowClose = true) {
  wizardDraft = createWizardDraft(allowClose ? state : null);
  wizardDraft.canClose = allowClose;
  renderWizard();
}

function closeOnboardingWizard() {
  wizardDraft = null;
  if (onboardingRootEl) {
    onboardingRootEl.hidden = true;
    onboardingRootEl.innerHTML = '';
  }
  document.body.style.overflow = '';
}

function renderWizard() {
  if (!onboardingRootEl || !wizardDraft) return;
  onboardingRootEl.hidden = false;
  document.body.style.overflow = 'hidden';
  const effectiveTheme = resolveEffectiveTheme(state.theme);
  onboardingRootEl.innerHTML = renderOnboardingWizard(wizardDraft, effectiveTheme, new Date());
}

function selectWizardStream(streamId) {
  const boardKey = `${wizardDraft.boardId}-${wizardDraft.classLevel}`;
  const streams = STREAMS_BY_BOARD[boardKey] || [];
  const chosen = streams.find((s) => s.id === streamId) || streams[0];
  if (!chosen) return;
  wizardDraft.streamId = chosen.id;
  wizardDraft.selectedCoreIds = [...chosen.coreIds];
  wizardDraft.selectedOptionalIds = [];
  wizardDraft.errorMessage = '';
}

onboardingRootEl?.addEventListener('click', (e) => {
  if (!wizardDraft) return;
  const btn = e.target.closest('button');
  if (!btn) return;

  const action = btn.getAttribute('data-wiz-action');
  if (action === 'toggle-theme') {
    toggleTheme();
    return;
  }

  if (action === 'close-wizard') {
    closeOnboardingWizard();
    return;
  }

  if (action === 'choose-preset') {
    const nameEl = document.getElementById('wizard-student-name');
    if (nameEl) wizardDraft.studentName = nameEl.value.trim();
    wizardDraft.setupMode = 'preset';
    wizardDraft.isManualFlow = false;
    wizardDraft.step = 'class';
    wizardDraft.errorMessage = '';
    renderWizard();
    return;
  }

  if (action === 'choose-manual') {
    const nameEl = document.getElementById('wizard-student-name');
    if (nameEl) wizardDraft.studentName = nameEl.value.trim();
    wizardDraft.setupMode = 'manual';
    wizardDraft.isManualFlow = true;
    wizardDraft.boardId = 'other';
    wizardDraft.classLevel = '12';
    const manualState = buildCustomBoardState({
      studentName: wizardDraft.studentName,
      classLevel: '12',
      boardId: 'other',
      customBoardName: 'My 2027 Board Examinations',
      now: new Date(),
    });
    manualState.theme = state.theme;
    state = manualState;
    uiState.selectedExamId = null;
    closeOnboardingWizard();
    persistAndRender();
    showToast('Blank manual workspace ready — add your exams anytime.');
    return;
  }

  const classVal = btn.getAttribute('data-wiz-class');
  if (classVal) {
    wizardDraft.classLevel = classVal;
    wizardDraft.boardId = null;
    wizardDraft.streamId = null;
    wizardDraft.selectedCoreIds = [];
    wizardDraft.selectedOptionalIds = [];
    wizardDraft.step = 'board';
    wizardDraft.errorMessage = '';
    renderWizard();
    return;
  }

  const boardVal = btn.getAttribute('data-wiz-board');
  if (boardVal) {
    wizardDraft.boardId = boardVal;
    wizardDraft.errorMessage = '';
    if (boardVal === 'other') {
      wizardDraft.isManualFlow = true;
      renderWizard();
      document.getElementById('wizard-custom-board')?.focus();
      return;
    }
    wizardDraft.isManualFlow = false;
    const boardKey = `${boardVal}-${wizardDraft.classLevel}`;
    const streams = STREAMS_BY_BOARD[boardKey] || [];
    if (streams[0]) {
      selectWizardStream(streams[0].id);
    }
    wizardDraft.step = 'stream';
    renderWizard();
    return;
  }

  const streamVal = btn.getAttribute('data-wiz-stream');
  if (streamVal) {
    selectWizardStream(streamVal);
    renderWizard();
    return;
  }

  const backStep = btn.getAttribute('data-wiz-back');
  if (backStep) {
    wizardDraft.step = backStep;
    wizardDraft.errorMessage = '';
    renderWizard();
    return;
  }

  if (action === 'to-optional') {
    wizardDraft.errorMessage = '';
    wizardDraft.step = 'optional';
    renderWizard();
    return;
  }

  if (action === 'to-review') {
    if (wizardDraft.selectedCoreIds.length === 0 && wizardDraft.selectedOptionalIds.length === 0) {
      wizardDraft.errorMessage = 'Please select at least one subject to build your 2027 timetable.';
      renderWizard();
      return;
    }
    wizardDraft.errorMessage = '';
    wizardDraft.step = 'review';
    renderWizard();
    return;
  }

  if (action === 'finish-manual') {
    const customNameInput = document.getElementById('wizard-custom-board');
    const customBoardName = customNameInput ? customNameInput.value.trim() : wizardDraft.customBoardName;
    const manualState = buildCustomBoardState({
      studentName: wizardDraft.studentName,
      classLevel: wizardDraft.classLevel || '12',
      boardId: 'other',
      customBoardName,
      now: new Date(),
    });
    manualState.theme = state.theme;
    state = manualState;
    uiState.selectedExamId = null;
    closeOnboardingWizard();
    persistAndRender();
    showToast(`Started manual workspace for ${state.boardName}.`);
    return;
  }

  if (action === 'finish-preset') {
    const builtState = buildCustomBoardState({
      studentName: wizardDraft.studentName,
      classLevel: wizardDraft.classLevel,
      boardId: wizardDraft.boardId,
      streamId: wizardDraft.streamId,
      selectedCoreIds: wizardDraft.selectedCoreIds,
      selectedOptionalIds: wizardDraft.selectedOptionalIds,
      now: new Date(),
    });
    builtState.theme = state.theme;
    state = builtState;
    uiState.selectedExamId = sortExamsChronologically(state.exams)[0]?.id || null;
    uiState.activeView = 'today';
    closeOnboardingWizard();
    persistAndRender();
    showToast(`Loaded ${state.boardName} with verified 2027 datesheet & syllabus.`);
  }
});

onboardingRootEl?.addEventListener('change', (e) => {
  if (!wizardDraft) return;
  const target = e.target;
  if (!(target instanceof HTMLInputElement)) return;

  if (target.hasAttribute('data-wiz-core-toggle')) {
    const id = target.getAttribute('data-wiz-core-toggle');
    const set = new Set(wizardDraft.selectedCoreIds);
    if (target.checked) set.add(id);
    else set.delete(id);
    wizardDraft.selectedCoreIds = [...set];
    wizardDraft.errorMessage = '';
    renderWizard();
    return;
  }

  if (target.hasAttribute('data-wiz-opt-toggle')) {
    const id = target.getAttribute('data-wiz-opt-toggle');
    const set = new Set(wizardDraft.selectedOptionalIds);
    if (target.checked) set.add(id);
    else set.delete(id);
    wizardDraft.selectedOptionalIds = [...set];
    wizardDraft.errorMessage = '';
    renderWizard();
  }
});

onboardingRootEl?.addEventListener('input', (e) => {
  if (!wizardDraft) return;
  const target = e.target;
  if (!(target instanceof HTMLInputElement)) return;
  if (target.id === 'wizard-custom-board') {
    wizardDraft.customBoardName = target.value;
  } else if (target.id === 'wizard-student-name') {
    wizardDraft.studentName = target.value;
  }
});

/* ==========================================================================
   Modal Controllers
   ========================================================================== */

function clearFormErrors(form) {
  form.querySelectorAll('.form-error').forEach((el) => {
    el.textContent = '';
  });
}

function openExamModal(exam = null) {
  clearFormErrors(examForm);
  const titleEl = document.getElementById('exam-modal-title');
  const submitBtn = document.getElementById('exam-submit-btn');

  if (exam) {
    titleEl.textContent = 'Edit Board Exam';
    submitBtn.textContent = 'Update Exam';
    document.getElementById('exam-id-input').value = exam.id;
    document.getElementById('exam-subject-input').value = exam.subject;
    document.getElementById('exam-date-input').value = exam.date;
    document.getElementById('exam-time-input').value = exam.time || '10:30';
    document.getElementById('exam-code-input').value = exam.code || '';
  } else {
    titleEl.textContent = 'Add Board Exam';
    submitBtn.textContent = 'Save Exam';
    examForm.reset();
    document.getElementById('exam-id-input').value = '';
    document.getElementById('exam-time-input').value = '10:30';
  }

  examModal.showModal();
  document.getElementById('exam-subject-input').focus();
}

function openMilestoneModal(milestone = null) {
  clearFormErrors(milestoneForm);
  const titleEl = document.getElementById('milestone-modal-title');
  const submitBtn = document.getElementById('milestone-submit-btn');

  if (milestone) {
    titleEl.textContent = 'Edit Important Date';
    submitBtn.textContent = 'Update Date';
    document.getElementById('milestone-id-input').value = milestone.id;
    document.getElementById('milestone-title-input').value = milestone.title;
    document.getElementById('milestone-category-input').value = milestone.category;
    document.getElementById('milestone-date-input').value = milestone.date;
    document.getElementById('milestone-notes-input').value = milestone.notes || '';
  } else {
    titleEl.textContent = 'Add Important Date';
    submitBtn.textContent = 'Save Date';
    milestoneForm.reset();
    document.getElementById('milestone-id-input').value = '';
  }

  milestoneModal.showModal();
  document.getElementById('milestone-title-input').focus();
}

/* ==========================================================================
   Export & Notification Actions
   ========================================================================== */

function triggerFileDownload(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function handleExportICS() {
  const ics = generateICS(state.exams, state.milestones, state.boardName);
  const safeName = state.boardName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  triggerFileDownload(`${safeName || 'board-exams'}.ics`, ics, 'text/calendar;charset=utf-8');
  showToast('Calendar file (.ics) downloaded — import into Google or Apple Calendar.');
}

function handleExportJson() {
  const json = exportStateJson(state);
  triggerFileDownload(`boardpulse-backup-${toDateKey()}.json`, json, 'application/json');
  showToast('Study plan backup saved as JSON.');
}

async function handleToggleReminders() {
  if (state.reminders.enabled) {
    state.reminders.enabled = false;
    persistAndRender();
    showToast('Study reminders paused.');
    return;
  }

  if ('Notification' in window && window.Notification.permission === 'default') {
    try {
      await window.Notification.requestPermission();
    } catch {
      // Fallback gracefully
    }
  }

  state.reminders.enabled = true;
  persistAndRender();
  showToast('Reminders enabled for upcoming exams and daily study check-ins.');
}

function handleTestReminder() {
  const warnings = detectSmartWarnings(state.exams, state.milestones, new Date());
  const message =
    warnings.length > 0
      ? `${warnings[0].category}: ${warnings[0].title}`
      : 'BoardPulse Reminder: Time to review your next chapter on Today’s Plan.';

  if ('Notification' in window && window.Notification.permission === 'granted') {
    new window.Notification('BoardPulse Study Reminder', { body: message });
    showToast('Browser notification sent.');
  } else {
    showToast(message);
  }
}

/* ==========================================================================
   State Mutations
   ========================================================================== */

function toggleChapterDone(examId, chapterId, isDone) {
  const exam = state.exams.find((e) => e.id === examId);
  if (!exam) return;
  const chapter = (exam.chapters || []).find((c) => c.id === chapterId);
  if (!chapter) return;

  chapter.done = isDone;
  const todayKey = toDateKey(new Date());
  const prev = Number(state.studyLog[todayKey]) || 0;
  state.studyLog[todayKey] = isDone ? prev + 1 : Math.max(0, prev - 1);

  persistAndRender();
  showToast(isDone ? `Completed "${chapter.title}" — plan updated.` : `Marked "${chapter.title}" pending.`);
}

function toggleMilestoneDone(milestoneId, isDone) {
  const item = state.milestones.find((m) => m.id === milestoneId);
  if (!item) return;
  item.completed = isDone;
  persistAndRender();
  showToast(isDone ? `Marked "${item.title}" complete.` : `Reopened "${item.title}".`);
}

/* ==========================================================================
   Event Wiring
   ========================================================================== */

document.querySelectorAll('[data-view]').forEach((btn) => {
  btn.addEventListener('click', () => switchView(btn.getAttribute('data-view')));
});

document.querySelectorAll('[data-nav-link]').forEach((link) => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    switchView(link.getAttribute('data-nav-link'));
  });
});

document.getElementById('btn-add-exam')?.addEventListener('click', () => openExamModal());
document.getElementById('btn-export-ics')?.addEventListener('click', handleExportICS);
document.getElementById('btn-open-presets')?.addEventListener('click', () => openOnboardingWizard(true));

function toggleTheme() {
  const currentEffective = resolveEffectiveTheme(state.theme);
  state.theme = currentEffective === 'dark' ? 'light' : 'dark';
  applyTheme(state.theme);
  if (hasSavedState()) {
    saveState(state);
  }
  if (wizardDraft) {
    renderWizard();
  }
}

document.getElementById('btn-theme-toggle')?.addEventListener('click', toggleTheme);

// Sync automatically when OS/browser theme changes if user hasn't overridden it
if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  const onSystemThemeChange = () => {
    if (state.theme === 'system') {
      applyTheme('system');
      if (wizardDraft) renderWizard();
    }
  };
  if (typeof mediaQuery.addEventListener === 'function') {
    mediaQuery.addEventListener('change', onSystemThemeChange);
  }
}

// Modal close buttons & backdrop click
document.querySelectorAll('[data-close-modal]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const dialog = document.getElementById(btn.getAttribute('data-close-modal'));
    if (dialog && dialog.open) dialog.close();
  });
});

[examModal, milestoneModal].forEach((dialog) => {
  dialog?.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });
});

// Exam form submission with strict validation
examForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  clearFormErrors(examForm);

  const id = document.getElementById('exam-id-input').value.trim();
  const subject = document.getElementById('exam-subject-input').value.trim();
  const date = document.getElementById('exam-date-input').value;
  const time = document.getElementById('exam-time-input').value;
  const code = document.getElementById('exam-code-input').value.trim();

  const check = validateExamInput({ subject, date, time });
  if (!check.valid) {
    if (check.errors.subject) document.getElementById('exam-subject-error').textContent = check.errors.subject;
    if (check.errors.date) document.getElementById('exam-date-error').textContent = check.errors.date;
    if (check.errors.time) document.getElementById('exam-time-error').textContent = check.errors.time;
    return;
  }

  if (id) {
    const existing = state.exams.find((item) => item.id === id);
    if (existing) {
      existing.subject = subject;
      existing.date = date;
      existing.time = time;
      existing.code = code;
      showToast(`Updated ${subject} exam.`);
    }
  } else {
    const newExam = {
      id: createId('exam'),
      subject,
      code,
      date,
      time,
      chapters: [],
    };
    state.exams.push(newExam);
    uiState.selectedExamId = newExam.id;
    showToast(`Added ${subject} to your exam countdown.`);
  }

  examModal.close();
  persistAndRender();
});

// Milestone form submission with strict validation
milestoneForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  clearFormErrors(milestoneForm);

  const id = document.getElementById('milestone-id-input').value.trim();
  const title = document.getElementById('milestone-title-input').value.trim();
  const category = document.getElementById('milestone-category-input').value;
  const date = document.getElementById('milestone-date-input').value;
  const notes = document.getElementById('milestone-notes-input').value.trim();

  const check = validateMilestoneInput({ title, date, category });
  if (!check.valid) {
    if (check.errors.title) document.getElementById('milestone-title-error').textContent = check.errors.title;
    if (check.errors.category) document.getElementById('milestone-category-error').textContent = check.errors.category;
    if (check.errors.date) document.getElementById('milestone-date-error').textContent = check.errors.date;
    return;
  }

  if (id) {
    const existing = state.milestones.find((m) => m.id === id);
    if (existing) {
      existing.title = title;
      existing.category = category;
      existing.date = date;
      existing.notes = notes;
      showToast(`Updated "${title}".`);
    }
  } else {
    state.milestones.push({
      id: createId('ms'),
      title,
      category,
      date,
      notes,
      completed: false,
    });
    showToast(`Added "${title}" to Important Dates.`);
  }

  milestoneModal.close();
  persistAndRender();
});

// Delegated click events inside #main-content
mainEl?.addEventListener('click', (e) => {
  const target = e.target.closest('button, [data-action]');
  if (!target) return;

  const action = target.getAttribute('data-action');
  if (action === 'open-add-exam') return openExamModal();
  if (action === 'open-add-milestone') return openMilestoneModal();
  if (action === 'open-presets') return openOnboardingWizard(true);
  if (action === 'export-ics') return handleExportICS();
  if (action === 'export-json') return handleExportJson();
  if (action === 'toggle-reminders') return handleToggleReminders();
  if (action === 'test-reminder') return handleTestReminder();

  if (action === 'next-quote') {
    uiState.quoteOffset += 1;
    renderActiveView();
    return;
  }

  if (action === 'edit-name') {
    uiState.editingName = true;
    renderActiveView();
    document.getElementById('inline-student-name')?.focus();
    return;
  }

  if (action === 'cancel-edit-name') {
    uiState.editingName = false;
    renderActiveView();
    return;
  }

  const deleteRevId = target.getAttribute('data-delete-revision');
  if (deleteRevId) {
    state.revisions = (state.revisions || []).filter((r) => r.id !== deleteRevId);
    persistAndRender();
    showToast('Revision session removed from calendar.');
    return;
  }

  if (action === 'replan-backlogs') {
    const result = replanAllBacklogs(state.exams, new Date());
    if (result.replannedCount === 0) {
      showToast('No backlogs to replan — all pending targets are up to date.');
      return;
    }
    state.exams = result.updatedExams;
    persistAndRender();
    showToast(
      `Replanned ${result.replannedCount} backlog topic${result.replannedCount === 1 ? '' : 's'} into your current syllabus across ${result.affectedSubjects.length} subject${result.affectedSubjects.length === 1 ? '' : 's'}.`
    );
    return;
  }

  const calNav = target.getAttribute('data-cal-nav');
  if (calNav) {
    if (calNav === 'prev') {
      if (uiState.calendarMonth === 0) {
        uiState.calendarMonth = 11;
        uiState.calendarYear -= 1;
      } else {
        uiState.calendarMonth -= 1;
      }
    } else if (calNav === 'next') {
      if (uiState.calendarMonth === 11) {
        uiState.calendarMonth = 0;
        uiState.calendarYear += 1;
      } else {
        uiState.calendarMonth += 1;
      }
    } else if (calNav === 'today') {
      const today = new Date();
      uiState.calendarYear = today.getFullYear();
      uiState.calendarMonth = today.getMonth();
      uiState.selectedDate = toDateKey(today);
    }
    renderActiveView();
    return;
  }

  const calSelect = target.getAttribute('data-cal-select');
  if (calSelect) {
    uiState.selectedDate = calSelect;
    renderActiveView();
    return;
  }

  const viewJump = target.getAttribute('data-view-jump');
  if (viewJump) return switchView(viewJump);

  const openSyllabusId = target.getAttribute('data-open-syllabus');
  if (openSyllabusId) return switchView('syllabus', openSyllabusId);

  const warningView = target.getAttribute('data-warning-view');
  if (warningView) {
    const examId = target.getAttribute('data-warning-exam') || null;
    return switchView(warningView, examId);
  }

  const budgetAttr = target.getAttribute('data-set-budget');
  if (budgetAttr) {
    state.dailyMinutesBudget = Number(budgetAttr) || 180;
    persistAndRender();
    return;
  }

  const selectSubjectId = target.getAttribute('data-select-subject');
  if (selectSubjectId) {
    uiState.selectedExamId = selectSubjectId;
    renderActiveView();
    return;
  }

  const chapterFilter = target.getAttribute('data-chapter-filter');
  if (chapterFilter) {
    uiState.chapterFilter = chapterFilter;
    renderActiveView();
    return;
  }

  const dateCategory = target.getAttribute('data-date-category');
  if (dateCategory) {
    uiState.dateCategory = dateCategory;
    renderActiveView();
    return;
  }

  const editExamId = target.getAttribute('data-edit-exam');
  if (editExamId) {
    const exam = state.exams.find((item) => item.id === editExamId);
    if (exam) openExamModal(exam);
    return;
  }

  const deleteExamId = target.getAttribute('data-delete-exam');
  if (deleteExamId) {
    const exam = state.exams.find((item) => item.id === deleteExamId);
    state.exams = state.exams.filter((item) => item.id !== deleteExamId);
    if (uiState.selectedExamId === deleteExamId) {
      uiState.selectedExamId = sortExamsChronologically(state.exams)[0]?.id || null;
    }
    persistAndRender();
    if (exam) showToast(`Removed ${exam.subject} exam.`);
    return;
  }

  const deleteChapterId = target.getAttribute('data-delete-chapter');
  if (deleteChapterId) {
    const examId = target.getAttribute('data-exam-id');
    const exam = state.exams.find((item) => item.id === examId);
    if (exam) {
      exam.chapters = (exam.chapters || []).filter((c) => c.id !== deleteChapterId);
      persistAndRender();
      showToast('Chapter removed from syllabus.');
    }
    return;
  }

  const autoScheduleId = target.getAttribute('data-auto-schedule');
  if (autoScheduleId) {
    const exam = state.exams.find((item) => item.id === autoScheduleId);
    if (exam) {
      exam.chapters = autoScheduleChapters(exam, new Date());
      persistAndRender();
      showToast(`Re-balanced pending target dates for ${exam.subject} with a 3-day revision buffer.`);
    }
    return;
  }

  const editMilestoneId = target.getAttribute('data-edit-milestone');
  if (editMilestoneId) {
    const m = state.milestones.find((item) => item.id === editMilestoneId);
    if (m) openMilestoneModal(m);
    return;
  }

  const deleteMilestoneId = target.getAttribute('data-delete-milestone');
  if (deleteMilestoneId) {
    const m = state.milestones.find((item) => item.id === deleteMilestoneId);
    state.milestones = state.milestones.filter((item) => item.id !== deleteMilestoneId);
    persistAndRender();
    if (m) showToast(`Removed "${m.title}".`);
  }
});

// Delegated change events (checkboxes, reminder leads, JSON file restore)
mainEl?.addEventListener('change', (e) => {
  const target = e.target;
  if (!(target instanceof HTMLInputElement)) return;

  if (target.hasAttribute('data-toggle-chapter')) {
    const chapterId = target.getAttribute('data-toggle-chapter');
    const examId = target.getAttribute('data-exam-id');
    toggleChapterDone(examId, chapterId, target.checked);
    return;
  }

  if (target.hasAttribute('data-toggle-revision')) {
    const revId = target.getAttribute('data-toggle-revision');
    const rev = (state.revisions || []).find((r) => r.id === revId);
    if (rev) {
      rev.done = target.checked;
      const todayKey = toDateKey(new Date());
      const prev = Number(state.studyLog[todayKey]) || 0;
      state.studyLog[todayKey] = rev.done ? prev + 1 : Math.max(0, prev - 1);
      persistAndRender();
      showToast(rev.done ? `Revision completed: "${rev.title}".` : `Reopened revision "${rev.title}".`);
    }
    return;
  }

  if (target.hasAttribute('data-toggle-milestone')) {
    const milestoneId = target.getAttribute('data-toggle-milestone');
    toggleMilestoneDone(milestoneId, target.checked);
    return;
  }

  if (target.hasAttribute('data-reminder-lead')) {
    const days = Number(target.getAttribute('data-reminder-lead'));
    const set = new Set(state.reminders.daysBefore);
    if (target.checked) set.add(days);
    else set.delete(days);
    state.reminders.daysBefore = [...set].sort((a, b) => b - a);
    saveState(state);
    showToast('Reminder lead times updated.');
    return;
  }

  if (target.id === 'import-json-input' && target.files?.[0]) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = parseImportedState(String(reader.result || ''));
        state = imported;
        applyTheme(state.theme);
        uiState.selectedExamId = sortExamsChronologically(state.exams)[0]?.id || null;
        persistAndRender();
        showToast('Backup restored successfully.');
      } catch (err) {
        showToast(err.message || 'Could not parse backup JSON file.');
      }
    };
    reader.readAsText(target.files[0]);
  }
});

// Delegated input event for live exam search (preserve focus)
mainEl?.addEventListener('input', (e) => {
  const target = e.target;
  if (target instanceof HTMLInputElement && target.id === 'exam-search-input') {
    const caret = target.selectionStart ?? target.value.length;
    uiState.examSearch = target.value;
    renderActiveView();
    const restored = document.getElementById('exam-search-input');
    if (restored) {
      restored.focus();
      restored.setSelectionRange(caret, caret);
    }
  }
});

// Delegated form submit for inline forms (Edit Name, Add Revision, Assign Topic, Add Chapter)
mainEl?.addEventListener('submit', (e) => {
  const form = e.target;
  if (!(form instanceof HTMLFormElement)) return;

  if (form.id === 'edit-name-form') {
    e.preventDefault();
    const input = document.getElementById('inline-student-name');
    state.studentName = input ? input.value.trim() : '';
    uiState.editingName = false;
    persistAndRender();
    showToast(state.studentName ? `Welcome, ${state.studentName}!` : 'Display name cleared.');
    return;
  }

  if (form.id === 'add-revision-form') {
    e.preventDefault();
    const subjectEl = document.getElementById('rev-subject-select');
    const titleEl = document.getElementById('rev-title-input');
    const subject = subjectEl ? subjectEl.value : 'General Revision';
    const rawTitle = titleEl ? titleEl.value.trim() : '';
    if (!rawTitle) return;

    state.revisions = Array.isArray(state.revisions) ? state.revisions : [];
    state.revisions.push({
      id: createId('rev'),
      examId: null,
      subject,
      title: rawTitle,
      date: uiState.selectedDate,
      estMinutes: 45,
      done: false,
    });
    persistAndRender();
    showToast(`Added revision "${rawTitle}" on ${uiState.selectedDate}.`);
    return;
  }

  if (form.id === 'assign-day-chapter-form') {
    e.preventDefault();
    const selectEl = document.getElementById('assign-chapter-select');
    const raw = selectEl ? selectEl.value : '';
    const [examId, chapterId] = raw.split('::');
    const exam = state.exams.find((item) => item.id === examId);
    const chapter = exam?.chapters?.find((c) => c.id === chapterId);
    if (!exam || !chapter) return;

    chapter.targetDate = uiState.selectedDate;
    persistAndRender();
    showToast(`Scheduled "${chapter.title}" (${exam.subject}) for ${uiState.selectedDate}.`);
    return;
  }

  if (form.id !== 'add-chapter-form') return;
  e.preventDefault();

  const examId = form.getAttribute('data-exam-id');
  const titleEl = document.getElementById('chapter-title-input');
  const dateEl = document.getElementById('chapter-date-input');
  const minsEl = document.getElementById('chapter-mins-input');
  const titleErrEl = document.getElementById('chapter-title-error');
  const dateErrEl = document.getElementById('chapter-date-error');

  if (titleErrEl) titleErrEl.textContent = '';
  if (dateErrEl) dateErrEl.textContent = '';

  const title = titleEl.value.trim();
  const targetDate = dateEl.value;
  const estMinutes = Number(minsEl.value) || 60;

  const check = validateChapterInput({ title, targetDate, estMinutes });
  if (!check.valid) {
    if (check.errors.title && titleErrEl) titleErrEl.textContent = check.errors.title;
    if (check.errors.targetDate && dateErrEl) dateErrEl.textContent = check.errors.targetDate;
    return;
  }

  const exam = state.exams.find((item) => item.id === examId);
  if (!exam) return;

  exam.chapters = exam.chapters || [];
  exam.chapters.push({
    id: createId('ch'),
    title,
    targetDate,
    estMinutes,
    done: false,
  });

  persistAndRender();
  showToast(`Added "${title}" to ${exam.subject} syllabus.`);
});

// Initialize Application
applyTheme(state.theme);
renderChrome();
renderActiveView();
window.setInterval(tickCountdowns, 1000);

// Show First-Time Welcome & 2027 Setup Wizard automatically unless ?autostart=1 or already onboarded
if (isFirstTimeVisitor && !autoStartRequested) {
  openOnboardingWizard(false);
}
