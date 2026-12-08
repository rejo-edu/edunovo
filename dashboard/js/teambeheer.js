var SUPABASE_URL = 'https://zusxpspppahpnnwehyly.supabase.co';
var SUPABASE_ANON_KEY = 'sb_publishable_qt8y504lX4oB0VBoRmX9AQ_1bBgE9L2';

var sbClient = (window.supabase && window.supabase.createClient)
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

var currentUser = null;
var currentProfile = null;
var isSuperAdmin = false;
var manageableTeams = [];
var activeTeamId = null;
var teamVakken = [];
var teamOpleidingen = [];
var teamMembers = [];

function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showToast(msg) {
  var el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(function() { el.classList.remove('show'); }, 2400);
}

function toonToegangsFout(msg) {
  var box = document.getElementById('tb-access-error');
  if (!box) return;
  var p = box.querySelector('p');
  if (p && msg) p.textContent = msg;
  box.classList.remove('hidden');
}

async function initTeamBeheer() {
  if (!sbClient) {
    toonToegangsFout('Databaseverbinding niet geladen.');
    return;
  }

  var sessRes = await sbClient.auth.getSession();
  var session = sessRes && sessRes.data ? sessRes.data.session : null;
  if (!session || !session.user) {
    toonToegangsFout('Je bent niet ingelogd. Log eerst in via het Edunovo Portaal.');
    return;
  }

  currentUser = session.user;
  var pRes = await sbClient
    .from('profiles')
    .select('id, email, full_name, role, approved, active_team_id')
    .eq('id', currentUser.id)
    .maybeSingle();

  if (pRes.error) {
    toonToegangsFout('Profiel kon niet worden geladen: ' + pRes.error.message);
    return;
  }

  if (!pRes.data || !pRes.data.approved) {
    toonToegangsFout('Je account is nog niet goedgekeurd.');
    return;
  }

  currentProfile = pRes.data;
  isSuperAdmin = currentProfile.role === 'super_admin';

  if (isSuperAdmin) {
    var tRes = await sbClient.from('teams').select('id, naam, school_naam').order('naam');
    manageableTeams = (!tRes.error && Array.isArray(tRes.data)) ? tRes.data : [];
  } else {
    var mRes = await sbClient
      .from('team_leden')
      .select('team_id, rol, teams ( id, naam, school_naam )')
      .eq('user_id', currentUser.id)
      .eq('rol', 'team_admin');
    manageableTeams = (!mRes.error && Array.isArray(mRes.data))
      ? mRes.data.filter(function(r) { return r && r.teams; }).map(function(r) { return r.teams; })
      : [];
  }

  if (!manageableTeams.length) {
    document.getElementById('tb-access-error').classList.remove('hidden');
    return;
  }

  document.getElementById('tb-role-pill').textContent = isSuperAdmin ? 'Super Admin' : 'Team Admin';
  document.getElementById('tb-user-sub').textContent = (currentProfile.full_name || currentProfile.email) + ' • Beheer vakken, opleidingen en leerroutes';

  var teamSelect = document.getElementById('tb-team-select');
  teamSelect.innerHTML = manageableTeams.map(function(t) {
    var lbl = (t.school_naam ? t.school_naam + ' • ' : '') + t.naam;
    return '<option value="' + esc(t.id) + '">' + esc(lbl) + '</option>';
  }).join('');

  var preferred = manageableTeams.find(function(t) { return t.id === currentProfile.active_team_id; });
  activeTeamId = preferred ? preferred.id : manageableTeams[0].id;
  teamSelect.value = activeTeamId;

  document.getElementById('tb-content').classList.remove('hidden');
  await loadTeamData();
}

async function selectTeam(teamId) {
  if (!teamId) return;
  activeTeamId = teamId;
  await loadTeamData();
}

async function loadTeamData() {
  if (!activeTeamId || !sbClient) return;

  var [vRes, oRes, mRes] = await Promise.all([
    sbClient.from('team_vakken').select('*').eq('team_id', activeTeamId).order('naam'),
    sbClient.from('opleidingen').select('*').eq('team_id', activeTeamId).order('naam'),
    sbClient.from('team_leden').select('team_id, user_id, rol, is_slb, vakken').eq('team_id', activeTeamId)
  ]);

  teamVakken = (!vRes.error && Array.isArray(vRes.data)) ? vRes.data : [];
  teamOpleidingen = (!oRes.error && Array.isArray(oRes.data)) ? oRes.data : [];
  var rawMembers = (!mRes.error && Array.isArray(mRes.data)) ? mRes.data : [];

  var userIds = rawMembers.map(function(m) { return m.user_id; });
  var profMap = {};
  if (userIds.length) {
    var prRes = await sbClient
      .from('profiles')
      .select('id, full_name, email, role, approved')
      .in('id', userIds);
    if (!prRes.error && Array.isArray(prRes.data)) {
      prRes.data.forEach(function(p) { profMap[p.id] = p; });
    }
  }

  teamMembers = rawMembers
    .map(function(m) {
      var p = profMap[m.user_id];
      if (!p || !p.approved) return null;
      return {
        user_id: m.user_id,
        full_name: p.full_name || p.email || 'Onbekend',
        email: p.email || '',
        global_role: p.role,
        rol: m.rol,
        is_slb: Boolean(m.is_slb),
        vakken: Array.isArray(m.vakken) ? m.vakken : []
      };
    })
    .filter(Boolean);

  renderVakken();
  renderOpleidingen();
  renderMembers();
  await loadLeerroute();
}

function renderVakken() {
  var wrap = document.getElementById('tb-vakken-list');
  if (!teamVakken.length) {
    wrap.innerHTML = '<span style="font-size:0.82rem; color:var(--color-text-muted);">Nog geen vakken toegevoegd voor dit team.</span>';
    return;
  }
  wrap.innerHTML = teamVakken.map(function(v) {
    return '<span class="tb-chip">' +
      '<span>' + esc(v.naam) + '</span>' +
      '<button type="button" class="tb-chip-del" onclick="deleteVak(\'' + esc(v.id) + '\')" title="Verwijderen">✕</button>' +
    '</span>';
  }).join('');
}

async function addVak(e) {
  e.preventDefault();
  var inp = document.getElementById('new-vak-naam');
  var naam = (inp.value || '').trim();
  if (!naam || !activeTeamId) return;

  var res = await sbClient.from('team_vakken').insert({ team_id: activeTeamId, naam: naam });
  if (res.error) {
    showToast('Vak toevoegen mislukt (bestaat mogelijk al)');
    return;
  }
  inp.value = '';
  showToast('Vak toegevoegd');
  await loadTeamData();
}

async function deleteVak(vakId) {
  var res = await sbClient.from('team_vakken').delete().eq('id', vakId);
  if (res.error) {
    showToast('Verwijderen mislukt');
    return;
  }
  showToast('Vak verwijderd');
  await loadTeamData();
}

function renderOpleidingen() {
  var wrap = document.getElementById('tb-opleidingen-list');
  var sel = document.getElementById('tb-route-opl-select');
  var prevVal = sel ? sel.value : '';

  if (!teamOpleidingen.length) {
    wrap.innerHTML = '<span style="font-size:0.82rem; color:var(--color-text-muted);">Nog geen opleidingen gekoppeld aan dit team.</span>';
    if (sel) sel.innerHTML = '<option value="">Geen opleidingen</option>';
    return;
  }

  wrap.innerHTML = teamOpleidingen.map(function(o) {
    return '<div class="tb-row" style="padding:0.55rem 0.85rem;">' +
      '<div><strong>' + esc(o.naam) + '</strong> <span style="font-size:0.78rem; color:var(--color-text-muted);">(Code: ' + esc(o.id) + (o.crebo ? ' • CREBO: ' + esc(o.crebo) : '') + ')</span></div>' +
      '<button type="button" class="tb-chip-del" onclick="deleteOpleiding(\'' + esc(o.id) + '\')" title="Verwijderen">Verwijderen</button>' +
    '</div>';
  }).join('');

  if (sel) {
    sel.innerHTML = teamOpleidingen.map(function(o) {
      return '<option value="' + esc(o.id) + '">' + esc(o.naam) + '</option>';
    }).join('');
    if (prevVal && teamOpleidingen.some(function(o) { return o.id === prevVal; })) {
      sel.value = prevVal;
    }
  }
}

async function addOpleiding(e) {
  e.preventDefault();
  var id = (document.getElementById('new-opl-id').value || '').trim().toLowerCase().replace(/[^a-z0-9-_]/g, '-');
  var naam = (document.getElementById('new-opl-naam').value || '').trim();
  var crebo = (document.getElementById('new-opl-crebo').value || '').trim();
  if (!id || !naam || !activeTeamId) return;

  var res = await sbClient.from('opleidingen').insert({ id: id, naam: naam, crebo: crebo || null, team_id: activeTeamId });
  if (res.error) {
    showToast('Opleiding toevoegen mislukt: ' + res.error.message);
    return;
  }
  document.getElementById('new-opl-id').value = '';
  document.getElementById('new-opl-naam').value = '';
  document.getElementById('new-opl-crebo').value = '';
  showToast('Opleiding toegevoegd');
  await loadTeamData();
}

async function deleteOpleiding(oplId) {
  if (!confirm('Weet je zeker dat je deze opleiding en bijbehorende leerroute wilt verwijderen?')) return;
  var res = await sbClient.from('opleidingen').delete().eq('id', oplId);
  if (res.error) {
    showToast('Verwijderen mislukt');
    return;
  }
  showToast('Opleiding verwijderd');
  await loadTeamData();
}

function renderMembers() {
  var wrap = document.getElementById('tb-members-list');
  if (!teamMembers.length) {
    wrap.innerHTML = '<span style="font-size:0.84rem; color:var(--color-text-muted);">Nog geen goedgekeurde collega\'s in dit team.</span>';
    return;
  }

  wrap.innerHTML = teamMembers.map(function(m) {
    var vakChecks = teamVakken.length
      ? teamVakken.map(function(v) {
          var checked = m.vakken.indexOf(v.naam) !== -1;
          return '<label class="tb-vak-label">' +
            '<input type="checkbox" ' + (checked ? 'checked' : '') + ' onchange="toggleMemberVak(\'' + esc(m.user_id) + '\', \'' + esc(v.naam) + '\', this.checked)">' +
            '<span>' + esc(v.naam) + '</span>' +
          '</label>';
        }).join('')
      : '<span style="font-size:0.78rem; color:var(--color-text-muted);">Voeg hieronder eerst vakken toe om aan vakdocenten te koppelen.</span>';

    var adminToggle = isSuperAdmin
      ? '<label style="display:inline-flex; align-items:center; gap:0.3rem; font-size:0.8rem; cursor:pointer;"><input type="checkbox" ' + (m.rol === 'team_admin' ? 'checked' : '') + ' onchange="toggleMemberTeamAdmin(\'' + esc(m.user_id) + '\', this.checked)"> Team Admin</label>'
      : (m.rol === 'team_admin' ? '<span class="tb-chip" style="font-size:0.72rem;">Team Admin</span>' : '');

    return '<div class="tb-row" style="flex-direction:column; align-items:stretch;">' +
      '<div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:0.5rem;">' +
        '<div><strong>' + esc(m.full_name) + '</strong> <span style="font-size:0.8rem; color:var(--color-text-muted);">(' + esc(m.email) + ')</span></div>' +
        '<div style="display:flex; flex-wrap:wrap; align-items:center; gap:0.85rem;">' +
          '<label style="display:inline-flex; align-items:center; gap:0.3rem; font-size:0.82rem; font-weight:600; cursor:pointer;"><input type="checkbox" ' + (m.is_slb ? 'checked' : '') + ' onchange="toggleMemberSlb(\'' + esc(m.user_id) + '\', this.checked)"> SLB\'er (hele klas)</label>' +
          adminToggle +
        '</div>' +
      '</div>' +
      '<div class="tb-vak-checks">' + vakChecks + '</div>' +
    '</div>';
  }).join('');
}

async function toggleMemberSlb(userId, isSlb) {
  var res = await sbClient
    .from('team_leden')
    .update({ is_slb: isSlb })
    .eq('team_id', activeTeamId)
    .eq('user_id', userId);
  if (res.error) { showToast('Opslaan mislukt'); return; }
  showToast('SLB-rol bijgewerkt');
}

async function toggleMemberTeamAdmin(userId, makeAdmin) {
  var res = await sbClient
    .from('team_leden')
    .update({ rol: makeAdmin ? 'team_admin' : 'docent' })
    .eq('team_id', activeTeamId)
    .eq('user_id', userId);
  if (res.error) { showToast('Opslaan mislukt'); return; }
  showToast('Team Admin status bijgewerkt');
}

async function toggleMemberVak(userId, vakNaam, checked) {
  var member = teamMembers.find(function(m) { return m.user_id === userId; });
  if (!member) return;
  var next = member.vakken.slice();
  if (checked && next.indexOf(vakNaam) === -1) next.push(vakNaam);
  if (!checked) next = next.filter(function(v) { return v !== vakNaam; });
  member.vakken = next;

  var res = await sbClient
    .from('team_leden')
    .update({ vakken: next })
    .eq('team_id', activeTeamId)
    .eq('user_id', userId);
  if (res.error) { showToast('Vak opslaan mislukt'); return; }
  showToast('Vakken bijgewerkt');
}

async function loadLeerroute() {
  var wrap = document.getElementById('tb-pijlers-container');
  var sel = document.getElementById('tb-route-opl-select');
  var oplId = sel ? sel.value : '';
  if (!wrap || !oplId) {
    if (wrap) wrap.innerHTML = '';
    return;
  }

  var [pRes, oRes] = await Promise.all([
    sbClient.from('leerroute_pijlers').select('*').eq('opleiding_id', oplId).order('sort_order'),
    sbClient.from('leerroute_onderdelen').select('*').eq('opleiding_id', oplId).order('sort_order')
  ]);

  var pijlers = (!pRes.error && Array.isArray(pRes.data)) ? pRes.data : [];
  var onderdelen = (!oRes.error && Array.isArray(oRes.data)) ? oRes.data : [];

  if (!pijlers.length) {
    wrap.innerHTML = '<p style="font-size:0.84rem; color:var(--color-text-muted); margin-top:0.85rem;">Nog geen kerntaken voor deze opleiding. Voeg hierboven een kerntaak toe of importeer via CSV.</p>';
    return;
  }

  var vakOpts = teamVakken.map(function(v) {
    return '<option value="' + esc(v.naam) + '">' + esc(v.naam) + '</option>';
  }).join('') || '<option value="Algemeen">Algemeen</option>';

  wrap.innerHTML = pijlers.map(function(p) {
    var items = onderdelen.filter(function(o) { return o.pijler_id === p.id; });
    var itemsHtml = items.length
      ? items.map(function(o) {
          return '<div class="tb-row" style="padding:0.55rem 0.75rem;">' +
            '<div>' +
              '<span class="tb-chip" style="font-size:0.72rem; margin-right:0.4rem;">' + esc(o.vak) + '</span>' +
              '<strong>' + esc(o.title) + '</strong>' +
              (o.description ? '<div style="font-size:0.78rem; color:var(--color-text-muted); margin-top:0.15rem;">' + esc(o.description) + '</div>' : '') +
            '</div>' +
            '<button type="button" class="tb-chip-del" onclick="deleteOnderdeel(\'' + esc(o.id) + '\')">Verwijderen</button>' +
          '</div>';
        }).join('')
      : '<div style="font-size:0.8rem; color:var(--color-text-muted);">Nog geen opdrachten onder deze kerntaak.</div>';

    return '<div class="tb-pijler-card">' +
      '<div class="tb-pijler-head">' +
        '<div><strong>' + esc(p.badge) + ':</strong> ' + esc(p.title) + '</div>' +
        '<button type="button" class="cal-btn" style="background:#FFFFFF;" onclick="deletePijler(\'' + esc(p.id) + '\')">Kerntaak verwijderen</button>' +
      '</div>' +
      '<div class="tb-item-list">' +
        itemsHtml +
        '<form onsubmit="addOnderdeel(event, \'' + esc(p.id) + '\')" class="tb-form-row" style="margin-top:0.4rem; padding-top:0.5rem; border-top:1px solid var(--color-border);">' +
          '<select id="item-vak-' + esc(p.id) + '" class="tb-select">' + vakOpts + '</select>' +
          '<input type="text" id="item-title-' + esc(p.id) + '" class="tb-input" required placeholder="Titel opdracht" style="flex:1; min-width:160px;">' +
          '<input type="text" id="item-desc-' + esc(p.id) + '" class="tb-input" placeholder="Korte omschrijving" style="flex:1; min-width:160px;">' +
          '<input type="url" id="item-url-' + esc(p.id) + '" class="tb-input" placeholder="Itslearning URL (optioneel)" style="width:190px;">' +
          '<button type="submit" class="btn-save">+ Opdracht</button>' +
        '</form>' +
      '</div>' +
    '</div>';
  }).join('');
}

async function addPijler(e) {
  e.preventDefault();
  var oplId = document.getElementById('tb-route-opl-select').value;
  var badge = (document.getElementById('new-pijler-badge').value || '').trim();
  var title = (document.getElementById('new-pijler-title').value || '').trim();
  var sub = (document.getElementById('new-pijler-sub').value || '').trim();
  if (!oplId || !badge || !title) return;

  var id = oplId + '_' + Date.now();
  var res = await sbClient.from('leerroute_pijlers').insert({
    id: id,
    team_id: activeTeamId,
    opleiding_id: oplId,
    badge: badge,
    title: title,
    subtitle: sub || null,
    sort_order: Math.floor(Date.now() / 1000)
  });

  if (res.error) { showToast('Kerntaak toevoegen mislukt'); return; }
  document.getElementById('new-pijler-badge').value = '';
  document.getElementById('new-pijler-title').value = '';
  document.getElementById('new-pijler-sub').value = '';
  showToast('Kerntaak toegevoegd');
  await loadLeerroute();
}

async function deletePijler(pijlerId) {
  if (!confirm('Deze kerntaak en alle opdrachten eronder verwijderen?')) return;
  var res = await sbClient.from('leerroute_pijlers').delete().eq('id', pijlerId);
  if (res.error) { showToast('Verwijderen mislukt'); return; }
  showToast('Kerntaak verwijderd');
  await loadLeerroute();
}

async function addOnderdeel(e, pijlerId) {
  e.preventDefault();
  var oplId = document.getElementById('tb-route-opl-select').value;
  var vak = document.getElementById('item-vak-' + pijlerId).value;
  var title = (document.getElementById('item-title-' + pijlerId).value || '').trim();
  var desc = (document.getElementById('item-desc-' + pijlerId).value || '').trim();
  var url = (document.getElementById('item-url-' + pijlerId).value || '').trim();
  if (!oplId || !title) return;

  var id = oplId + '_item_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
  var res = await sbClient.from('leerroute_onderdelen').insert({
    id: id,
    pijler_id: pijlerId,
    team_id: activeTeamId,
    opleiding_id: oplId,
    vak: vak || 'Algemeen',
    title: title,
    description: desc || null,
    itslearning_url: url || null,
    sort_order: Math.floor(Date.now() / 1000)
  });

  if (res.error) { showToast('Opdracht toevoegen mislukt'); return; }
  showToast('Opdracht toegevoegd');
  await loadLeerroute();
}

async function deleteOnderdeel(id) {
  var res = await sbClient.from('leerroute_onderdelen').delete().eq('id', id);
  if (res.error) { showToast('Verwijderen mislukt'); return; }
  showToast('Opdracht verwijderd');
  await loadLeerroute();
}

function downloadExcelTemplate() {
  if (typeof XLSX === 'undefined') {
    showToast('Excel-bibliotheek kon niet worden geladen');
    return;
  }
  var rows = [
    ['Kerntaak', 'Vak', 'Titel opdracht', 'Omschrijving', 'Itslearning-link'],
    ['Kerntaak 1 • Oriëntatie', 'Praktijkvak', 'Kennismaking werkveld', 'Korte beschrijving van de opdracht voor de student.', 'https://noorderpoort.itslearning.com/'],
    ['Kerntaak 1 • Oriëntatie', 'Nederlands', 'Sollicitatiebrief schrijven', 'Schrijf een nette brief passend bij de opleiding.', 'https://noorderpoort.itslearning.com/'],
    ['Kerntaak 2 • Uitvoering', 'BPV', 'Stageplan opstellen', 'Maak samen met je praktijkopleider een stageplan.', 'https://noorderpoort.itslearning.com/']
  ];
  var ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!cols'] = [{ wch: 24 }, { wch: 18 }, { wch: 28 }, { wch: 45 }, { wch: 38 }];
  var wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Leerroute');
  XLSX.writeFile(wb, 'SkillTrack_Leerroute_Voorbeeld.xlsx');
}

async function importExcelFile() {
  var fileInput = document.getElementById('excel-file-input');
  var file = fileInput && fileInput.files ? fileInput.files[0] : null;
  if (!file) {
    showToast('Kies eerst een Excel- of CSV-bestand');
    return;
  }
  if (typeof XLSX === 'undefined') {
    showToast('Excel-bibliotheek kon niet worden geladen');
    return;
  }

  var reader = new FileReader();
  reader.onload = async function(ev) {
    try {
      var data = new Uint8Array(ev.target.result);
      var wb = XLSX.read(data, { type: 'array' });
      var firstSheet = wb.SheetNames[0];
      if (!firstSheet) return;
      var rawRows = XLSX.utils.sheet_to_json(wb.Sheets[firstSheet], { header: 1, defval: '' });
      var imported = await importRowsToLeerroute(rawRows);
      fileInput.value = '';
      showToast(imported + ' opdrachten geïmporteerd uit bestand');
      await loadTeamData();
    } catch (err) {
      showToast('Bestand kon niet worden gelezen');
    }
  };
  reader.readAsArrayBuffer(file);
}

async function importLeerrouteCsv() {
  var raw = (document.getElementById('csv-import-input').value || '').trim();
  if (!raw) return;

  var lines = raw.split(/\r?\n/).map(function(l) { return l.trim(); }).filter(Boolean);
  var rows = lines.map(function(line) {
    return line.split(';').map(function(c) { return c.trim(); });
  });

  var imported = await importRowsToLeerroute(rows);
  document.getElementById('csv-import-input').value = '';
  showToast(imported + ' opdrachten geïmporteerd');
  await loadTeamData();
}

async function importRowsToLeerroute(rows) {
  var oplId = document.getElementById('tb-route-opl-select').value;
  if (!oplId || !Array.isArray(rows) || !rows.length) return 0;

  var existingPRes = await sbClient.from('leerroute_pijlers').select('id, badge, title').eq('opleiding_id', oplId);
  var pijlerMap = {};
  if (!existingPRes.error && Array.isArray(existingPRes.data)) {
    existingPRes.data.forEach(function(p) {
      pijlerMap[p.badge.toLowerCase()] = p.id;
      pijlerMap[p.title.toLowerCase()] = p.id;
    });
  }

  var existingVakken = teamVakken.map(function(v) { return v.naam.toLowerCase(); });
  var count = 0;

  for (var i = 0; i < rows.length; i++) {
    var cols = rows[i];
    if (!Array.isArray(cols) || cols.length < 3) continue;

    var kerntaak = String(cols[0] || '').trim();
    var vak = String(cols[1] || '').trim() || 'Algemeen';
    var titel = String(cols[2] || '').trim();
    var omschrijving = String(cols[3] || '').trim();
    var link = String(cols[4] || '').trim();

    if (!kerntaak || !titel) continue;
    // Koprij overslaan
    if (i === 0 && kerntaak.toLowerCase() === 'kerntaak' && titel.toLowerCase().indexOf('titel') !== -1) {
      continue;
    }

    if (existingVakken.indexOf(vak.toLowerCase()) === -1) {
      await sbClient.from('team_vakken').insert({ team_id: activeTeamId, naam: vak });
      existingVakken.push(vak.toLowerCase());
    }

    var pijlerId = pijlerMap[kerntaak.toLowerCase()];
    if (!pijlerId) {
      pijlerId = oplId + '_' + Date.now() + '_' + i;
      var pIns = await sbClient.from('leerroute_pijlers').insert({
        id: pijlerId,
        team_id: activeTeamId,
        opleiding_id: oplId,
        badge: kerntaak,
        title: kerntaak,
        sort_order: i + 1
      });
      if (!pIns.error) pijlerMap[kerntaak.toLowerCase()] = pijlerId;
    }

    var itemIns = await sbClient.from('leerroute_onderdelen').insert({
      id: oplId + '_imp_' + Date.now() + '_' + i,
      pijler_id: pijlerId,
      team_id: activeTeamId,
      opleiding_id: oplId,
      vak: vak,
      title: titel,
      description: omschrijving || null,
      itslearning_url: link || null,
      sort_order: i + 1
    });
    if (!itemIns.error) count++;
  }

  return count;
}

initTeamBeheer();
