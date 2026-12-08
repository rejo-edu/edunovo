var SUPABASE_URL = 'https://zusxpspppahpnnwehyly.supabase.co';
var SUPABASE_ANON_KEY = 'sb_publishable_qt8y504lX4oB0VBoRmX9AQ_1bBgE9L2';

var sbClient = (window.supabase && window.supabase.createClient)
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

var currentUser = null;
var currentProfile = { full_name: '', role: 'docent', approved: false, active_team_id: null };
var userTeams = [];
var userClasses = [];
var userTeachingDays = ['ma', 'wo', 'vr'];
var authMode = 'login';

var memoryStore = {};

function readStore(key) {
  try {
    return window.localStorage.getItem(key);
  } catch (err) {
    return memoryStore[key] || null;
  }
}

function writeStore(key, val) {
  memoryStore[key] = val;
  try {
    window.localStorage.setItem(key, val);
  } catch (err) {}
}

var STORAGE_KEY = 'rejo_edu_portal_v5';
var defaultConfig = {
  planningUrl: 'jaarplanner.html',
  skilltrackUrl: '../skilltrack/slb-portaal.html',
  keuzedelenUrl: '../keuzedelenplatform/',
  tools: [
    { name: 'Noorderportal', url: 'https://www.noorderportal.nl/', color: '#4E7A65' },
    { name: 'Gemini', url: 'https://gemini.google.com/', color: '#6D8196' },
    { name: 'Itslearning', url: 'https://noorderpoort.itslearning.com/', color: '#B58938' },
    { name: 'LessonUp', url: 'https://www.lessonup.com/', color: '#4E7A65' },
    { name: 'Microsoft Teams', url: 'https://teams.microsoft.com/', color: '#6D8196' },
    { name: 'Outlook Mail', url: 'https://outlook.office.com/', color: '#586A7D' },
    { name: 'GitHub Edunovo', url: 'https://github.com/rejo-edu/edunovo', color: '#4A4A4A' }
  ],
  quotes: [
    { text: 'Leren gebeurt pas echt wanneer studenten zelf keuzes durven maken in de praktijk.', author: 'Praktijkwijsheid MBO' },
    { text: 'Een goede ondernemer wacht niet tot de klant binnenloopt, maar verdiept zich eerst in wat die klant zoekt.', author: 'Ondernemer Handel' },
    { text: 'Fouten maken tijdens een project op school is de beste en goedkoopste voorbereiding op de werkvloer.', author: 'BPV & Praktijk' },
    { text: 'Heldere structuur in de les geeft studenten de ruimte om zelfstandig aan de slag te gaan.', author: 'Didactiek in het MBO' },
    { text: 'Kleine stappen vooruit elke lesweek leveren aan het einde van het jaar het grootste resultaat op.', author: 'Edunovo' },
    { text: 'Goede vragen stellen aan een ondernemer levert meer inzicht op dan tien pagina’s theorie lezen.', author: 'Projectonderwijs' }
  ]
};

var config = JSON.parse(JSON.stringify(defaultConfig));
var draftTools = [];
var quoteIndex = 0;
var quoteInterval = null;
var calDate = new Date();

function configStoreKey() {
  return currentUser && currentUser.id ? (STORAGE_KEY + '_' + currentUser.id) : STORAGE_KEY;
}

function normalizePortalUrls() {
  if (!config.planningUrl || config.planningUrl === 'https://rejo-edu.github.io/jaarplanner.html') {
    config.planningUrl = defaultConfig.planningUrl;
  }
  if (!config.skilltrackUrl || config.skilltrackUrl.indexOf('rejo-edu.github.io/skilltrack') !== -1 || config.skilltrackUrl === '../skilltrack/') {
    config.skilltrackUrl = defaultConfig.skilltrackUrl;
  }
  if (!config.keuzedelenUrl || config.keuzedelenUrl === 'https://rejo-edu.github.io/' || config.keuzedelenUrl === 'https://rejo-edu.github.io') {
    config.keuzedelenUrl = defaultConfig.keuzedelenUrl;
  }
}

function loadConfig() {
  config = JSON.parse(JSON.stringify(defaultConfig));
  var raw = readStore(configStoreKey()) || readStore(STORAGE_KEY);
  if (raw) {
    try {
      var parsed = JSON.parse(raw);
      if (parsed.planningUrl) config.planningUrl = parsed.planningUrl;
      if (parsed.skilltrackUrl) config.skilltrackUrl = parsed.skilltrackUrl;
      if (parsed.keuzedelenUrl) config.keuzedelenUrl = parsed.keuzedelenUrl;
      if (Array.isArray(parsed.tools) && parsed.tools.length) config.tools = parsed.tools;
      if (Array.isArray(parsed.quotes) && parsed.quotes.length) config.quotes = parsed.quotes;
    } catch (e) {}
  }
  normalizePortalUrls();
}

async function loadPortalSettingsFromSupabase() {
  if (!sbClient || !currentUser) return;
  try {
    var res = await sbClient
      .from('portal_instellingen')
      .select('planning_url, skilltrack_url, keuzedelen_url, tools, quotes')
      .eq('user_id', currentUser.id)
      .maybeSingle();

    if (!res.error && res.data) {
      if (res.data.planning_url) config.planningUrl = res.data.planning_url;
      if (res.data.skilltrack_url) config.skilltrackUrl = res.data.skilltrack_url;
      if (res.data.keuzedelen_url) config.keuzedelenUrl = res.data.keuzedelen_url;
      if (Array.isArray(res.data.tools) && res.data.tools.length) config.tools = res.data.tools;
      if (Array.isArray(res.data.quotes) && res.data.quotes.length) config.quotes = res.data.quotes;
      normalizePortalUrls();
      writeStore(configStoreKey(), JSON.stringify(config));
    }
  } catch (e) {}
}

async function savePortalSettingsToSupabase() {
  writeStore(configStoreKey(), JSON.stringify(config));
  if (!sbClient || !currentUser) return;
  try {
    await sbClient
      .from('portal_instellingen')
      .upsert({
        user_id: currentUser.id,
        planning_url: config.planningUrl,
        skilltrack_url: config.skilltrackUrl,
        keuzedelen_url: config.keuzedelenUrl,
        tools: config.tools,
        quotes: config.quotes,
        updated_at: new Date().toISOString()
      }, { onConflict: 'user_id' });
  } catch (e) {}
}

function loadAvatarImage() {
  var paths = ['edunovo-icon.jpg', './edunovo-icon.jpg'];
  var idx = 0;
  function tryNext() {
    if (idx >= paths.length) return;
    var path = paths[idx++];
    var img = new Image();
    img.onload = function() {
      var lockImg = document.getElementById('lock-avatar-img');
      var headImg = document.getElementById('header-avatar-img');
      var lockSvg = document.getElementById('lock-avatar-svg');
      var headSvg = document.getElementById('header-avatar-svg');
      if (lockImg) { lockImg.src = path; lockImg.style.display = 'block'; }
      if (headImg) { headImg.src = path; headImg.style.display = 'block'; }
      if (lockSvg) lockSvg.style.display = 'none';
      if (headSvg) headSvg.style.display = 'none';
    };
    img.onerror = tryNext;
    img.src = path;
  }
  tryNext();
}

function showAuthMessage(msg, type) {
  var el = document.getElementById('auth-message');
  if (!el) return;
  if (!msg) {
    el.classList.add('hidden');
    el.textContent = '';
    return;
  }
  el.textContent = msg;
  el.className = 'auth-message ' + (type || 'error');
}

function switchAuthTab(mode) {
  authMode = mode;
  var tabLogin = document.getElementById('tab-login');
  var tabSignup = document.getElementById('tab-signup');
  var nameGroup = document.getElementById('signup-name-group');
  var teamGroup = document.getElementById('signup-team-group');
  var nameInput = document.getElementById('auth-name');
  var teamSelect = document.getElementById('auth-team');
  var submitBtn = document.getElementById('btn-auth-submit');
  var forgotBtn = document.getElementById('btn-forgot-password');

  if (mode === 'signup') {
    tabLogin.classList.remove('active');
    tabSignup.classList.add('active');
    nameGroup.classList.remove('hidden');
    if (teamGroup) teamGroup.classList.remove('hidden');
    if (nameInput) nameInput.required = true;
    if (teamSelect) teamSelect.required = true;
    if (forgotBtn) forgotBtn.classList.add('hidden');
    submitBtn.innerHTML = '<span>Account aanmaken</span>';
  } else {
    tabSignup.classList.remove('active');
    tabLogin.classList.add('active');
    nameGroup.classList.add('hidden');
    if (teamGroup) teamGroup.classList.add('hidden');
    if (nameInput) nameInput.required = false;
    if (teamSelect) teamSelect.required = false;
    if (forgotBtn) forgotBtn.classList.remove('hidden');
    submitBtn.innerHTML = '<span>Inloggen</span>';
  }
  showAuthMessage('');
}

async function loadTeamsForSignup() {
  if (!sbClient) return;
  var sel = document.getElementById('auth-team');
  if (!sel) return;
  try {
    var res = await sbClient
      .from('teams')
      .select('id, naam, school_naam, locatie')
      .order('naam');
    if (!res.error && Array.isArray(res.data)) {
      sel.innerHTML = '<option value="">Kies je team...</option>' + res.data.map(function(t) {
        var label = (t.school_naam ? t.school_naam + ' • ' : '') + t.naam + (t.locatie ? ' (' + t.locatie + ')' : '');
        return '<option value="' + esc(t.id) + '">' + esc(label) + '</option>';
      }).join('');
    }
  } catch (e) {}
}

function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderProjectsGrid() {
  var grid = document.getElementById('projects-grid');
  if (!grid) return;

  var isAdmin = currentProfile && currentProfile.role === 'super_admin';
  var activeTeam = getActiveTeamObj();
  var isTeamAdmin = Boolean(activeTeam && activeTeam.rol === 'team_admin');

  var html = '' +
    '<a id="card-link-planning" href="' + esc(config.planningUrl) + '" class="project-card card-green">' +
      '<div>' +
        '<div class="card-top">' +
          '<div class="card-icon">' +
            '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
              '<rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>' +
              '<line x1="16" y1="2" x2="16" y2="6"/>' +
              '<line x1="8" y1="2" x2="8" y2="6"/>' +
              '<line x1="3" y1="10" x2="21" y2="10"/>' +
            '</svg>' +
          '</div>' +
          '<span class="card-tag">Lesrooster &amp; Weken</span>' +
        '</div>' +
        '<h3>Jaarplanning 2026 2027</h3>' +
        '<p>Overzicht van alle lesweken, vakanties, lessen en agendapunten.</p>' +
      '</div>' +
      '<div class="card-footer">' +
        '<span>Open planning</span>' +
        '<span class="card-arrow">→</span>' +
      '</div>' +
    '</a>' +

    '<a id="card-link-skilltrack" href="' + esc(config.skilltrackUrl) + '" target="_blank" rel="noopener noreferrer" class="project-card card-teal">' +
      '<div>' +
        '<div class="card-top">' +
          '<div class="card-icon">' +
            '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
              '<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/>' +
              '<polyline points="17 6 23 6 23 12"/>' +
            '</svg>' +
          '</div>' +
          '<span class="card-tag">Voortgang &amp; SLB</span>' +
        '</div>' +
        '<h3>SkillTrack</h3>' +
        '<p>Studentvoortgang, afgevinkte mijlpalen en SLB overzicht volgen.</p>' +
      '</div>' +
      '<div class="card-footer">' +
        '<span>Open SkillTrack</span>' +
        '<span class="card-arrow">↗</span>' +
      '</div>' +
    '</a>';

  if (isAdmin || isTeamAdmin) {
    html += '' +
      '<a id="card-link-teambeheer" href="teambeheer.html" class="project-card card-teal">' +
        '<div>' +
          '<div class="card-top">' +
            '<div class="card-icon">' +
              '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
                '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>' +
                '<circle cx="9" cy="7" r="4"/>' +
                '<path d="M23 21v-2a4 4 0 0 0-3-3.87"/>' +
                '<path d="M16 3.13a4 4 0 0 1 0 7.75"/>' +
              '</svg>' +
            '</div>' +
            '<span class="card-tag">' + (isAdmin ? 'Super Admin' : 'Team Admin') + '</span>' +
          '</div>' +
          '<h3>Teambeheer</h3>' +
          '<p>Beheer vakken, opleidingen, leerroutes en SLB/vakdocenten van je team.</p>' +
        '</div>' +
        '<div class="card-footer">' +
          '<span>Open teambeheer</span>' +
          '<span class="card-arrow">→</span>' +
        '</div>' +
      '</a>';
  }

  if (isAdmin) {
    html += '' +
      '<a id="card-link-keuzedelen" href="' + esc(config.keuzedelenUrl) + '" target="_blank" rel="noopener noreferrer" class="project-card card-amber">' +
        '<div>' +
          '<div class="card-top">' +
            '<div class="card-icon">' +
              '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
                '<polygon points="12 2 2 7 12 12 22 7 12 2"/>' +
                '<polyline points="2 17 12 22 22 17"/>' +
                '<polyline points="2 12 12 17 22 12"/>' +
              '</svg>' +
            '</div>' +
            '<span class="card-tag">Super Admin</span>' +
          '</div>' +
          '<h3>Keuzedelen Platform</h3>' +
          '<p>Beheeromgeving voor keuzedelen en nieuwe onderdelen.</p>' +
        '</div>' +
        '<div class="card-footer">' +
          '<span>Open Keuzedelen</span>' +
          '<span class="card-arrow">↗</span>' +
        '</div>' +
      '</a>';
  }

  grid.innerHTML = html;
}

function renderClassChips() {
  var wrap = document.getElementById('portal-class-chips');
  if (!wrap) return;
  if (!userClasses.length) {
    wrap.innerHTML = '';
    return;
  }
  wrap.innerHTML = userClasses.map(function(c) {
    return '<span class="class-chip">' + esc(c) + '</span>';
  }).join('');
}

function renderTeamSwitcher() {
  var sel = document.getElementById('team-switcher');
  if (!sel) return;
  if (userTeams.length <= 1) {
    sel.classList.add('hidden');
    return;
  }
  sel.innerHTML = userTeams.map(function(t) {
    return '<option value="' + esc(t.id) + '">' + esc(t.naam) + '</option>';
  }).join('');
  if (currentProfile.active_team_id) {
    sel.value = currentProfile.active_team_id;
  }
  sel.classList.remove('hidden');
}

function getActiveTeamObj() {
  if (!userTeams.length) return null;
  var found = userTeams.find(function(t) { return t.id === currentProfile.active_team_id; });
  return found || userTeams[0];
}

async function switchActiveTeam(teamId) {
  if (!teamId || !sbClient || !currentUser) return;
  currentProfile.active_team_id = teamId;
  await sbClient
    .from('profiles')
    .update({ active_team_id: teamId })
    .eq('id', currentUser.id);
  applyUserRoleUI();
  showToast('Actief team gewijzigd');
}

function applyUserRoleUI() {
  var isAdmin = currentProfile && currentProfile.role === 'super_admin';
  var activeTeam = getActiveTeamObj();
  var isTeamAdmin = Boolean(activeTeam && activeTeam.rol === 'team_admin');
  document.querySelectorAll('.admin-only').forEach(function(el) {
    if (isAdmin) el.classList.remove('hidden');
    else el.classList.add('hidden');
  });

  renderProjectsGrid();
  renderClassChips();
  renderTeamSwitcher();

  var displayName = (currentProfile && currentProfile.full_name)
    ? currentProfile.full_name
    : (currentUser && currentUser.email ? currentUser.email.split('@')[0] : 'Docent');

  var heading = document.getElementById('welcome-heading');
  if (heading) {
    heading.textContent = 'Welkom, ' + displayName;
  }

  var activeTeam = getActiveTeamObj();
  var teamLabel = activeTeam
    ? ((activeTeam.school_naam ? activeTeam.school_naam + ' • ' : '') + activeTeam.naam)
    : 'Nog geen team gekoppeld';

  var sub = document.getElementById('header-user-sub');
  if (sub) {
    sub.textContent = (isAdmin ? displayName + ' • Super Admin • ' : displayName + ' • Docent • ') + teamLabel;
  }

  var teamSub = document.getElementById('welcome-team-sub');
  if (teamSub) {
    teamSub.textContent = activeTeam
      ? ('Team: ' + activeTeam.naam + ' • Kies een platform om direct verder te werken')
      : 'Kies een platform om direct verder te werken';
  }
}

async function loadProfileAndTeamsForUser(user) {
  currentUser = user;
  currentProfile = {
    full_name: (user && user.user_metadata && user.user_metadata.full_name) ? user.user_metadata.full_name : '',
    role: 'docent',
    approved: false,
    active_team_id: null
  };
  userTeams = [];
  userClasses = [];
  userTeachingDays = ['ma', 'wo', 'vr'];

  if (!sbClient || !user) return;

  try {
    var res = await sbClient
      .from('profiles')
      .select('full_name, role, email, approved, active_team_id')
      .eq('id', user.id)
      .maybeSingle();

    if (res && res.error) {
      showToast('Profiel kon niet worden gelezen');
      return;
    }

    if (res && res.data) {
      currentProfile.full_name = res.data.full_name || currentProfile.full_name;
      currentProfile.role = res.data.role || 'docent';
      currentProfile.approved = Boolean(res.data.approved);
      currentProfile.active_team_id = res.data.active_team_id || null;
    }

    var teamRes = await sbClient
      .from('team_leden')
      .select('team_id, rol, teams ( id, naam, school_naam, locatie )')
      .eq('user_id', user.id);

    if (!teamRes.error && Array.isArray(teamRes.data)) {
      userTeams = teamRes.data
        .filter(function(r) { return r && r.teams; })
        .map(function(r) {
          return {
            id: r.teams.id,
            naam: r.teams.naam,
            school_naam: r.teams.school_naam,
            locatie: r.teams.locatie,
            rol: r.rol
          };
        });
      if (!currentProfile.active_team_id && userTeams.length > 0) {
        currentProfile.active_team_id = userTeams[0].id;
      }
    }

    var jpRes = await sbClient
      .from('jaarplanner_instellingen')
      .select('teaching_days, classes')
      .eq('user_id', user.id)
      .maybeSingle();

    if (!jpRes.error && jpRes.data) {
      if (Array.isArray(jpRes.data.classes)) userClasses = jpRes.data.classes;
      if (Array.isArray(jpRes.data.teaching_days) && jpRes.data.teaching_days.length) {
        userTeachingDays = jpRes.data.teaching_days;
      }
    }
  } catch (e) {}
}

async function completeLoginSession(user) {
  await loadProfileAndTeamsForUser(user);

  if (!currentProfile.approved) {
    if (sbClient) await sbClient.auth.signOut();
    currentUser = null;
    showAuthMessage('Je account heeft de status wachtend. De beheerder moet je account eerst goedkeuren voordat je kunt inloggen.', 'error');
    document.getElementById('lock-screen').classList.remove('hidden');
    return false;
  }

  loadConfig();
  await loadPortalSettingsFromSupabase();
  renderLinksAndTools();
  applyUserRoleUI();
  updateClock();
  renderCalendar();
  renderQuote();
  await loadTodos();
  if (currentProfile.role === 'super_admin') {
    await loadPendingApprovals();
    await loadAdminFeedback();
  }
  document.getElementById('lock-screen').classList.add('hidden');
  return true;
}

async function handleForgotPassword() {
  if (!sbClient) {
    showAuthMessage('Databaseverbinding niet beschikbaar.', 'error');
    return;
  }
  var email = (document.getElementById('auth-email').value || '').trim();
  if (!email) {
    showAuthMessage('Vul eerst je e-mailadres in om een herstellink te ontvangen.', 'error');
    return;
  }

  showAuthMessage('');
  var redirectUrl = window.location.origin + window.location.pathname;
  var res = await sbClient.auth.resetPasswordForEmail(email, { redirectTo: redirectUrl });
  if (res && res.error) {
    showAuthMessage(res.error.message, 'error');
    return;
  }
  showAuthMessage('Controleer je e-mail: er is een link verstuurd om een nieuw wachtwoord in te stellen.', 'success');
}

function showPasswordRecoveryMode() {
  var tabs = document.querySelector('.auth-tabs');
  var authForm = document.getElementById('auth-form');
  var recForm = document.getElementById('recovery-form');
  if (tabs) tabs.classList.add('hidden');
  if (authForm) authForm.classList.add('hidden');
  if (recForm) recForm.classList.remove('hidden');
  document.getElementById('lock-screen').classList.remove('hidden');
}

async function handlePasswordUpdate(e) {
  e.preventDefault();
  if (!sbClient) return;
  var newPassword = document.getElementById('recovery-password').value || '';
  var msgEl = document.getElementById('recovery-message');
  var btn = document.getElementById('btn-recovery-submit');
  if (msgEl) msgEl.classList.add('hidden');
  btn.disabled = true;

  try {
    var res = await sbClient.auth.updateUser({ password: newPassword });
    if (res && res.error) {
      if (msgEl) {
        msgEl.textContent = res.error.message;
        msgEl.className = 'auth-message error';
      }
      return;
    }

    var tabs = document.querySelector('.auth-tabs');
    var authForm = document.getElementById('auth-form');
    var recForm = document.getElementById('recovery-form');
    if (tabs) tabs.classList.remove('hidden');
    if (authForm) authForm.classList.remove('hidden');
    if (recForm) recForm.classList.add('hidden');

    if (res && res.data && res.data.user) {
      await completeLoginSession(res.data.user);
      showToast('Nieuw wachtwoord opgeslagen');
    }
  } finally {
    btn.disabled = false;
  }
}

async function handleAuthSubmit(e) {
  e.preventDefault();
  if (!sbClient) {
    showAuthMessage('Databaseverbinding niet beschikbaar.', 'error');
    return;
  }

  var email = (document.getElementById('auth-email').value || '').trim();
  var password = document.getElementById('auth-password').value || '';
  var fullName = (document.getElementById('auth-name').value || '').trim();
  var btn = document.getElementById('btn-auth-submit');

  showAuthMessage('');
  btn.disabled = true;

  try {
    if (authMode === 'signup') {
      var teamId = (document.getElementById('auth-team') ? document.getElementById('auth-team').value : '').trim();
      if (!fullName) {
        showAuthMessage('Vul je voor- en achternaam in.', 'error');
        return;
      }
      if (!teamId) {
        showAuthMessage('Kies bij welk team je hoort.', 'error');
        return;
      }

      var signUpRes = await sbClient.auth.signUp({
        email: email,
        password: password,
        options: {
          data: {
            full_name: fullName,
            signup_source: 'portal',
            requested_team_id: teamId
          }
        }
      });

      if (signUpRes.error) {
        showAuthMessage(signUpRes.error.message, 'error');
        return;
      }

      if (signUpRes.data && signUpRes.data.session) {
        await sbClient.auth.signOut();
        currentUser = null;
        showAuthMessage('Je account is aangemaakt en heeft de status wachtend. De beheerder moet je account eerst goedkeuren voordat je kunt inloggen.', 'success');
      } else {
        showAuthMessage('Je account is aangemaakt en wacht op goedkeuring door de beheerder. Bevestig ook je e-mailadres via de link in je mailbox.', 'success');
      }
    } else {
      var loginRes = await sbClient.auth.signInWithPassword({
        email: email,
        password: password
      });

      if (loginRes.error) {
        showAuthMessage('Inloggen mislukt. Controleer je e-mailadres en wachtwoord.', 'error');
        return;
      }

      if (loginRes.data && loginRes.data.user) {
        var loggedIn = await completeLoginSession(loginRes.data.user);
        if (loggedIn) showToast('Welkom terug');
      }
    }
  } finally {
    btn.disabled = false;
  }
}

async function logoutPortal() {
  if (sbClient) {
    await sbClient.auth.signOut();
  }
  currentUser = null;
  currentProfile = { full_name: '', role: 'docent', approved: false, active_team_id: null };
  userTeams = [];
  userClasses = [];
  userTeachingDays = ['ma', 'wo', 'vr'];
  applyUserRoleUI();
  document.getElementById('lock-screen').classList.remove('hidden');
}

function renderLinksAndTools() {
  renderProjectsGrid();

  var container = document.getElementById('tools-container');
  container.innerHTML = config.tools.map(function(t) {
    return '<a class="tool-btn" href="' + esc(t.url) + '" target="_blank" rel="noopener noreferrer">' +
      '<span class="tool-dot" style="background:' + esc(t.color || '#6D8196') + ';"></span>' +
      '<span>' + esc(t.name) + '</span>' +
      '</a>';
  }).join('');
}

function getISOWeek(date) {
  var d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  var dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  var yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
}

function pad2(n) {
  return n < 10 ? '0' + n : '' + n;
}

function isPortalTeachingDow(dow) {
  var map = { 1: 'ma', 2: 'di', 3: 'wo', 4: 'do', 5: 'vr' };
  var key = map[dow];
  return Boolean(key && userTeachingDays.indexOf(key) !== -1);
}

function updateClock() {
  var now = new Date();
  var h = now.getHours();
  var m = now.getMinutes();
  var s = now.getSeconds();

  document.getElementById('digital-clock').textContent = pad2(h) + ':' + pad2(m) + ':' + pad2(s);

  var months = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  var days = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  document.getElementById('digital-date').textContent = days[now.getDay()] + ' ' + now.getDate() + ' ' + months[now.getMonth()] + ' ' + now.getFullYear();

  var wk = getISOWeek(now);
  document.getElementById('clock-week').textContent = 'Week ' + wk;

  var dow = now.getDay();
  var statusText = isPortalTeachingDow(dow)
    ? 'Lesdag'
    : (dow === 0 || dow === 6 ? 'Weekend' : 'Werkdag');

  document.getElementById('clock-status').innerHTML = '<span class="dot-green"></span><span>' + statusText + '</span>';
  document.getElementById('header-day-pill').innerHTML = '<span class="dot-green"></span><span>Wk ' + wk + ' • ' + statusText + '</span>';

  document.getElementById('hand-sec').setAttribute('transform', 'rotate(' + (s * 6) + ' 50 50)');
  document.getElementById('hand-min').setAttribute('transform', 'rotate(' + (m * 6 + s * 0.1) + ' 50 50)');
  document.getElementById('hand-hour').setAttribute('transform', 'rotate(' + ((h % 12) * 30 + m * 0.5) + ' 50 50)');
}

function renderCalendar() {
  var y = calDate.getFullYear();
  var m = calDate.getMonth();
  var today = new Date();
  var months = ['Januari', 'Februari', 'Maart', 'April', 'Mei', 'Juni', 'Juli', 'Augustus', 'September', 'Oktober', 'November', 'December'];
  var dayKeys = ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'];
  var shortMap = { ma: 'Ma', di: 'Di', wo: 'Wo', do: 'Do', vr: 'Vr' };

  document.getElementById('cal-title').textContent = months[m] + ' ' + y;

  var legendEl = document.getElementById('cal-teaching-legend');
  if (legendEl) {
    var activeLabels = Object.keys(shortMap)
      .filter(function(k) { return userTeachingDays.indexOf(k) !== -1; })
      .map(function(k) { return shortMap[k]; });
    legendEl.textContent = activeLabels.length ? ('Lesdag (' + activeLabels.join('/') + ')') : 'Lesdag';
  }

  var first = new Date(y, m, 1);
  var offset = first.getDay() - 1;
  if (offset < 0) offset = 6;
  var daysInMonth = new Date(y, m + 1, 0).getDate();

  var html = '';
  var dayNum = 1 - offset;

  for (var r = 0; r < 6; r++) {
    if (dayNum > daysInMonth) break;
    var rowMonday = new Date(y, m, dayNum);
    var wk = getISOWeek(rowMonday);

    html += '<div class="cal-row">';
    html += '<div class="cal-wk-num">' + wk + '</div>';

    for (var c = 0; c < 7; c++) {
      var cell = new Date(y, m, dayNum);
      var inMonth = cell.getMonth() === m;
      var isToday = cell.toDateString() === today.toDateString();
      var isTeaching = inMonth && userTeachingDays.indexOf(dayKeys[c]) !== -1;

      var cls = 'cal-day';
      if (!inMonth) cls += ' other-month';
      else if (isToday) cls += ' today';
      else if (isTeaching) cls += ' teaching-day';

      html += '<div class="' + cls + '">' + cell.getDate() + '</div>';
      dayNum++;
    }
    html += '</div>';
  }

  document.getElementById('cal-body').innerHTML = html;
}

function moveMonth(delta) {
  calDate.setMonth(calDate.getMonth() + delta);
  renderCalendar();
}

function resetMonth() {
  calDate = new Date();
  renderCalendar();
}

function renderQuote() {
  if (!config.quotes.length) return;
  var q = config.quotes[quoteIndex % config.quotes.length];
  document.getElementById('quote-text').textContent = q.text;
  document.getElementById('quote-author').textContent = '— ' + q.author;
}

function nextQuote(resetTimer) {
  quoteIndex = (quoteIndex + 1) % config.quotes.length;
  renderQuote();
  if (resetTimer) startQuoteLoop();
}

function startQuoteLoop() {
  if (quoteInterval) clearInterval(quoteInterval);
  quoteInterval = setInterval(function() { nextQuote(false); }, 15000);
}

async function openSettings() {
  document.getElementById('inp-planning').value = config.planningUrl;
  document.getElementById('inp-skilltrack').value = config.skilltrackUrl;
  var keuzInp = document.getElementById('inp-keuzedelen');
  if (keuzInp) keuzInp.value = config.keuzedelenUrl;
  draftTools = JSON.parse(JSON.stringify(config.tools));
  renderDraftTools();
  renderDraftQuotes();
  document.getElementById('settings-modal').classList.remove('hidden');

  if (currentProfile && currentProfile.role === 'super_admin') {
    await loadAdminTeamsAndUsers();
  }
}

function closeSettings() {
  document.getElementById('settings-modal').classList.add('hidden');
}

async function loadAdminTeamsAndUsers() {
  if (!sbClient) return;
  var teamsEl = document.getElementById('admin-teams-list');
  var usersEl = document.getElementById('admin-users-list');
  if (!teamsEl || !usersEl) return;

  var tRes = await sbClient.from('teams').select('id, naam, school_naam, locatie').order('naam');
  var pRes = await sbClient.from('profiles').select('id, email, full_name, role, approved').eq('approved', false).order('created_at', { ascending: false });
  var mRes = await sbClient.from('team_leden').select('team_id, user_id');

  var teams = (!tRes.error && Array.isArray(tRes.data)) ? tRes.data : [];
  var profiles = (!pRes.error && Array.isArray(pRes.data)) ? pRes.data : [];
  var members = (!mRes.error && Array.isArray(mRes.data)) ? mRes.data : [];

  teamsEl.textContent = teams.length
    ? ('Teams: ' + teams.map(function(t) { return (t.school_naam ? t.school_naam + ' - ' : '') + t.naam; }).join(', '))
    : 'Nog geen teams.';

  if (!profiles.length) {
    usersEl.innerHTML = '<div style="font-size:0.78rem; color:var(--text-muted); padding:0.45rem 0;">Geen wachtende docent-aanmeldingen.</div>';
    return;
  }

  usersEl.innerHTML = profiles.map(function(p) {
    var userTeamIds = members.filter(function(m) { return m.user_id === p.id; }).map(function(m) { return m.team_id; });
    var currentTeam = userTeamIds[0] || '';
    var teamOpts = '<option value="">Geen team</option>' + teams.map(function(t) {
      return '<option value="' + esc(t.id) + '"' + (t.id === currentTeam ? ' selected' : '') + '>' + esc(t.naam) + '</option>';
    }).join('');
    var statusBtn = p.approved
      ? '<button type="button" class="cal-btn" onclick="toggleUserApproval(\'' + esc(p.id) + '\', false)">Goedgekeurd</button>'
      : '<button type="button" class="btn-save" style="padding:0.25rem 0.55rem; font-size:0.74rem;" onclick="toggleUserApproval(\'' + esc(p.id) + '\', true)">Goedkeuren</button>';

    return '<div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.4rem; padding:0.45rem 0.6rem; border:1px solid var(--border-color); border-radius:8px; font-size:0.78rem;">' +
      '<div><strong>' + esc(p.full_name || p.email || 'Onbekend') + '</strong> <span style="color:var(--text-muted);">(' + esc(p.email || '') + ')</span></div>' +
      '<div style="display:flex; align-items:center; gap:0.35rem;">' +
        '<select onchange="assignUserToTeam(\'' + esc(p.id) + '\', this.value)" style="font-size:0.74rem; padding:0.25rem 0.4rem; border-radius:6px; border:1px solid var(--border-color);">' + teamOpts + '</select>' +
        statusBtn +
      '</div>' +
    '</div>';
  }).join('');
}

async function createTeamFromSettings() {
  var inp = document.getElementById('new-team-name');
  var schoolInp = document.getElementById('new-team-school');
  var naam = (inp.value || '').trim();
  var schoolNaam = (schoolInp && schoolInp.value ? schoolInp.value : '').trim() || 'Noorderpoort';
  if (!naam || !sbClient) return;
  var id = (schoolNaam + '-' + naam).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (!id) return;

  var res = await sbClient.from('teams').insert({ id: id, naam: naam, school_naam: schoolNaam, locatie: '' });
  if (res.error) {
    showToast('Team aanmaken mislukt');
    return;
  }
  inp.value = '';
  if (schoolInp) schoolInp.value = '';
  showToast('Team aangemaakt');
  await loadAdminTeamsAndUsers();
}

async function loadPendingApprovals() {
  var panel = document.getElementById('pending-approvals-panel');
  var listEl = document.getElementById('pending-approvals-list');
  var countEl = document.getElementById('pending-approvals-count');
  if (!panel || !listEl || !sbClient) return;

  if (!currentProfile || currentProfile.role !== 'super_admin') {
    panel.classList.add('hidden');
    return;
  }

  var pRes = await sbClient
    .from('profiles')
    .select('id, email, full_name, active_team_id, created_at')
    .eq('approved', false)
    .order('created_at', { ascending: false });

  var pending = (!pRes.error && Array.isArray(pRes.data)) ? pRes.data : [];
  if (!pending.length) {
    panel.classList.add('hidden');
    return;
  }

  var tRes = await sbClient.from('teams').select('id, naam, school_naam').order('naam');
  var mRes = await sbClient.from('team_leden').select('team_id, user_id');
  var teams = (!tRes.error && Array.isArray(tRes.data)) ? tRes.data : [];
  var members = (!mRes.error && Array.isArray(mRes.data)) ? mRes.data : [];

  if (countEl) countEl.textContent = pending.length + ' wachtend';

  listEl.innerHTML = pending.map(function(p) {
    var memberRow = members.find(function(m) { return m.user_id === p.id; });
    var chosenTeam = p.active_team_id || (memberRow ? memberRow.team_id : '');
    var teamOpts = '<option value="">Geen team</option>' + teams.map(function(t) {
      var lbl = (t.school_naam ? t.school_naam + ' - ' : '') + t.naam;
      return '<option value="' + esc(t.id) + '"' + (t.id === chosenTeam ? ' selected' : '') + '>' + esc(lbl) + '</option>';
    }).join('');

    return '<div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.5rem; padding:0.65rem 0.75rem; border:1px solid var(--border-color); border-radius:var(--radius-control); background:var(--color-bg-subtle);">' +
      '<div>' +
        '<div style="font-weight:700; font-size:0.9rem; color:var(--text-main);">' + esc(p.full_name || 'Nieuwe collega') + '</div>' +
        '<div style="font-size:0.78rem; color:var(--text-muted);">' + esc(p.email || '') + '</div>' +
      '</div>' +
      '<div style="display:flex; flex-wrap:wrap; align-items:center; gap:0.55rem;">' +
        '<select id="pending-team-' + esc(p.id) + '" style="font-size:0.8rem; padding:0.35rem 0.55rem; border-radius:8px; border:1px solid var(--border-color); background:#FFFFFF;">' + teamOpts + '</select>' +
        '<label style="display:inline-flex; align-items:center; gap:0.25rem; font-size:0.78rem; cursor:pointer;"><input type="checkbox" id="pending-slb-' + esc(p.id) + '" checked> SLB\'er</label>' +
        '<label style="display:inline-flex; align-items:center; gap:0.25rem; font-size:0.78rem; cursor:pointer;"><input type="checkbox" id="pending-tadmin-' + esc(p.id) + '"> Team Admin</label>' +
        '<button type="button" class="btn-save" style="padding:0.38rem 0.85rem; font-size:0.8rem;" onclick="approvePendingUser(\'' + esc(p.id) + '\')">Goedkeuren</button>' +
      '</div>' +
    '</div>';
  }).join('');

  panel.classList.remove('hidden');
}

async function approvePendingUser(userId) {
  if (!sbClient || !userId) return;
  var sel = document.getElementById('pending-team-' + userId);
  var teamId = sel ? sel.value : '';
  var isSlbEl = document.getElementById('pending-slb-' + userId);
  var isTAdminEl = document.getElementById('pending-tadmin-' + userId);
  var isSlb = isSlbEl ? isSlbEl.checked : false;
  var teamRol = (isTAdminEl && isTAdminEl.checked) ? 'team_admin' : 'docent';

  await sbClient.from('team_leden').delete().eq('user_id', userId);
  if (teamId) {
    await sbClient.from('team_leden').insert({
      team_id: teamId,
      user_id: userId,
      rol: teamRol,
      is_slb: isSlb
    });
  }

  var res = await sbClient
    .from('profiles')
    .update({ approved: true, active_team_id: teamId || null })
    .eq('id', userId);

  if (res.error) {
    showToast('Goedkeuren mislukt');
    return;
  }

  showToast('Collega goedgekeurd');
  await loadPendingApprovals();
  if (!document.getElementById('settings-modal').classList.contains('hidden')) {
    await loadAdminTeamsAndUsers();
  }
}

async function toggleUserApproval(userId, approved) {
  if (!sbClient || !userId) return;
  var res = await sbClient.from('profiles').update({ approved: approved }).eq('id', userId);
  if (res.error) {
    showToast('Status wijzigen mislukt');
    return;
  }
  showToast(approved ? 'Docent goedgekeurd' : 'Toegang ingetrokken');
  await loadAdminTeamsAndUsers();
  await loadPendingApprovals();
}

async function assignUserToTeam(userId, teamId) {
  if (!sbClient || !userId) return;
  await sbClient.from('team_leden').delete().eq('user_id', userId);
  if (teamId) {
    await sbClient.from('team_leden').insert({ team_id: teamId, user_id: userId, rol: 'docent' });
    await sbClient.from('profiles').update({ active_team_id: teamId }).eq('id', userId);
  } else {
    await sbClient.from('profiles').update({ active_team_id: null }).eq('id', userId);
  }
  showToast('Teamkoppeling bijgewerkt');
  await loadAdminTeamsAndUsers();
  await loadPendingApprovals();
}

function renderDraftTools() {
  var wrap = document.getElementById('settings-tools-container');
  wrap.innerHTML = draftTools.map(function(t, i) {
    return '<div class="tool-edit-row">' +
      '<input type="text" value="' + esc(t.name) + '" onchange="draftTools[' + i + '].name=this.value" style="width:35%;">' +
      '<input type="text" value="' + esc(t.url) + '" onchange="draftTools[' + i + '].url=this.value" style="flex:1;">' +
      '<button type="button" class="btn-danger-sm" onclick="removeDraftTool(' + i + ')">✕</button>' +
      '</div>';
  }).join('');
}

function removeDraftTool(idx) {
  draftTools.splice(idx, 1);
  renderDraftTools();
}

function addToolFromSettings() {
  var name = document.getElementById('new-tool-title').value.trim();
  var url = document.getElementById('new-tool-link').value.trim();
  if (!name || !url) return;
  if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
  draftTools.push({ name: name, url: url, color: '#6D8196' });
  document.getElementById('new-tool-title').value = '';
  document.getElementById('new-tool-link').value = '';
  renderDraftTools();
}

function renderDraftQuotes() {
  var wrap = document.getElementById('settings-quotes-container');
  if (!wrap) return;
  if (!config.quotes || !config.quotes.length) {
    wrap.innerHTML = '<div style="font-size:0.78rem; color:var(--text-muted);">Nog geen spreuken ingesteld.</div>';
    return;
  }
  wrap.innerHTML = config.quotes.map(function(q, i) {
    return '<div class="tool-edit-row" style="align-items:center;">' +
      '<div style="flex:1; font-size:0.8rem; color:var(--text-main); padding:0.35rem 0.5rem; background:var(--color-bg-subtle); border:1px solid var(--border-color); border-radius:var(--radius-control);">' +
        esc(q.text) + (q.author ? ' <span style="color:var(--text-muted);">— ' + esc(q.author) + '</span>' : '') +
      '</div>' +
      '<button type="button" class="btn-danger-sm" onclick="removeQuoteFromSettings(' + i + ')" title="Verwijderen">✕</button>' +
    '</div>';
  }).join('');
}

async function removeQuoteFromSettings(idx) {
  if (!config.quotes || idx < 0 || idx >= config.quotes.length) return;
  config.quotes.splice(idx, 1);
  if (quoteIndex >= config.quotes.length) quoteIndex = 0;
  renderDraftQuotes();
  renderQuote();
  await savePortalSettingsToSupabase();
  showToast('Spreuk verwijderd');
}

async function addQuoteFromSettings() {
  var qText = document.getElementById('new-quote-inp').value.trim();
  if (!qText) return;
  var authorName = (currentProfile && currentProfile.full_name) ? currentProfile.full_name : 'Docent';
  config.quotes.unshift({ text: qText, author: authorName });
  document.getElementById('new-quote-inp').value = '';
  quoteIndex = 0;
  renderDraftQuotes();
  renderQuote();
  await savePortalSettingsToSupabase();
  showToast('Spreuk toegevoegd');
}

async function saveSettings() {
  config.planningUrl = document.getElementById('inp-planning').value.trim() || 'jaarplanner.html';
  config.skilltrackUrl = document.getElementById('inp-skilltrack').value.trim() || '../skilltrack/';
  var keuzInp = document.getElementById('inp-keuzedelen');
  if (keuzInp && keuzInp.value.trim()) {
    config.keuzedelenUrl = keuzInp.value.trim();
  }
  config.tools = draftTools.filter(function(t) { return t.name && t.url; });

  await savePortalSettingsToSupabase();
  renderLinksAndTools();
  closeSettings();
  showToast('Instellingen opgeslagen');
}

function openFeedbackModal() {
  var msgEl = document.getElementById('feedback-message');
  if (msgEl) msgEl.value = '';
  document.getElementById('feedback-modal').classList.remove('hidden');
}

function closeFeedbackModal() {
  document.getElementById('feedback-modal').classList.add('hidden');
}

async function submitFeedback(e) {
  e.preventDefault();
  if (!sbClient || !currentUser) return;

  var cat = document.getElementById('feedback-category').value;
  var mod = document.getElementById('feedback-module').value;
  var msg = (document.getElementById('feedback-message').value || '').trim();
  var btn = document.getElementById('btn-feedback-submit');
  if (!msg) return;

  btn.disabled = true;
  try {
    var displayName = (currentProfile && currentProfile.full_name)
      ? currentProfile.full_name
      : (currentUser.email ? currentUser.email.split('@')[0] : 'Docent');

    var res = await sbClient.from('feedback').insert({
      user_id: currentUser.id,
      user_name: displayName,
      user_email: currentUser.email || '',
      category: cat,
      module: mod,
      message: msg,
      page_url: window.location.href,
      status: 'nieuw'
    });

    if (res.error) {
      showToast('Versturen mislukt, probeer opnieuw');
      return;
    }

    closeFeedbackModal();
    showToast('Bedankt! Je bericht is verstuurd');
    if (currentProfile.role === 'super_admin') {
      await loadAdminFeedback();
    }
  } finally {
    btn.disabled = false;
  }
}

async function loadAdminFeedback() {
  var panel = document.getElementById('admin-feedback-panel');
  var listEl = document.getElementById('admin-feedback-list');
  var countEl = document.getElementById('admin-feedback-count');
  if (!panel || !listEl || !sbClient) return;

  if (!currentProfile || currentProfile.role !== 'super_admin') {
    panel.classList.add('hidden');
    return;
  }

  var res = await sbClient
    .from('feedback')
    .select('id, user_name, user_email, category, module, message, created_at')
    .eq('status', 'nieuw')
    .order('created_at', { ascending: false });

  var items = (!res.error && Array.isArray(res.data)) ? res.data : [];
  if (!items.length) {
    panel.classList.add('hidden');
    return;
  }

  if (countEl) countEl.textContent = items.length + ' nieuw';

  listEl.innerHTML = items.map(function(f) {
    var datum = f.created_at ? new Date(f.created_at).toLocaleDateString('nl-NL') : '';
    return '<div style="display:flex; flex-direction:column; gap:0.4rem; padding:0.65rem 0.75rem; border:1px solid var(--border-color); border-radius:var(--radius-control); background:var(--color-bg-subtle);">' +
      '<div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.4rem;">' +
        '<div style="font-size:0.82rem;"><strong>' + esc(f.category) + '</strong> • ' + esc(f.module) + ' <span style="color:var(--text-muted);">(' + esc(f.user_name || f.user_email) + (datum ? ' • ' + datum : '') + ')</span></div>' +
        '<button type="button" class="btn-save" style="padding:0.28rem 0.65rem; font-size:0.75rem;" onclick="resolveFeedback(\'' + esc(f.id) + '\')">Afgehandeld</button>' +
      '</div>' +
      '<div style="font-size:0.85rem; color:var(--text-main); white-space:pre-wrap;">' + esc(f.message) + '</div>' +
    '</div>';
  }).join('');

  panel.classList.remove('hidden');
}

async function resolveFeedback(id) {
  if (!sbClient || !id) return;
  var res = await sbClient.from('feedback').update({ status: 'opgelost' }).eq('id', id);
  if (res.error) {
    showToast('Bijwerken mislukt');
    return;
  }
  showToast('Melding afgehandeld');
  await loadAdminFeedback();
}

function showToast(msg) {
  var el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(function() { el.classList.remove('show'); }, 2400);
}

var TODO_STORAGE_KEY = 'rejo_edu_todos_v2';
var todos = [];

function todoStoreKey() {
  return currentUser ? TODO_STORAGE_KEY + '_' + currentUser.id : TODO_STORAGE_KEY;
}

async function loadTodos() {
  if (sbClient && currentUser) {
    try {
      var res = await sbClient
        .from('portal_todos')
        .select('id, text, done, created_at')
        .eq('user_id', currentUser.id)
        .order('created_at', { ascending: false });

      if (!res.error && Array.isArray(res.data)) {
        todos = res.data.map(function(row) {
          return { id: row.id, text: row.text, done: Boolean(row.done) };
        });
        writeStore(todoStoreKey(), JSON.stringify(todos));
        renderTodos();
        return;
      }
    } catch (e) {}
  }

  var raw = readStore(todoStoreKey());
  todos = [];
  if (raw) {
    try {
      var parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) todos = parsed;
    } catch (e) {}
  }
  renderTodos();
}

function saveLocalTodos() {
  writeStore(todoStoreKey(), JSON.stringify(todos));
}

function renderTodos() {
  var listEl = document.getElementById('todo-list');
  var counterEl = document.getElementById('todo-counter');
  var footerEl = document.getElementById('todo-footer');
  if (!listEl) return;

  var openCount = todos.filter(function(t) { return !t.done; }).length;
  var doneCount = todos.length - openCount;

  counterEl.textContent = openCount + ' open';
  footerEl.style.display = doneCount > 0 ? 'flex' : 'none';

  if (!todos.length) {
    listEl.innerHTML = '<li class="todo-empty">Geen openstaande taken. Lekker bezig!</li>';
    return;
  }

  listEl.innerHTML = todos.map(function(t, idx) {
    return '<li class="todo-item' + (t.done ? ' done' : '') + '">' +
      '<label class="todo-label">' +
      '<input type="checkbox" class="todo-checkbox" ' + (t.done ? 'checked' : '') + ' onchange="toggleTodo(' + idx + ')">' +
      '<span class="todo-text">' + esc(t.text) + '</span>' +
      '</label>' +
      '<button type="button" class="todo-del-btn" onclick="deleteTodo(' + idx + ')" title="Verwijderen">✕</button>' +
      '</li>';
  }).join('');
}

async function addTodo(e) {
  if (e) e.preventDefault();
  var inp = document.getElementById('todo-input');
  var text = (inp.value || '').trim();
  if (!text) return;

  var item = { id: 'todo-' + Date.now(), text: text, done: false };
  todos.unshift(item);
  inp.value = '';
  saveLocalTodos();
  renderTodos();

  if (sbClient && currentUser) {
    await sbClient.from('portal_todos').insert({
      id: item.id,
      user_id: currentUser.id,
      text: item.text,
      done: false
    });
  }
}

async function toggleTodo(idx) {
  var item = todos[idx];
  if (!item) return;
  item.done = !item.done;
  saveLocalTodos();
  renderTodos();

  if (sbClient && currentUser && item.id) {
    await sbClient.from('portal_todos').update({ done: item.done }).eq('id', item.id).eq('user_id', currentUser.id);
  }
}

async function deleteTodo(idx) {
  var item = todos[idx];
  if (!item) return;
  todos.splice(idx, 1);
  saveLocalTodos();
  renderTodos();

  if (sbClient && currentUser && item.id) {
    await sbClient.from('portal_todos').delete().eq('id', item.id).eq('user_id', currentUser.id);
  }
}

async function clearCompletedTodos() {
  var removedIds = todos.filter(function(t) { return t.done; }).map(function(t) { return t.id; });
  todos = todos.filter(function(t) { return !t.done; });
  saveLocalTodos();
  renderTodos();
  showToast('Afgevinkte taken gewist');

  if (sbClient && currentUser && removedIds.length) {
    await sbClient.from('portal_todos').delete().in('id', removedIds).eq('user_id', currentUser.id);
  }
}

async function initPortal() {
  loadConfig();
  loadAvatarImage();
  renderLinksAndTools();
  renderTodos();
  updateClock();
  setInterval(updateClock, 1000);
  renderCalendar();
  renderQuote();
  startQuoteLoop();

  if (sbClient) {
    await loadTeamsForSignup();

    sbClient.auth.onAuthStateChange(function(event) {
      if (event === 'PASSWORD_RECOVERY') {
        showPasswordRecoveryMode();
      }
    });

    var isRecoveryUrl = (window.location.hash || '').indexOf('type=recovery') !== -1 ||
      (window.location.search || '').indexOf('type=recovery') !== -1;

    var sessionRes = await sbClient.auth.getSession();
    var session = sessionRes && sessionRes.data ? sessionRes.data.session : null;
    if (isRecoveryUrl) {
      showPasswordRecoveryMode();
    } else if (session && session.user) {
      await completeLoginSession(session.user);
    } else {
      applyUserRoleUI();
      document.getElementById('lock-screen').classList.remove('hidden');
    }
  }
}

initPortal();
