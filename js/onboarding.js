/**
 * BoardPulse — First-Time Visitor Welcome & 2027 Board Setup Wizard
 * Flow: Welcome (Preset vs Manual) -> Class (10th / 12th) -> Board (CBSE / ICSE / ISC / Others)
 *       -> Stream & Core Subjects (check/deselect) -> Optional Subjects -> Fetch 2027 Syllabus, Datesheet & Important Dates
 */

import {
  BOARD_SOURCES,
  STREAMS_BY_BOARD,
  SUBJECT_CATALOG,
  buildCustomBoardState,
  getMilestonesForBoard,
} from './boardData2027.js';
import { getAppLogoSvg, getBoardLogoSvg, getUiverseThemeSwitchInner } from './logos.js';
import { escapeHtml, formatReadableDate, formatReadableTime, formatShortDate } from './ui.js';

export function createWizardDraft(existingState = null) {
  const classLevel = existingState?.classLevel || null;
  const boardId = existingState?.boardId && existingState.boardId !== 'other' ? existingState.boardId : null;
  return {
    step: 'welcome', // 'welcome' | 'class' | 'board' | 'stream' | 'optional' | 'review'
    setupMode: 'preset', // 'preset' | 'manual'
    studentName: existingState?.studentName || '',
    classLevel,
    boardId,
    streamId: null,
    selectedCoreIds: [],
    selectedOptionalIds: [],
    customBoardName: '',
    isManualFlow: false,
    errorMessage: '',
    canClose: Boolean(existingState?.onboardingCompleted),
  };
}

function getStepIndex(step, isManual) {
  if (isManual) {
    const map = { welcome: 1, class: 2, board: 3 };
    return { current: map[step] || 1, total: 3 };
  }
  const map = { welcome: 1, class: 2, board: 3, stream: 4, optional: 5, review: 6 };
  return { current: map[step] || 1, total: 6 };
}

export function renderOnboardingWizard(draft, activeTheme = 'light', now = new Date()) {
  const { current, total } = getStepIndex(draft.step, draft.isManualFlow);
  const progressPct = Math.round((current / total) * 100);

  let bodyHtml = '';

  if (draft.step === 'welcome') {
    bodyHtml = `
      <div class="wizard-step-body">
        <p class="wizard-kicker">2027 Board Examination Season</p>
        <h1 class="wizard-heading">Welcome to BoardPulse. Let’s build your 2027 exam plan.</h1>
        <p class="wizard-lead">
          Track every upcoming board paper, practical exam, admit card date, and syllabus chapter in one calm workspace.
        </p>

        <div class="wizard-highlights">
          <div class="wizard-highlight-item">
            <p class="wizard-highlight-title">Verified 2027 Datesheets</p>
            <p class="wizard-highlight-desc">Official CBSE (cbse.gov.in) &amp; CISCE (cisce.org) 2027 timetables.</p>
          </div>
          <div class="wizard-highlight-item">
            <p class="wizard-highlight-title">Accurate 2026–27 Syllabi</p>
            <p class="wizard-highlight-desc">Stream-wise chapters auto-scheduled before each paper.</p>
          </div>
          <div class="wizard-highlight-item">
            <p class="wizard-highlight-title">Calendar, Stats &amp; Backlogs</p>
            <p class="wizard-highlight-desc">Daily timetable, visual analytics, and 1-click backlog replanning.</p>
          </div>
        </div>

        <div class="wizard-name-box">
          <label for="wizard-student-name" class="form-label">First, what should we call you?</label>
          <input
            type="text"
            id="wizard-student-name"
            class="form-input wizard-name-input"
            placeholder="Enter your first name (e.g. Ayush)"
            value="${escapeHtml(draft.studentName || '')}"
            maxlength="40"
            autocomplete="given-name"
          />
          <p class="wizard-name-hint">We’ll greet you personally on your dashboard with daily study motivation.</p>
        </div>

        <p class="wizard-question">Would you like to load an official 2027 board preset?</p>

        <div class="wizard-choice-grid">
          <button type="button" class="wizard-choice-card is-recommended" data-wiz-action="choose-preset">
            <div class="wizard-choice-top">
              <span class="wizard-choice-title">Yes, load a 2027 board preset</span>
              <span class="wizard-choice-tag">Recommended</span>
            </div>
            <p class="wizard-choice-desc">Pick your Class (10th/12th), Board, Stream, and Optional subjects to auto-fetch your 2027 syllabus, datesheet &amp; milestones.</p>
          </button>

          <button type="button" class="wizard-choice-card" data-wiz-action="choose-manual">
            <div class="wizard-choice-top">
              <span class="wizard-choice-title">No, start manually</span>
            </div>
            <p class="wizard-choice-desc">Open a clean blank workspace and enter your own board name, exam dates, and syllabus chapters from scratch.</p>
          </button>
        </div>
      </div>
    `;
  } else if (draft.step === 'class') {
    bodyHtml = `
      <div class="wizard-step-body">
        <p class="wizard-kicker">Step 2 of ${total} · Class Selection</p>
        <h1 class="wizard-heading">Which board class are you appearing for in 2027?</h1>
        <p class="wizard-lead">We’ll match your board options, syllabus structure, and official 2027 timetable to your class.</p>

        <div class="wizard-choice-grid">
          <button type="button" class="wizard-choice-card ${draft.classLevel === '10' ? 'is-selected' : ''}" data-wiz-class="10">
            <div class="wizard-choice-top">
              <span class="wizard-choice-title">Class 10</span>
              <span class="wizard-choice-meta">Secondary Board</span>
            </div>
            <p class="wizard-choice-desc">CBSE Class 10, ICSE Class 10 (CISCE), or other State / International boards.</p>
          </button>

          <button type="button" class="wizard-choice-card ${draft.classLevel === '12' ? 'is-selected' : ''}" data-wiz-class="12">
            <div class="wizard-choice-top">
              <span class="wizard-choice-title">Class 12</span>
              <span class="wizard-choice-meta">Senior Secondary</span>
            </div>
            <p class="wizard-choice-desc">CBSE Class 12, ISC Class 12 (CISCE), or other State / International boards across Science, Commerce &amp; Arts.</p>
          </button>
        </div>

        <div class="wizard-nav-footer">
          <button type="button" class="btn btn-secondary" data-wiz-back="welcome">Back</button>
        </div>
      </div>
    `;
  } else if (draft.step === 'board') {
    const isClass10 = draft.classLevel === '10';
    const boardOptions = isClass10
      ? [
          {
            id: 'cbse',
            title: 'CBSE — Class 10',
            meta: 'cbse.gov.in · Feb 16 – Mar 9, 2027',
            desc: 'Official Central Board of Secondary Education 2027 Date Sheet (Circular Nov 6, 2026) & NCERT 2026–27 syllabus.',
          },
          {
            id: 'icse',
            title: 'ICSE — Class 10 (CISCE)',
            meta: 'cisce.org · Feb 15 – Mar 31, 2027',
            desc: 'Official Council for the Indian School Certificate Examinations 2027 Timetable (Released Nov 10, 2026).',
          },
          {
            id: 'other',
            title: 'Others (Manual Setup)',
            meta: 'State / IB / IGCSE / Custom',
            desc: 'Enter your board name and add your own exam dates and chapters manually.',
          },
        ]
      : [
          {
            id: 'cbse',
            title: 'CBSE — Class 12',
            meta: 'cbse.gov.in · Feb 16 – Apr 9, 2027',
            desc: 'Official Central Board of Secondary Education 2027 Date Sheet (Circular Nov 6, 2026) & NCERT 2026–27 syllabus.',
          },
          {
            id: 'isc',
            title: 'ISC — Class 12 (CISCE)',
            meta: 'cisce.org · Feb 9 – Apr 8, 2027',
            desc: 'Official Council for the Indian School Certificate Examinations 2027 Timetable (Released Nov 10, 2026).',
          },
          {
            id: 'other',
            title: 'Others (Manual Setup)',
            meta: 'State / IB / IGCSE / Custom',
            desc: 'Enter your board name and add your own exam dates and chapters manually.',
          },
        ];

    bodyHtml = `
      <div class="wizard-step-body">
        <p class="wizard-kicker">Step 3 of ${total} · Class ${escapeHtml(draft.classLevel)} Board</p>
        <h1 class="wizard-heading">Select your examination board</h1>
        <p class="wizard-lead">Choose your official board to fetch the verified 2027 datesheet and practical window, or choose Others for manual entry.</p>

        <div class="wizard-stack-grid">
          ${boardOptions
            .map(
              (b) => `
            <button type="button" class="wizard-choice-card wizard-board-card ${draft.boardId === b.id ? 'is-selected' : ''}" data-wiz-board="${b.id}">
              <div class="wizard-board-row">
                <div class="wizard-board-logo">${getBoardLogoSvg(b.id, 40)}</div>
                <div class="wizard-board-copy">
                  <div class="wizard-choice-top">
                    <span class="wizard-choice-title">${escapeHtml(b.title)}</span>
                    <span class="wizard-choice-meta">${escapeHtml(b.meta)}</span>
                  </div>
                  <p class="wizard-choice-desc">${escapeHtml(b.desc)}</p>
                </div>
              </div>
            </button>
          `
            )
            .join('')}
        </div>

        ${
          draft.boardId === 'other'
            ? `
          <div class="wizard-manual-box">
            <label for="wizard-custom-board" class="form-label">Your Board Name (optional)</label>
            <input
              type="text"
              id="wizard-custom-board"
              class="form-input"
              placeholder="e.g. Maharashtra HSC, Tamil Nadu State Board, IGCSE"
              value="${escapeHtml(draft.customBoardName || '')}"
              maxlength="60"
            />
            <div style="margin-top:12px;">
              <button type="button" class="btn btn-primary" data-wiz-action="finish-manual">
                Open Manual Workspace
              </button>
            </div>
          </div>
        `
            : ''
        }

        <div class="wizard-nav-footer">
          <button type="button" class="btn btn-secondary" data-wiz-back="class">Back</button>
        </div>
      </div>
    `;
  } else if (draft.step === 'stream') {
    const boardKey = `${draft.boardId}-${draft.classLevel}`;
    const streams = STREAMS_BY_BOARD[boardKey] || [];
    const catalog = SUBJECT_CATALOG[boardKey] || {};
    const activeStream = streams.find((s) => s.id === draft.streamId) || streams[0];
    const isClass12 = draft.classLevel === '12';

    bodyHtml = `
      <div class="wizard-step-body">
        <p class="wizard-kicker">Step 4 of ${total} · ${escapeHtml(draft.boardId.toUpperCase())} Class ${escapeHtml(draft.classLevel)}</p>
        <h1 class="wizard-heading">${isClass12 ? 'Choose your stream & core subjects' : 'Confirm your core subjects'}</h1>
        <p class="wizard-lead">
          ${
            isClass12
              ? 'Select your stream below. All core subjects are pre-checked—uncheck any subject you are not appearing for.'
              : 'All standard Class 10 core subjects are pre-checked below—uncheck any subject you are exempt from or not taking.'
          }
        </p>

        <div class="wizard-stream-grid">
          ${streams
            .map(
              (s) => `
            <button
              type="button"
              class="wizard-stream-btn ${activeStream?.id === s.id ? 'is-selected' : ''}"
              data-wiz-stream="${escapeHtml(s.id)}"
            >
              <span class="wizard-stream-name">${escapeHtml(s.name)}</span>
              <span class="wizard-stream-sub">${escapeHtml(s.subtitle)}</span>
            </button>
          `
            )
            .join('')}
        </div>

        ${
          activeStream
            ? `
          <div class="wizard-subject-section">
            <div class="wizard-subject-header">
              <h2 class="panel-title">Subjects Offered in ${escapeHtml(activeStream.name)}</h2>
              <span class="panel-subtitle">${draft.selectedCoreIds.length} of ${activeStream.coreIds.length} selected</span>
            </div>

            <div class="wizard-check-list" data-testid="wizard-core-subjects">
              ${activeStream.coreIds
                .map((subId) => {
                  const sub = catalog[subId];
                  if (!sub) return '';
                  const checked = draft.selectedCoreIds.includes(subId);
                  return `
                    <label class="wizard-check-row ${checked ? 'is-checked' : ''}">
                      <input
                        type="checkbox"
                        data-wiz-core-toggle="${escapeHtml(subId)}"
                        ${checked ? 'checked' : ''}
                      />
                      <div class="wizard-check-info">
                        <span class="wizard-check-title">${escapeHtml(sub.subject)}</span>
                        <span class="wizard-check-meta">Code ${escapeHtml(sub.code)} · ${sub.chapters.length} syllabus units</span>
                      </div>
                      <span class="wizard-check-date tabular">${escapeHtml(formatShortDate(sub.date))}, 2027</span>
                    </label>
                  `;
                })
                .join('')}
            </div>
          </div>
        `
            : ''
        }

        ${draft.errorMessage ? `<p class="form-error" role="alert" style="margin-top:10px;">${escapeHtml(draft.errorMessage)}</p>` : ''}

        <div class="wizard-nav-footer">
          <button type="button" class="btn btn-secondary" data-wiz-back="board">Back</button>
          <button type="button" class="btn btn-primary" data-wiz-action="to-optional">Continue to Optional Subject</button>
        </div>
      </div>
    `;
  } else if (draft.step === 'optional') {
    const boardKey = `${draft.boardId}-${draft.classLevel}`;
    const streams = STREAMS_BY_BOARD[boardKey] || [];
    const catalog = SUBJECT_CATALOG[boardKey] || {};
    const activeStream = streams.find((s) => s.id === draft.streamId) || streams[0];

    // Exclude anything already checked in core
    const coreSet = new Set(draft.selectedCoreIds);
    const optionalChoices = (activeStream?.optionalIds || []).filter((id) => !coreSet.has(id) && catalog[id]);

    bodyHtml = `
      <div class="wizard-step-body">
        <p class="wizard-kicker">Step 5 of ${total} · Optional / 5th &amp; 6th Subject</p>
        <h1 class="wizard-heading">Choose your optional subject(s)</h1>
        <p class="wizard-lead">Select any optional or additional subject you’ve opted for in 2027 (or leave unchecked to skip).</p>

        <div class="wizard-check-list" data-testid="wizard-optional-subjects">
          ${optionalChoices
            .map((subId) => {
              const sub = catalog[subId];
              const checked = draft.selectedOptionalIds.includes(subId);
              return `
                <label class="wizard-check-row ${checked ? 'is-checked' : ''}">
                  <input
                    type="checkbox"
                    data-wiz-opt-toggle="${escapeHtml(subId)}"
                    ${checked ? 'checked' : ''}
                  />
                  <div class="wizard-check-info">
                    <span class="wizard-check-title">${escapeHtml(sub.subject)}</span>
                    <span class="wizard-check-meta">Code ${escapeHtml(sub.code)} · ${sub.chapters.length} syllabus units</span>
                  </div>
                  <span class="wizard-check-date tabular">${escapeHtml(formatShortDate(sub.date))}, 2027</span>
                </label>
              `;
            })
            .join('')}
        </div>

        ${draft.errorMessage ? `<p class="form-error" role="alert" style="margin-top:10px;">${escapeHtml(draft.errorMessage)}</p>` : ''}

        <div class="wizard-nav-footer">
          <button type="button" class="btn btn-secondary" data-wiz-back="stream">Back</button>
          <button type="button" class="btn btn-primary" data-wiz-action="to-review">
            Fetch 2027 Syllabus &amp; Datesheet
          </button>
        </div>
      </div>
    `;
  } else if (draft.step === 'review') {
    const previewState = buildCustomBoardState({
      classLevel: draft.classLevel,
      boardId: draft.boardId,
      streamId: draft.streamId,
      selectedCoreIds: draft.selectedCoreIds,
      selectedOptionalIds: draft.selectedOptionalIds,
      now,
    });
    const source = BOARD_SOURCES[draft.boardId] || BOARD_SOURCES.cbse;
    const totalChapters = previewState.exams.reduce((sum, e) => sum + e.chapters.length, 0);
    const milestones = getMilestonesForBoard(`${draft.boardId}-${draft.classLevel}`);

    bodyHtml = `
      <div class="wizard-step-body">
        <p class="wizard-kicker">Step 6 of ${total} · 2027 Board Package Ready</p>
        <h1 class="wizard-heading">${escapeHtml(previewState.boardName)}</h1>
        <p class="wizard-lead">
          Fetched <strong>${previewState.exams.length} subjects</strong> (${totalChapters} syllabus chapters) and <strong>${milestones.length} important 2027 dates</strong>.
        </p>

        <div class="source-verify-box">
          <div style="display:flex;align-items:center;gap:14px;min-width:0;">
            <div class="wizard-board-logo">${getBoardLogoSvg(draft.boardId, 38)}</div>
            <div style="min-width:0;">
              <p class="source-verify-label">Trusted Datesheet Source</p>
              <p class="source-verify-name">${escapeHtml(source.name)} — Circular dated ${escapeHtml(source.circularDate)}</p>
              <p class="source-verify-note">${escapeHtml(source.timingNote)}</p>
            </div>
          </div>
          ${
            source.url
              ? `<a href="${escapeHtml(source.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Verify on ${escapeHtml(source.hostLabel)}</a>`
              : ''
          }
        </div>

        <div class="wizard-review-grid">
          <div class="wizard-review-col">
            <h2 class="panel-title" style="margin-bottom:10px;">Official 2027 Datesheet &amp; Syllabus</h2>
            <div class="wizard-mini-list" data-testid="wizard-review-exams">
              ${previewState.exams
                .map(
                  (ex) => `
                <div class="wizard-mini-row">
                  <div>
                    <p class="wizard-mini-title">${escapeHtml(ex.subject)}</p>
                    <p class="wizard-mini-meta">Code ${escapeHtml(ex.code)} · ${ex.chapters.length} chapters auto-scheduled</p>
                  </div>
                  <div class="wizard-mini-right tabular">
                    <span>${escapeHtml(formatReadableDate(ex.date))}</span>
                    <span class="wizard-mini-time">${escapeHtml(formatReadableTime(ex.time))}</span>
                  </div>
                </div>
              `
                )
                .join('')}
            </div>
          </div>

          <div class="wizard-review-col">
            <h2 class="panel-title" style="margin-bottom:10px;">2027 Important Dates</h2>
            <div class="wizard-mini-list">
              ${milestones
                .map(
                  (m) => `
                <div class="wizard-mini-row">
                  <div>
                    <p class="wizard-mini-title">${escapeHtml(m.title)}</p>
                    <p class="wizard-mini-meta">${escapeHtml(m.category)}</p>
                  </div>
                  <div class="wizard-mini-right tabular">
                    <span>${escapeHtml(formatShortDate(m.date))}, ${escapeHtml(m.date.slice(0, 4))}</span>
                  </div>
                </div>
              `
                )
                .join('')}
            </div>
          </div>
        </div>

        <div class="wizard-nav-footer">
          <button type="button" class="btn btn-secondary" data-wiz-back="optional">Back</button>
          <button type="button" class="btn btn-primary" data-wiz-action="finish-preset">
            Launch My 2027 Study Plan
          </button>
        </div>
      </div>
    `;
  }

  const nextThemeLabel = activeTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';

  return `
    <div class="wizard-shell" role="dialog" aria-modal="true" aria-label="BoardPulse 2027 Setup Wizard">
      <div class="wizard-card">
        <div class="wizard-topbar">
          <div class="brand-lockup">
            ${getAppLogoSvg(24)}
            <span class="brand-wordmark">BoardPulse</span>
          </div>
          <div class="wizard-topbar-right">
            <span class="tabular" style="font-size:0.8rem;color:var(--text-muted);">Step ${current} of ${total}</span>
            <button
              type="button"
              class="uiverse-theme-switch"
              data-wiz-action="toggle-theme"
              aria-label="${nextThemeLabel}"
              aria-pressed="${activeTheme === 'dark' ? 'true' : 'false'}"
              title="${nextThemeLabel}"
            >
              ${getUiverseThemeSwitchInner(activeTheme)}
            </button>
            ${
              draft.canClose
                ? `<button type="button" class="btn btn-ghost btn-sm" data-wiz-action="close-wizard">Cancel</button>`
                : ''
            }
          </div>
        </div>

        <div class="wizard-progress-track" aria-hidden="true">
          <div class="wizard-progress-fill" style="width:${progressPct}%"></div>
        </div>

        ${bodyHtml}
      </div>
    </div>
  `;
}
