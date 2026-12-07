const components = (() => {
  const { DEFAULT_TEMPLATE, CURRENT_END, fieldRules, invalidFieldValue, hasDraftChanges } = cvModel;

  const htmlEntities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"]/g, character => htmlEntities[character]);
  }

  /* Iconos Lucide 0.468.0. Ver LICENSE-lucide.txt. */
  const iconShapes = {
    'moon': '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />',
    'sun': '<circle cx="12" cy="12" r="4" /><path d="M12 2v2" /><path d="M12 20v2" /><path d="m4.93 4.93 1.41 1.41" /><path d="m17.66 17.66 1.41 1.41" /><path d="M2 12h2" /><path d="M20 12h2" /><path d="m6.34 17.66-1.41 1.41" /><path d="m19.07 4.93-1.41 1.41" />',
    'chevron-down': '<path d="m6 9 6 6 6-6" />',
    'arrow-left': '<path d="m12 19-7-7 7-7" /><path d="M19 12H5" />',
    'arrow-down': '<path d="M12 5v14" /><path d="m19 12-7 7-7-7" />',
    'arrow-up': '<path d="m5 12 7-7 7 7" /><path d="M12 19V5" />',
    'undo-2': '<path d="M9 14 4 9l5-5" /><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11" />',
    'trash-2': '<path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /><line x1="10" x2="10" y1="11" y2="17" /><line x1="14" x2="14" y1="11" y2="17" />',
    'ellipsis-vertical': '<circle cx="12" cy="12" r="1" /><circle cx="12" cy="5" r="1" /><circle cx="12" cy="19" r="1" />',
    'pencil': '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" /><path d="m15 5 4 4" />',
    'copy': '<rect width="14" height="14" x="8" y="8" rx="2" ry="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />',
    'download': '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" x2="12" y1="15" y2="3" />',
    'upload': '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" x2="12" y1="3" y2="15" />',
    'x': '<path d="M18 6 6 18" /><path d="m6 6 12 12" />',
    'check': '<path d="M20 6 9 17l-5-5" />',
    'plus': '<path d="M5 12h14" /><path d="M12 5v14" />',
    'file-plus-2': '<path d="M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4" /><path d="M14 2v4a2 2 0 0 0 2 2h4" /><path d="M3 15h6" /><path d="M6 12v6" />',
    'file-up': '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4" /><path d="M12 12v6" /><path d="m15 15-3-3-3 3" />',
    'files': '<path d="M20 7h-3a2 2 0 0 1-2-2V2" /><path d="M9 18a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h7l4 4v10a2 2 0 0 1-2 2Z" /><path d="M3 7.6v12.8A1.6 1.6 0 0 0 4.6 22h9.8" />',
    'circle-alert': '<circle cx="12" cy="12" r="10" /><line x1="12" x2="12" y1="8" y2="12" /><line x1="12" x2="12.01" y1="16" y2="16" />',
    'triangle-alert': '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" /><path d="M12 9v4" /><path d="M12 17h.01" />',
    'rotate-ccw': '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" />',
    'circle-help': '<circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" /><path d="M12 17h.01" />',
    'file-text': '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4" /><path d="M10 9H8" /><path d="M16 13H8" /><path d="M16 17H8" />',
  };

  function renderIcon(name, extraClass = '') {
    return `<svg class="icon ${extraClass}" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${iconShapes[name]}</svg>`;
  }

  /* ---------------- piezas comunes ---------------- */
  function renderNavigation(logged, current) {
    const actions = logged ? `
      <nav class="nav-links" aria-label="Navegación principal">
        <ul>
          <li><button class="nav-link" data-go="P2"${current === 'crear' ? ' aria-current="page"' : ''}>Crear CV</button></li>
          <li><button class="nav-link" data-go="P5"${current === 'mis' ? ' aria-current="page"' : ''}>Mis CV</button></li>
          <li><button class="nav-link" data-act="miinfo">Mi información</button></li>
        </ul>
      </nav>
      <div class="avatar" role="img" aria-label="Mi perfil" title="Mi perfil"></div>
    ` : `
      <button class="btn sm" data-act="toLogin">Iniciar sesión</button>
      <button class="btn sm register-btn" data-act="toLogin">Registrarse</button>
    `;

    return `
      <header class="nav">
        <button type="button" class="wordmark" data-go="P1" aria-label="Uply, ir al inicio">Uply</button>
        <span class="spacer"></span>
        <button type="button" class="theme-switch" role="switch" data-theme-toggle aria-label="Modo oscuro" aria-checked="false">
          <span class="theme-switch-thumb" aria-hidden="true">${renderIcon('sun', 'theme-icon-sun')}${renderIcon('moon', 'theme-icon-moon')}</span>
        </button>
        ${actions}
      </header>
    `;
  }

  // `open` permite que un panel (la plantilla) tenga su propio estado, independiente de `openSection`.
  function renderAccordion(openSection, {
    key, title, detail, body, titleId, panelClass = 'acc-b', compact = false, open = openSection === key, titleEmpty = false,
  }) {
    const panelId = `acc-panel-${key}`;
    return `
      <section class="acc">
        <h2 class="acc-heading">
          <button class="acc-h${compact ? ' small' : ''}" data-open="${key}" aria-expanded="${open}" aria-controls="${panelId}">
            <span class="t${titleEmpty ? ' is-unnamed' : ''}"${titleId ? ` id="${titleId}"` : ''}>${title}</span>
            <small>${detail}</small>
            ${renderIcon('chevron-down', 'acc-chevron')}
          </button>
        </h2>
        ${open ? `<div id="${panelId}" class="${panelClass}">${body}</div>` : `<div id="${panelId}" hidden></div>`}
      </section>
    `;
  }

  // `spellcheck` activa el corrector ortográfico nativo del navegador en español. Por defecto queda
  // activo y se apaga en los datos con formato (reglas de validación, correo y enlaces).
  function renderField(id, label, value, {
    multiline = false, placeholder, titleIndex, titleTarget, rule, emailError, link = false, help, describedBy,
    disabled = false, spellcheck = !(rule || emailError !== undefined || link), autocomplete,
  } = {}) {
    // El correo muestra el error registrado al salir del campo.
    const email = emailError !== undefined;
    const invalid = email ? emailError : rule && invalidFieldValue(rule, value);
    const errorId = email ? 'email-error' : id + '-error';
    const helpId = help ? id + '-help' : '';
    const message = email ? 'El correo no tiene un formato válido (ej: nombre@mail.com)' : fieldRules[rule]?.message;
    const descriptions = [helpId, describedBy, invalid ? errorId : ''].filter(Boolean).join(' ');
    const attributes = [
      `id="${id}"`,
      `data-f="${id}"`,
      placeholder ? `placeholder="${escapeHtml(placeholder)}"` : '',
      titleIndex === undefined ? '' : `data-ctitle="${titleIndex}"`,
      titleTarget ? `data-title-target="${titleTarget}"` : '',
      rule ? `data-validate="${rule}" ${fieldRules[rule].attributes || ''}` : '',
      email ? 'type="email" data-email autocomplete="email"' : '',
      autocomplete ? `autocomplete="${autocomplete}"` : '',
      link ? 'inputmode="url" autocomplete="url"' : '',
      spellcheck ? 'spellcheck="true" lang="es"' : 'spellcheck="false" autocorrect="off"',
      disabled ? 'disabled' : '',
      invalid ? 'aria-invalid="true"' : '',
      descriptions ? `aria-describedby="${descriptions}"` : '',
    ].filter(Boolean).join(' ');

    const control = multiline
      ? `<textarea ${attributes}>${escapeHtml(value)}</textarea>`
      : `<input ${attributes} value="${escapeHtml(value)}">`;

    return `
      <div class="field${invalid ? ' err' : ''}">
        <label for="${id}">${label}</label>
        ${control}
        ${help ? `<p class="field-help" id="${helpId}">${help}</p>` : ''}
        ${message ? `<span class="errmsg" id="${errorId}"${invalid ? '' : ' hidden'}>${renderIcon('circle-alert')} ${message}</span>` : ''}
      </div>
    `;
  }

  function renderFilePicker(id, accept, label) {
    return `
      <label class="btn sm file-button">
        ${label}
        <input class="file-picker" type="file" id="${id}" accept="${accept}">
      </label>
    `;
  }

  function renderPreviewPanel(data, label, { live = false } = {}) {
    return `
      <figure class="preview-wrap${live ? '' : ' review-preview'}">
        <figcaption class="tag"${live ? ' id="tplTag"' : ''}>${label}</figcaption>
        <article class="${getPaperClass(data)}"${live ? ' id="preview"' : ''}>${renderCvDocument(data)}</article>
      </figure>
    `;
  }

  function renderRecordDetails(name, detail) {
    return `
      <div class="record-details">
        <h2 class="record-name">${escapeHtml(name)}</h2>
        <p class="record-meta">${detail}</p>
      </div>
    `;
  }

  function renderStateArt(name, variant = '') {
    return `<div class="state-art ${variant}" aria-hidden="true">${renderIcon(name, 'state-art-icon')}</div>`;
  }

  function renderDialog(inner, { describedBy } = {}) {
    const description = describedBy ? ` aria-describedby="${describedBy}"` : '';
    return `<div class="modal-back">
      <div class="modal" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="dialog-title"${description}>${inner}</div>
    </div>`;
  }

  function getPaperClass(data) {
    return 'paper tpl-' + (data.tpl || DEFAULT_TEMPLATE);
  }

  function renderPhoto(photo) {
    if (!photo || photo === 'ejemplo') return photo ? 'FOTO' : 'Sin foto';
    return `<img src="${escapeHtml(photo)}" alt="">`;
  }

  /* El documento se comparte entre la vista previa del editor y la revisión. */
  // En el PDF, el correo, el teléfono y los perfiles quedan como enlaces.
  function renderContactItem(kind, value) {
    const text = escapeHtml(value);
    if (kind === 'ubicacion') return text;
    let href;
    if (kind === 'correo') href = `mailto:${value}`;
    else if (kind === 'telefono') href = `tel:${value.replace(/[^\d+]/g, '')}`;
    else href = /^https?:\/\//i.test(value) ? value : `https://${value}`;
    return `<a href="${escapeHtml(href)}">${text}</a>`;
  }

  function renderCvIdentity(personal) {
    const contact = ['correo', 'telefono', 'ubicacion', 'linkedin', 'github', 'web']
      .filter(kind => personal[kind])
      .map(kind => renderContactItem(kind, personal[kind]))
      .join(' · ');
    const name = personal.nombre ? escapeHtml(personal.nombre) : '<span class="empty">Nombre completo</span>';
    const title = personal.titulo ? escapeHtml(personal.titulo) : '<span class="empty">Título profesional</span>';
    const photo = personal.foto ? `<div class="cv-photo">${renderPhoto(personal.foto)}</div>` : '';
    const summary = personal.resumen ? `<p class="cv-summary">${escapeHtml(personal.resumen)}</p>` : '';

    return `<header class="cv-head ${photo ? 'wp' : ''}">
      ${photo}<h2>${name}</h2>
      <p class="sub">${title}</p>
      <address class="ct">${contact || '<span class="empty">correo · teléfono · ubicación</span>'}</address>
    </header>
    ${summary}`;
  }

  function renderCvEntry(entry) {
    const endDate = entry.h === CURRENT_END ? 'Actualidad' : entry.h;
    const dates = [entry.d, endDate].filter(Boolean).map(escapeHtml).join(' – ');
    const detail = entry.t ? `<p>${escapeHtml(entry.t)}</p>` : '';
    return `<article class="cv-entry">
      <header class="ent"><h4>${escapeHtml(entry.a) || '—'}</h4><span>${dates}</span></header>
      <p class="org">${escapeHtml(entry.b)}</p>${detail}
    </article>`;
  }

  function renderCvEntries(data, section, title) {
    if (data.hidden[section]) return '';
    const entries = data[section].filter(entry => entry.on).map(renderCvEntry).join('');
    return `<section><h3>${title}</h3>${entries || '<p class="empty">Sin elementos</p>'}</section>`;
  }

  function renderCvSkills(data) {
    if (data.hidden.skills) return '';
    const skills = [
      ['Técnicas:', data.skills.tecnicas],
      ['Idiomas:', data.skills.idiomas],
      ['Certificaciones:', data.skills.certs],
    ];
    const groups = skills.filter(([, value]) => value)
      .map(([label, value]) => `<p><b>${label}</b> ${escapeHtml(value)}</p>`).join('');
    return `<section><h3>Habilidades</h3>${groups || '<p class="empty">Sin elementos</p>'}</section>`;
  }

  function renderCvCustomSection(section) {
    if (section.hidden) return '';
    const title = escapeHtml(section.title) || '<span class="empty">Sección sin nombre</span>';
    const fields = section.fields.filter(field => field.label || field.value).map(field => {
      const label = field.label ? `<b>${escapeHtml(field.label)}:</b> ` : '';
      return `<p class="cv-custom-field">${label}${escapeHtml(field.value)}</p>`;
    }).join('');
    return `<section><h3>${title}</h3>${fields || '<p class="empty">Sin campos</p>'}</section>`;
  }

  function renderCvDocument(data) {
    return renderCvIdentity(data.personal)
      + renderCvEntries(data, 'exp', 'Experiencia')
      + renderCvEntries(data, 'edu', 'Educación')
      + renderCvSkills(data)
      + renderCvEntries(data, 'proy', 'Proyectos')
      + (data.custom || []).map(renderCvCustomSection).join('');
  }

  function renderSaveStatus(state) {
    if (!state.logged) {
      return hasDraftChanges(state) ? 'Borrador' : 'Sin cambios';
    }
    if (state.editing == null && !hasDraftChanges(state)) return 'Sin cambios';
    if (state.save === 'saving') return `<span class="spinner-inline spinner" aria-hidden="true"></span> Guardando…`;
    if (state.save === 'local') return 'Guardado en este navegador';
    return `${renderIcon('check', 'status-success')} Guardado en Mis CV`;
  }

  function renderToast(message, action) {
    if (!message) return '';
    const actionButton = action ? `<button id="toastAction" data-act="${action[0]}">${action[1]}</button>` : '';
    return `<div class="toast"><span>${message}</span>${actionButton}</div>`;
  }

  return {
    escapeHtml, getPaperClass, renderAccordion, renderCvDocument, renderDialog, renderField, renderFilePicker,
    renderIcon, renderNavigation, renderPhoto, renderPreviewPanel, renderRecordDetails, renderSaveStatus,
    renderStateArt, renderToast,
  };
})();
