/**
 * BoardPulse — LocalStorage persistence & system-aware theme state
 */

import { BOARD_SOURCES, STREAMS_BY_BOARD, buildCustomBoardState } from './boardData2027.js';
import { generateRevisionsForExams } from './logic.js';

export const STORAGE_KEY = 'boardpulse_state_v1';

export function getSystemTheme() {
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

export function resolveEffectiveTheme(themePreference = 'system') {
  if (themePreference === 'dark' || themePreference === 'light') {
    return themePreference;
  }
  return getSystemTheme();
}

export function createDefaultPresetState(now = new Date()) {
  const defaultStream = STREAMS_BY_BOARD['cbse-12'][0];
  const built = buildCustomBoardState({
    classLevel: '12',
    boardId: 'cbse',
    streamId: 'pure-science',
    selectedCoreIds: defaultStream.coreIds,
    selectedOptionalIds: ['computer-science'],
    now,
  });
  return {
    ...built,
    theme: 'system',
  };
}

export function hasSavedState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    return Boolean(parsed && parsed.onboardingCompleted === true && Array.isArray(parsed.exams));
  } catch {
    return false;
  }
}

export function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createDefaultPresetState();
    }
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.exams) || !Array.isArray(parsed.milestones)) {
      return createDefaultPresetState();
    }
    const themeVal =
      parsed.theme === 'dark' || parsed.theme === 'light' || parsed.theme === 'system'
        ? parsed.theme
        : 'system';

    return {
      version: 1,
      onboardingCompleted: Boolean(parsed.onboardingCompleted),
      studentName: String(parsed.studentName || '').trim(),
      presetId: parsed.presetId || 'custom',
      classLevel: parsed.classLevel || '12',
      boardId: parsed.boardId || 'cbse',
      streamId: parsed.streamId || 'pure-science',
      boardName: parsed.boardName || 'Board Examinations (2027)',
      sourceMeta: parsed.sourceMeta || BOARD_SOURCES[parsed.boardId] || BOARD_SOURCES.cbse,
      dailyMinutesBudget: Number(parsed.dailyMinutesBudget) || 180,
      theme: themeVal,
      reminders: {
        enabled: Boolean(parsed.reminders?.enabled),
        daysBefore: Array.isArray(parsed.reminders?.daysBefore) ? parsed.reminders.daysBefore : [7, 3, 1],
        dailyNudgeTime: parsed.reminders?.dailyNudgeTime || '18:00',
      },
      exams: parsed.exams,
      milestones: parsed.milestones,
      revisions: Array.isArray(parsed.revisions)
        ? parsed.revisions
        : generateRevisionsForExams(parsed.exams, new Date()),
      studyLog: parsed.studyLog && typeof parsed.studyLog === 'object' ? parsed.studyLog : {},
    };
  } catch {
    return createDefaultPresetState();
  }
}

export function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in private browsing modes
  }
}

export function exportStateJson(state) {
  return JSON.stringify(state, null, 2);
}

export function parseImportedState(jsonText) {
  const parsed = JSON.parse(jsonText);
  if (!parsed || !Array.isArray(parsed.exams) || !Array.isArray(parsed.milestones)) {
    throw new Error('Backup file is missing required exams or milestones lists.');
  }
  const themeVal =
    parsed.theme === 'dark' || parsed.theme === 'light' || parsed.theme === 'system'
      ? parsed.theme
      : 'system';

  return {
    version: 1,
    onboardingCompleted: true,
    studentName: String(parsed.studentName || '').trim(),
    presetId: parsed.presetId || 'imported',
    classLevel: parsed.classLevel || '12',
    boardId: parsed.boardId || 'other',
    streamId: parsed.streamId || 'custom',
    boardName: String(parsed.boardName || 'Board Examinations (2027)'),
    sourceMeta: parsed.sourceMeta || BOARD_SOURCES[parsed.boardId] || BOARD_SOURCES.other,
    dailyMinutesBudget: Number(parsed.dailyMinutesBudget) || 180,
    theme: themeVal,
    reminders: {
      enabled: Boolean(parsed.reminders?.enabled),
      daysBefore: Array.isArray(parsed.reminders?.daysBefore) ? parsed.reminders.daysBefore : [7, 3, 1],
      dailyNudgeTime: parsed.reminders?.dailyNudgeTime || '18:00',
    },
    exams: parsed.exams,
    milestones: parsed.milestones,
    revisions: Array.isArray(parsed.revisions)
      ? parsed.revisions
      : generateRevisionsForExams(parsed.exams, new Date()),
    studyLog: parsed.studyLog && typeof parsed.studyLog === 'object' ? parsed.studyLog : {},
  };
}
