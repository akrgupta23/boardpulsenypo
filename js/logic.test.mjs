import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getCountdown,
  calculateSubjectProgress,
  calculateReadinessScore,
  generateTodayPlan,
  detectSmartWarnings,
  autoScheduleChapters,
  calculateStreak,
  generateICS,
  buildGoogleCalendarUrl,
  validateExamInput,
  validateMilestoneInput,
  validateChapterInput,
} from './logic.js';

const NOW = new Date(2026, 11, 5, 9, 0, 0); // Dec 5, 2026 09:00 local

test('getCountdown returns accurate days, hours, minutes for upcoming exam', () => {
  const result = getCountdown('2026-12-07', '11:30', NOW);
  assert.equal(result.isPast, false);
  assert.equal(result.days, 2);
  assert.equal(result.hours, 2);
  assert.equal(result.minutes, 30);
});

test('getCountdown marks past exams as completed', () => {
  const result = getCountdown('2026-12-01', '10:30', NOW);
  assert.equal(result.isPast, true);
  assert.equal(result.days, 0);
});

test('calculateSubjectProgress computes completion %, overdue count, and next due chapter', () => {
  const exam = {
    id: 'phy',
    subject: 'Physics',
    date: '2027-01-15',
    time: '10:30',
    chapters: [
      { id: 'c1', title: 'Electrostatics', targetDate: '2026-12-01', done: true },
      { id: 'c2', title: 'Magnetism', targetDate: '2026-12-03', done: false },
      { id: 'c3', title: 'Optics', targetDate: '2026-12-12', done: false },
      { id: 'c4', title: 'Atoms', targetDate: '2026-12-20', done: false },
    ],
  };
  const prog = calculateSubjectProgress(exam, NOW);
  assert.equal(prog.done, 1);
  assert.equal(prog.total, 4);
  assert.equal(prog.percent, 25);
  assert.equal(prog.overdueCount, 1);
  assert.equal(prog.nextDueChapter.id, 'c2');
});

test('calculateReadinessScore returns 100 Exam Ready when all chapters are completed', () => {
  const exam = {
    id: 'cs',
    subject: 'Computer Science',
    date: '2027-01-20',
    time: '10:30',
    chapters: [
      { id: 'c1', title: 'Python', targetDate: '2026-12-10', done: true },
      { id: 'c2', title: 'SQL', targetDate: '2026-12-15', done: true },
    ],
  };
  const r = calculateReadinessScore(exam, NOW);
  assert.equal(r.score, 100);
  assert.equal(r.status, 'Exam Ready');
});

test('generateTodayPlan prioritizes overdue chapters and updates when marked done', () => {
  const exams = [
    {
      id: 'phy',
      subject: 'Physics',
      date: '2027-01-10',
      time: '10:30',
      chapters: [
        { id: 'p1', title: 'Overdue Magnetism', targetDate: '2026-12-02', estMinutes: 60, done: false },
        { id: 'p2', title: 'Future Optics', targetDate: '2026-12-22', estMinutes: 60, done: false },
      ],
    },
    {
      id: 'math',
      subject: 'Mathematics',
      date: '2027-01-15',
      time: '10:30',
      chapters: [
        { id: 'm1', title: 'Due Today Integrals', targetDate: '2026-12-05', estMinutes: 60, done: false },
      ],
    },
  ];

  const plan1 = generateTodayPlan(exams, NOW, 120);
  assert.equal(plan1.tasks[0].chapterId, 'p1');
  assert.equal(plan1.tasks[0].isOverdue, true);
  assert.equal(plan1.tasks[1].chapterId, 'm1');

  // Mark p1 done and verify adaptive recalculation
  exams[0].chapters[0].done = true;
  const plan2 = generateTodayPlan(exams, NOW, 120);
  assert.equal(plan2.tasks[0].chapterId, 'm1');
  assert.equal(plan2.totalPendingCount, 2);
});

test('detectSmartWarnings flags tight exam gaps and behind-target subjects', () => {
  const exams = [
    {
      id: 'chem',
      subject: 'Chemistry',
      date: '2027-01-20',
      time: '10:30',
      chapters: [
        { id: 'c1', title: 'Kinetics', targetDate: '2026-12-01', done: false },
      ],
    },
    {
      id: 'math',
      subject: 'Mathematics',
      date: '2027-01-21',
      time: '10:30',
      chapters: [
        { id: 'm1', title: 'Calculus', targetDate: '2026-12-20', done: false },
      ],
    },
  ];
  const warnings = detectSmartWarnings(exams, [], NOW);
  assert.ok(warnings.some((w) => w.category === 'Tight Exam Gap'));
  assert.ok(warnings.some((w) => w.category === 'Behind Target'));
});

test('autoScheduleChapters places all pending dates before exam with buffer', () => {
  const exam = {
    id: 'bio',
    subject: 'Biology',
    date: '2026-12-25',
    time: '10:30',
    chapters: [
      { id: 'b1', title: 'Done Chapter', targetDate: '2026-11-30', done: true },
      { id: 'b2', title: 'Pending 1', targetDate: '2026-12-01', done: false },
      { id: 'b3', title: 'Pending 2', targetDate: '2026-12-02', done: false },
    ],
  };
  const updated = autoScheduleChapters(exam, NOW);
  assert.equal(updated[0].targetDate, '2026-11-30'); // unchanged
  assert.ok(updated[1].targetDate >= '2026-12-05');
  assert.ok(updated[2].targetDate <= '2026-12-22'); // 3-day revision buffer before Dec 25
});

test('calculateStreak computes consecutive active days properly', () => {
  const log = {
    '2026-12-03': 2,
    '2026-12-04': 1,
    '2026-12-05': 3,
  };
  const s = calculateStreak(log, NOW);
  assert.equal(s.currentStreak, 3);
  assert.equal(s.todayCount, 3);
  assert.equal(s.last7Days.length, 7);
});

test('generateICS and buildGoogleCalendarUrl produce valid calendar artifacts', () => {
  const exams = [
    {
      id: 'phy',
      subject: 'Physics',
      code: '042',
      date: '2027-02-20',
      time: '10:30',
      chapters: [{ id: '1', title: 'Optics', done: true }],
    },
  ];
  const milestones = [
    { id: 'm1', title: 'Admit Card Release', category: 'Admit Card', date: '2027-02-01', notes: 'Collect from school' },
  ];
  const ics = generateICS(exams, milestones, 'CBSE Class 12');
  assert.ok(ics.includes('BEGIN:VCALENDAR'));
  assert.ok(ics.includes('SUMMARY:Physics Board Exam'));
  assert.ok(ics.includes('SUMMARY:[Admit Card] Admit Card Release'));
  assert.ok(ics.includes('END:VCALENDAR'));

  const gcal = buildGoogleCalendarUrl({ title: 'Physics Board Exam', date: '2027-02-20', time: '10:30' });
  assert.ok(gcal.startsWith('https://calendar.google.com/calendar/render?'));
  assert.ok(gcal.includes('Physics+Board+Exam'));
});

test('validators reject empty inputs', () => {
  assert.equal(validateExamInput({ subject: '', date: '', time: '' }).valid, false);
  assert.equal(validateExamInput({ subject: 'Physics', date: '2027-02-20', time: '10:30' }).valid, true);
  assert.equal(validateMilestoneInput({ title: '', date: '2027-02-01', category: 'Practicals' }).valid, false);
  assert.equal(validateChapterInput({ title: '', targetDate: '2027-01-10', estMinutes: 45 }).valid, false);
});

import { buildCustomBoardState } from './boardData2027.js';

test('buildCustomBoardState builds verified CBSE Class 12 Pure Science + CS 2027 schedule and respects deselection', () => {
  const built = buildCustomBoardState({
    classLevel: '12',
    boardId: 'cbse',
    streamId: 'pure-science',
    selectedCoreIds: ['physics', 'chemistry', 'mathematics'], // deselected eng-core
    selectedOptionalIds: ['computer-science'],
    now: NOW,
  });

  assert.equal(built.exams.length, 4);
  assert.equal(built.exams[0].subject, 'Physics');
  assert.equal(built.exams[0].date, '2027-02-16');
  assert.equal(built.exams[3].subject, 'Computer Science');
  assert.equal(built.exams[3].date, '2027-03-31');
  assert.equal(built.sourceMeta.hostLabel, 'cbse.gov.in');
  assert.ok(built.milestones.some((m) => m.category === 'Practicals' && m.date === '2027-01-01'));
  assert.ok(built.exams[0].chapters.length >= 8);
});

test('buildCustomBoardState builds verified ICSE Class 10 2027 schedule with 10:15 AM timing', () => {
  const built = buildCustomBoardState({
    classLevel: '10',
    boardId: 'icse',
    streamId: 'icse-core',
    selectedCoreIds: ['eng-p1', 'mathematics', 'physics'],
    selectedOptionalIds: ['computer-applications'],
    now: NOW,
  });

  assert.equal(built.exams.length, 4);
  assert.equal(built.exams[0].date, '2027-02-15');
  assert.equal(built.exams[0].time, '10:15');
  assert.equal(built.sourceMeta.hostLabel, 'cisce.org');
});

test('buildCustomBoardState creates clean blank workspace for Others (Manual)', () => {
  const built = buildCustomBoardState({
    classLevel: '12',
    boardId: 'other',
    customBoardName: 'Maharashtra HSC 2027',
    now: NOW,
  });

  assert.equal(built.boardName, 'Maharashtra HSC 2027');
  assert.equal(built.exams.length, 0);
  assert.equal(built.onboardingCompleted, true);
});

import {
  getDayCalendarStatus,
  getMonthCalendarMatrix,
  getBacklogChapters,
  replanAllBacklogs,
  calculateStatsData,
} from './logic.js';

test('getDayCalendarStatus classifies green, yellow, red, and empty days accurately', () => {
  assert.equal(getDayCalendarStatus([]).status, 'empty');
  assert.equal(getDayCalendarStatus([{ done: true }, { done: true }]).status, 'green');
  assert.equal(getDayCalendarStatus([{ done: true }, { done: false }]).status, 'yellow');
  assert.equal(getDayCalendarStatus([{ done: false }, { done: false }]).status, 'red');
});

test('getBacklogChapters and replanAllBacklogs detect and clear overdue chapters smoothly', () => {
  const exams = [
    {
      id: 'phy',
      subject: 'Physics',
      date: '2027-01-15',
      time: '10:30',
      chapters: [
        { id: 'c1', title: 'Electrostatics', targetDate: '2026-12-01', estMinutes: 60, done: false },
        { id: 'c2', title: 'Magnetism', targetDate: '2026-12-03', estMinutes: 60, done: false },
        { id: 'c3', title: 'Optics', targetDate: '2026-12-20', estMinutes: 60, done: false },
      ],
    },
  ];

  const backlogsBefore = getBacklogChapters(exams, NOW);
  assert.equal(backlogsBefore.length, 2);
  assert.equal(backlogsBefore[0].chapterId, 'c1');

  const result = replanAllBacklogs(exams, NOW);
  assert.equal(result.replannedCount, 2);
  assert.deepEqual(result.affectedSubjects, ['Physics']);

  const backlogsAfter = getBacklogChapters(result.updatedExams, NOW);
  assert.equal(backlogsAfter.length, 0);
});

test('getMonthCalendarMatrix and calculateStatsData compute accurate chart and calendar metrics', () => {
  const exams = [
    {
      id: 'math',
      subject: 'Mathematics',
      date: '2027-01-20',
      time: '10:30',
      chapters: [
        { id: 'm1', title: 'Matrices', targetDate: '2026-12-05', estMinutes: 60, done: true },
        { id: 'm2', title: 'Integrals', targetDate: '2026-12-05', estMinutes: 60, done: false },
        { id: 'm3', title: 'Vectors', targetDate: '2026-12-02', estMinutes: 60, done: false },
      ],
    },
  ];

  const month = getMonthCalendarMatrix(2026, 11, exams, [], NOW); // Dec 2026
  const dec5 = month.cells.find((c) => !c.empty && c.dateKey === '2026-12-05');
  assert.equal(dec5.status, 'yellow');
  const dec2 = month.cells.find((c) => !c.empty && c.dateKey === '2026-12-02');
  assert.equal(dec2.status, 'red');

  const stats = calculateStatsData(exams, NOW);
  assert.equal(stats.syllabusPie.completed, 1);
  assert.equal(stats.syllabusPie.scheduled, 1);
  assert.equal(stats.syllabusPie.backlog, 1);
  assert.equal(stats.syllabusPie.total, 3);
  assert.equal(stats.totalRemainingHours, 2);
});

import { getDailyGreeting, generateRevisionsForExams } from './logic.js';

test('getDailyGreeting returns time-aware personalized headline and cycles motivational quotes', () => {
  const morning = getDailyGreeting('Ayush', new Date(2026, 11, 5, 9, 0, 0), 0);
  assert.equal(morning.headline, 'Good morning, Ayush');
  assert.ok(morning.quote.text.length > 10);

  const nextQuote = getDailyGreeting('Ayush', new Date(2026, 11, 5, 9, 0, 0), 1);
  assert.notEqual(nextQuote.quoteIndex, morning.quoteIndex);

  const evening = getDailyGreeting('', new Date(2026, 11, 5, 19, 30, 0), 0);
  assert.equal(evening.headline, 'Good evening, Champion');
});

test('generateRevisionsForExams populates revisions on the calendar and factors them into day status', () => {
  const exams = [
    {
      id: 'phys',
      subject: 'Physics',
      date: '2026-12-20',
      time: '10:30',
      chapters: [
        { id: 'p1', title: 'Electrostatics', targetDate: '2026-12-05', estMinutes: 60, done: true },
      ],
    },
  ];
  const revs = generateRevisionsForExams(exams, NOW);
  assert.ok(revs.length >= 2);
  assert.ok(revs.some((r) => r.date === '2026-12-19'));
  assert.ok(revs.some((r) => r.date === '2026-12-05'));

  // On Dec 5: 1 chapter done + 1 revision pending -> yellow!
  const month = getMonthCalendarMatrix(2026, 11, exams, [], NOW, revs);
  const dec5 = month.cells.find((c) => !c.empty && c.dateKey === '2026-12-05');
  assert.equal(dec5.status, 'yellow');
  assert.equal(dec5.revisions.length, 1);
});



