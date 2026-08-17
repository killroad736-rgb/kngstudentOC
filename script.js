(function () {
  'use strict';

  var STORAGE_KEY = 'kng_students';

  var RELATION_OPTIONS = {
    relative: [['spouse', 'Spouse'], ['sibling', 'Sibling'], ['kin', 'Kin'], ['loyal', 'Loyal']],
    positive: [['loved', 'Loved'], ['best-friends', 'Best Friends'], ['trusted', 'Trusted'], ['friends', 'Friends']],
    neutral: [['acquaintances', 'Acquaintances'], ['neutral', 'Neutral'], ['distant', 'Distant']],
    negative: [['rivals', 'Rivals'], ['disliked', 'Disliked'], ['hated', 'Hated']],
    misc: [['deceased', 'Deceased'], ['unknown', 'Unknown'], ['uncertain', 'Uncertain']]
  };

  var RELATION_LABELS = {
    relative: 'Relative Status',
    positive: 'Positive Status',
    neutral: 'Neutral Status',
    negative: 'Negative Status',
    misc: 'Miscellaneous Status'
  };

  /* ---------------- storage ---------------- */

  function getStudents() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveStudents(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (e) {
      /* storage unavailable — fail silently */
    }
  }

  function addStudent(student) {
    var list = getStudents();
    list.push(student);
    saveStudents(list);
    return list;
  }

  function updateStudent(student) {
    var list = getStudents().map(function (s) { return s.id === student.id ? student : s; });
    saveStudents(list);
    return list;
  }

  function deleteStudent(id) {
    var list = getStudents().filter(function (s) { return s.id !== id; });
    saveStudents(list);
    return list;
  }

  /* ---------------- shared helpers ---------------- */

  function escapeHtml(str) {
    var div = document.createElement('div');
    div.textContent = str == null ? '' : String(str);
    return div.innerHTML;
  }

  function escapeAttr(str) {
    return escapeHtml(str).replace(/"/g, '&quot;');
  }

  function cap(str) {
    return str ? str.charAt(0).toUpperCase() + str.slice(1) : '';
  }

  function personIcon() {
    return '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="8" r="4" stroke="currentColor" stroke-width="1.2"/><path d="M4 20c0-4.4 3.6-7 8-7s8 2.6 8 7" stroke="currentColor" stroke-width="1.2"/></svg>';
  }

  function fullName(data) {
    return [data.firstname, data.middlename, data.lastname].filter(Boolean).join(' ') || 'Unnamed Student';
  }

  function relationLabel(category, value) {
    if (!value) return '';
    var opts = RELATION_OPTIONS[category] || [];
    var found = opts.filter(function (o) { return o[0] === value; })[0];
    return found ? found[1] : '';
  }

  function relationTags(c) {
    return Object.keys(RELATION_OPTIONS)
      .map(function (cat) { return relationLabel(cat, c[cat]); })
      .filter(Boolean);
  }

  /* ---------------- build a connection card element (used for add + edit) ---------------- */

  function buildRelationSelect(category, name, selectedValue) {
    var opts = RELATION_OPTIONS[category];
    var html = '<option value="">&mdash;</option>';
    opts.forEach(function (o) {
      var sel = (selectedValue === o[0]) ? ' selected' : '';
      html += '<option value="' + o[0] + '"' + sel + '>' + o[1] + '</option>';
    });
    return '<select class="sp-input sp-select" name="' + name + '">' + html + '</select>';
  }

  function createConnectionCard(index, data) {
    data = data || {};

    var card = document.createElement('div');
    card.className = 'sp-connection-card';
    card.innerHTML =
      '<button type="button" class="sp-connection-remove" aria-label="Remove connection">&times;</button>' +
      '<div class="sp-connection-main">' +
        '<div class="sp-connection-photo">' +
          '<div class="sp-connection-avatar">' + personIcon() + '</div>' +
          '<input class="sp-input sp-connection-name" type="text" name="connection_name_' + index + '" placeholder="[ Name ]" value="' + escapeAttr(data.name) + '" />' +
          '<input class="sp-input sp-connection-quote" type="text" name="connection_quote_' + index + '" placeholder="&ldquo;Self quote about character&rdquo;" value="' + escapeAttr(data.quote) + '" />' +
        '</div>' +
        '<div class="sp-connection-details">' +
          '<div class="sp-connection-field">' +
            '<label class="sp-label">Trust</label>' +
            '<div class="sp-connection-rating">' +
              '<input class="sp-input" type="number" min="0" max="10" name="connection_trust_' + index + '" placeholder="0" value="' + escapeAttr(data.trust) + '" />' +
              '<span>/ 10</span>' +
            '</div>' +
          '</div>' +
          '<div class="sp-connection-field">' +
            '<label class="sp-label">Connection</label>' +
            '<div class="sp-connection-rating">' +
              '<input class="sp-input" type="number" min="0" max="10" name="connection_score_' + index + '" placeholder="0" value="' + escapeAttr(data.score) + '" />' +
              '<span>/ 10</span>' +
            '</div>' +
          '</div>' +
          '<div class="sp-connection-field">' +
            '<label class="sp-label">Affection</label>' +
            '<div class="sp-connection-rating">' +
              '<input class="sp-input" type="number" min="0" max="10" name="connection_affection_' + index + '" placeholder="0" value="' + escapeAttr(data.affection) + '" />' +
              '<span>/ 10</span>' +
            '</div>' +
          '</div>' +
          '<div class="sp-connection-field">' +
            '<label class="sp-label">Description</label>' +
            '<textarea class="sp-input sp-textarea" name="connection_description_' + index + '" rows="2">' + escapeHtml(data.description) + '</textarea>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="sp-connection-relations">' +
        '<label class="sp-label">Relations</label>' +
        '<div class="sp-relations-row">' +
          '<div class="sp-relations-item"><span class="sp-relations-label">Relative Status</span>' + buildRelationSelect('relative', 'connection_relative_' + index, data.relative) + '</div>' +
          '<div class="sp-relations-item"><span class="sp-relations-label">Positive Status</span>' + buildRelationSelect('positive', 'connection_positive_' + index, data.positive) + '</div>' +
          '<div class="sp-relations-item"><span class="sp-relations-label">Neutral Status</span>' + buildRelationSelect('neutral', 'connection_neutral_' + index, data.neutral) + '</div>' +
          '<div class="sp-relations-item"><span class="sp-relations-label">Negative Status</span>' + buildRelationSelect('negative', 'connection_negative_' + index, data.negative) + '</div>' +
          '<div class="sp-relations-item"><span class="sp-relations-label">Miscellaneous Status</span>' + buildRelationSelect('misc', 'connection_misc_' + index, data.misc) + '</div>' +
        '</div>' +
      '</div>';

    card.querySelector('.sp-connection-remove').addEventListener('click', function () {
      card.remove();
    });

    return card;
  }

  /* ---------------- collect data from the Add/Edit Student form ---------------- */

  function collectFormData(form, connectionsListEl) {
    function val(id) {
      var el = document.getElementById(id);
      return el && el.value ? el.value.trim() : '';
    }
    function radio(name) {
      var el = form.querySelector('input[name="' + name + '"]:checked');
      return el ? el.value : '';
    }
    function stat(id) {
      var el = document.getElementById(id);
      if (!el || el.selectedIndex < 0) return { text: '', value: 0 };
      var opt = el.options[el.selectedIndex];
      return { text: opt.textContent, value: parseFloat(opt.value) || 0 };
    }

    var connections = [];
    if (connectionsListEl) {
      connectionsListEl.querySelectorAll('.sp-connection-card').forEach(function (card) {
        var nameEl = card.querySelector('.sp-connection-name');
        var quoteEl = card.querySelector('.sp-connection-quote');
        var trust = card.querySelector('input[name^="connection_trust_"]');
        var score = card.querySelector('input[name^="connection_score_"]');
        var affection = card.querySelector('input[name^="connection_affection_"]');
        var desc = card.querySelector('textarea[name^="connection_description_"]');
        var relative = card.querySelector('select[name^="connection_relative_"]');
        var positive = card.querySelector('select[name^="connection_positive_"]');
        var neutral = card.querySelector('select[name^="connection_neutral_"]');
        var negative = card.querySelector('select[name^="connection_negative_"]');
        var misc = card.querySelector('select[name^="connection_misc_"]');

        connections.push({
          name: (nameEl && nameEl.value) || '',
          quote: (quoteEl && quoteEl.value) || '',
          relative: (relative && relative.value) || '',
          positive: (positive && positive.value) || '',
          neutral: (neutral && neutral.value) || '',
          negative: (negative && negative.value) || '',
          misc: (misc && misc.value) || '',
          trust: (trust && trust.value) || '0',
          score: (score && score.value) || '0',
          affection: (affection && affection.value) || '0',
          description: (desc && desc.value) || ''
        });
      });
    }

    return {
      id: 'stu_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8),
      createdAt: new Date().toISOString(),
      firstname: val('firstname'),
      lastname: val('lastname'),
      middlename: val('middlename'),
      age: val('age'),
      dob: val('dob'),
      aliases: val('aliases'),
      gender: radio('gender'),
      calamity: radio('calamity'),
      quote: val('quote'),
      strengths: [val('strength1'), val('strength2'), val('strength3')].filter(Boolean),
      weaknesses: [val('weakness1'), val('weakness2'), val('weakness3')].filter(Boolean),
      description: val('description'),
      backstoryChildhood: val('backstory_childhood'),
      backstoryTeenage: val('backstory_teenage'),
      stats: {
        regular: {
          Intelligence: stat('stat-intelligence'),
          Perceptiveness: stat('stat-perceptiveness'),
          Charisma: stat('stat-charisma'),
          Leadership: stat('stat-leadership'),
          Teamwork: stat('stat-teamwork')
        },
        physical: {
          Combativeness: stat('stat-combativeness'),
          Fortitude: stat('stat-fortitude'),
          Prudence: stat('stat-prudence'),
          Strength: stat('stat-strength'),
          Dexterity: stat('stat-dexterity')
        }
      },
      connections: connections
    };
  }

  /* ---------------- populate the form when editing a saved student ---------------- */

  function populateForm(form, connectionsListEl, data, connectionCounterRef) {
    function setVal(id, value) {
      var el = document.getElementById(id);
      if (el) el.value = value || '';
    }
    function setRadio(name, value) {
      if (!value) return;
      var el = form.querySelector('input[name="' + name + '"][value="' + value + '"]');
      if (el) el.checked = true;
    }
    function setStat(id, statObj) {
      var el = document.getElementById(id);
      if (el && statObj && statObj.value != null) el.value = String(statObj.value);
    }

    setVal('firstname', data.firstname);
    setVal('lastname', data.lastname);
    setVal('middlename', data.middlename);
    setVal('age', data.age);
    setVal('dob', data.dob);
    setVal('aliases', data.aliases);
    setVal('quote', data.quote);
    setVal('strength1', data.strengths && data.strengths[0]);
    setVal('strength2', data.strengths && data.strengths[1]);
    setVal('strength3', data.strengths && data.strengths[2]);
    setVal('weakness1', data.weaknesses && data.weaknesses[0]);
    setVal('weakness2', data.weaknesses && data.weaknesses[1]);
    setVal('weakness3', data.weaknesses && data.weaknesses[2]);
    setVal('description', data.description);
    setVal('backstory_childhood', data.backstoryChildhood);
    setVal('backstory_teenage', data.backstoryTeenage);

    setRadio('gender', data.gender);
    setRadio('calamity', data.calamity);

    var reg = (data.stats && data.stats.regular) || {};
    var phys = (data.stats && data.stats.physical) || {};
    setStat('stat-intelligence', reg.Intelligence);
    setStat('stat-perceptiveness', reg.Perceptiveness);
    setStat('stat-charisma', reg.Charisma);
    setStat('stat-leadership', reg.Leadership);
    setStat('stat-teamwork', reg.Teamwork);
    setStat('stat-combativeness', phys.Combativeness);
    setStat('stat-fortitude', phys.Fortitude);
    setStat('stat-prudence', phys.Prudence);
    setStat('stat-strength', phys.Strength);
    setStat('stat-dexterity', phys.Dexterity);

    if (connectionsListEl && data.connections && data.connections.length) {
      data.connections.forEach(function (c) {
        connectionCounterRef.count += 1;
        var card = createConnectionCard(connectionCounterRef.count, c);
        connectionsListEl.appendChild(card);
      });
    }
  }

  /* ---------------- profile rendering (shared: live preview + saved view) ---------------- */

  function statBarHtml(label, statObj) {
    var pct = (((statObj && statObj.value) || 0) + 5) / 10 * 100;
    return (
      '<div class="pv-stat">' +
        '<div class="pv-stat-top"><span class="pv-stat-label">' + escapeHtml(label) + '</span><span class="pv-stat-value">' + escapeHtml((statObj && statObj.text) || '') + '</span></div>' +
        '<div class="pv-stat-bar"><div class="pv-stat-fill" style="width:' + pct + '%;"></div><div class="pv-stat-mid"></div></div>' +
      '</div>'
    );
  }

  function ratingBarHtml(label, value) {
    var v = Math.max(0, Math.min(10, parseFloat(value) || 0));
    return (
      '<div class="pv-rating">' +
        '<div class="pv-rating-top"><span>' + label + '</span><span>' + v + ' / 10</span></div>' +
        '<div class="pv-rating-bar"><div class="pv-rating-fill" style="width:' + (v * 10) + '%;"></div></div>' +
      '</div>'
    );
  }

  function connectionsHtml(connections) {
    if (!connections || connections.length === 0) {
      return '<p class="pv-empty">No connections added.</p>';
    }
    return '<div class="pv-connections-grid">' + connections.map(function (c) {
      var tags = relationTags(c);
      return (
        '<div class="pv-connection-card">' +
          '<div class="pv-connection-avatar">' + personIcon() + '</div>' +
          '<div class="pv-connection-name">' + (escapeHtml(c.name) || 'Unnamed') + '</div>' +
          (c.quote ? '<div class="pv-connection-quote">&ldquo;' + escapeHtml(c.quote) + '&rdquo;</div>' : '') +
          (tags.length ? '<div class="pv-connection-tags">' + tags.map(function (s) { return '<span class="pv-tag">' + escapeHtml(s) + '</span>'; }).join('') + '</div>' : '') +
          ratingBarHtml('Trust', c.trust) +
          ratingBarHtml('Connection', c.score) +
          ratingBarHtml('Affection', c.affection) +
          (c.description ? '<p class="pv-connection-desc">' + escapeHtml(c.description) + '</p>' : '') +
        '</div>'
      );
    }).join('') + '</div>';
  }

  function profileBodyHtml(data) {
    var badges =
      (data.age ? '<span class="pv-badge">Age ' + escapeHtml(data.age) + '</span>' : '') +
      (data.dob ? '<span class="pv-badge">Born ' + escapeHtml(data.dob) + '</span>' : '') +
      (data.aliases ? '<span class="pv-badge">Aliases: ' + escapeHtml(data.aliases) + '</span>' : '') +
      (data.gender ? '<span class="pv-badge">' + escapeHtml(cap(data.gender)) + '</span>' : '') +
      (data.calamity ? '<span class="pv-badge pv-badge--' + (data.calamity === 'yes' ? 'on' : 'off') + '">Calamity Eligible: ' + escapeHtml(cap(data.calamity)) + '</span>' : '');

    function statsColumn(title, statsObj) {
      var keys = Object.keys(statsObj || {});
      return (
        '<div class="pv-stats-col">' +
          '<div class="pv-subtitle">' + title + '</div>' +
          keys.map(function (label) { return statBarHtml(label, statsObj[label]); }).join('') +
        '</div>'
      );
    }

    return (
      '<div class="pv-hero">' +
        '<div class="pv-hero-avatar">' + personIcon() + '</div>' +
        '<h1 class="pv-name">' + escapeHtml(fullName(data)) + '</h1>' +
        (data.quote ? '<p class="pv-quote">&ldquo;' + escapeHtml(data.quote) + '&rdquo;</p>' : '') +
        (badges ? '<div class="pv-badges">' + badges + '</div>' : '') +
      '</div>' +

      '<div class="pv-grid">' +

        '<div class="pv-card pv-card--wide">' +
          '<div class="pv-subtitle">Personality &amp; Skills</div>' +
          '<p class="pv-paragraph">' + (escapeHtml(data.description) || '<span class="pv-empty">Not provided.</span>') + '</p>' +
        '</div>' +

        '<div class="pv-card">' +
          '<div class="pv-subtitle">Strengths</div>' +
          (data.strengths && data.strengths.length ? '<ul class="pv-list pv-list--pos">' + data.strengths.map(function (s) { return '<li>' + escapeHtml(s) + '</li>'; }).join('') + '</ul>' : '<p class="pv-empty">None listed.</p>') +
        '</div>' +

        '<div class="pv-card">' +
          '<div class="pv-subtitle">Weaknesses</div>' +
          (data.weaknesses && data.weaknesses.length ? '<ul class="pv-list pv-list--neg">' + data.weaknesses.map(function (s) { return '<li>' + escapeHtml(s) + '</li>'; }).join('') + '</ul>' : '<p class="pv-empty">None listed.</p>') +
        '</div>' +

        '<div class="pv-card pv-card--wide">' +
          '<div class="pv-subtitle">Stats</div>' +
          '<div class="pv-stats-grid">' + statsColumn('Regular Stats', data.stats && data.stats.regular) + statsColumn('Physical Stats', data.stats && data.stats.physical) + '</div>' +
        '</div>' +

        '<div class="pv-card">' +
          '<div class="pv-subtitle">Backstory &mdash; Childhood Years</div>' +
          '<p class="pv-paragraph">' + (escapeHtml(data.backstoryChildhood) || '<span class="pv-empty">Not provided.</span>') + '</p>' +
        '</div>' +

        '<div class="pv-card">' +
          '<div class="pv-subtitle">Backstory &mdash; Teenage Years</div>' +
          '<p class="pv-paragraph">' + (escapeHtml(data.backstoryTeenage) || '<span class="pv-empty">Not provided.</span>') + '</p>' +
        '</div>' +

        '<div class="pv-card pv-card--wide">' +
          '<div class="pv-subtitle">Connections</div>' +
          connectionsHtml(data.connections) +
        '</div>' +

      '</div>'
    );
  }

  function previewStylesCss() {
    return (
      '*{margin:0;padding:0;box-sizing:border-box;}' +
      'body{background:#000;color:#fff;font-family:"Helvetica Neue",Arial,sans-serif;padding-bottom:4rem;}' +
      '.pv-topbar{display:flex;align-items:center;justify-content:space-between;padding:1.75rem 2.5rem;border-bottom:1px solid #222;}' +
      '.pv-topbar-left{display:flex;align-items:center;gap:0.75rem;}' +
      '.pv-back{background:transparent;border:1px solid #444;color:#ccc;padding:0.6rem 1.1rem;font-size:0.7rem;letter-spacing:0.15em;text-transform:uppercase;cursor:pointer;transition:border-color .25s,color .25s;}' +
      '.pv-back:hover{border-color:#fff;color:#fff;}' +
      '.pv-edit{background:transparent;border:1px solid #fff;color:#fff;padding:0.6rem 1.1rem;font-size:0.7rem;letter-spacing:0.15em;text-transform:uppercase;cursor:pointer;text-decoration:none;display:inline-block;transition:background .25s,color .25s;}' +
      '.pv-edit:hover{background:#fff;color:#000;}' +
      '.pv-eyebrow{font-size:0.7rem;letter-spacing:0.3em;color:#888;text-transform:uppercase;}' +
      '.pv-page{max-width:960px;margin:0 auto;padding:3rem 2rem 0;}' +
      '.pv-hero{text-align:center;padding-bottom:2.5rem;margin-bottom:2.5rem;border-bottom:1px solid #222;}' +
      '.pv-hero-avatar{width:110px;height:110px;margin:0 auto 1.25rem;border:1px solid #555;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#666;' +
        'box-shadow:0 0 18px rgba(255,255,255,0.12), inset 0 0 20px rgba(255,255,255,0.04);}' +
      '.pv-hero-avatar svg{width:45%;height:45%;}' +
      '.pv-name{font-size:clamp(1.8rem,4vw,2.75rem);font-weight:300;letter-spacing:0.12em;text-transform:uppercase;margin-bottom:0.75rem;}' +
      '.pv-quote{font-size:0.95rem;font-style:italic;color:#bbb;margin-bottom:1.25rem;}' +
      '.pv-badges{display:flex;flex-wrap:wrap;justify-content:center;gap:0.6rem;}' +
      '.pv-badge{border:1px solid #444;padding:0.4rem 0.9rem;font-size:0.7rem;letter-spacing:0.08em;text-transform:uppercase;color:#ddd;}' +
      '.pv-badge--on{border-color:#7a7;color:#bfb;}' +
      '.pv-badge--off{border-color:#a77;color:#fbb;}' +
      '.pv-grid{display:grid;grid-template-columns:1fr 1fr;gap:1.5rem;padding-bottom:3rem;}' +
      '.pv-card{border:1px solid #2a2a2a;background:#050505;padding:1.75rem;}' +
      '.pv-card--wide{grid-column:1 / -1;}' +
      '@media (max-width:680px){.pv-grid{grid-template-columns:1fr;}}' +
      '.pv-subtitle{font-size:0.7rem;letter-spacing:0.22em;color:#888;text-transform:uppercase;margin-bottom:1rem;}' +
      '.pv-paragraph{font-size:0.9rem;line-height:1.75;color:#ddd;white-space:pre-wrap;}' +
      '.pv-empty{color:#555;font-style:italic;font-size:0.85rem;}' +
      '.pv-list{list-style:none;}' +
      '.pv-list li{font-size:0.88rem;padding:0.5rem 0.75rem;margin-bottom:0.5rem;border-left:2px solid #444;background:#0a0a0a;}' +
      '.pv-list--pos li{border-left-color:#7a7;}' +
      '.pv-list--neg li{border-left-color:#a77;}' +
      '.pv-stats-grid{display:grid;grid-template-columns:1fr 1fr;gap:2rem;}' +
      '@media (max-width:680px){.pv-stats-grid{grid-template-columns:1fr;}}' +
      '.pv-stats-col{display:flex;flex-direction:column;gap:1.1rem;}' +
      '.pv-stat-top{display:flex;justify-content:space-between;font-size:0.78rem;margin-bottom:0.4rem;}' +
      '.pv-stat-label{color:#ccc;letter-spacing:0.05em;text-transform:uppercase;font-size:0.7rem;}' +
      '.pv-stat-value{color:#fff;font-weight:600;font-size:0.72rem;letter-spacing:0.05em;}' +
      '.pv-stat-bar{position:relative;height:6px;background:#1a1a1a;border:1px solid #333;}' +
      '.pv-stat-fill{position:absolute;top:0;left:0;bottom:0;background:#fff;}' +
      '.pv-stat-mid{position:absolute;top:-3px;bottom:-3px;left:50%;width:1px;background:#666;}' +
      '.pv-rating{margin-bottom:0.9rem;}' +
      '.pv-rating:last-of-type{margin-bottom:1rem;}' +
      '.pv-rating-top{display:flex;justify-content:space-between;font-size:0.72rem;color:#aaa;letter-spacing:0.05em;text-transform:uppercase;margin-bottom:0.3rem;}' +
      '.pv-rating-bar{height:5px;background:#1a1a1a;border:1px solid #333;}' +
      '.pv-rating-fill{height:100%;background:#fff;}' +
      '.pv-connections-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:1.25rem;}' +
      '.pv-connection-card{border:1px solid #2a2a2a;padding:1.25rem;text-align:center;background:#0a0a0a;}' +
      '.pv-connection-avatar{width:56px;height:56px;margin:0 auto 0.75rem;border:1px solid #444;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#666;}' +
      '.pv-connection-avatar svg{width:45%;height:45%;}' +
      '.pv-connection-name{font-size:0.85rem;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;margin-bottom:0.4rem;}' +
      '.pv-connection-quote{font-size:0.72rem;font-style:italic;color:#aaa;margin-bottom:0.6rem;}' +
      '.pv-connection-tags{display:flex;flex-wrap:wrap;justify-content:center;gap:0.4rem;margin-bottom:0.9rem;}' +
      '.pv-tag{border:1px solid #444;padding:0.2rem 0.55rem;font-size:0.62rem;letter-spacing:0.05em;text-transform:uppercase;color:#ccc;}' +
      '.pv-connection-desc{font-size:0.75rem;color:#ccc;line-height:1.6;text-align:left;margin-top:0.75rem;border-top:1px solid #222;padding-top:0.75rem;}'
    );
  }

  // Live, unsaved-draft preview (from the "Preview" button on the form).
  // Rendered into a throwaway Blob document — there's nothing saved yet
  // to link back to, so this has no Edit/Back navigation, just Close.
  function openLivePreview(data) {
    var doc =
      '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8" />' +
      '<meta name="viewport" content="width=device-width, initial-scale=1.0" />' +
      '<title>' + escapeHtml(fullName(data)) + ' — Preview</title>' +
      '<style>' + previewStylesCss() + '</style>' +
      '</head><body>' +
      '<div class="pv-topbar">' +
        '<div class="pv-topbar-left">' +
          '<button class="pv-back" onclick="window.close()">&larr; CLOSE</button>' +
        '</div>' +
        '<div class="pv-eyebrow">KINZOKU ACADEMY STUDENT &mdash; UNSAVED PREVIEW</div>' +
      '</div>' +
      '<div class="pv-page">' + profileBodyHtml(data) + '</div>' +
      '</body></html>';

    // Use a Blob URL + a real anchor click rather than window.open(),
    // since browsers are far more likely to block a script-opened
    // window than a genuine link navigation.
    var blob = new Blob([doc], { type: 'text/html' });
    var url = URL.createObjectURL(blob);

    var link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 60000);
  }

  // Saved-student profile — a real navigation to profile.html?id=..., not a
  // Blob document, so the Edit link on that page can navigate back to a
  // real file:// page (browsers block blob: pages from navigating to
  // file:// URLs, which is why this can't reuse the blob approach above).
  function openSavedProfile(id) {
    var link = document.createElement('a');
    link.href = 'profile.html?id=' + encodeURIComponent(id);
    link.target = '_blank';
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  /* ---------------- students.html — render the saved list ---------------- */

  function renderStudentGrid(container, list, refresh) {
    if (!list || list.length === 0) {
      container.innerHTML = '<p class="sp-empty-state">No students yet &mdash; click &ldquo;Add a Student&rdquo; to create one.</p>';
      return;
    }

    container.innerHTML = list.map(function (s) {
      return (
        '<div class="sp-student-card" data-id="' + s.id + '">' +
          '<button type="button" class="sp-student-remove" data-id="' + s.id + '" aria-label="Remove student">&times;</button>' +
          '<div class="sp-student-avatar">' + personIcon() + '</div>' +
          '<div class="sp-student-name">' + escapeHtml(fullName(s)) + '</div>' +
          (s.quote ? '<div class="sp-student-quote">&ldquo;' + escapeHtml(s.quote) + '&rdquo;</div>' : '') +
        '</div>'
      );
    }).join('');

    container.querySelectorAll('.sp-student-card').forEach(function (card) {
      card.addEventListener('click', function () {
        var id = card.getAttribute('data-id');
        openSavedProfile(id);
      });
    });

    container.querySelectorAll('.sp-student-remove').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var id = btn.getAttribute('data-id');
        var student = getStudents().filter(function (s) { return s.id === id; })[0];
        var name = student ? fullName(student) : 'this student';
        if (window.confirm('Remove ' + name + ' from the database? This cannot be undone.')) {
          deleteStudent(id);
          if (typeof refresh === 'function') {
            refresh();
          } else {
            renderStudentGrid(container, getStudents());
          }
        }
      });
    });
  }

  /* ---------------- page wiring ---------------- */

  // index.html — animated gradient bars background
  function renderGradientBars(container, opts) {
    opts = opts || {};
    var numBars = opts.numBars || 15;
    var gradientFrom = opts.gradientFrom || 'rgb(255, 60, 0)';
    var gradientTo = opts.gradientTo || 'transparent';
    var animationDuration = opts.animationDuration || 2;

    function calcHeight(index, total) {
      var position = index / (total - 1);
      var maxHeight = 100;
      var minHeight = 30;
      var center = 0.5;
      var distanceFromCenter = Math.abs(position - center);
      var heightPercentage = Math.pow(distanceFromCenter * 2, 1.2);
      return minHeight + (maxHeight - minHeight) * heightPercentage;
    }

    var frag = document.createDocumentFragment();
    for (var i = 0; i < numBars; i++) {
      var height = calcHeight(i, numBars);
      var scale = height / 100;
      var bar = document.createElement('div');
      bar.className = 'gb-bar';
      bar.style.background = 'linear-gradient(to top, ' + gradientFrom + ', ' + gradientTo + ')';
      bar.style.setProperty('--gb-scale', scale);
      bar.style.transform = 'scaleY(' + scale + ')';
      bar.style.animationDuration = animationDuration + 's';
      bar.style.animationDelay = (i * 0.1) + 's';
      frag.appendChild(bar);
    }
    container.appendChild(frag);
  }

  document.addEventListener('DOMContentLoaded', function () {

    var gbBars = document.getElementById('gb-bars');
    if (gbBars) {
      renderGradientBars(gbBars, {
        numBars: 15,
        gradientFrom: 'rgb(255, 0, 0)',
        gradientTo: 'transparent',
        animationDuration: 2
      });
    }

    var enterBtn = document.getElementById('sp-enter-btn');
    if (enterBtn) {
      enterBtn.addEventListener('click', function () {
        window.location.href = 'students.html';
      });
    }

    var addBtn = document.getElementById('sp-add-btn');
    if (addBtn) {
      addBtn.addEventListener('click', function () {
        window.location.href = 'add-student.html';
      });
    }

    var backLink = document.getElementById('sp-back-link');
    if (backLink) {
      backLink.addEventListener('click', function (e) {
        e.preventDefault();
        window.location.href = 'students.html';
      });
    }

    var connectionsList = document.getElementById('sp-connections-list');
    var addConnectionBtn = document.getElementById('sp-add-connection-btn');
    var connectionCounter = { count: 0 };

    if (addConnectionBtn && connectionsList) {
      addConnectionBtn.addEventListener('click', function () {
        connectionCounter.count += 1;
        var card = createConnectionCard(connectionCounter.count, {});
        connectionsList.appendChild(card);
      });
    }

    var form = document.getElementById('sp-student-form');
    var previewBtn = document.getElementById('sp-preview-btn');
    var editingStudent = null;

    if (form) {
      var editId = new URLSearchParams(window.location.search).get('edit');
      if (editId) {
        editingStudent = getStudents().filter(function (s) { return s.id === editId; })[0] || null;
      }

      if (editingStudent) {
        populateForm(form, connectionsList, editingStudent, connectionCounter);

        var pageTitleEl = document.querySelector('.sp-title--top');
        if (pageTitleEl) pageTitleEl.textContent = 'EDIT STUDENT';
        document.title = 'KNG DATABASE — Edit Student';

        var saveBtnEl = form.querySelector('button[type="submit"]');
        if (saveBtnEl) saveBtnEl.textContent = 'Save Changes';
      }
    }

    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var data = collectFormData(form, connectionsList);
        if (editingStudent) {
          data.id = editingStudent.id;
          data.createdAt = editingStudent.createdAt;
          updateStudent(data);
        } else {
          addStudent(data);
        }
        window.location.href = 'students.html';
      });
    }

    if (previewBtn && form) {
      previewBtn.addEventListener('click', function () {
        var data = collectFormData(form, connectionsList);
        if (editingStudent) {
          data.id = editingStudent.id;
        }
        openLivePreview(data);
      });
    }

    // profile.html — render a saved student's full profile from ?id=
    var profileContent = document.getElementById('pv-page-content');
    if (profileContent) {
      var style = document.createElement('style');
      style.textContent = previewStylesCss();
      document.head.appendChild(style);

      var profileId = new URLSearchParams(window.location.search).get('id');
      var student = profileId ? getStudents().filter(function (s) { return s.id === profileId; })[0] : null;

      var editLink = document.getElementById('pv-edit-link');

      if (student) {
        document.title = fullName(student) + ' — Profile';
        profileContent.innerHTML = profileBodyHtml(student);
        if (editLink) {
          editLink.href = 'add-student.html?edit=' + encodeURIComponent(student.id);
        }
      } else {
        profileContent.innerHTML =
          '<p class="pv-empty" style="text-align:center;padding:4rem 0;">' +
          'Student not found &mdash; it may have been removed. ' +
          '<a href="students.html" style="color:#fff;">Return to the database.</a>' +
          '</p>';
        if (editLink) editLink.style.display = 'none';
      }
    }

    var studentGrid = document.getElementById('sp-student-grid');
    if (studentGrid) {
      var searchInput = document.getElementById('sp-search');
      var searchBtn = document.getElementById('sp-search-btn');

      function applyFilter() {
        var term = ((searchInput && searchInput.value) || '').trim().toLowerCase();
        var list = getStudents();
        if (term) {
          list = list.filter(function (s) {
            return fullName(s).toLowerCase().indexOf(term) !== -1 ||
                   (s.aliases || '').toLowerCase().indexOf(term) !== -1;
          });
        }
        renderStudentGrid(studentGrid, list, applyFilter);
      }

      applyFilter();

      if (searchInput) {
        searchInput.addEventListener('input', applyFilter);
        searchInput.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') {
            e.preventDefault();
            applyFilter();
          }
        });
      }
      if (searchBtn) {
        searchBtn.addEventListener('click', applyFilter);
      }
    }

  });

})();