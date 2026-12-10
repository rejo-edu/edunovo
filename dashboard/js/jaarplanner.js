// =========================================================
// 1. STANDAARD PRESETS & DYNAMISCHE DOCENTINSTELLINGEN
// =========================================================
var ALL_SUBJECT_ALL = { id: 'ALL', label: 'Alle vakken', color: '#111827', bg: '#F3F4F6', text: '#111827' };
var DEFAULT_GENERAL_SUBJECT = { id: 'Algemeen', label: 'Algemeen', color: '#4B5563', bg: '#E5E7EB', text: '#1F2937' };

var RENE_EMAIL = 'r.dejonge@noorderpoort.nl';

var RENE_SUBJECTS = [
  { id: 'Ondernemerstheorie', label: 'Ondernemerstheorie', color: '#2563EB', bg: '#DBEAFE', text: '#1E3A8A' },
  { id: 'Ondernemersvaardigheden', label: 'Ondernemersvaardigheden', color: '#059669', bg: '#D1FAE5', text: '#064E3B' },
  { id: 'Businessmodel', label: 'Businessmodel', color: '#7C3AED', bg: '#EDE9FE', text: '#4C1D95' },
  { id: 'Keuzedeel', label: 'Keuzedeel', color: '#EA580C', bg: '#FFEDD5', text: '#7C2D12' },
  { id: 'Project', label: 'Project', color: '#D97706', bg: '#FEF3C7', text: '#78350F' },
  DEFAULT_GENERAL_SUBJECT
];

var RENE_CLASSES = ['O6OH4', 'O5OH4', 'O4OH4', 'O6VSO', 'B6OH4', 'B6VSO'];

var RENE_TIMETABLE = [
  { slotId: 'ma-1', day: 'ma', time: '12:40 - 13:30', hours: 1, subject: 'Ondernemerstheorie', classes: ['B6OH4', 'B6VSO'] },
  { slotId: 'ma-2', day: 'ma', time: '13:30 - 14:20', hours: 1, subject: 'Ondernemersvaardigheden', classes: ['B6OH4', 'B6VSO'] },
  { slotId: 'wo-1', day: 'wo', time: '09:20 - 11:20', hours: 2, subject: 'Businessmodel', classes: ['O4OH4', 'O5OH4', 'O6VSO'], defaultNote: 'Dubbel uur' },
  { slotId: 'wo-2', day: 'wo', time: '11:20 - 12:10', hours: 1, subject: 'Ondernemerstheorie', classes: ['O6OH4'] },
  { slotId: 'wo-3', day: 'wo', time: '12:40 - 13:30', hours: 1, subject: 'Keuzedeel', classes: ['O4OH4', 'O5OH4', 'O6VSO'] },
  { slotId: 'wo-4', day: 'wo', time: '13:30 - 14:20', hours: 1, subject: 'Ondernemersvaardigheden', classes: ['O6OH4'] },
  { slotId: 'wo-5', day: 'wo', time: '14:35 - 16:15', hours: 2, subject: 'Project', classes: ['O6OH4'] },
  { slotId: 'vr-1', day: 'vr', time: '08:30 - 10:10', hours: 2, subject: 'Project', classes: ['O5OH4'] },
  { slotId: 'vr-2', day: 'vr', time: '10:30 - 12:10', hours: 2, subject: 'Ondernemerstheorie', classes: ['O6OH4'] },
  { slotId: 'vr-3', day: 'vr', time: '12:40 - 13:30', hours: 1, subject: 'Ondernemerstheorie', classes: ['O5OH4', 'O6VSO'] },
  { slotId: 'vr-4', day: 'vr', time: '13:30 - 14:20', hours: 1, subject: 'Ondernemersvaardigheden', classes: ['O6OH4'] }
];

var ALL_DAYS = [
  { key: 'ma', label: 'Maandag', short: 'Ma' },
  { key: 'di', label: 'Dinsdag', short: 'Di' },
  { key: 'wo', label: 'Woensdag', short: 'Wo' },
  { key: 'do', label: 'Donderdag', short: 'Do' },
  { key: 'vr', label: 'Vrijdag', short: 'Vr' }
];

// Actieve gegevens voor de ingelogde docent
var teachingDays = ['ma', 'wo', 'vr'];
var userSubjects = [DEFAULT_GENERAL_SUBJECT];
var SUBJECTS = [ALL_SUBJECT_ALL, DEFAULT_GENERAL_SUBJECT];
var CLASSES = [];
var TIMETABLE = [];
var WORKDAYS = buildWorkdays(teachingDays);

var PROJECT_TOPICS = {
  36: { title: 'Introductie Projecten (samen met Retail)', note: 'Kennismaking O6OH4, O6RM4 en O6RS3.', status: 'prepared' },
  37: { title: 'Gastles Watson Group', note: 'Gastspreker uit de praktijk voor 1e jaars.', status: 'prepared' },
  38: { title: 'Kickstart je stage (deel 1)', note: 'BPV-verplichting Noorderpoort, do’s en don’ts.', status: 'prepared' },
  39: { title: 'Kickstart je stage (deel 2)', note: 'Hoe presenteer ik mezelf richting een leerbedrijf?', status: 'prepared' },
  40: { title: 'Blokstage week 1e jaars', note: 'Geen reguliere projectles op school.', status: 'prepared' },
  41: { title: 'Kickstart je stage (afronding)', note: 'Ervaringen blokstage delen en afronden.', status: 'prepared' },
  43: { title: 'Excursie Assen', note: 'Praktijkbezoek met 1e jaars ondernemer en retail.', status: 'prepared' },
  44: { title: 'De lokale ondernemer (start)', note: 'Goede interviewvragen opstellen voor ondernemer.', status: 'prepared' },
  45: { title: 'De lokale ondernemer (veldwerk)', note: 'Interview afnemen bij een lokale ondernemer.', status: 'prepared' },
  46: { title: 'Startshot Periode 2', note: 'Aftrap periode 2 voor projecten.', status: 'prepared' },
  47: { title: 'Open dag Noorderpoort', note: 'Handen uit de mouwen tijdens de open dag.', status: 'prepared' },
  48: { title: 'De lokale ondernemer (uitwerken)', note: 'Interview verwerken tot een helder verslag.', status: 'prepared' },
  49: { title: 'De lokale ondernemer (presentaties)', note: 'Elkaar vertellen wat je hebt geleerd.', status: 'prepared' },
  50: { title: 'Moonlightshopping', note: 'Praktijkinzet tijdens Moonlightshopping.', status: 'prepared' },
  1:  { title: 'Social media en Stopkracht (1/4)', note: 'Doelgroep en sterke hook voor TikTok/Reel.', status: 'prepared' },
  2:  { title: 'Social media content maken (2/4)', note: 'Short-form video opnemen.', status: 'prepared' },
  3:  { title: 'Statische post en Story interactie (3/4)', note: 'Overtuigende caption en poll/vraagsticker.', status: 'prepared' },
  4:  { title: 'Social media pitch en feedback (4/4)', note: 'Content beoordelen op stopkracht.', status: 'prepared' },
  5:  { title: 'Startshot Periode 3', note: 'Nieuwe periode opstarten.', status: 'prepared' },
  6:  { title: 'Excursie Euroborg Groningen en stad', note: 'Praktijkexcursie samen met Retail.', status: 'prepared' },
  7:  { title: 'De Klantreis (Customer Journey)', note: 'Touchpoints uitwerken na de excursie.', status: 'prepared' },
  9:  { title: 'Circulaire Economie (start)', note: 'Hergebruik en minder verspilling in de praktijk.', status: 'prepared' },
  14: { title: 'Circulaire Economie (afronding)', note: 'Praktijkideeën voor een winkel of bedrijf.', status: 'prepared' },
  15: { title: 'Blokstage week 1e jaars', note: 'Stageweek voor eerstejaars studenten.', status: 'prepared' },
  16: { title: 'Startshot Periode 4 (BOL)', note: 'Aftrap nieuwe periode.', status: 'prepared' },
  19: { title: 'E-commerce (start)', note: 'Werking van een webshop, betalen en retour.', status: 'prepared' },
  20: { title: 'E-commerce (niche en doelgroep)', note: 'Scherpe niche kiezen voor een product.', status: 'prepared' },
  24: { title: 'Voorbereiding excursie Amsterdam', note: 'Programma en groepsindeling doornemen.', status: 'prepared' },
  25: { title: 'Excursie Amsterdam', note: 'Grote afsluitende excursie.', status: 'prepared' },
  27: { title: 'Inhaalweek en afronding', note: 'Openstaande projectopdrachten afronden.', status: 'prepared' },
  28: { title: 'Inhaalweek en jaarafsluiting', note: 'Laatste beoordelingen voor de zomer.', status: 'prepared' }
};

function buildWorkdays(daysArr) {
  var activeSet = Array.isArray(daysArr) && daysArr.length ? daysArr : ['ma', 'wo', 'vr'];
  return ALL_DAYS.map(function(d) {
    return {
      key: d.key,
      label: d.label,
      short: d.short,
      teaching: activeSet.indexOf(d.key) !== -1
    };
  });
}

function applyPlannerSettings(cfg) {
  teachingDays = Array.isArray(cfg.teaching_days) && cfg.teaching_days.length
    ? cfg.teaching_days.slice()
    : ['ma', 'wo', 'vr'];

  var subs = Array.isArray(cfg.subjects) && cfg.subjects.length
    ? cfg.subjects.slice()
    : [DEFAULT_GENERAL_SUBJECT];

  if (!subs.some(function(s) { return s.id === 'Algemeen'; })) {
    subs.push(DEFAULT_GENERAL_SUBJECT);
  }
  userSubjects = subs;
  SUBJECTS = [ALL_SUBJECT_ALL].concat(userSubjects);

  CLASSES = Array.isArray(cfg.classes) ? cfg.classes.slice() : [];
  TIMETABLE = Array.isArray(cfg.timetable) ? cfg.timetable.slice() : [];
  WORKDAYS = buildWorkdays(teachingDays);

  if (activeSubject !== 'ALL' && !userSubjects.some(function(s) { return s.id === activeSubject; })) {
    activeSubject = 'ALL';
  }
  if (activeClass !== 'ALL' && CLASSES.indexOf(activeClass) === -1) {
    activeClass = 'ALL';
  }

  syncLessonFormOptions();
  updateHeaderDocentInfo();
}

// =========================================================
// 2. KALENDER GENEREREN (2026-2027 REGIO NOORD)
// =========================================================
var MONTHS_NL = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];

function formatShort(d) {
  return d.getDate() + ' ' + MONTHS_NL[d.getMonth()];
}

function getISOWeekNumber(dateObj) {
  var d = new Date(Date.UTC(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate()));
  var dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  var yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
}

function buildSchoolWeeks() {
  var list = [];
  var mon = new Date(2026, 7, 31, 12, 0, 0);
  var lesWeekCount = 0;

  for (var i = 0; i < 53; i++) {
    var curMon = new Date(mon);
    var curTue = new Date(mon); curTue.setDate(curMon.getDate() + 1);
    var curWed = new Date(mon); curWed.setDate(curMon.getDate() + 2);
    var curThu = new Date(mon); curThu.setDate(curMon.getDate() + 3);
    var curFri = new Date(mon); curFri.setDate(curMon.getDate() + 4);
    var curSun = new Date(mon); curSun.setDate(curMon.getDate() + 6);

    var wkNo = getISOWeekNumber(curMon);
    var yr = curMon.getFullYear();

    if (yr === 2027 && wkNo === 36) break;

    var period = 'P1';
    if (wkNo >= 36 && wkNo <= 45) period = 'P1';
    else if (wkNo >= 46 || wkNo <= 3) period = 'P2';
    else if (wkNo >= 4 && wkNo <= 13) period = 'P3';
    else if (wkNo >= 14 && wkNo <= 23) period = 'P4';
    else period = 'P5';

    var isVacation = false;
    var vacationLabel = '';
    if (yr === 2026 && wkNo === 42) { isVacation = true; vacationLabel = 'Herfstvakantie'; }
    else if (yr === 2026 && (wkNo === 52 || wkNo === 53)) { isVacation = true; vacationLabel = 'Kerstvakantie'; }
    else if (yr === 2027 && wkNo === 8) { isVacation = true; vacationLabel = 'Voorjaarsvakantie'; }
    else if (yr === 2027 && (wkNo === 17 || wkNo === 18)) { isVacation = true; vacationLabel = 'Meivakantie'; }
    else if (yr === 2027 && wkNo >= 29 && wkNo <= 35) { isVacation = true; vacationLabel = 'Zomervakantie'; }

    if (!isVacation) lesWeekCount++;

    var holidays = { ma: null, di: null, wo: null, do: null, vr: null };
    if (yr === 2027 && wkNo === 12) holidays.vr = 'Vrij (Goede Vrijdag)';
    if (yr === 2027 && wkNo === 13) holidays.ma = 'Vrij (Tweede Paasdag)';
    if (yr === 2027 && wkNo === 20) holidays.ma = 'Vrij (Tweede Pinksterdag)';

    var special = '';
    if (wkNo === 36 && yr === 2026) special = 'Start schooljaar en introductie';
    if (wkNo === 40 && yr === 2026) special = 'Blokstage week 1e jaars';
    if (wkNo === 43 && yr === 2026) special = 'Excursie Assen (19 okt)';
    if (wkNo === 46 && yr === 2026) special = 'Startshot Periode 2';
    if (wkNo === 47 && yr === 2026) special = 'Open dag Noorderpoort (16 nov)';
    if (wkNo === 50 && yr === 2026) special = 'Moonlightshopping (7 dec)';
    if (wkNo === 5 && yr === 2027) special = 'Startshot Periode 3';
    if (wkNo === 6 && yr === 2027) special = 'Excursie Euroborg en stad (8 feb)';
    if (wkNo === 15 && yr === 2027) special = 'Blokstage week 1e jaars';
    if (wkNo === 16 && yr === 2027) special = 'Startshot P4 (Ma BBL / Wo BOL)';
    if (wkNo === 24 && yr === 2027) special = 'Voorbereiding Amsterdam';
    if (wkNo === 25 && yr === 2027) special = 'Excursie Amsterdam (21 jun)';
    if ((wkNo === 27 || wkNo === 28) && yr === 2027) special = 'Inhaalweek en afronding';

    list.push({
      index: i,
      weekNo: wkNo,
      year: yr,
      startDate: curMon,
      endDate: curSun,
      lessonWeek: isVacation ? null : lesWeekCount,
      period: period,
      isVacation: isVacation,
      vacationLabel: vacationLabel,
      holidays: holidays,
      special: special,
      dates: {
        ma: formatShort(curMon),
        di: formatShort(curTue),
        wo: formatShort(curWed),
        do: formatShort(curThu),
        vr: formatShort(curFri),
        range: formatShort(curMon) + ' – ' + formatShort(curFri) + ' ' + curFri.getFullYear()
      }
    });

    mon.setDate(mon.getDate() + 7);
  }
  return list;
}

var SCHOOL_WEEKS = buildSchoolWeeks();

// =========================================================
// 3. HUIDIGE WEEK DETECTEREN & SUPABASE OPSLAG
// =========================================================
function findCurrentWeekIndex() {
  var now = new Date();
  var todayMid = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0);

  for (var i = 0; i < SCHOOL_WEEKS.length; i++) {
    var w = SCHOOL_WEEKS[i];
    var startMid = new Date(w.startDate.getFullYear(), w.startDate.getMonth(), w.startDate.getDate(), 0, 0, 0);
    var endMid = new Date(w.endDate.getFullYear(), w.endDate.getMonth(), w.endDate.getDate(), 23, 59, 59);
    if (todayMid >= startMid && todayMid <= endMid) {
      return i;
    }
  }

  var currentIso = getISOWeekNumber(todayMid);
  for (var j = 0; j < SCHOOL_WEEKS.length; j++) {
    if (SCHOOL_WEEKS[j].weekNo === currentIso) {
      return j;
    }
  }
  return 0;
}

var DEFAULT_SUPABASE = {
  url: 'https://zusxpspppahpnnwehyly.supabase.co',
  anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp1c3hwc3BwcGFocG5ud2VoeWx5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU1NDA3MzgsImV4cCI6MjExMTExNjczOH0.HPSdk62AiHW6N2OL0d6O31taAecip4Lx1BntG8o6NTQ'
};

var CURRENT_WEEK_INDEX = findCurrentWeekIndex();
var STORAGE_KEY = 'np_jaarplanner_26_27_v3';
var SETTINGS_STORAGE_KEY = 'np_jaarplanner_settings_v1';
var SUPABASE_CONFIG_KEY = 'np_jaarplanner_supabase_cfg_v2';
var SUPABASE_TABLE = 'jaarplanning';
var SETTINGS_TABLE = 'jaarplanner_instellingen';

var memFallback = null;
var lessons = [];
var activeSubject = 'ALL';
var activeClass = 'ALL';
var currentView = 'year';
var focusWeekIndex = CURRENT_WEEK_INDEX;
var filtersCollapsed = false;
var supabaseConfig = { url: DEFAULT_SUPABASE.url, anonKey: DEFAULT_SUPABASE.anonKey };
var sbClient = null;
var currentUser = null;
var currentUserDisplayName = 'Docent';
var currentSchoolName = 'Noorderpoort';
var setupDraft = { teaching_days: [], subjects: [], classes: [], timetable: [] };

function isNoteItem(item) {
  return Boolean(item && item.itemType === 'note');
}

function isTeachingDay(dayKey) {
  return teachingDays.indexOf(dayKey) !== -1;
}

function isReneAccount() {
  return Boolean(currentUser && currentUser.email && currentUser.email.toLowerCase() === RENE_EMAIL);
}

function updateHeaderDocentInfo() {
  var el = document.getElementById('header-docent-info');
  if (el) {
    var dayLabels = ALL_DAYS
      .filter(function(d) { return teachingDays.indexOf(d.key) !== -1; })
      .map(function(d) { return d.short; });
    var daysText = dayLabels.length ? ('Lesdagen ' + dayLabels.join(' / ')) : 'Geen lesdagen gekozen';
    el.textContent = currentUserDisplayName + ' • ' + daysText;
  }

  var badgeEl = document.getElementById('header-school-badge');
  if (badgeEl) {
    badgeEl.textContent = (currentSchoolName || 'Edunovo') + (currentSchoolName ? ' • Edunovo' : '');
  }
}

function syncLessonFormOptions() {
  var subjSel = document.getElementById('form-subject');
  if (subjSel) {
    var prevSub = subjSel.value;
    subjSel.innerHTML = userSubjects.map(function(s) {
      return '<option value="' + esc(s.id) + '">' + esc(s.label) + '</option>';
    }).join('');
    if (prevSub && userSubjects.some(function(s) { return s.id === prevSub; })) {
      subjSel.value = prevSub;
    }
  }

  var clsWrap = document.getElementById('form-classes');
  if (clsWrap) {
    if (CLASSES.length === 0) {
      clsWrap.innerHTML = '<span class="setup-hint">Nog geen klassen ingesteld. Voeg klassen toe via Rooster &amp; Instellingen.</span>';
    } else {
      clsWrap.innerHTML = CLASSES.map(function(c) {
        return '<label class="cls-check-label"><input type="checkbox" name="cls-cb" value="' + esc(c) + '"><span>' + esc(c) + '</span></label>';
      }).join('');
    }
  }
}

function syncStickyOffsets() {
  var topbar = document.getElementById('main-topbar');
  if (topbar) {
    document.documentElement.style.setProperty('--topbar-height', topbar.offsetHeight + 'px');
  }
}

function toggleFilterChips() {
  filtersCollapsed = !filtersCollapsed;
  applyFilterCollapseState();
}

function applyFilterCollapseState() {
  var wrapper = document.getElementById('filter-chips-wrapper');
  var label = document.getElementById('toggle-filters-text');
  if (!wrapper || !label) return;

  if (filtersCollapsed) {
    wrapper.classList.add('collapsed');
    label.textContent = 'Filters tonen';
  } else {
    wrapper.classList.remove('collapsed');
    label.textContent = 'Filters verbergen';
  }
  updateActiveFilterBadge();
}

function updateActiveFilterBadge() {
  var badge = document.getElementById('active-filter-count');
  if (!badge) return;
  var count = 0;
  if (activeSubject !== 'ALL') count++;
  if (activeClass !== 'ALL') count++;

  if (count > 0) {
    badge.textContent = String(count);
    badge.classList.remove('hidden');
  } else {
    badge.classList.add('hidden');
  }
}

function loadSupabaseConfig() {
  var raw = null;
  try { raw = window.localStorage.getItem(SUPABASE_CONFIG_KEY); } catch (e) {}
  if (raw) {
    try {
      var parsed = JSON.parse(raw);
      var savedUrl = (parsed && parsed.url ? String(parsed.url) : '').trim().replace(/\/+$/, '');
      var savedKey = (parsed && parsed.anonKey ? String(parsed.anonKey) : '').trim();
      if (savedUrl && savedKey && savedKey.indexOf('eyJ') === 0) {
        supabaseConfig = { url: savedUrl, anonKey: savedKey };
        return;
      }
    } catch (e) {}
  }
  supabaseConfig = { url: DEFAULT_SUPABASE.url, anonKey: DEFAULT_SUPABASE.anonKey };
}

function hasSupabaseConfigured() {
  return Boolean(supabaseConfig.url && supabaseConfig.anonKey);
}

function initSupabaseClient() {
  if (!hasSupabaseConfigured()) {
    sbClient = null;
    return;
  }
  if (window.supabase && typeof window.supabase.createClient === 'function') {
    sbClient = window.supabase.createClient(supabaseConfig.url, supabaseConfig.anonKey);
    sbClient.auth.onAuthStateChange(function(_event, session) {
      currentUser = session && session.user ? session.user : null;
    });
  } else {
    sbClient = null;
  }
}

async function resolveSupabaseSession() {
  if (!sbClient) {
    currentUser = null;
    return null;
  }
  try {
    var res = await sbClient.auth.getSession();
    currentUser = res && res.data && res.data.session && res.data.session.user
      ? res.data.session.user
      : null;
  } catch (err) {
    currentUser = null;
  }
  return currentUser;
}

async function loadUserProfileName() {
  if (!currentUser) {
    currentUserDisplayName = 'Docent';
    currentSchoolName = 'Noorderpoort';
    return false;
  }
  var fallbackName = (currentUser.user_metadata && currentUser.user_metadata.full_name)
    ? currentUser.user_metadata.full_name
    : (currentUser.email ? currentUser.email.split('@')[0] : 'Docent');
  currentUserDisplayName = fallbackName;
  currentSchoolName = 'Noorderpoort';

  if (!sbClient) return false;
  try {
    var res = await sbClient
      .from('profiles')
      .select('full_name, active_team_id, approved, role')
      .eq('id', currentUser.id)
      .maybeSingle();
    if (!res.error && res.data) {
      if (!res.data.approved || (res.data.role !== 'docent' && res.data.role !== 'super_admin')) {
        return false;
      }
      if (res.data.full_name) currentUserDisplayName = res.data.full_name;
      if (res.data.active_team_id) {
        var teamRes = await sbClient
          .from('teams')
          .select('school_naam')
          .eq('id', res.data.active_team_id)
          .maybeSingle();
        if (!teamRes.error && teamRes.data && teamRes.data.school_naam) {
          currentSchoolName = teamRes.data.school_naam;
        }
      }
      return true;
    }
  } catch (err) {}
  return false;
}

function getStorageKeyForUser() {
  return currentUser && currentUser.id ? (STORAGE_KEY + '_' + currentUser.id) : STORAGE_KEY;
}

function getSettingsKeyForUser() {
  return currentUser && currentUser.id ? (SETTINGS_STORAGE_KEY + '_' + currentUser.id) : SETTINGS_STORAGE_KEY;
}

function getUserIdPrefix() {
  return currentUser && currentUser.id ? (currentUser.id.slice(0, 8) + '-') : '';
}

function getDefaultSettingsForUser() {
  if (isReneAccount()) {
    return {
      teaching_days: ['ma', 'wo', 'vr'],
      subjects: JSON.parse(JSON.stringify(RENE_SUBJECTS)),
      classes: RENE_CLASSES.slice(),
      timetable: JSON.parse(JSON.stringify(RENE_TIMETABLE))
    };
  }
  return {
    teaching_days: ['ma', 'di', 'wo', 'do', 'vr'],
    subjects: [
      { id: 'Nederlands', label: 'Nederlands', color: '#2563EB', bg: '#DBEAFE', text: '#1E3A8A' },
      { id: 'Project', label: 'Project', color: '#D97706', bg: '#FEF3C7', text: '#78350F' },
      DEFAULT_GENERAL_SUBJECT
    ],
    classes: [],
    timetable: []
  };
}

async function loadPlannerSettingsFromSupabase() {
  var fallback = getDefaultSettingsForUser();

  if (sbClient && currentUser) {
    try {
      var res = await sbClient
        .from(SETTINGS_TABLE)
        .select('teaching_days, subjects, classes, timetable')
        .eq('user_id', currentUser.id)
        .maybeSingle();

      if (!res.error && res.data) {
        writeLocalSettings(res.data);
        applyPlannerSettings(res.data);
        return true;
      }

      if (!res.error && !res.data && isReneAccount()) {
        await savePlannerSettingsToSupabase(fallback);
        applyPlannerSettings(fallback);
        return true;
      }
    } catch (err) {
      console.error('Fout bij laden instellingen:', err);
    }
  }

  var raw = null;
  try { raw = window.localStorage.getItem(getSettingsKeyForUser()); } catch (e) {}
  if (raw) {
    try {
      applyPlannerSettings(JSON.parse(raw));
      return true;
    } catch (e) {}
  }

  applyPlannerSettings(fallback);
  return false;
}

function writeLocalSettings(cfg) {
  try {
    window.localStorage.setItem(getSettingsKeyForUser(), JSON.stringify(cfg));
  } catch (e) {}
}

async function savePlannerSettingsToSupabase(cfg) {
  writeLocalSettings(cfg);
  if (!sbClient || !currentUser) return false;

  try {
    var res = await sbClient
      .from(SETTINGS_TABLE)
      .upsert({
        user_id: currentUser.id,
        teaching_days: cfg.teaching_days,
        subjects: cfg.subjects,
        classes: cfg.classes,
        timetable: cfg.timetable,
        updated_at: new Date().toISOString()
      }, { onConflict: 'user_id' });
    if (res.error) throw res.error;
    return true;
  } catch (err) {
    console.error('Fout bij opslaan instellingen:', err);
    showToast('Foutmelding bij opslaan instellingen');
    return false;
  }
}

function toSupabaseRow(lesson) {
  return {
    id: String(lesson.id),
    user_id: currentUser ? currentUser.id : null,
    week_index: Number(lesson.weekIndex) || 0,
    day: String(lesson.day || ''),
    subject: String(lesson.subject || (isNoteItem(lesson) ? 'Agendapunt' : 'Algemeen')),
    payload: lesson,
    updated_at: new Date().toISOString()
  };
}

async function fetchLessonsFromSupabase() {
  if (!sbClient) return null;
  if (!currentUser) {
    await resolveSupabaseSession();
  }
  if (!currentUser) return null;

  var res = await sbClient
    .from(SUPABASE_TABLE)
    .select('id, payload')
    .eq('user_id', currentUser.id);

  if (res.error) {
    throw res.error;
  }

  var rows = res.data || [];
  return rows
    .map(function(r) { return r && r.payload ? r.payload : null; })
    .filter(function(item) { return item && item.id; });
}

async function upsertLessonsToSupabase(lessonList) {
  if (!sbClient) return;
  if (!currentUser) {
    await resolveSupabaseSession();
  }
  if (!currentUser) {
    showToast('Log eerst in via het Edunovo Portaal om in de database op te slaan');
    return;
  }

  var list = Array.isArray(lessonList) ? lessonList : lessons;
  if (!list.length) return;

  var rows = list.map(toSupabaseRow);

  try {
    var res = await sbClient
      .from(SUPABASE_TABLE)
      .upsert(rows, { onConflict: 'id' });
    if (res.error) {
      throw res.error;
    }
  } catch (err) {
    console.error('Fout bij opslaan in Supabase:', err);
    showToast('Foutmelding bij opslaan in database');
  }
}

async function deleteLessonFromSupabase(lessonId) {
  if (!sbClient || !lessonId) return;
  if (!currentUser) {
    await resolveSupabaseSession();
  }
  if (!currentUser) {
    showToast('Log eerst in via het Edunovo Portaal om uit de database te verwijderen');
    return;
  }

  try {
    var res = await sbClient
      .from(SUPABASE_TABLE)
      .delete()
      .eq('id', String(lessonId))
      .eq('user_id', currentUser.id);
    if (res.error) {
      throw res.error;
    }
  } catch (err) {
    console.error('Fout bij verwijderen in Supabase:', err);
    showToast('Foutmelding bij verwijderen in database');
  }
}

function writeLocalLessons(list) {
  var str = JSON.stringify(list);
  memFallback = str;
  try { window.localStorage.setItem(getStorageKeyForUser(), str); } catch (e) {}
}

function generateLessonsFromTimetable(timetableList, idPrefix, includeReneTopics) {
  var prefix = idPrefix || '';
  var slots = Array.isArray(timetableList) ? timetableList : [];
  var arr = [];
  var seq = 1;

  SCHOOL_WEEKS.forEach(function(w) {
    if (w.isVacation) return;
    slots.forEach(function(slot) {
      if (w.holidays[slot.day]) return;
      var title = '';
      var note = slot.defaultNote || '';
      var status = 'open';

      if (includeReneTopics) {
        if (slot.slotId === 'wo-5' && PROJECT_TOPICS[w.weekNo]) {
          title = PROJECT_TOPICS[w.weekNo].title;
          note = PROJECT_TOPICS[w.weekNo].note;
          status = PROJECT_TOPICS[w.weekNo].status;
        }
        if (w.weekNo === 16 && w.year === 2027 && slot.slotId === 'ma-1') {
          title = 'Startshot Periode 4 (BBL)';
          status = 'prepared';
        }
      }

      arr.push({
        id: prefix + 'les-' + w.index + '-' + slot.slotId + '-' + (seq++),
        itemType: 'lesson',
        weekIndex: w.index,
        slotId: slot.slotId,
        day: slot.day,
        time: slot.time || '',
        hours: Number(slot.hours) || 1,
        subject: slot.subject || 'Algemeen',
        classes: Array.isArray(slot.classes) ? slot.classes.slice() : [],
        title: title,
        note: note,
        url: '',
        status: status
      });
    });
  });

  return arr;
}

function loadLessons() {
  var raw = null;
  try {
    raw = window.localStorage.getItem(getStorageKeyForUser());
  } catch (e) {
    raw = memFallback;
  }
  if (raw) {
    try {
      lessons = JSON.parse(raw);
      return;
    } catch (e) {}
  }
  lessons = [];
}

function saveLessons(notify, changedItems) {
  writeLocalLessons(lessons);
  if (notify) showToast('Wijzigingen opgeslagen');

  if (hasSupabaseConfigured()) {
    var itemsToSync = Array.isArray(changedItems) && changedItems.length > 0 ? changedItems : lessons;
    upsertLessonsToSupabase(itemsToSync);
  }
}

function updateWelcomeBannerVisibility() {
  var banner = document.getElementById('welcome-setup-banner');
  if (!banner) return;
  if (currentUser && lessons.length === 0 && TIMETABLE.length === 0) {
    banner.classList.remove('hidden');
  } else {
    banner.classList.add('hidden');
  }
}

// =========================================================
// 4. SPRING NAAR HUIDIGE WEEK
// =========================================================
function jumpToCurrentWeek(withToast) {
  CURRENT_WEEK_INDEX = findCurrentWeekIndex();
  focusWeekIndex = CURRENT_WEEK_INDEX;

  if (currentView === 'focus') {
    renderFocusView();
  } else {
    var periodSel = document.getElementById('period-select');
    if (periodSel && periodSel.value !== 'all') {
      periodSel.value = 'all';
      renderYearView();
    }
    var el = document.getElementById('week-card-' + CURRENT_WEEK_INDEX);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  if (withToast) {
    var curW = SCHOOL_WEEKS[CURRENT_WEEK_INDEX];
    showToast('In beeld week ' + curW.weekNo + ' (' + curW.dates.range + ')');
  }
}

// =========================================================
// 5. FILTERS & WEERGAVES RENDEREN
// =========================================================
function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getSubjectMeta(id) {
  for (var i = 0; i < SUBJECTS.length; i++) {
    if (SUBJECTS[i].id === id) return SUBJECTS[i];
  }
  return DEFAULT_GENERAL_SUBJECT;
}

function renderFilterChips() {
  var subjEl = document.getElementById('subject-filters');
  subjEl.innerHTML = SUBJECTS.map(function(s) {
    var active = activeSubject === s.id;
    var style = active
      ? 'background:' + s.color + '; color:#FFFFFF; border-color:' + s.color + ';'
      : '';
    return '<button type="button" class="filter-chip" style="' + style + '" onclick="setSubject(\'' + esc(s.id) + '\')">' + esc(s.label) + '</button>';
  }).join('');

  var clsEl = document.getElementById('class-filters');
  var allCls = ['ALL'].concat(CLASSES);
  clsEl.innerHTML = allCls.map(function(c) {
    var label = c === 'ALL' ? 'Alle klassen' : c;
    var clsName = activeClass === c ? 'filter-chip active-class' : 'filter-chip';
    return '<button type="button" class="' + clsName + '" onclick="setClass(\'' + esc(c) + '\')">' + esc(label) + '</button>';
  }).join('');

  updateActiveFilterBadge();
}

function setSubject(id) {
  activeSubject = id;
  renderFilterChips();
  renderApp();
}

function setClass(id) {
  activeClass = id;
  renderFilterChips();
  renderApp();
}

function setView(view) {
  currentView = view;
  document.getElementById('btn-view-year').className = view === 'year' ? 'view-btn active' : 'view-btn';
  document.getElementById('btn-view-focus').className = view === 'focus' ? 'view-btn active' : 'view-btn';
  var focusBar = document.getElementById('focus-bar');
  if (view === 'focus') focusBar.classList.remove('hidden');
  else focusBar.classList.add('hidden');
  renderApp();
}

function jumpToPeriod(period) {
  if (currentView === 'focus') setView('year');
  renderApp();
  if (period !== 'all') {
    var sec = document.getElementById('period-' + period);
    if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function matchesFilter(item) {
  var q = (document.getElementById('search-input').value || '').toLowerCase().trim();
  var per = document.getElementById('period-select').value;

  if (per !== 'all') {
    var wk = SCHOOL_WEEKS[item.weekIndex];
    if (!wk || wk.period !== per) return false;
  }

  if (isNoteItem(item)) {
    if (activeSubject !== 'ALL' || activeClass !== 'ALL') return false;
  } else {
    if (activeSubject !== 'ALL' && item.subject !== activeSubject) return false;
    if (activeClass !== 'ALL' && (!item.classes || item.classes.indexOf(activeClass) === -1)) return false;
  }

  if (q) {
    var hay = [item.title, item.note, item.subject, item.author, (item.classes || []).join(' ')].join(' ').toLowerCase();
    if (hay.indexOf(q) === -1) return false;
  }
  return true;
}

function updateStats() {
  var filtered = lessons.filter(matchesFilter);
  var hrs = 0;
  var filled = 0;
  var totalLessons = 0;

  filtered.forEach(function(l) {
    if (isNoteItem(l)) return;
    totalLessons++;
    hrs += Number(l.hours) || 0;
    if ((l.title && l.title.trim() !== '') || l.status === 'prepared' || l.status === 'done') {
      filled++;
    }
  });
  document.getElementById('stat-hours').textContent = hrs + ' uur';
  document.getElementById('stat-progress').textContent = filled + ' / ' + totalLessons;
}

function renderApp() {
  updateWelcomeBannerVisibility();
  updateStats();
  if (currentView === 'year') renderYearView();
  else renderFocusView();
}

// =========================================================
// 6. JAAROVERZICHT & FOCUS WEERGAVE
// =========================================================
function getVisibleDaysForWeek(week, wkLessons) {
  return WORKDAYS.filter(function(d) {
    if (week.holidays[d.key]) return true;
    var allForDay = lessons.filter(function(l) {
      return l.weekIndex === week.index && l.day === d.key;
    });
    if (allForDay.length === 0) return d.teaching;

    var hasFilter = activeSubject !== 'ALL' || activeClass !== 'ALL' || Boolean((document.getElementById('search-input').value || '').trim());
    if (hasFilter) {
      var matchingForDay = wkLessons.filter(function(l) { return l.day === d.key; });
      return matchingForDay.length > 0;
    }
    return true;
  });
}

function renderWeekDaysGrid(week, wkLessons) {
  var visibleDays = getVisibleDaysForWeek(week, wkLessons);
  if (visibleDays.length === 0) {
    return '<div class="empty-week-msg">Geen lessen of agendapunten in deze week.</div>';
  }

  var count = Math.min(visibleDays.length, 5);
  var gridClass = count >= 2 ? 'days-grid cols-' + count : 'days-grid';

  return '<div class="' + gridClass + '">' +
    visibleDays.map(function(d) {
      return renderDayCol(week, d.key, d.label, week.dates[d.key], wkLessons, d.teaching);
    }).join('') +
  '</div>';
}

function renderYearView() {
  var container = document.getElementById('planner-container');
  var selectedPeriod = document.getElementById('period-select').value;
  var q = (document.getElementById('search-input').value || '').toLowerCase().trim();

  var periodTitles = {
    P1: 'Periode 1 • Week 36 t/m 45 (Aug – Nov 2026)',
    P2: 'Periode 2 • Week 46 t/m 3 (Nov 2026 – Jan 2027)',
    P3: 'Periode 3 • Week 4 t/m 13 (Jan – Apr 2027)',
    P4: 'Periode 4 • Week 14 t/m 23 (Apr – Jun 2027)',
    P5: 'Periode 5 en Zomer • Week 24 t/m 35 (Jun – Sep 2027)'
  };

  var periods = selectedPeriod === 'all' ? ['P1', 'P2', 'P3', 'P4', 'P5'] : [selectedPeriod];
  var html = '';

  periods.forEach(function(pKey) {
    var weeks = SCHOOL_WEEKS.filter(function(w) { return w.period === pKey; });
    html += '<section id="period-' + pKey + '" class="period-section">';
    html += '<div class="period-header"><span class="period-tag">' + pKey + '</span><h2>' + periodTitles[pKey] + '</h2></div>';
    html += '<div class="weeks-list">';

    weeks.forEach(function(w) {
      var isCurrent = (w.index === CURRENT_WEEK_INDEX);
      var wkLessons = lessons.filter(function(l) { return l.weekIndex === w.index && matchesFilter(l); });

      if (q && wkLessons.length === 0 && !w.isVacation && !isCurrent) return;

      if (w.isVacation) {
        html += '<div id="week-card-' + w.index + '" class="vacation-card' + (isCurrent ? ' is-current-week' : '') + '">' +
          '<div style="display:flex; align-items:center; gap:0.5rem;">' +
            '<span class="wk-num">Week ' + w.weekNo + '</span>' +
            (isCurrent ? '<span class="current-week-pill">Huidige week</span>' : '') +
            '<strong>' + esc(w.vacationLabel) + '</strong>' +
          '</div>' +
          '<span style="font-size:0.78rem; font-weight:700; color:#92400E;">' + esc(w.dates.range) + '</span>' +
        '</div>';
        return;
      }

      var defaultAddDay = teachingDays.length ? teachingDays[0] : 'ma';

      html += '<div id="week-card-' + w.index + '" class="week-card' + (isCurrent ? ' is-current-week' : '') + '">';
      html += '<div class="week-card-head">' +
        '<div class="week-badges">' +
          '<span class="wk-num">Wk ' + w.weekNo + '</span>' +
          '<span class="leswk-num">Leswk ' + w.lessonWeek + '</span>' +
          (isCurrent ? '<span class="current-week-pill">Huidige week</span>' : '') +
          '<span class="wk-date-range">' + esc(w.dates.range) + '</span>' +
          (w.special ? '<span class="special-pill">' + esc(w.special) + '</span>' : '') +
        '</div>' +
        '<div class="week-actions">' +
          '<button type="button" class="btn-mini" onclick="openFocusWeek(' + w.index + ')">Weekfocus</button>' +
          '<button type="button" class="btn-mini" onclick="openModal(' + w.index + ', \'' + defaultAddDay + '\')">+ Extra</button>' +
        '</div>' +
      '</div>';

      html += renderWeekDaysGrid(w, wkLessons);
      html += '</div>';
    });

    html += '</div></section>';
  });

  container.innerHTML = html;
}

function getStartTimeSortValue(item) {
  var t = (item && item.time ? String(item.time) : '').trim();
  var match = t.match(/(\d{1,2})\s*[:.]\s*(\d{2})/);
  if (match) {
    return parseInt(match[1], 10) * 60 + parseInt(match[2], 10);
  }
  return 9999;
}

function renderDayCol(week, dayKey, dayName, dateStr, wkLessons, teaching) {
  if (week.holidays[dayKey]) {
    return '<div class="day-col holiday-col">' +
      '<div class="day-head"><span>' + dayName + '<span class="day-date">' + esc(dateStr) + '</span></span></div>' +
      '<div class="holiday-notice">' + esc(week.holidays[dayKey]) + '</div>' +
    '</div>';
  }

  var dayItems = wkLessons
    .filter(function(l) { return l.day === dayKey; })
    .sort(function(a, b) {
      var aMin = getStartTimeSortValue(a);
      var bMin = getStartTimeSortValue(b);
      if (aMin !== bMin) return aMin - bMin;
      var aNote = isNoteItem(a) ? 1 : 0;
      var bNote = isNoteItem(b) ? 1 : 0;
      if (aNote !== bNote) return aNote - bNote;
      return (a.time || '').localeCompare(b.time || '');
    });

  var cardsHtml = dayItems.map(function(item) {
    return isNoteItem(item) ? renderNoteCard(item) : renderLessonCard(item);
  }).join('');

  var colClass = teaching ? 'day-col' : 'day-col workday-col';
  var badgeHtml = teaching ? '' : '<span class="workday-tag">Notitie / Agenda</span>';
  var addTitle = teaching ? 'Les of agendapunt toevoegen' : 'Agendapunt toevoegen';

  return '<div class="' + colClass + '">' +
    '<div class="day-head">' +
      '<span>' + dayName + '<span class="day-date">' + esc(dateStr) + '</span>' + badgeHtml + '</span>' +
      '<button type="button" class="icon-btn" onclick="openModal(' + week.index + ', \'' + dayKey + '\')" title="' + addTitle + '">+</button>' +
    '</div>' +
    '<div class="lessons-stack">' + cardsHtml + '</div>' +
  '</div>';
}

function renderNoteCard(item) {
  var checked = Boolean(item.checked);
  var metaParts = ['<span class="note-tag">Agendapunt</span>'];
  if (item.time) metaParts.push('<span>' + esc(item.time) + '</span>');
  if (item.author) metaParts.push('<span>• ' + esc(item.author) + '</span>');

  return '<div class="note-card' + (checked ? ' is-checked' : '') + '" onclick="editLesson(\'' + esc(item.id) + '\')" title="Klik om agendapunt te bewerken">' +
    '<div class="note-card-row">' +
      '<input type="checkbox" class="note-check" ' + (checked ? 'checked' : '') + ' onclick="event.stopPropagation()" onchange="toggleNoteCheck(\'' + esc(item.id) + '\', this.checked)" title="Markeer als afgehandeld">' +
      '<div class="note-body">' +
        '<div class="note-meta">' + metaParts.join('') + '</div>' +
        '<div class="note-title">' + esc(item.title || 'Agendapunt') + '</div>' +
        (item.note ? '<div class="note-text">' + esc(item.note) + '</div>' : '') +
      '</div>' +
    '</div>' +
  '</div>';
}

function renderLessonCard(les) {
  var meta = getSubjectMeta(les.subject);
  var hasTitle = les.title && les.title.trim() !== '';
  var isDone = les.status === 'done';
  var isPrepared = les.status === 'prepared';

  var cardClass = 'lesson-card';
  if (isDone) cardClass += ' status-done';
  else if (isPrepared) cardClass += ' status-prepared';

  var dotColor = isDone ? '#10B981' : ((isPrepared || hasTitle) ? '#FFD100' : '#D1D5DB');

  var clsBadges = (les.classes || []).map(function(c) {
    return '<span class="cls-badge">' + esc(c) + '</span>';
  }).join('');

  var titleHtml = hasTitle
    ? '<div class="lesson-title">' + esc(les.title) + '</div>'
    : '<div class="lesson-placeholder">Klik om onderwerp in te vullen...</div>';

  return '<div class="' + cardClass + '" style="border-left-color:' + meta.color + ';" onclick="editLesson(\'' + esc(les.id) + '\')" title="Klik om deze les te bewerken">' +
    '<div class="lesson-top">' +
      '<span><span class="status-dot" style="background:' + dotColor + ';"></span>' + esc(les.time || '') + (Number(les.hours) > 1 ? ' (' + les.hours + 'u)' : '') + '</span>' +
    '</div>' +
    '<div class="badges-wrap">' +
      '<span class="subj-badge" style="background:' + meta.bg + '; color:' + meta.text + ';">' + esc(les.subject) + '</span>' +
      clsBadges +
    '</div>' +
    titleHtml +
    (les.note ? '<div class="lesson-note">' + esc(les.note) + '</div>' : '') +
    (les.url ? '<a class="lesson-link" href="' + esc(les.url) + '" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()">Open lesmateriaal ↗</a>' : '') +
  '</div>';
}

function renderFocusView() {
  var w = SCHOOL_WEEKS[focusWeekIndex];
  var isCurrent = (w.index === CURRENT_WEEK_INDEX);
  document.getElementById('focus-title').innerHTML = (w.isVacation ? 'Week ' + w.weekNo + ' • ' + esc(w.vacationLabel) : 'Week ' + w.weekNo + ' • Lesweek ' + w.lessonWeek) +
    (isCurrent ? ' <span class="current-week-pill" style="margin-left:0.4rem;">Huidige week</span>' : '');
  document.getElementById('focus-dates').textContent = w.dates.range + ' (' + w.period + ')';
  document.getElementById('focus-week-select').value = focusWeekIndex;

  var container = document.getElementById('planner-container');
  if (w.isVacation) {
    container.innerHTML = '<div class="vacation-card" style="padding:2rem; justify-content:center; text-align:center;"><div><h3>' + esc(w.vacationLabel) + '</h3><p>' + esc(w.dates.range) + '</p></div></div>';
    return;
  }

  var wkLessons = lessons.filter(function(l) { return l.weekIndex === w.index && matchesFilter(l); });
  container.innerHTML = '<div class="week-card' + (isCurrent ? ' is-current-week' : '') + '">' +
    renderWeekDaysGrid(w, wkLessons) +
  '</div>';
}

function openFocusWeek(idx) {
  focusWeekIndex = idx;
  setView('focus');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function changeFocusWeek(delta) {
  var next = focusWeekIndex + delta;
  if (next >= 0 && next < SCHOOL_WEEKS.length) {
    focusWeekIndex = next;
    renderFocusView();
  }
}

function selectFocusWeek(idx) {
  focusWeekIndex = idx;
  renderFocusView();
}

// =========================================================
// 7. BEWERKEN MODAL, AFVINKEN & EXPORT
// =========================================================
function syncDayOptionsForType(isNote, selectedDay) {
  var daySelect = document.getElementById('form-day');
  var teachingList = WORKDAYS.filter(function(d) { return d.teaching; });
  var allowed = isNote ? WORKDAYS : (teachingList.length ? teachingList : WORKDAYS);
  var targetVal = selectedDay || daySelect.value || (allowed[0] ? allowed[0].key : 'ma');

  daySelect.innerHTML = allowed.map(function(d) {
    return '<option value="' + d.key + '">' + d.label + '</option>';
  }).join('');

  var exists = allowed.some(function(d) { return d.key === targetVal; });
  daySelect.value = exists ? targetVal : (allowed[0] ? allowed[0].key : 'ma');
}

function syncModalItemType(preferredDay) {
  var isNote = document.getElementById('type-note').checked;
  var lessonFields = document.getElementById('lesson-fields');
  var noteFields = document.getElementById('note-fields');
  var urlField = document.getElementById('url-field');
  var titleLabel = document.getElementById('label-form-title');
  var titleInput = document.getElementById('form-title');

  syncDayOptionsForType(isNote, preferredDay);

  if (isNote) {
    lessonFields.classList.add('hidden');
    noteFields.classList.remove('hidden');
    urlField.classList.add('hidden');
    titleLabel.textContent = 'Agendapunt of actiepunt';
    titleInput.placeholder = 'Bijv. Overleg collega of Voorbereiding les';
  } else {
    lessonFields.classList.remove('hidden');
    noteFields.classList.add('hidden');
    urlField.classList.remove('hidden');
    titleLabel.textContent = 'Lesonderwerp / Thema';
    titleInput.placeholder = 'Bijv. Doelgroep bepalen of Gastles';
  }
}

function openModal(wkIdx, dayKey) {
  var defaultDay = teachingDays.length ? teachingDays[0] : 'ma';
  var day = dayKey || defaultDay;
  var defaultToNote = !isTeachingDay(day);

  syncLessonFormOptions();
  document.getElementById('lesson-form').reset();
  document.getElementById('edit-id').value = '';
  document.getElementById('modal-title').textContent = defaultToNote ? 'Agendapunt toevoegen' : 'Toevoegen aan dag';
  document.getElementById('btn-delete').style.display = 'none';
  document.getElementById('form-week').value = (wkIdx !== undefined && wkIdx !== null) ? wkIdx : CURRENT_WEEK_INDEX;
  document.getElementById('form-status').value = 'prepared';

  document.getElementById('type-note').checked = defaultToNote;
  document.getElementById('type-lesson').checked = !defaultToNote;
  syncModalItemType(day);

  var cbs = document.querySelectorAll('#form-classes input[name="cls-cb"]');
  cbs.forEach(function(cb) { cb.checked = (activeClass !== 'ALL' && cb.value === activeClass); });

  document.getElementById('lesson-modal').classList.remove('hidden');
}

function editLesson(id) {
  var les = lessons.find(function(l) { return l.id === id; });
  if (!les) return;

  syncLessonFormOptions();
  var isNote = isNoteItem(les);
  document.getElementById('edit-id').value = les.id;
  document.getElementById('modal-title').textContent = isNote ? 'Agendapunt bewerken' : 'Lesblok bewerken';
  document.getElementById('btn-delete').style.display = 'inline-block';
  document.getElementById('form-week').value = les.weekIndex;
  document.getElementById('type-note').checked = isNote;
  document.getElementById('type-lesson').checked = !isNote;
  syncModalItemType(les.day);

  if (isNote) {
    document.getElementById('form-note-time').value = les.time || '';
    document.getElementById('form-author').value = les.author || '';
  } else {
    var subjSel = document.getElementById('form-subject');
    if (les.subject && !Array.from(subjSel.options).some(function(o) { return o.value === les.subject; })) {
      var extraOpt = document.createElement('option');
      extraOpt.value = les.subject;
      extraOpt.textContent = les.subject;
      subjSel.appendChild(extraOpt);
    }
    subjSel.value = les.subject || 'Algemeen';
    document.getElementById('form-time').value = les.time || '';
    document.getElementById('form-hours').value = String(les.hours !== undefined ? les.hours : 1);
    document.getElementById('form-status').value = les.status || 'open';
    document.getElementById('form-url').value = les.url || '';

    var cbs = document.querySelectorAll('#form-classes input[name="cls-cb"]');
    cbs.forEach(function(cb) { cb.checked = (les.classes || []).indexOf(cb.value) !== -1; });
  }

  document.getElementById('form-title').value = les.title || '';
  document.getElementById('form-note').value = les.note || '';

  document.getElementById('lesson-modal').classList.remove('hidden');
}

function toggleNoteCheck(id, checked) {
  var item = lessons.find(function(l) { return l.id === id; });
  if (!item) return;
  item.checked = Boolean(checked);
  saveLessons(false, [item]);
  renderApp();
  showToast(item.checked ? 'Agendapunt afgevinkt' : 'Agendapunt weer open');
}

function closeModal() {
  document.getElementById('lesson-modal').classList.add('hidden');
}

function saveLesson(e) {
  e.preventDefault();
  var id = document.getElementById('edit-id').value;
  var existing = id ? lessons.find(function(l) { return l.id === id; }) : null;
  var isNote = document.getElementById('type-note').checked;

  var data;
  if (isNote) {
    data = {
      itemType: 'note',
      weekIndex: parseInt(document.getElementById('form-week').value, 10),
      day: document.getElementById('form-day').value,
      time: document.getElementById('form-note-time').value.trim(),
      author: document.getElementById('form-author').value.trim(),
      title: document.getElementById('form-title').value.trim() || 'Agendapunt',
      note: document.getElementById('form-note').value.trim(),
      checked: existing ? Boolean(existing.checked) : false,
      hours: 0,
      subject: 'Agendapunt',
      classes: [],
      url: ''
    };
  } else {
    var selectedCls = [];
    document.querySelectorAll('#form-classes input[name="cls-cb"]:checked').forEach(function(cb) {
      selectedCls.push(cb.value);
    });

    data = {
      itemType: 'lesson',
      weekIndex: parseInt(document.getElementById('form-week').value, 10),
      day: document.getElementById('form-day').value,
      subject: document.getElementById('form-subject').value,
      time: document.getElementById('form-time').value.trim(),
      hours: parseInt(document.getElementById('form-hours').value, 10) || 0,
      status: document.getElementById('form-status').value,
      classes: selectedCls,
      title: document.getElementById('form-title').value.trim(),
      note: document.getElementById('form-note').value.trim(),
      url: document.getElementById('form-url').value.trim()
    };
  }

  var savedRecord = null;
  if (existing) {
    for (var k in data) existing[k] = data[k];
    savedRecord = existing;
  } else {
    data.id = getUserIdPrefix() + (isNote ? 'punt-' : 'les-') + Date.now();
    lessons.push(data);
    savedRecord = data;
  }

  saveLessons(true, savedRecord ? [savedRecord] : lessons);
  closeModal();
  renderApp();
}

function deleteLesson() {
  var id = document.getElementById('edit-id').value;
  if (!id) return;
  lessons = lessons.filter(function(l) { return l.id !== id; });
  writeLocalLessons(lessons);
  deleteLessonFromSupabase(id);
  closeModal();
  renderApp();
  showToast('Item verwijderd');
}

// =========================================================
// 8. INSTELLINGEN & STANDAARD WEEKROOSTER INVULHULP
// =========================================================
function openSetupModal() {
  setupDraft = {
    teaching_days: teachingDays.slice(),
    subjects: JSON.parse(JSON.stringify(userSubjects)),
    classes: CLASSES.slice(),
    timetable: JSON.parse(JSON.stringify(TIMETABLE))
  };
  renderSetupModal();
  document.getElementById('setup-modal').classList.remove('hidden');
}

function closeSetupModal() {
  document.getElementById('setup-modal').classList.add('hidden');
}

function renderSetupModal() {
  var daysEl = document.getElementById('setup-days');
  daysEl.innerHTML = ALL_DAYS.map(function(d) {
    var checked = setupDraft.teaching_days.indexOf(d.key) !== -1;
    return '<label class="cls-check-label">' +
      '<input type="checkbox" ' + (checked ? 'checked' : '') + ' onchange="toggleSetupDay(\'' + d.key + '\', this.checked)">' +
      '<span>' + d.label + '</span>' +
    '</label>';
  }).join('');

  var subjListEl = document.getElementById('setup-subjects-list');
  subjListEl.innerHTML = setupDraft.subjects.map(function(s, idx) {
    var removeBtn = s.id === 'Algemeen'
      ? ''
      : '<button type="button" class="setup-chip-remove" onclick="removeSetupSubject(' + idx + ')" title="Vak verwijderen">&times;</button>';
    return '<span class="setup-chip" style="border-left: 4px solid ' + esc(s.color) + ';">' +
      '<span>' + esc(s.label) + '</span>' +
      removeBtn +
    '</span>';
  }).join('');

  var clsListEl = document.getElementById('setup-classes-list');
  if (setupDraft.classes.length === 0) {
    clsListEl.innerHTML = '<span class="setup-hint">Nog geen klassen toegevoegd.</span>';
  } else {
    clsListEl.innerHTML = setupDraft.classes.map(function(c, idx) {
      return '<span class="setup-chip">' +
        '<span>' + esc(c) + '</span>' +
        '<button type="button" class="setup-chip-remove" onclick="removeSetupClass(' + idx + ')" title="Klas verwijderen">&times;</button>' +
      '</span>';
    }).join('');
  }

  var slotSubjEl = document.getElementById('slot-subject');
  slotSubjEl.innerHTML = setupDraft.subjects.map(function(s) {
    return '<option value="' + esc(s.id) + '">' + esc(s.label) + '</option>';
  }).join('');

  var slotClsEl = document.getElementById('slot-classes');
  if (setupDraft.classes.length === 0) {
    slotClsEl.innerHTML = '<span class="setup-hint">Voeg hierboven eerst één of meer klassen toe.</span>';
  } else {
    slotClsEl.innerHTML = setupDraft.classes.map(function(c) {
      return '<label class="cls-check-label"><input type="checkbox" name="slot-cls-cb" value="' + esc(c) + '"><span>' + esc(c) + '</span></label>';
    }).join('');
  }

  var ttListEl = document.getElementById('setup-timetable-list');
  if (setupDraft.timetable.length === 0) {
    ttListEl.innerHTML = '<span class="setup-hint">Nog geen vaste lesblokken in je basisrooster. Voeg er hierboven een toe.</span>';
  } else {
    ttListEl.innerHTML = setupDraft.timetable.map(function(slot, idx) {
      var meta = getDraftSubjectMeta(slot.subject);
      var clsTxt = (slot.classes && slot.classes.length) ? (' • ' + slot.classes.join(', ')) : '';
      return '<div class="timetable-row">' +
        '<div class="timetable-row-info">' +
          '<strong>' + esc(dayLabel(slot.day)) + '</strong>' +
          '<span>' + esc(slot.time || 'Tijd niet ingevuld') + '</span>' +
          '<span class="subj-badge" style="background:' + meta.bg + '; color:' + meta.text + ';">' + esc(slot.subject) + '</span>' +
          '<span>' + (Number(slot.hours) || 1) + 'u' + esc(clsTxt) + '</span>' +
        '</div>' +
        '<button type="button" class="setup-chip-remove" onclick="removeTimetableSlot(' + idx + ')" title="Verwijderen">&times;</button>' +
      '</div>';
    }).join('');
  }
}

function getDraftSubjectMeta(subjId) {
  for (var i = 0; i < setupDraft.subjects.length; i++) {
    if (setupDraft.subjects[i].id === subjId) return setupDraft.subjects[i];
  }
  return DEFAULT_GENERAL_SUBJECT;
}

function toggleSetupDay(dayKey, checked) {
  var idx = setupDraft.teaching_days.indexOf(dayKey);
  if (checked && idx === -1) setupDraft.teaching_days.push(dayKey);
  if (!checked && idx !== -1) setupDraft.teaching_days.splice(idx, 1);
}

function addSetupSubject() {
  var inp = document.getElementById('new-subject-name');
  var name = (inp.value || '').trim();
  if (!name) return;
  if (setupDraft.subjects.some(function(s) { return s.id.toLowerCase() === name.toLowerCase(); })) {
    showToast('Dit vak bestaat al');
    return;
  }
  var palette = (document.getElementById('new-subject-color').value || '#2563EB|#DBEAFE|#1E3A8A').split('|');
  setupDraft.subjects.unshift({
    id: name,
    label: name,
    color: palette[0],
    bg: palette[1],
    text: palette[2]
  });
  inp.value = '';
  renderSetupModal();
}

function removeSetupSubject(idx) {
  setupDraft.subjects.splice(idx, 1);
  renderSetupModal();
}

function addSetupClass() {
  var inp = document.getElementById('new-class-name');
  var name = (inp.value || '').trim().toUpperCase();
  if (!name) return;
  if (setupDraft.classes.indexOf(name) === -1) {
    setupDraft.classes.push(name);
  }
  inp.value = '';
  renderSetupModal();
}

function removeSetupClass(idx) {
  setupDraft.classes.splice(idx, 1);
  renderSetupModal();
}

function addTimetableSlot() {
  var day = document.getElementById('slot-day').value;
  var time = document.getElementById('slot-time').value.trim();
  var subject = document.getElementById('slot-subject').value || 'Algemeen';
  var hours = parseInt(document.getElementById('slot-hours').value, 10) || 1;
  var selectedClasses = [];
  document.querySelectorAll('#slot-classes input[name="slot-cls-cb"]:checked').forEach(function(cb) {
    selectedClasses.push(cb.value);
  });

  if (setupDraft.teaching_days.indexOf(day) === -1) {
    setupDraft.teaching_days.push(day);
  }

  setupDraft.timetable.push({
    slotId: day + '-' + Date.now().toString(36) + '-' + (setupDraft.timetable.length + 1),
    day: day,
    time: time,
    hours: hours,
    subject: subject,
    classes: selectedClasses
  });

  document.getElementById('slot-time').value = '';
  renderSetupModal();
}

function removeTimetableSlot(idx) {
  setupDraft.timetable.splice(idx, 1);
  renderSetupModal();
}

async function saveSetupOnly() {
  if (setupDraft.teaching_days.length === 0) {
    showToast('Kies minimaal één lesdag');
    return;
  }
  applyPlannerSettings(setupDraft);
  await savePlannerSettingsToSupabase(setupDraft);
  renderFilterChips();
  renderApp();
  closeSetupModal();
  showToast('Instellingen opgeslagen');
}

async function saveSetupAndRollout() {
  if (setupDraft.teaching_days.length === 0) {
    showToast('Kies minimaal één lesdag');
    return;
  }
  if (setupDraft.timetable.length === 0) {
    showToast('Voeg eerst minimaal één lesblok toe aan je basisrooster');
    return;
  }

  applyPlannerSettings(setupDraft);
  await savePlannerSettingsToSupabase(setupDraft);

  var generated = generateLessonsFromTimetable(setupDraft.timetable, getUserIdPrefix(), false);
  var existingKeys = {};
  lessons.forEach(function(l) {
    if (l.slotId) {
      existingKeys[String(l.weekIndex) + '|' + String(l.slotId)] = true;
    }
  });

  var newlyAdded = [];
  generated.forEach(function(item) {
    var key = String(item.weekIndex) + '|' + String(item.slotId);
    if (!existingKeys[key]) {
      lessons.push(item);
      newlyAdded.push(item);
      existingKeys[key] = true;
    }
  });

  if (newlyAdded.length > 0) {
    writeLocalLessons(lessons);
    await upsertLessonsToSupabase(newlyAdded);
    showToast(newlyAdded.length + ' lesblokken uitgerold over het schooljaar');
  } else {
    showToast('Instellingen opgeslagen (alle lesblokken stonden al in je planning)');
  }

  renderFilterChips();
  renderApp();
  closeSetupModal();
}

// =========================================================
// 9. EXPORT & TOAST
// =========================================================
function csvCell(val) {
  var str = String(val === undefined || val === null ? '' : val);
  return '"' + str.replace(/"/g, '""') + '"';
}

function dayLabel(dayKey) {
  var found = ALL_DAYS.find(function(d) { return d.key === dayKey; });
  return found ? found.label : (dayKey || '');
}

function statusLabel(l) {
  if (isNoteItem(l)) {
    return l.checked ? 'Afgevinkt' : 'Open agendapunt';
  }
  if (l.status === 'done') return 'Gegeven';
  if (l.status === 'prepared') return 'Voorbereid';
  return 'Nog invullen';
}

function exportExcel() {
  var filtered = lessons.filter(matchesFilter);
  var headers = ['Week', 'Lesweek', 'Periode', 'Datum', 'Dag', 'Tijd', 'Uren', 'Vak / Type', 'Klassen', 'Onderwerp / Agendapunt', 'Notitie', 'Status', 'Door', 'Link'];
  var lines = [headers.map(csvCell).join(';')];

  filtered.forEach(function(l) {
    var w = SCHOOL_WEEKS[l.weekIndex] || {};
    var datum = w.dates ? (w.dates[l.day] || w.dates.range) : '';
    var row = [
      w.weekNo || '',
      w.lessonWeek || '',
      w.period || '',
      datum,
      dayLabel(l.day),
      l.time || '',
      isNoteItem(l) ? 0 : (l.hours || 0),
      isNoteItem(l) ? 'Agendapunt' : (l.subject || ''),
      (l.classes || []).join(', '),
      l.title || '',
      l.note || '',
      statusLabel(l),
      l.author || '',
      l.url || ''
    ];
    lines.push(row.map(csvCell).join(';'));
  });

  var bom = '\uFEFF';
  var blob = new Blob([bom + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url;
  a.download = 'jaarplanner-2026-2027.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('Excel bestand gedownload');
}

function showToast(msg) {
  var el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(function() { el.classList.remove('show'); }, 2600);
}

// =========================================================
// 10. INITIALISATIE BIJ LADEN
// =========================================================
async function init() {
  loadSupabaseConfig();
  initSupabaseClient();
  await resolveSupabaseSession();
  var isApprovedTeacher = await loadUserProfileName();
  if (hasSupabaseConfigured() && (!currentUser || !isApprovedTeacher)) {
    window.location.href = './';
    return;
  }
  await loadPlannerSettingsFromSupabase();
  loadLessons();
  syncStickyOffsets();
  window.addEventListener('resize', syncStickyOffsets);

  if (window.innerWidth < 900) {
    filtersCollapsed = true;
  }
  applyFilterCollapseState();
  renderFilterChips();

  var opts = SCHOOL_WEEKS.map(function(w) {
    var lbl = w.isVacation
      ? 'Week ' + w.weekNo + ' (' + w.dates.range + ') - ' + w.vacationLabel
      : 'Week ' + w.weekNo + ' - Lesweek ' + w.lessonWeek + ' (' + w.dates.range + ')';
    return '<option value="' + w.index + '">' + esc(lbl) + '</option>';
  }).join('');
  document.getElementById('form-week').innerHTML = opts;
  document.getElementById('focus-week-select').innerHTML = opts;

  syncLessonFormOptions();

  var activeW = SCHOOL_WEEKS[CURRENT_WEEK_INDEX];
  document.getElementById('header-active-week').textContent = 'Actieve week ' + activeW.weekNo + ' (' + activeW.dates.range + ')';

  renderApp();

  if (sbClient && currentUser) {
    try {
      var remoteLessons = await fetchLessonsFromSupabase();
      if (remoteLessons && remoteLessons.length > 0) {
        lessons = remoteLessons;
        writeLocalLessons(lessons);
        renderApp();
      } else if (isReneAccount()) {
        lessons = generateLessonsFromTimetable(TIMETABLE, getUserIdPrefix(), true);
        writeLocalLessons(lessons);
        renderApp();
        await upsertLessonsToSupabase(lessons);
      } else {
        lessons = [];
        writeLocalLessons(lessons);
        renderApp();
      }
    } catch (err) {
      console.error('Fout bij laden uit Supabase:', err);
      showToast('Kon planning niet uit database laden');
    }
  } else if (hasSupabaseConfigured()) {
    showToast('Niet ingelogd: open eerst het Edunovo Portaal om te synchroniseren');
  }

  setTimeout(function() {
    var el = document.getElementById('week-card-' + CURRENT_WEEK_INDEX);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, 120);
}

init();
