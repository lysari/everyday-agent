const OBJECT_ICONS = `
  <linearGradient id="folder-back" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" class="stop-amber"/>
    <stop offset="1" class="stop-amber-dark"/>
  </linearGradient>
  <linearGradient id="folder-front" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" class="stop-amber-light"/>
    <stop offset="1" class="stop-amber"/>
  </linearGradient>
  <linearGradient id="invoice-page" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" class="stop-blue-light"/>
    <stop offset="1" class="stop-blue"/>
  </linearGradient>
  <linearGradient id="user-head" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" class="stop-violet-pale"/>
    <stop offset="1" class="stop-violet-light"/>
  </linearGradient>
  <linearGradient id="user-body" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" class="stop-violet"/>
    <stop offset="1" class="stop-violet-dark"/>
  </linearGradient>
  <linearGradient id="calendar-body" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" class="stop-red-pale"/>
    <stop offset="1" class="stop-red-pale-deep"/>
  </linearGradient>
  <linearGradient id="calendar-header" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" class="stop-red-light"/>
    <stop offset="1" class="stop-red"/>
  </linearGradient>
  <linearGradient id="rule-cover" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" class="stop-violet-light"/>
    <stop offset="1" class="stop-violet"/>
  </linearGradient>
  <linearGradient id="agent-head" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" class="stop-teal-light"/>
    <stop offset="1" class="stop-teal"/>
  </linearGradient>

  <symbol id="folder" viewBox="0 0 32 32">
    <path d="M3 7a2.5 2.5 0 0 1 2.5-2.5h6.2a2 2 0 0 1 1.5.7l2 2.3a2 2 0 0 0 1.5.7h9.8A2.5 2.5 0 0 1 29 10.7V25a2.5 2.5 0 0 1-2.5 2.5h-21A2.5 2.5 0 0 1 3 25Z" fill="url(#folder-back)"/>
    <rect x="6" y="10.5" width="20" height="8" rx="1.5" class="amber-pale"/>
    <path d="M3 15a2.5 2.5 0 0 1 2.5-2.5h21A2.5 2.5 0 0 1 29 15v10a2.5 2.5 0 0 1-2.5 2.5h-21A2.5 2.5 0 0 1 3 25Z" fill="url(#folder-front)"/>
    <rect x="7" y="21.5" width="8" height="2.2" rx="1.1" class="amber-pale"/>
  </symbol>
  <symbol id="invoice" viewBox="0 0 32 32">
    <path d="M8.5 2.5H19l7 7V27a2.5 2.5 0 0 1-2.5 2.5h-15A2.5 2.5 0 0 1 6 27V5a2.5 2.5 0 0 1 2.5-2.5Z" fill="url(#invoice-page)"/>
    <path d="M19 2.5V7a2.5 2.5 0 0 0 2.5 2.5H26Z" class="blue-pale"/>
    <rect x="9.5" y="7" width="6.5" height="2.6" rx="1.3" class="blue-pale"/>
    <rect x="9.5" y="13" width="7" height="1.8" rx=".9" class="blue-dark"/>
    <rect x="19" y="13" width="3.5" height="1.8" rx=".9" class="blue-dark"/>
    <rect x="9.5" y="17" width="5.5" height="1.8" rx=".9" class="blue-dark"/>
    <rect x="19" y="17" width="3.5" height="1.8" rx=".9" class="blue-dark"/>
    <rect x="9.5" y="22.5" width="8" height="4" rx="2" class="amber-fill"/>
  </symbol>
  <symbol id="user" viewBox="0 0 32 32">
    <path d="M4.5 27.8C4.5 22 9.6 18.5 16 18.5s11.5 3.5 11.5 9.3c0 1-.8 1.7-1.8 1.7H6.3c-1 0-1.8-.7-1.8-1.7Z" fill="url(#user-body)" data-from="bottom"/>
    <path d="M12.4 18.9 16 23.6l3.6-4.7a15 15 0 0 0-7.2 0Z" class="violet-pale" data-from="top"/>
    <circle cx="16" cy="9.5" r="7" fill="url(#user-head)" data-from="centre"/>
  </symbol>
  <symbol id="calendar" viewBox="0 0 32 32">
    <rect x="4" y="5" width="24" height="24" rx="3.5" fill="url(#calendar-body)"/>
    <path d="M4 8.5A3.5 3.5 0 0 1 7.5 5h17A3.5 3.5 0 0 1 28 8.5V12H4Z" fill="url(#calendar-header)"/>
    <rect x="9" y="2.5" width="2.8" height="6" rx="1.4" class="red-dark"/>
    <rect x="20.2" y="2.5" width="2.8" height="6" rx="1.4" class="red-dark"/>
    <rect x="8" y="15" width="4" height="4" rx="1" class="red-fill" opacity=".55"/>
    <rect x="14" y="15" width="4" height="4" rx="1" class="red-fill" opacity=".55"/>
    <rect x="20" y="15" width="4" height="4" rx="1" class="red-fill" opacity=".55"/>
    <rect x="8" y="21.5" width="4" height="4" rx="1" class="red-fill" opacity=".55"/>
    <rect x="14" y="21.5" width="4" height="4" rx="1" class="red-dark"/>
  </symbol>
  <symbol id="rule-book" viewBox="0 0 32 32">
    <path d="M5 6a4 4 0 0 1 4-4h18v28H9a4 4 0 0 1-4-4Z" class="violet-dark"/>
    <path d="M8 2h17a2 2 0 0 1 2 2v19H9a4 4 0 0 0-4 3V5a3 3 0 0 1 3-3Z" fill="url(#rule-cover)"/>
    <rect x="7.5" y="25" width="19.5" height="3" rx="1" class="violet-pale"/>
    <path d="M18 2h5.5v13l-2.75-2.5L18 15Z" class="amber-light-fill"/>
    <rect x="9" y="17" width="10" height="2.5" rx="1.25" class="violet-pale"/>
  </symbol>
  <symbol id="lock" viewBox="0 0 32 32">
    <path d="M9 15V10.5a7 7 0 0 1 14 0V15" class="lock-shackle"/>
    <rect x="5" y="13" width="22" height="16.5" rx="3.5" fill="url(#folder-front)"/>
    <circle cx="16" cy="19.8" r="2.4" class="amber-pale"/>
    <rect x="14.9" y="20" width="2.2" height="5.6" rx="1.1" class="amber-pale"/>
  </symbol>
  <symbol id="moon" viewBox="0 0 32 32">
    <path d="M19.5 3A13.2 13.2 0 1 0 29 20.5 11.5 11.5 0 0 1 19.5 3Z" fill="url(#rule-cover)"/>
    <circle cx="11.5" cy="14" r="2" class="violet-pale"/>
    <circle cx="16.5" cy="22" r="2.8" class="violet-pale"/>
    <circle cx="9.5" cy="20.5" r="1.2" class="violet-pale"/>
  </symbol>
  <symbol id="agent" viewBox="0 0 32 32">
    <rect x="15" y="4" width="2" height="6" class="teal-dark"/>
    <circle cx="16" cy="4.2" r="2.4" class="amber-fill"/>
    <rect x="2.2" y="14.5" width="5" height="8.5" rx="2.2" class="teal-dark"/>
    <rect x="24.8" y="14.5" width="5" height="8.5" rx="2.2" class="teal-dark"/>
    <rect x="10.5" y="25" width="11" height="4.5" rx="1.8" class="teal-dark"/>
    <rect x="4.5" y="8.5" width="23" height="18.5" rx="6.5" fill="url(#agent-head)"/>
    <rect x="8" y="13" width="16" height="9" rx="4.5" class="teal-dark"/>
    <circle cx="12.6" cy="17.5" r="1.9" class="teal-pale"/>
    <circle cx="19.4" cy="17.5" r="1.9" class="teal-pale"/>
  </symbol>
  <symbol id="lens" viewBox="0 0 32 32">
    <path d="M20.5 20.5 27.5 27.5" class="lens-handle"/>
    <circle cx="13" cy="13" r="10.5" class="blue-fill"/>
    <circle cx="13" cy="13" r="7.4" class="blue-pale"/>
    <path d="M8.6 13a4.4 4.4 0 0 1 4.4-4.4" class="mark"/>
  </symbol>
  <symbol id="badge-approved" viewBox="0 0 32 32">
    <circle cx="24.5" cy="24.5" r="7" class="ring"/>
    <circle cx="24.5" cy="24.5" r="5.5" class="green"/>
    <path d="M21.9 24.6l1.8 1.8 3.4-3.6" class="mark"/>
  </symbol>
  <symbol id="badge-rejected" viewBox="0 0 32 32">
    <circle cx="24.5" cy="24.5" r="7" class="ring"/>
    <circle cx="24.5" cy="24.5" r="5.5" class="red-fill"/>
    <path d="M22.4 22.4l4.2 4.2M26.6 22.4l-4.2 4.2" class="mark"/>
  </symbol>
  <symbol id="badge-new" viewBox="0 0 32 32">
    <circle cx="24.5" cy="24.5" r="7" class="ring"/>
    <circle cx="24.5" cy="24.5" r="5.5" class="blue-fill"/>
    <path d="M24.5 21.6v5.8M21.6 24.5h5.8" class="mark"/>
  </symbol>
  <symbol id="badge-shared" viewBox="0 0 32 32">
    <path d="M17.5 30a6 6 0 0 1 12 0Z" class="green ring-edge" stroke-width="1.5"/>
    <circle cx="23.5" cy="20.5" r="3.5" class="green-light ring-edge" stroke-width="1.5"/>
  </symbol>
`;

document.querySelector('defs').insertAdjacentHTML('afterbegin', OBJECT_ICONS);
