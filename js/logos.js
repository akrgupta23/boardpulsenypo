/**
 * BoardPulse — Crisp Inline Academic Vector Emblems & Theme Icons
 * Zero external image dependencies; adapts seamlessly to Light & Dark modes.
 */

export function getAppLogoSvg(size = 24) {
  return `
    <svg class="brand-logo-svg" width="${size}" height="${size}" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <rect x="2" y="2" width="24" height="24" rx="6" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.8"/>
      <circle cx="14" cy="14" r="7" stroke="currentColor" stroke-width="1.8"/>
      <path d="M14 9.5V14L17 16" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M14 4.5V6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
    </svg>
  `;
}

/**
 * Distinct, refined institutional vector crest for CBSE, CISCE (ICSE/ISC), and Manual boards.
 */
export function getBoardLogoSvg(boardId, size = 34) {
  const id = String(boardId || '').toLowerCase();

  if (id === 'cbse') {
    // CBSE Circular Academic Seal — concentric heritage ring + open book + flame crest
    return `
      <svg class="board-logo-svg board-logo-cbse" width="${size}" height="${size}" viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <circle cx="20" cy="20" r="18" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.7"/>
        <circle cx="20" cy="20" r="14.2" stroke="var(--accent)" stroke-width="0.9" stroke-dasharray="2.5 2"/>
        <path d="M20 11.2C21.6 13.1 22.3 14.5 21.8 16C21.4 17 20.8 17.5 20 18C19.2 17.5 18.6 17 18.2 16C17.7 14.5 18.4 13.1 20 11.2Z" fill="var(--accent)"/>
        <path d="M11.5 22.2C14.2 21.3 17.2 21.6 20 23.2C22.8 21.6 25.8 21.3 28.5 22.2V27.6C25.8 26.8 22.8 27.1 20 28.6C17.2 27.1 14.2 26.8 11.5 27.6V22.2Z" stroke="var(--accent)" stroke-width="1.6" stroke-linejoin="round"/>
        <line x1="20" y1="23.2" x2="20" y2="28.6" stroke="var(--accent)" stroke-width="1.5"/>
      </svg>
    `;
  }

  if (id === 'icse' || id === 'isc' || id === 'cisce') {
    // CISCE Collegiate Shield Crest — heraldic shield + academic chevron & quill star
    return `
      <svg class="board-logo-svg board-logo-cisce" width="${size}" height="${size}" viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <path d="M20 4L33 8.8V19.6C33 27.5 27.5 33.4 20 36C12.5 33.4 7 27.5 7 19.6V8.8L20 4Z" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.7" stroke-linejoin="round"/>
        <path d="M20 8.5L29 11.9V19.5C29 25.2 25.2 29.5 20 31.6C14.8 29.5 11 25.2 11 19.5V11.9L20 8.5Z" stroke="var(--accent)" stroke-width="0.9" stroke-opacity="0.55"/>
        <path d="M14.5 20.5L20 15L25.5 20.5" stroke="var(--accent)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M15.5 24.5H24.5" stroke="var(--accent)" stroke-width="1.7" stroke-linecap="round"/>
        <circle cx="20" cy="12.5" r="1.4" fill="var(--accent)"/>
      </svg>
    `;
  }

  // Other / State / Custom Board — Academic Mortarboard Emblem
  return `
    <svg class="board-logo-svg board-logo-custom" width="${size}" height="${size}" viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <rect x="4" y="4" width="32" height="32" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" stroke-width="1.5"/>
      <path d="M20 12.5L30.5 17.5L20 22.5L9.5 17.5L20 12.5Z" stroke="var(--text-primary)" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M13.5 19.6V25.2C13.5 26.8 16.4 28.2 20 28.2C23.6 28.2 26.5 26.8 26.5 25.2V19.6" stroke="var(--text-primary)" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M30.5 17.5V24.5" stroke="var(--text-primary)" stroke-width="1.6" stroke-linecap="round"/>
    </svg>
  `;
}

export function getThemeIconSvg(activeTheme) {
  if (activeTheme === 'dark') {
    return `
      <svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4"></circle>
        <line x1="12" y1="2" x2="12" y2="4.5"></line>
        <line x1="12" y1="19.5" x2="12" y2="22"></line>
        <line x1="4.93" y1="4.93" x2="6.7" y2="6.7"></line>
        <line x1="17.3" y1="17.3" x2="19.07" y2="19.07"></line>
        <line x1="2" y1="12" x2="4.5" y2="12"></line>
        <line x1="19.5" y1="12" x2="22" y2="12"></line>
        <line x1="4.93" y1="19.07" x2="6.7" y2="17.3"></line>
        <line x1="17.3" y1="6.7" x2="19.07" y2="4.93"></line>
      </svg>
    `;
  }
  return `
    <svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
    </svg>
  `;
}

/**
 * Uiverse-inspired celestial sun-to-moon sliding toggle internals (pure CSS + SVG).
 */
export function getUiverseThemeSwitchInner(activeTheme) {
  const isDark = activeTheme === 'dark';
  return `
    <span class="uiverse-switch-track ${isDark ? 'is-dark' : ''}" aria-hidden="true">
      <span class="uiverse-stars">
        <span class="uiverse-star s1"></span>
        <span class="uiverse-star s2"></span>
        <span class="uiverse-star s3"></span>
      </span>
      <span class="uiverse-clouds"></span>
      <span class="uiverse-orb"></span>
    </span>
  `;
}
