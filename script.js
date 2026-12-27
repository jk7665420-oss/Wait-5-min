/* ==========================================================================
   BAS 5 MIN — Phase 1 & Phase 2 Interactive Logic (Vanilla JS)
   - Landing page interactions (smooth scroll, live preview, funny quote shuffler)
   - Phase 2 Full User Dashboard (sidebar navigation, zero fake stats,
     3 mode-specific tracking forms, live arrival countdown, funny delay
     reports, localStorage persistence, dynamic recent activity & stats)
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEY = 'bas5min_records_v2';

  const MODE_META = {
    student: {
      label: 'Student Mode',
      short: 'Student',
      trackerTitle: 'Student Tracking',
      trackerSub: 'Track your college classes, assignments, events and group meetings.',
      activityLabel: 'Class / Event Name',
      placeholder: 'e.g., Data Structures Lecture',
      categoryLabel: 'Activity Type',
      categories: ['Class / Lecture', 'Assignment Submission', 'College Event', 'Group Meeting', 'Lab Session'],
      locationLabel: 'Room / Campus Location',
      locationPlaceholder: 'e.g., Hall B-204',
      iconClass: 'mode-icon-indigo',
      reasons: [
        'Smooth sailing so far',
        'Snooze button betrayed me',
        'Bus or metro running late',
        'Quick chai / coffee detour',
        'Printing notes last minute',
        'Just classic "BAS 5 MIN"'
      ],
      // Landing hero preview values
      title: 'Morning Algorithms Lecture',
      sub: 'Expected 09:30 AM · Hall B-204',
      status: 'BAS 5 MIN',
      statusClass: 'status-warn',
      seconds: 292,
      progress: 72,
      deltaText: 'Buffer: 4m 52s left',
      quote: '"Legally not late yet. Spiritually already in the front row."',
      iconSvg: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path d="M12 3 2 8l10 5 10-5-10-5Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
        <path d="M6 10.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-5.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      </svg>`
    },
    traffic: {
      label: 'Traffic Mode',
      short: 'Traffic',
      trackerTitle: 'Travel & Traffic Tracking',
      trackerSub: 'Estimate your journey time and record traffic-related delays.',
      activityLabel: 'Journey / Destination',
      placeholder: 'e.g., Metro to Central Station',
      categoryLabel: 'Transport Mode',
      categories: ['Daily Commute', 'Bus / Metro', 'Cab / Auto', 'Two-Wheeler', 'Long Drive'],
      locationLabel: 'Route / Landmark',
      locationPlaceholder: 'e.g., Outer Ring Road',
      iconClass: 'mode-icon-blue',
      reasons: [
        'Smooth traffic so far',
        'Heavy traffic jam',
        'Red light marathon',
        'Road construction / diversion',
        'Bus or metro running late',
        'Rain / weather slowdown'
      ],
      title: 'Central Station Commute',
      sub: 'Expected 08:45 AM · Outer Ring Rd',
      status: 'On Track',
      statusClass: 'status-ok',
      seconds: 518,
      progress: 58,
      deltaText: 'Buffer: 8m 38s left',
      quote: '"Two green lights in a row? Someone frame this commute."',
      iconSvg: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path d="M5 17h14M6 11l2-5h8l2 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        <rect x="4" y="11" width="16" height="6" rx="2" stroke="currentColor" stroke-width="2" />
        <circle cx="8" cy="19" r="1.5" fill="currentColor" />
        <circle cx="16" cy="19" r="1.5" fill="currentColor" />
      </svg>`
    },
    office: {
      label: 'Office Mode',
      short: 'Office',
      trackerTitle: 'Office & Meeting Tracking',
      trackerSub: 'Track office arrival times, meetings and workplace punctuality.',
      activityLabel: 'Meeting / Office Arrival',
      placeholder: 'e.g., Daily Product Standup',
      categoryLabel: 'Event Type',
      categories: ['Office Arrival', 'Daily Standup', 'Client Meeting', 'Team Sync', 'Interview'],
      locationLabel: 'Floor / Meeting Room',
      locationPlaceholder: 'e.g., Floor 4, Room A',
      iconClass: 'mode-icon-violet',
      reasons: [
        'Smooth sailing so far',
        'Heavy traffic jam',
        'Quick coffee detour',
        'Previous meeting ran over',
        'Elevator wait queue',
        'Laptop / Wi-Fi update'
      ],
      title: 'Product Design Standup',
      sub: 'Expected 10:00 AM · Floor 4',
      status: 'Almost Time',
      statusClass: 'status-warn',
      seconds: 194,
      progress: 84,
      deltaText: 'Buffer: 3m 14s left',
      quote: '"Entering the meeting with confidence and suspiciously fresh coffee."',
      iconSvg: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <rect x="3" y="7" width="18" height="13" rx="2" stroke="currentColor" stroke-width="2" />
        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      </svg>`
    }
  };

  const FUNNY_QUOTES = [
    '"Just 5 min away — mathematically undefined since 2018."',
    '"Time flies, especially when you swore you were ready 20 minutes ago."',
    '"Not late. Just making a cinematic entrance."',
    '"My alarm rang. We negotiated. I lost."',
    '"According to Indian Standard Time, I am actually 3 minutes early."',
    '"Traffic didn\'t hold me up — my coffee line had plot armor."'
  ];

  const REPORT_TEMPLATES = {
    early: [
      {
        title: 'Time Traveler Detected',
        msg: 'Wait… you arrived EARLY? Somebody check the space-time continuum immediately.'
      },
      {
        title: 'Punctuality Legend',
        msg: 'Beat the clock with room to spare. Even your alarm clock is proud of you today.'
      }
    ],
    ontime: [
      {
        title: 'Precision Landing',
        msg: 'Right on the dot. Smooth, classy, and zero frantic sprinting required.'
      },
      {
        title: 'Certified On-Time Human',
        msg: 'Not a minute wasted, not a minute late. Frame this report and hang it up.'
      }
    ],
    grace: [
      {
        title: 'Peak "BAS 5 MIN" Energy',
        msg: 'Technically late, emotionally on time. That is the exact spirit of BAS 5 MIN.'
      },
      {
        title: 'Grace Period Grandmaster',
        msg: 'Slipped right into the 5-minute legend zone. Walk in calmly like nothing happened.'
      }
    ],
    moderate: [
      {
        title: 'Fashionably Delayed',
        msg: 'You missed the BAS 5 MIN window, but hey — good things take a little extra time.'
      },
      {
        title: 'Plot Twist Arrival',
        msg: 'Somewhere between "leaving now" and "almost there," time pulled a fast one on you.'
      }
    ],
    late: [
      {
        title: 'Mythical Late Arrival',
        msg: 'At this point, your expected arrival time is basically a historical rumor. Respect for still showing up!'
      },
      {
        title: 'Hall of Delay Fame',
        msg: 'You turned "BAS 5 MIN" into a full feature-length movie. Tomorrow is your comeback arc!'
      }
    ]
  };

  // ---------- Helpers ----------
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  function pad(n) {
    return String(Math.max(0, Math.floor(n))).padStart(2, '0');
  }

  function formatHMS(totalSeconds) {
    const abs = Math.abs(Math.floor(totalSeconds));
    const h = Math.floor(abs / 3600);
    const m = Math.floor((abs % 3600) / 60);
    const s = abs % 60;
    return `${pad(h)}:${pad(m)}:${pad(s)}`;
  }

  function formatMS(totalSeconds) {
    const abs = Math.abs(Math.floor(totalSeconds));
    const m = Math.floor(abs / 60);
    const s = abs % 60;
    return `${pad(m)}:${pad(s)}`;
  }

  function formatDelayShort(seconds) {
    const abs = Math.abs(Math.round(seconds));
    const m = Math.floor(abs / 60);
    const s = abs % 60;
    const sign = seconds < 0 ? '-' : seconds > 0 ? '+' : '';
    if (m === 0 && s === 0) return '0m';
    if (m === 0) return `${sign}${s}s`;
    if (s === 0) return `${sign}${m}m`;
    return `${sign}${m}m ${s}s`;
  }

  function formatTime24To12(hhmm) {
    const [hStr, mStr] = hhmm.split(':');
    let h = parseInt(hStr, 10);
    const period = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return `${h}:${mStr} ${period}`;
  }

  function toHHMM(date) {
    return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }

  function formatDateStamp(date) {
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }

  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(message) {
    const toast = $('#toast');
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      toast.hidden = true;
    }, 2800);
  }

  function loadHistory() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveHistory(items) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }

  // ---------- Phase 1 Landing Page: Sticky Header & Mobile Nav ----------
  const header = $('#site-header');
  const mobileToggle = $('#mobile-menu-toggle');
  const navLinks = $('#nav-links');

  function updateHeaderScroll() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 12);
  }
  window.addEventListener('scroll', updateHeaderScroll, { passive: true });
  updateHeaderScroll();

  function closeMobileMenu() {
    navLinks.classList.remove('open');
    mobileToggle.classList.remove('open');
    mobileToggle.setAttribute('aria-expanded', 'false');
  }

  mobileToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    mobileToggle.classList.toggle('open', isOpen);
    mobileToggle.setAttribute('aria-expanded', String(isOpen));
  });

  $$('.nav-link').forEach((link) => {
    link.addEventListener('click', closeMobileMenu);
  });

  // Scroll spy & reveal animations
  const navSections = ['home', 'how-it-works', 'features']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            $$('.nav-link').forEach((link) => {
              link.classList.toggle('active', link.dataset.section === id);
            });
          }
        });
      },
      { rootMargin: '-40% 0px -50% 0px', threshold: 0.01 }
    );
    navSections.forEach((sec) => sectionObserver.observe(sec));

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    $$('.reveal').forEach((el) => revealObserver.observe(el));
  } else {
    $$('.reveal').forEach((el) => el.classList.add('visible'));
  }

  // Hero Live Preview Card
  let previewMode = 'student';
  let previewRemaining = MODE_META.student.seconds;
  const previewTimerEl = $('#hero-preview-timer');
  const previewDeltaEl = $('#hero-preview-delta');
  const previewTryBtn = $('#hero-try-mode');

  function applyPreviewMode(mode) {
    const data = MODE_META[mode];
    if (!data) return;
    previewMode = mode;
    previewRemaining = data.seconds;

    $$('.preview-tab').forEach((tab) => {
      const active = tab.dataset.previewMode === mode;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    $('#hero-preview-icon').innerHTML = data.iconSvg;
    $('#hero-preview-title').textContent = data.title;
    $('#hero-preview-sub').textContent = data.sub;
    const statusEl = $('#hero-preview-status');
    statusEl.textContent = data.status;
    statusEl.className = `status-badge ${data.statusClass}`;
    $('#hero-preview-progress').style.width = `${data.progress}%`;
    $('#hero-preview-note p').textContent = data.quote;
    previewTimerEl.textContent = formatMS(previewRemaining);
    previewDeltaEl.textContent = data.deltaText;
    previewTryBtn.dataset.dashboardMode = mode;
  }

  $$('.preview-tab').forEach((tab) => {
    tab.addEventListener('click', () => applyPreviewMode(tab.dataset.previewMode));
  });

  let miniTimerSeconds = 300;
  const featureMiniTimer = $('#feature-mini-timer');

  setInterval(() => {
    previewRemaining = previewRemaining > 0 ? previewRemaining - 1 : MODE_META[previewMode].seconds;
    if (previewTimerEl) previewTimerEl.textContent = formatMS(previewRemaining);
    if (previewDeltaEl) {
      const m = Math.floor(previewRemaining / 60);
      const s = previewRemaining % 60;
      previewDeltaEl.textContent = `Buffer: ${m}m ${s}s left`;
    }

    miniTimerSeconds = miniTimerSeconds > 0 ? miniTimerSeconds - 1 : 300;
    if (featureMiniTimer) featureMiniTimer.textContent = formatHMS(miniTimerSeconds);
  }, 1000);

  // Funny quote shuffler
  let quoteIndex = 0;
  const funnyQuoteEl = $('#feature-funny-quote');
  $('#cycle-funny-quote').addEventListener('click', () => {
    quoteIndex = (quoteIndex + 1) % FUNNY_QUOTES.length;
    funnyQuoteEl.textContent = FUNNY_QUOTES[quoteIndex];
  });

  const yearEl = $('#current-year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // ---------- Phase 2: Full User Dashboard ----------
  const landingView = $('#landing-view');
  const dashboardView = $('#dashboard-view');
  const dashSidebar = $('#dash-sidebar');
  const sidebarBackdrop = $('#sidebar-backdrop');
  const dashMenuBtn = $('#dash-menu-btn');

  const viewOverview = $('#dash-view-overview');
  const viewTracker = $('#dash-view-tracker');
  const viewTraffic = $('#dash-view-traffic');
  const viewOffice = $('#dash-view-office');
  const viewHistory = $('#dash-view-history');

  const trackerForm = $('#tracker-form');
  const activeTrackerEl = $('#active-tracker');
  const reportCardEl = $('#report-card');
  const categorySelect = $('#category-select');
  const locationInput = $('#location-input');
  const activityInput = $('#activity-input');
  const expectedTimeInput = $('#expected-time-input');
  const reasonSelect = $('#reason-select');
  const trackerError = $('#tracker-error');

  let history = loadHistory(); // Always [] if no saved records — zero fake stats
  let currentDashView = 'overview';
  let selectedMode = 'student';
  let activeFilter = 'all';
  let activeSession = null;
  let activeInterval = null;
  let lastReportText = '';

  function setDefaultExpectedTime(minutesAhead = 15) {
    const d = new Date(Date.now() + minutesAhead * 60000);
    expectedTimeInput.value = toHHMM(d);
  }

  function closeSidebarDrawer() {
    dashSidebar.classList.remove('open');
    sidebarBackdrop.hidden = true;
    dashMenuBtn.setAttribute('aria-expanded', 'false');
  }

  function openSidebarDrawer() {
    dashSidebar.classList.add('open');
    sidebarBackdrop.hidden = false;
    dashMenuBtn.setAttribute('aria-expanded', 'true');
  }

  dashMenuBtn.addEventListener('click', openSidebarDrawer);
  $('#sidebar-close-btn').addEventListener('click', closeSidebarDrawer);
  sidebarBackdrop.addEventListener('click', closeSidebarDrawer);

  function setActiveSidebarNav(target) {
    $$('[data-dash-nav]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.dashNav === target);
    });
  }

  function populateModeForm(mode) {
    const meta = MODE_META[mode];
    if (!meta) return;
    selectedMode = mode;

    $$('.tracker-mode-switch .mode-pill').forEach((pill) => {
      pill.classList.toggle('active', pill.dataset.modeChoice === mode);
    });

    const iconEl = $('#tracker-mode-icon');
    iconEl.className = `mode-icon ${meta.iconClass}`;
    iconEl.innerHTML = meta.iconSvg;

    $('#tracker-view-title').textContent = meta.trackerTitle;
    $('#tracker-view-sub').textContent = meta.trackerSub;
    $('#category-label').textContent = meta.categoryLabel;
    $('#location-label').innerHTML = `${meta.locationLabel} <span class="optional-tag">(Optional)</span>`;
    locationInput.placeholder = meta.locationPlaceholder;
    $('#activity-label').textContent = meta.activityLabel;
    activityInput.placeholder = meta.placeholder;

    categorySelect.innerHTML = meta.categories
      .map((cat) => `<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`)
      .join('');

    reasonSelect.innerHTML = meta.reasons
      .map((reason) => `<option value="${escapeHtml(reason)}">${escapeHtml(reason)}</option>`)
      .join('');
  }

  function switchDashView(target) {
    closeSidebarDrawer();
    currentDashView = target;

    viewOverview.hidden = target !== 'overview';
    viewTracker.hidden = target !== 'student';
    viewTraffic.hidden = target !== 'traffic';
    viewOffice.hidden = target !== 'office';
    viewHistory.hidden = target !== 'history';

    setActiveSidebarNav(target);

    if (target === 'overview') {
      $('#dash-topbar-sub').textContent = 'Track classes, commutes, and work arrivals from one clean workspace.';
      renderStats();
      renderRecentActivity();
    } else if (target === 'traffic') {
      $('#dash-topbar-sub').textContent = 'Traffic Mode · Plan your journey and estimate arrival using manual inputs.';
      initTrafficDefaults();
      updateTrafficEstimates();
    } else if (target === 'office') {
      $('#dash-topbar-sub').textContent = 'Office Mode · Make every meeting count with local punctuality tracking.';
      initOfficeDefaults();
      renderOfficeStats();
    } else if (target === 'student') {
      populateModeForm(target);
      if (!expectedTimeInput.value) setDefaultExpectedTime(15);
      $('#dash-topbar-sub').textContent = `${MODE_META[target].label} · Ready to record your next arrival.`;
      if (!activeSession) {
        showFormView();
        setTimeout(() => activityInput.focus(), 60);
      }
    } else if (target === 'history') {
      $('#dash-topbar-sub').textContent = 'Review, filter, or manage all your saved tracking records.';
      renderHistory();
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openDashboard(target = 'overview') {
    closeMobileMenu();
    landingView.hidden = true;
    dashboardView.hidden = false;
    switchDashView(target);
  }

  function closeDashboardToLanding() {
    closeSidebarDrawer();
    dashboardView.hidden = true;
    landingView.hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Landing page buttons -> open full Phase 2 dashboard
  $$('[data-open-dashboard]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.dashboardMode;
      openDashboard(mode && MODE_META[mode] ? mode : 'overview');
    });
  });

  // Return to landing website
  $('#back-to-home-btn').addEventListener('click', closeDashboardToLanding);
  $('#topbar-home-btn').addEventListener('click', closeDashboardToLanding);
  $('#sidebar-home-logo').addEventListener('click', (e) => {
    e.preventDefault();
    closeDashboardToLanding();
  });

  // Sidebar navigation
  $$('[data-dash-nav]').forEach((btn) => {
    btn.addEventListener('click', () => switchDashView(btn.dataset.dashNav));
  });

  // Three large interactive mode cards on Overview
  $$('.dash-mode-card button[data-start-mode]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      switchDashView(btn.dataset.startMode);
    });
  });

  $$('.dash-mode-card[data-start-mode]').forEach((card) => {
    card.addEventListener('click', () => {
      switchDashView(card.dataset.startMode);
    });
  });

  // Switch mode pill inside Tracker view
  $$('.tracker-mode-switch .mode-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      const mode = pill.dataset.modeChoice;
      if (activeSession) {
        showToast('Finish or cancel the active countdown before switching modes.');
        return;
      }
      switchDashView(mode);
    });
  });

  // Quick navigation links inside dashboard
  $('#tracker-back-overview').addEventListener('click', () => switchDashView('overview'));
  $('#view-all-history-btn').addEventListener('click', () => switchDashView('history'));
  $('#report-overview-btn').addEventListener('click', () => switchDashView('overview'));

  // Quick time presets
  $$('.preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mins = parseInt(btn.dataset.presetMins, 10);
      setDefaultExpectedTime(mins);
      trackerError.hidden = true;
    });
  });

  // Contact modal (landing page)
  const contactModal = $('#contact-modal');
  function openContact() {
    closeMobileMenu();
    contactModal.hidden = false;
    document.body.classList.add('modal-open');
    setTimeout(() => $('#contact-name').focus(), 60);
  }
  function closeContact() {
    contactModal.hidden = true;
    document.body.classList.remove('modal-open');
  }
  $('#open-contact-btn').addEventListener('click', openContact);
  $('#close-contact').addEventListener('click', closeContact);
  contactModal.addEventListener('click', (e) => {
    if (e.target === contactModal) closeContact();
  });
  $('#contact-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#contact-name').value.trim();
    e.target.reset();
    closeContact();
    showToast(`Thanks${name ? `, ${name}` : ''}! Your feedback was recorded.`);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!contactModal.hidden) closeContact();
      else if (dashSidebar.classList.contains('open')) closeSidebarDrawer();
    }
  });

  // ---------- Tracking Logic ----------
  function evaluateArrival(delaySeconds) {
    if (delaySeconds < -30) {
      const tpl = pickRandom(REPORT_TEMPLATES.early);
      return { statusLabel: 'Early', statusClass: 'status-ok', ...tpl };
    }
    if (delaySeconds <= 30) {
      const tpl = pickRandom(REPORT_TEMPLATES.ontime);
      return { statusLabel: 'On Time', statusClass: 'status-ok', ...tpl };
    }
    if (delaySeconds <= 300) {
      const tpl = pickRandom(REPORT_TEMPLATES.grace);
      return { statusLabel: 'BAS 5 MIN', statusClass: 'status-warn', ...tpl };
    }
    if (delaySeconds <= 900) {
      const tpl = pickRandom(REPORT_TEMPLATES.moderate);
      return { statusLabel: 'Delayed', statusClass: 'status-late', ...tpl };
    }
    const tpl = pickRandom(REPORT_TEMPLATES.late);
    return { statusLabel: 'Very Late', statusClass: 'status-late', ...tpl };
  }

  function showFormView() {
    trackerForm.hidden = false;
    activeTrackerEl.hidden = true;
    reportCardEl.hidden = true;
    clearInterval(activeInterval);
    activeInterval = null;
    activeSession = null;
  }

  function updateActiveCountdownUI() {
    if (!activeSession) return;
    const now = Date.now();
    const remainingSec = Math.ceil((activeSession.expectedTimestamp - now) / 1000);
    const totalDurationSec = Math.max(1, Math.ceil((activeSession.expectedTimestamp - activeSession.startTimestamp) / 1000));
    const clockEl = $('#countdown-clock');
    const labelEl = $('#countdown-label');
    const statusBadge = $('#active-status-badge');
    const barFill = $('#countdown-bar-fill');

    if (remainingSec > 0) {
      labelEl.textContent = 'Time Remaining';
      clockEl.textContent = formatHMS(remainingSec);
      clockEl.classList.remove('late', 'warn');
      if (remainingSec <= 60) {
        clockEl.classList.add('warn');
        statusBadge.textContent = 'Final Minute';
        statusBadge.className = 'status-badge status-warn';
      } else {
        statusBadge.textContent = 'On Track';
        statusBadge.className = 'status-badge status-ok';
      }
      const pct = Math.max(4, Math.min(100, (remainingSec / totalDurationSec) * 100));
      barFill.style.width = `${pct}%`;
      barFill.style.background = '';
    } else {
      const lateSec = Math.abs(remainingSec);
      labelEl.textContent = lateSec <= 300 ? 'BAS 5 MIN Zone' : 'Time Exceeded';
      clockEl.textContent = `+${formatHMS(lateSec)}`;
      clockEl.classList.remove('warn');
      clockEl.classList.add(lateSec <= 300 ? 'warn' : 'late');
      statusBadge.textContent = lateSec <= 300 ? 'BAS 5 MIN' : 'Running Late';
      statusBadge.className = `status-badge ${lateSec <= 300 ? 'status-warn' : 'status-late'}`;
      barFill.style.width = '100%';
      barFill.style.background = lateSec <= 300 ? '#f59e0b' : '#ef4444';
    }
  }

  trackerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const activity = activityInput.value.trim();
    const timeVal = expectedTimeInput.value;

    if (!activity) {
      trackerError.textContent = 'Please enter a name for what you are tracking.';
      trackerError.hidden = false;
      activityInput.focus();
      return;
    }

    if (!timeVal) {
      trackerError.textContent = 'Please select your expected arrival time.';
      trackerError.hidden = false;
      expectedTimeInput.focus();
      return;
    }

    trackerError.hidden = true;

    const [hh, mm] = timeVal.split(':').map(Number);
    const expectedDate = new Date();
    expectedDate.setHours(hh, mm, 0, 0);

    if (expectedDate.getTime() < Date.now() - 12 * 3600 * 1000) {
      expectedDate.setDate(expectedDate.getDate() + 1);
    }

    activeSession = {
      mode: selectedMode,
      category: categorySelect.value,
      location: locationInput.value.trim(),
      activity,
      expectedTime: timeVal,
      expectedTimestamp: expectedDate.getTime(),
      startTimestamp: Date.now(),
      reason: reasonSelect.value
    };

    $('#active-mode-badge').textContent = `${MODE_META[selectedMode].short} · ${activeSession.category}`;
    $('#active-activity-name').textContent = activity;
    $('#active-expected-text').textContent =
      `Expected at ${formatTime24To12(timeVal)}${activeSession.location ? ` · ${activeSession.location}` : ''}`;

    trackerForm.hidden = true;
    reportCardEl.hidden = true;
    activeTrackerEl.hidden = false;

    updateActiveCountdownUI();
    clearInterval(activeInterval);
    activeInterval = setInterval(updateActiveCountdownUI, 1000);
    showToast(`Tracking started for "${activity}"`);
  });

  $('#cancel-tracker-btn').addEventListener('click', () => {
    showFormView();
    showToast('Tracking cancelled.');
  });

  $('#mark-arrived-btn').addEventListener('click', () => {
    if (!activeSession) return;
    clearInterval(activeInterval);
    activeInterval = null;

    const now = new Date();
    const delaySeconds = Math.round((now.getTime() - activeSession.expectedTimestamp) / 1000);
    const evaluation = evaluateArrival(delaySeconds);

    const record = {
      id: `trip-${Date.now()}`,
      mode: activeSession.mode,
      category: activeSession.category,
      location: activeSession.location,
      activity: activeSession.activity,
      expectedTime: activeSession.expectedTime,
      actualTime: toHHMM(now),
      delaySeconds,
      reason: activeSession.reason,
      statusLabel: evaluation.statusLabel,
      statusClass: evaluation.statusClass,
      reportTitle: evaluation.title,
      reportMessage: evaluation.msg,
      date: formatDateStamp(now)
    };

    history.unshift(record);
    saveHistory(history);
    renderStats();
    renderRecentActivity();
    renderHistory();

    showReportCard(record);
    showToast('Arrival saved! Dashboard stats updated.');
  });

  function showReportCard(record) {
    if (record.mode === 'traffic' && record.startLocation && record.destination) {
      viewOverview.hidden = true;
      viewTracker.hidden = true;
      viewOffice.hidden = true;
      viewHistory.hidden = true;
      viewTraffic.hidden = false;
      setActiveSidebarNav('traffic');
      showTrafficReport(record);
      return;
    }

    if (record.mode === 'office' && record.employeeName) {
      viewOverview.hidden = true;
      viewTracker.hidden = true;
      viewTraffic.hidden = true;
      viewHistory.hidden = true;
      viewOffice.hidden = false;
      setActiveSidebarNav('office');
      renderOfficeStats();
      showOfficeReport(record);
      return;
    }

    if (viewTracker.hidden) {
      viewOverview.hidden = true;
      viewTraffic.hidden = true;
      viewOffice.hidden = true;
      viewHistory.hidden = true;
      viewTracker.hidden = false;
      populateModeForm(record.mode);
      setActiveSidebarNav(record.mode);
    }

    const statusBadge = $('#report-status-badge');
    statusBadge.textContent = record.statusLabel;
    statusBadge.className = `status-badge ${record.statusClass}`;
    $('#report-delta').textContent = formatDelayShort(record.delaySeconds);
    $('#report-title').textContent = record.reportTitle;
    $('#report-message').textContent = `"${record.reportMessage}"`;
    $('#report-details').innerHTML = `
      <strong>${escapeHtml(record.activity)}</strong> (${escapeHtml(MODE_META[record.mode]?.short || record.mode)}${record.category ? ` · ${escapeHtml(record.category)}` : ''})<br/>
      Expected: ${formatTime24To12(record.expectedTime)} &middot; Actual: ${formatTime24To12(record.actualTime)}<br/>
      ${record.location ? `Location: ${escapeHtml(record.location)} &middot; ` : ''}Reason: ${escapeHtml(record.reason || 'None')}
    `;

    lastReportText = `BAS 5 MIN Report — ${record.activity}\nStatus: ${record.statusLabel} (${formatDelayShort(record.delaySeconds)})\nExpected: ${formatTime24To12(record.expectedTime)} | Actual: ${formatTime24To12(record.actualTime)}\n"${record.reportMessage}"`;

    trackerForm.hidden = true;
    activeTrackerEl.hidden = true;
    reportCardEl.hidden = false;
  }

  $('#copy-report-btn').addEventListener('click', () => {
    if (!lastReportText) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(lastReportText).then(
        () => showToast('Delay report copied to clipboard!'),
        () => showToast('Could not copy automatically.')
      );
    } else {
      showToast('Report ready to share!');
    }
  });

  $('#new-track-btn').addEventListener('click', () => {
    activityInput.value = '';
    locationInput.value = '';
    setDefaultExpectedTime(15);
    showFormView();
    activityInput.focus();
  });

  // ---------- Dynamic Stats & Activity Rendering ----------
  function renderStats() {
    const total = history.length;
    const onTimeCount = history.filter((item) => item.delaySeconds <= 30).length;
    const totalDelayedSeconds = history.reduce((sum, item) => sum + Math.max(0, item.delaySeconds), 0);
    const totalDelayedMinutes = total === 0 ? 0 : Math.round(totalDelayedSeconds / 60);
    const avgDelayMinutes = total === 0 ? 0 : (totalDelayedSeconds / total / 60);

    $('#stat-total').textContent = String(total);
    $('#stat-avg-delay').textContent = avgDelayMinutes === 0 ? '0 min' : `${avgDelayMinutes.toFixed(1)} min`;
    $('#stat-ontime').textContent = String(onTimeCount);
    $('#stat-total-delayed').textContent = `${totalDelayedMinutes} min`;

    // Sidebar badge & per-mode card counts
    $('#sidebar-count-badge').textContent = String(total);
    ['student', 'traffic', 'office'].forEach((m) => {
      const count = history.filter((item) => item.mode === m).length;
      const pill = $(`#count-${m}`);
      if (pill) pill.textContent = `${count} tracked`;
    });

    // Keep hero chip honest (0% when no data)
    const heroRate = $('#hero-chip-rate');
    if (heroRate) {
      const pct = total === 0 ? 0 : Math.round((onTimeCount / total) * 100);
      heroRate.textContent = `${pct}%`;
    }

    if (typeof renderOfficeStats === 'function') {
      renderOfficeStats();
    }
  }

  function buildEmptyStateHtml() {
    return `
      <div class="activity-empty">
        <div class="activity-empty-icon" aria-hidden="true">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2" />
            <path d="M12 7v5l3 2" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          </svg>
        </div>
        <p>You haven't tracked anything yet. Start your first activity!</p>
        <span>Pick Student, Traffic, or Office mode above to record your first arrival.</span>
      </div>`;
  }

  function buildRecordItemHtml(item) {
    return `
      <article class="history-item">
        <div class="history-item-top">
          <span class="history-item-title">${escapeHtml(item.activity)}</span>
          <span class="status-badge ${item.statusClass}">${escapeHtml(item.statusLabel)} · ${formatDelayShort(item.delaySeconds)}</span>
        </div>
        <div class="history-item-meta">
          <span class="mode-badge">${escapeHtml(MODE_META[item.mode]?.short || item.mode)}</span>
          ${item.category ? `<span>${escapeHtml(item.category)}</span><span>&middot;</span>` : ''}
          <span>Exp ${formatTime24To12(item.expectedTime)} &rarr; Act ${formatTime24To12(item.actualTime)}</span>
          <span>&middot; ${escapeHtml(item.date)}</span>
        </div>
        <p class="history-item-quote">"${escapeHtml(item.reportMessage)}"</p>
        <div class="history-item-actions">
          <button type="button" class="text-btn" data-view-report="${escapeHtml(item.id)}">View report</button>
          <button type="button" class="text-btn text-btn-danger" data-delete-id="${escapeHtml(item.id)}">Remove</button>
        </div>
      </article>`;
  }

  function bindRecordActions(container) {
    $$('[data-view-report]', container).forEach((btn) => {
      btn.addEventListener('click', () => {
        const record = history.find((item) => item.id === btn.dataset.viewReport);
        if (record) showReportCard(record);
      });
    });

    $$('[data-delete-id]', container).forEach((btn) => {
      btn.addEventListener('click', () => {
        history = history.filter((item) => item.id !== btn.dataset.deleteId);
        saveHistory(history);
        renderStats();
        renderRecentActivity();
        renderHistory();
        showToast('Record removed.');
      });
    });
  }

  function renderRecentActivity() {
    const container = $('#recent-activity-list');
    if (!container) return;
    if (history.length === 0) {
      container.innerHTML = buildEmptyStateHtml();
      return;
    }
    container.innerHTML = history.slice(0, 5).map(buildRecordItemHtml).join('');
    bindRecordActions(container);
  }

  function renderHistory() {
    const container = $('#history-list');
    if (!container) return;
    const filtered = activeFilter === 'all'
      ? history
      : history.filter((item) => item.mode === activeFilter);

    if (filtered.length === 0) {
      container.innerHTML = history.length === 0
        ? buildEmptyStateHtml()
        : `<div class="activity-empty"><p>No records in this category yet.</p><span>Switch filters or track a new activity.</span></div>`;
      return;
    }

    container.innerHTML = filtered.map(buildRecordItemHtml).join('');
    bindRecordActions(container);
  }

  $$('.filter-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      activeFilter = tab.dataset.filter;
      $$('.filter-tab').forEach((t) => t.classList.toggle('active', t === tab));
      renderHistory();
    });
  });

  $('#clear-history-btn').addEventListener('click', () => {
    if (history.length === 0) {
      showToast('There are no records to clear.');
      return;
    }
    history = [];
    saveHistory(history);
    renderStats();
    renderRecentActivity();
    renderHistory();
    showToast('All tracking records cleared.');
  });

  // ---------- Phase 4: Traffic & Journey Tracking Module ----------
  const trForm = $('#traffic-form');
  const trActive = $('#tr-active');
  const trReport = $('#tr-report');
  const trNameInput = $('#tr-name');
  const trStartInput = $('#tr-start');
  const trDestInput = $('#tr-dest');
  const trDepartureInput = $('#tr-departure');
  const trDurationInput = $('#tr-duration');
  const trExpectedInput = $('#tr-expected-arrival');
  const trExtraDelayInput = $('#tr-extra-delay');
  const trError = $('#tr-error');

  let trMethod = 'Bike';
  let trCondition = 'Smooth traffic';
  let trSession = null;
  let trInterval = null;
  let trLastReportText = '';

  const TRAFFIC_FUNNY_MESSAGES = {
    'Smooth traffic': [
      'Traffic stayed calm today — a rare collectible moment!',
      'Clear roads ahead. Even your alarm clock is impressed.'
    ],
    'Moderate traffic': [
      'Traffic decided to join your journey!',
      'A few slowdowns kept things interesting, but you made it through.'
    ],
    'Heavy traffic': [
      'Traffic decided to join your journey!',
      'Your journey doubled as a scenic parking-lot tour.'
    ],
    'Severe traffic': [
      'Traffic decided to join your journey!',
      'Traffic didn’t just join your journey — it tried to co-pilot it.'
    ]
  };

  // Friend Circle & Siblings Memes (zero external image dependencies)
  const TRAFFIC_MEMES = [
    {
      category: 'friends',
      tag: 'Friend Circle',
      top: 'BRO: "I AM LITERALLY 5 MIN AWAY"',
      emojis: '📱🧍‍♂️🚿',
      caption: 'GPS: Still at home',
      bottom: 'Meanwhile: Still putting on one sock.'
    },
    {
      category: 'friends',
      tag: 'Friend Circle',
      top: 'GROUP CHAT: "LEAVE AT 6:00 PM SHARP"',
      emojis: '🕕😴💬',
      caption: '6:42 PM · 14 unread messages',
      bottom: '"Guys… who is actually leaving first?"'
    },
    {
      category: 'friends',
      tag: 'Friend Circle',
      top: 'WHEN THE FRIEND WHO LIVES 5 MIN AWAY ARRIVES LAST',
      emojis: '🏠🚶‍♂️🚦',
      caption: '100% real excuse energy',
      bottom: '"Traffic decided to join your journey!"'
    },
    {
      category: 'friends',
      tag: 'Friend Circle',
      top: 'FRIEND: "NO TRAFFIC TODAY, TRUST ME"',
      emojis: '🤝🚗🛑',
      caption: '10 minutes later…',
      bottom: 'Bumper-to-bumper festival at every signal.'
    },
    {
      category: 'siblings',
      tag: 'Siblings',
      top: 'YOUNGER SIBLING: "READY IN 2 MINUTES!"',
      emojis: '⏱️🪞👟',
      caption: '30 minutes elapsed',
      bottom: 'Suddenly cannot find either slipper.'
    },
    {
      category: 'siblings',
      tag: 'Siblings',
      top: 'ME: "CAN I BORROW THE BIKE FOR 5 MIN?"',
      emojis: '🛵💨⛽',
      caption: 'Returns 2 hours later',
      bottom: 'Fuel bar: blinking for its life.'
    },
    {
      category: 'siblings',
      tag: 'Siblings',
      top: 'SIBLING IN PASSENGER SEAT: "I KNOW A SHORTCUT"',
      emojis: '🗺️👉🚧',
      caption: '+25 min extra delay',
      bottom: 'Welcome to the Heavy Traffic club.'
    },
    {
      category: 'siblings',
      tag: 'Siblings',
      top: 'OLDER SIBLING: "GET IN, I’M LEAVING WITHOUT YOU"',
      emojis: '🚗😤⏳',
      caption: 'Reversing at 0.5 km/h',
      bottom: 'Counts to 3 in slow motion.'
    }
  ];

  let memeFilter = 'all';
  let sideMemeIdx = 0;
  let reportMemeIdx = 2;

  function getFilteredMemes() {
    if (memeFilter === 'all') return TRAFFIC_MEMES;
    return TRAFFIC_MEMES.filter((m) => m.category === memeFilter);
  }

  function renderMemeTo(prefix, meme) {
    const tagEl = $(`#${prefix}-tag`);
    const topEl = $(`#${prefix}-top`);
    const sceneEl = $(`#${prefix}-scene`);
    const bottomEl = $(`#${prefix}-bottom`);
    if (!tagEl || !meme) return;
    tagEl.textContent = meme.tag;
    topEl.textContent = meme.top;
    sceneEl.innerHTML = `${meme.emojis}<small>${escapeHtml(meme.caption)}</small>`;
    bottomEl.textContent = meme.bottom;
  }

  function renderSideMeme() {
    const list = getFilteredMemes();
    if (list.length === 0) return;
    sideMemeIdx = sideMemeIdx % list.length;
    renderMemeTo('tr-side-meme', list[sideMemeIdx]);
  }

  function renderReportMeme(forceIndex) {
    if (typeof forceIndex === 'number') {
      reportMemeIdx = forceIndex % TRAFFIC_MEMES.length;
    }
    renderMemeTo('tr-report-meme', TRAFFIC_MEMES[reportMemeIdx]);
  }

  function getConditionBadgeClass(condition) {
    if (condition === 'Smooth traffic') return 'status-ok';
    if (condition === 'Moderate traffic') return 'status-warn';
    return 'status-late';
  }

  function parseDepartureDate(hhmm) {
    const [hh, mm] = (hhmm || toHHMM(new Date())).split(':').map(Number);
    const d = new Date();
    d.setHours(hh, mm, 0, 0);
    return d;
  }

  function initTrafficDefaults() {
    if (!trDepartureInput.value) {
      trDepartureInput.value = toHHMM(new Date());
    }
  }

  function computeTrafficTimes() {
    const depDate = parseDepartureDate(trDepartureInput.value);
    const durationMin = Math.max(1, parseInt(trDurationInput.value, 10) || 25);
    const extraDelayMin = Math.max(0, parseInt(trExtraDelayInput.value, 10) || 0);

    const expectedDate = new Date(depDate.getTime() + durationMin * 60000);
    const estimatedDate = new Date(expectedDate.getTime() + extraDelayMin * 60000);

    return { depDate, durationMin, extraDelayMin, expectedDate, estimatedDate };
  }

  function updateTrafficEstimates() {
    const { depDate, durationMin, extraDelayMin, expectedDate, estimatedDate } = computeTrafficTimes();
    const expHHMM = toHHMM(expectedDate);
    const estHHMM = toHHMM(estimatedDate);

    trExpectedInput.value = expHHMM;
    $('#tr-summary-eta').textContent = formatTime24To12(estHHMM);
    $('#tr-sum-dep').textContent = formatTime24To12(toHHMM(depDate));
    $('#tr-sum-dur').textContent = `${durationMin} min`;
    $('#tr-sum-exp').textContent = formatTime24To12(expHHMM);
    $('#tr-sum-delay').textContent = `+${extraDelayMin} min`;
    $('#tr-sum-cond').textContent = trCondition;
  }

  function showTrafficFormView() {
    trForm.hidden = false;
    trActive.hidden = true;
    trReport.hidden = true;
    clearInterval(trInterval);
    trInterval = null;
    trSession = null;
  }

  function updateTrafficCountdown() {
    if (!trSession) return;
    const now = Date.now();
    const remainingSec = Math.ceil((trSession.estimatedTimestamp - now) / 1000);
    const totalSec = Math.max(1, Math.ceil((trSession.estimatedTimestamp - trSession.startTimestamp) / 1000));
    const clockEl = $('#tr-countdown-clock');
    const labelEl = $('#tr-countdown-label');
    const barFill = $('#tr-countdown-bar');

    if (remainingSec > 0) {
      labelEl.textContent = 'Remaining Time';
      clockEl.textContent = formatHMS(remainingSec);
      clockEl.classList.remove('late', 'warn');
      if (remainingSec <= 120) clockEl.classList.add('warn');
      const pct = Math.max(4, Math.min(100, (remainingSec / totalSec) * 100));
      barFill.style.width = `${pct}%`;
      barFill.style.background = '';
    } else {
      const lateSec = Math.abs(remainingSec);
      labelEl.textContent = 'Past Estimated Arrival';
      clockEl.textContent = `+${formatHMS(lateSec)}`;
      clockEl.classList.remove('warn');
      clockEl.classList.add('late');
      barFill.style.width = '100%';
      barFill.style.background = '#ef4444';
    }
  }

  function showTrafficReport(record) {
    const badge = $('#tr-report-badge');
    badge.textContent = record.statusLabel;
    badge.className = `status-badge ${record.statusClass}`;

    const totalDelayMin = Math.round(Math.max(0, record.delaySeconds) / 60);
    $('#tr-report-total-delay').textContent =
      record.delaySeconds < -30
        ? `${Math.abs(Math.round(record.delaySeconds / 60))}m early`
        : `${totalDelayMin} min delay`;

    $('#tr-report-title').textContent = record.reportTitle || 'Traffic decided to join your journey!';
    $('#tr-report-message').textContent = `"${record.reportMessage}"`;

    $('#tr-rep-start').textContent = record.startLocation || '-';
    $('#tr-rep-dest').textContent = record.destination || '-';
    $('#tr-rep-expected').textContent = formatTime24To12(record.expectedTime);
    $('#tr-rep-actual').textContent = formatTime24To12(record.actualTime);
    $('#tr-rep-traffic-delay').textContent = `${record.reportedDelayMin ?? 0} min (${record.trafficCondition || 'Smooth traffic'})`;
    $('#tr-rep-journey-delay').textContent = formatDelayShort(record.delaySeconds);

    trLastReportText = [
      `BAS 5 MIN Traffic Report`,
      `Traveller: ${record.travellerName || 'Traveller'} (${record.travelMethod || 'Travel'})`,
      `Route: ${record.startLocation} -> ${record.destination}`,
      `Expected Arrival: ${formatTime24To12(record.expectedTime)} | Actual Arrival: ${formatTime24To12(record.actualTime)}`,
      `Traffic Delay (Reported): ${record.reportedDelayMin ?? 0} min (${record.trafficCondition || 'Manual'})`,
      `Total Journey Delay: ${formatDelayShort(record.delaySeconds)}`,
      `"${record.reportMessage}"`
    ].join('\n');

    trForm.hidden = true;
    trActive.hidden = true;
    trReport.hidden = false;
    renderReportMeme(Math.floor(Math.random() * TRAFFIC_MEMES.length));
  }

  // Bind Meme Corner interactions
  $$('[data-meme-filter]').forEach((pill) => {
    pill.addEventListener('click', () => {
      memeFilter = pill.dataset.memeFilter;
      sideMemeIdx = 0;
      $$('[data-meme-filter]').forEach((p) => p.classList.toggle('active', p === pill));
      renderSideMeme();
    });
  });

  $('#tr-next-meme-btn').addEventListener('click', () => {
    const list = getFilteredMemes();
    sideMemeIdx = (sideMemeIdx + 1) % list.length;
    renderSideMeme();
  });

  $('#tr-report-meme-next').addEventListener('click', () => {
    renderReportMeme((reportMemeIdx + 1) % TRAFFIC_MEMES.length);
  });

  // Bind Traffic Mode interactions
  $('#traffic-back-overview').addEventListener('click', () => switchDashView('overview'));

  $$('.method-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      trMethod = btn.dataset.travelMethod;
      $$('.method-pill').forEach((p) => {
        const active = p === btn;
        p.classList.toggle('active', active);
        p.setAttribute('aria-pressed', String(active));
      });
    });
  });

  $$('.traffic-cond-card').forEach((card) => {
    card.addEventListener('click', () => {
      trCondition = card.dataset.trafficCondition;
      $$('.traffic-cond-card').forEach((c) => {
        const active = c === card;
        c.classList.toggle('active', active);
        c.setAttribute('aria-pressed', String(active));
      });
      updateTrafficEstimates();
    });
  });

  $$('[data-delay-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      trExtraDelayInput.value = btn.dataset.delayPreset;
      updateTrafficEstimates();
    });
  });

  [trDepartureInput, trDurationInput, trExtraDelayInput].forEach((input) => {
    input.addEventListener('input', updateTrafficEstimates);
    input.addEventListener('change', updateTrafficEstimates);
  });

  trForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const travellerName = trNameInput.value.trim();
    const startLocation = trStartInput.value.trim();
    const destination = trDestInput.value.trim();
    const durationVal = parseInt(trDurationInput.value, 10);

    if (!travellerName) {
      trError.textContent = 'Please enter the traveller name.';
      trError.hidden = false;
      trNameInput.focus();
      return;
    }
    if (!startLocation || !destination) {
      trError.textContent = 'Please enter both a starting location and a destination.';
      trError.hidden = false;
      (!startLocation ? trStartInput : trDestInput).focus();
      return;
    }
    if (!durationVal || durationVal < 1) {
      trError.textContent = 'Please enter a valid expected travel duration in minutes.';
      trError.hidden = false;
      trDurationInput.focus();
      return;
    }

    trError.hidden = true;
    const { depDate, durationMin, extraDelayMin, expectedDate, estimatedDate } = computeTrafficTimes();

    trSession = {
      travellerName,
      startLocation,
      destination,
      travelMethod: trMethod,
      trafficCondition: trCondition,
      departureTime: toHHMM(depDate),
      durationMin,
      reportedDelayMin: extraDelayMin,
      expectedTime: toHHMM(expectedDate),
      expectedTimestamp: expectedDate.getTime(),
      estimatedTime: toHHMM(estimatedDate),
      estimatedTimestamp: estimatedDate.getTime(),
      startTimestamp: Date.now()
    };

    $('#tr-active-method').textContent = trMethod;
    const condBadge = $('#tr-active-cond');
    condBadge.textContent = trCondition;
    condBadge.className = `status-badge ${getConditionBadgeClass(trCondition)}`;
    $('#tr-active-route').innerHTML = `${escapeHtml(startLocation)} &rarr; ${escapeHtml(destination)}`;
    $('#tr-active-meta').textContent =
      `${travellerName} · Depart ${formatTime24To12(trSession.departureTime)} · +${extraDelayMin}m reported delay`;
    $('#tr-live-expected').textContent = formatTime24To12(trSession.expectedTime);
    $('#tr-live-estimated').textContent = formatTime24To12(trSession.estimatedTime);

    trForm.hidden = true;
    trReport.hidden = true;
    trActive.hidden = false;

    updateTrafficCountdown();
    clearInterval(trInterval);
    trInterval = setInterval(updateTrafficCountdown, 1000);
    showToast('Journey started! Tracking remaining time.');
  });

  $('#tr-cancel-btn').addEventListener('click', () => {
    showTrafficFormView();
    showToast('Journey cancelled.');
  });

  $('#tr-mark-arrived-btn').addEventListener('click', () => {
    if (!trSession) return;
    clearInterval(trInterval);
    trInterval = null;

    const now = new Date();
    const totalJourneyDelaySec = Math.round((now.getTime() - trSession.expectedTimestamp) / 1000);
    const hasTrafficDelay = trSession.reportedDelayMin > 0 || trSession.trafficCondition !== 'Smooth traffic';

    let statusLabel = 'On Time';
    let statusClass = 'status-ok';
    if (totalJourneyDelaySec < -30) {
      statusLabel = 'Early Arrival';
      statusClass = 'status-ok';
    } else if (totalJourneyDelaySec > 300) {
      statusLabel = 'Delayed';
      statusClass = 'status-late';
    } else if (totalJourneyDelaySec > 30 || hasTrafficDelay) {
      statusLabel = 'BAS 5 MIN';
      statusClass = 'status-warn';
    }

    const reportTitle = hasTrafficDelay
      ? 'Traffic decided to join your journey!'
      : 'Smooth journey recorded!';
    const pool = TRAFFIC_FUNNY_MESSAGES[trSession.trafficCondition] || TRAFFIC_FUNNY_MESSAGES['Moderate traffic'];
    const reportMessage = pool[0];

    const record = {
      id: `traffic-${Date.now()}`,
      mode: 'traffic',
      category: trSession.travelMethod,
      travelMethod: trSession.travelMethod,
      travellerName: trSession.travellerName,
      startLocation: trSession.startLocation,
      destination: trSession.destination,
      location: `${trSession.startLocation} → ${trSession.destination}`,
      activity: `${trSession.startLocation} → ${trSession.destination}`,
      trafficCondition: trSession.trafficCondition,
      reportedDelayMin: trSession.reportedDelayMin,
      expectedTime: trSession.expectedTime,
      actualTime: toHHMM(now),
      delaySeconds: totalJourneyDelaySec,
      reason: `${trSession.trafficCondition} (+${trSession.reportedDelayMin} min reported)`,
      statusLabel,
      statusClass,
      reportTitle,
      reportMessage,
      date: formatDateStamp(now)
    };

    history.unshift(record);
    saveHistory(history);
    renderStats();
    renderRecentActivity();
    renderHistory();

    showTrafficReport(record);
    showToast('Arrival marked! Final journey report saved.');
  });

  $('#tr-copy-report-btn').addEventListener('click', () => {
    if (!trLastReportText) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(trLastReportText).then(
        () => showToast('Journey report copied to clipboard!'),
        () => showToast('Could not copy automatically.')
      );
    } else {
      showToast('Report ready to share!');
    }
  });

  $('#tr-report-overview-btn').addEventListener('click', () => switchDashView('overview'));

  $('#tr-new-journey-btn').addEventListener('click', () => {
    trStartInput.value = '';
    trDestInput.value = '';
    trExtraDelayInput.value = '0';
    trDepartureInput.value = toHHMM(new Date());
    updateTrafficEstimates();
    showTrafficFormView();
    trStartInput.focus();
  });

  // ---------- Phase 5: Office Tracking Module ----------
  const offForm = $('#office-form');
  const offActive = $('#off-active');
  const offReport = $('#off-report');
  const offNameInput = $('#off-name');
  const offDeptInput = $('#off-dept');
  const offCompanyInput = $('#off-company');
  const offActivityInput = $('#off-activity');
  const offDateInput = $('#off-date');
  const offStartInput = $('#off-start');
  const offExpectedInput = $('#off-expected');
  const offError = $('#off-error');

  let offType = 'Office Arrival Tracking';
  let offSession = null;
  let offInterval = null;
  let offLastReportText = '';

  const OFFICE_MESSAGES = {
    early: 'Early arrival noted. Setting a remarkably high bar for the rest of the team.',
    ontime: 'Right on schedule — polished, punctual, and coffee in hand.',
    grace: 'Your meeting started. Your chair is still waiting!',
    late: 'Your meeting started. Your chair is still waiting!'
  };

  function toYYYYMMDD(date) {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }

  function initOfficeDefaults() {
    if (!offDateInput.value) offDateInput.value = toYYYYMMDD(new Date());
    if (!offStartInput.value) {
      const startD = new Date(Date.now() + 15 * 60000);
      offStartInput.value = toHHMM(startD);
    }
    if (!offExpectedInput.value) {
      offExpectedInput.value = offStartInput.value;
    }
  }

  function renderOfficeStats() {
    const officeRecords = history.filter((item) => item.mode === 'office');
    const total = officeRecords.length;
    const onTimeCount = officeRecords.filter((item) => item.delaySeconds <= 30).length;
    const totalDelaySec = officeRecords.reduce((sum, item) => sum + Math.max(0, item.delaySeconds), 0);
    const avgDelayMin = total === 0 ? 0 : totalDelaySec / total / 60;

    // Calculate most punctual employee from user-created records only
    let mvpName = '—';
    const byEmployee = new Map();
    officeRecords.forEach((item) => {
      const emp = (item.employeeName || '').trim();
      if (!emp) return;
      const entry = byEmployee.get(emp) || { name: emp, totalDelay: 0, count: 0, onTime: 0 };
      entry.totalDelay += Math.max(0, item.delaySeconds);
      entry.count += 1;
      if (item.delaySeconds <= 30) entry.onTime += 1;
      byEmployee.set(emp, entry);
    });

    if (byEmployee.size > 0) {
      const sorted = Array.from(byEmployee.values()).sort((a, b) => {
        const avgA = a.totalDelay / a.count;
        const avgB = b.totalDelay / b.count;
        if (avgA !== avgB) return avgA - avgB;
        return b.onTime - a.onTime;
      });
      mvpName = sorted[0].name;
    }

    const totalEl = $('#off-stat-total');
    if (totalEl) totalEl.textContent = String(total);
    const avgEl = $('#off-stat-avg');
    if (avgEl) avgEl.textContent = avgDelayMin === 0 ? '0 min' : `${avgDelayMin.toFixed(1)} min`;
    const onTimeEl = $('#off-stat-ontime');
    if (onTimeEl) onTimeEl.textContent = String(onTimeCount);
    const mvpEl = $('#off-stat-mvp');
    if (mvpEl) mvpEl.textContent = mvpName;

    // Side panel mini recent office logs
    const recentList = $('#off-recent-list');
    if (recentList) {
      if (officeRecords.length === 0) {
        recentList.innerHTML = `<p class="office-mini-empty">No office records yet. Create your first tracking activity.</p>`;
      } else {
        recentList.innerHTML = officeRecords
          .slice(0, 4)
          .map(
            (r) => `
          <div class="office-mini-item">
            <div class="office-mini-item-top">
              <strong>${escapeHtml(r.activity)}</strong>
              <span class="status-badge ${r.statusClass}">${formatDelayShort(r.delaySeconds)}</span>
            </div>
            <span>${escapeHtml(r.employeeName || 'Employee')} · ${escapeHtml(r.department || 'Office')} · ${formatTime24To12(r.actualTime)}</span>
          </div>`
          )
          .join('');
      }
    }
  }

  function showOfficeFormView() {
    offForm.hidden = false;
    offActive.hidden = true;
    offReport.hidden = true;
    clearInterval(offInterval);
    offInterval = null;
    offSession = null;
  }

  function updateOfficeCountdown() {
    if (!offSession) return;
    const now = Date.now();
    const remainingSec = Math.ceil((offSession.expectedTimestamp - now) / 1000);
    const totalSec = Math.max(1, Math.ceil((offSession.expectedTimestamp - offSession.startTimestamp) / 1000));
    const clockEl = $('#off-countdown-clock');
    const labelEl = $('#off-countdown-label');
    const statusBadge = $('#off-active-status');
    const barFill = $('#off-countdown-bar');

    if (remainingSec > 0) {
      labelEl.textContent = 'Time Remaining';
      clockEl.textContent = formatHMS(remainingSec);
      clockEl.classList.remove('late', 'warn');
      if (remainingSec <= 60) {
        clockEl.classList.add('warn');
        statusBadge.textContent = 'Final Minute';
        statusBadge.className = 'status-badge status-warn';
      } else {
        statusBadge.textContent = 'On Track';
        statusBadge.className = 'status-badge status-ok';
      }
      const pct = Math.max(4, Math.min(100, (remainingSec / totalSec) * 100));
      barFill.style.width = `${pct}%`;
      barFill.style.background = '';
    } else {
      const lateSec = Math.abs(remainingSec);
      labelEl.textContent = lateSec <= 300 ? 'BAS 5 MIN Grace Zone' : 'Meeting Started';
      clockEl.textContent = `+${formatHMS(lateSec)}`;
      clockEl.classList.remove('warn');
      clockEl.classList.add(lateSec <= 300 ? 'warn' : 'late');
      statusBadge.textContent = lateSec <= 300 ? 'BAS 5 MIN' : 'Delayed';
      statusBadge.className = `status-badge ${lateSec <= 300 ? 'status-warn' : 'status-late'}`;
      barFill.style.width = '100%';
      barFill.style.background = lateSec <= 300 ? '#f59e0b' : '#ef4444';
    }
  }

  function showOfficeReport(record) {
    const badge = $('#off-report-badge');
    badge.textContent = record.statusLabel;
    badge.className = `status-badge ${record.statusClass}`;
    $('#off-report-delta').textContent = formatDelayShort(record.delaySeconds);
    $('#off-report-title').textContent = record.reportTitle;
    $('#off-report-message').textContent = `"${record.reportMessage}"`;

    $('#off-rep-employee').textContent = record.employeeName || '-';
    $('#off-rep-org').textContent = [record.department, record.company].filter(Boolean).join(' · ') || '-';
    $('#off-rep-activity').textContent = record.activity || '-';
    $('#off-rep-sched').textContent = `${record.scheduledDate || record.date} · ${formatTime24To12(record.scheduledStart || record.expectedTime)}`;
    $('#off-rep-exp').textContent = formatTime24To12(record.expectedTime);
    $('#off-rep-actual').textContent = formatTime24To12(record.actualTime);

    offLastReportText = [
      'BAS 5 MIN Office Report',
      `Employee: ${record.employeeName || '-'} (${record.department || '-'}, ${record.company || '-'})`,
      `Activity: ${record.activity} (${record.category || 'Office'})`,
      `Scheduled: ${record.scheduledDate || record.date} at ${formatTime24To12(record.scheduledStart || record.expectedTime)}`,
      `Expected Arrival: ${formatTime24To12(record.expectedTime)} | Actual Arrival: ${formatTime24To12(record.actualTime)}`,
      `Status: ${record.statusLabel} (${formatDelayShort(record.delaySeconds)})`,
      `"${record.reportMessage}"`
    ].join('\n');

    offForm.hidden = true;
    offActive.hidden = true;
    offReport.hidden = false;
  }

  // Bind Office Mode events
  $('#office-back-overview').addEventListener('click', () => switchDashView('overview'));

  $$('.office-type-card').forEach((card) => {
    card.addEventListener('click', () => {
      offType = card.dataset.officeType;
      $$('.office-type-card').forEach((c) => {
        const active = c === card;
        c.classList.toggle('active', active);
        c.setAttribute('aria-pressed', String(active));
      });
    });
  });

  $$('[data-off-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mins = parseInt(btn.dataset.offPreset, 10);
      const d = new Date(Date.now() + mins * 60000);
      offDateInput.value = toYYYYMMDD(d);
      offStartInput.value = toHHMM(d);
      offExpectedInput.value = toHHMM(d);
      offError.hidden = true;
    });
  });

  offForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const employeeName = offNameInput.value.trim();
    const department = offDeptInput.value.trim();
    const company = offCompanyInput.value.trim();
    const activity = offActivityInput.value.trim();
    const scheduledDate = offDateInput.value;
    const scheduledStart = offStartInput.value;
    const expectedTime = offExpectedInput.value;

    if (!employeeName || !department || !company || !activity) {
      offError.textContent = 'Please fill in employee name, department, office name, and activity.';
      offError.hidden = false;
      return;
    }
    if (!scheduledDate || !scheduledStart || !expectedTime) {
      offError.textContent = 'Please select the scheduled date, start time, and expected arrival time.';
      offError.hidden = false;
      return;
    }

    offError.hidden = true;

    const [yy, mo, dd] = scheduledDate.split('-').map(Number);
    const [hh, mm] = expectedTime.split(':').map(Number);
    const expectedDate = new Date(yy, mo - 1, dd, hh, mm, 0, 0);

    offSession = {
      officeType: offType,
      employeeName,
      department,
      company,
      activity,
      scheduledDate,
      scheduledStart,
      expectedTime,
      expectedTimestamp: expectedDate.getTime(),
      startTimestamp: Date.now()
    };

    $('#off-active-type').textContent = offType.replace(' Tracking', '');
    $('#off-active-activity').textContent = activity;
    $('#off-active-meta').textContent = `${employeeName} · ${department} · ${company}`;
    $('#off-live-sched').textContent = formatTime24To12(scheduledStart);
    $('#off-live-exp').textContent = formatTime24To12(expectedTime);

    offForm.hidden = true;
    offReport.hidden = true;
    offActive.hidden = false;

    updateOfficeCountdown();
    clearInterval(offInterval);
    offInterval = setInterval(updateOfficeCountdown, 1000);
    showToast(`Office countdown started for "${activity}"`);
  });

  $('#off-cancel-btn').addEventListener('click', () => {
    showOfficeFormView();
    showToast('Office activity cancelled.');
  });

  $('#off-mark-arrived-btn').addEventListener('click', () => {
    if (!offSession) return;
    clearInterval(offInterval);
    offInterval = null;

    const now = new Date();
    const delaySeconds = Math.round((now.getTime() - offSession.expectedTimestamp) / 1000);

    let statusLabel = 'On Time';
    let statusClass = 'status-ok';
    let reportTitle = 'Executive-Level Punctuality';
    let reportMessage = OFFICE_MESSAGES.ontime;

    if (delaySeconds < -30) {
      statusLabel = 'Early Arrival';
      statusClass = 'status-ok';
      reportTitle = 'Ahead of Schedule';
      reportMessage = OFFICE_MESSAGES.early;
    } else if (delaySeconds > 300) {
      statusLabel = 'Delayed';
      statusClass = 'status-late';
      reportTitle = 'Your meeting started. Your chair is still waiting!';
      reportMessage = OFFICE_MESSAGES.late;
    } else if (delaySeconds > 30) {
      statusLabel = 'BAS 5 MIN';
      statusClass = 'status-warn';
      reportTitle = 'Your meeting started. Your chair is still waiting!';
      reportMessage = OFFICE_MESSAGES.grace;
    }

    const record = {
      id: `office-${Date.now()}`,
      mode: 'office',
      category: offSession.officeType.replace(' Tracking', ''),
      employeeName: offSession.employeeName,
      department: offSession.department,
      company: offSession.company,
      location: `${offSession.department} · ${offSession.company}`,
      activity: offSession.activity,
      scheduledDate: offSession.scheduledDate,
      scheduledStart: offSession.scheduledStart,
      expectedTime: offSession.expectedTime,
      actualTime: toHHMM(now),
      delaySeconds,
      reason: offSession.officeType,
      statusLabel,
      statusClass,
      reportTitle,
      reportMessage,
      date: formatDateStamp(now)
    };

    history.unshift(record);
    saveHistory(history);
    renderStats();
    renderRecentActivity();
    renderHistory();

    showOfficeReport(record);
    showToast('Actual arrival recorded! Office stats updated.');
  });

  $('#off-copy-report-btn').addEventListener('click', () => {
    if (!offLastReportText) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(offLastReportText).then(
        () => showToast('Office report copied to clipboard!'),
        () => showToast('Could not copy automatically.')
      );
    } else {
      showToast('Report ready to share!');
    }
  });

  $('#off-report-overview-btn').addEventListener('click', () => switchDashView('overview'));

  $('#off-new-btn').addEventListener('click', () => {
    offActivityInput.value = '';
    initOfficeDefaults();
    showOfficeFormView();
    offActivityInput.focus();
  });

  // Initial render (strictly zero values when no data)
  initTrafficDefaults();
  initOfficeDefaults();
  updateTrafficEstimates();
  renderSideMeme();
  renderReportMeme();
  renderStats();
  renderRecentActivity();
  renderHistory();
})();
