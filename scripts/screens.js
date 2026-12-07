const screens = (() => {
  const {
    DEFAULT_TEMPLATE, TRASH_RETENTION_DAYS, CURRENT_END, UNNAMED_LABEL,
    templates, sections, entryLabels, currentLabels, getTemplateName,
  } = cvModel;
  const {
    escapeHtml, renderAccordion, renderDialog, renderField, renderFilePicker, renderIcon,
    renderNavigation, renderPhoto, renderPreviewPanel, renderRecordDetails, renderSaveStatus, renderStateArt,
  } = components;

  // Los identificadores de pantalla son los mismos que usa el historial del prototipo.
  const renderers = {};
  renderers.P1 = state => `${renderNavigation(state.logged)}
    <main class="home-editorial">
      <div class="home-copy">
        <span class="home-eyebrow">Creador de CV online</span>
        <h1 id="home-title">Armá un CV distinto para cada postulación, sin empezar de cero.</h1>
        <p class="home-description">Creá, adaptá y exportá CVs profesionales en minutos, con plantillas modernas y preparadas para sistemas de selección.</p>
        <button class="btn pri home-cta" data-go="P2">Crear mi CV</button>
        <ul class="home-benefits">
          <li><span class="home-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m13 2-9 12h7l-1 8 10-12h-7l1-8Z"/></svg></span>Adaptá tu CV a cada oportunidad en minutos.</li>
          <li><span class="home-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m12 3 10 6-10 6L2 9l10-6ZM2 13l10 6 10-6M2 17l10 6 10-6"/></svg></span>Plantillas profesionales y modernas.</li>
          <li><span class="home-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/></svg></span>Exportá en PDF, listo para postular.</li>
        </ul>
        <p class="home-helper">No hace falta registrarse para probar.</p>
      </div>
      <div class="home-art" aria-hidden="true">
        <img src="assets/uply-hero.svg" alt="" width="650" height="610" fetchpriority="high">
      </div>
    </main>`;

  renderers.P2 = (state, dialog = '') => `${renderNavigation(state.logged, 'crear')}
   <main class="page-section choice-section">
    <header class="choice-intro">
     <h1>¿Cómo querés empezar?</h1>
     <p class="section-intro">Después vas a poder editar todo igual.</p>
    </header>
    <div class="choice-grid">
     ${renderMethodCard('Desde cero', 'Completá tus datos sección por sección, con ayudas en cada campo.', 'cero', 'Crear desde cero', 'file-plus-2')}
     ${renderMethodCard('Importar un CV', 'Subí tu CV actual (PDF o Word) y cargamos los datos por vos.', 'exist', 'Importar CV', 'file-up')}
    </div>
   </main>
   ${dialog}`;
  function renderMethodCard(title, description, method, action, illustration) {
    return `<article class="choice-card${method === 'exist' ? ' import-choice' : ''}">
      <span class="choice-icon" aria-hidden="true">${renderIcon(illustration)}</span>
      <h2>${title}</h2>
      <p class="choice-description">${description}</p>
      <div class="card-actions"><button class="btn" data-act="start-${method}">${action}</button></div>
    </article>`;
  }


  function renderDiscardDialog() {
    return renderDialog(`
      <h2 id="dialog-title">¿Querés guardar este CV?</h2>
      <p class="dialog-copy">Iniciá sesión para guardarlo en Mis CV. Si salís sin iniciar sesión, los cambios no se conservan.</p>
      <div class="actions actions-end">
        <button class="btn danger-btn" data-act="draftDiscard">Salir sin guardar</button>
        <button class="btn" data-act="draftStay">Seguir editando</button>
        <button class="btn pri" data-act="draftLogin">Iniciar sesión y guardar</button>
      </div>
    `);
  }
  renderers.S1 = state => renderers.P2(state, renderDialog(`<button class="close" aria-label="Cerrar" data-go="P2" title="Cerrar">${renderIcon('x')}</button><h2 id="dialog-title">Subí tu CV</h2>
    <div class="drop" id="drop"><div class="upload-icon">${renderIcon('upload')}</div>Soltalo acá<br>o<br>
     ${renderFilePicker('file', '.pdf,.doc,.docx', 'Seleccionar archivo')}</div>
    <p class="helper">PDF o DOCX · hasta 5 MB</p>
    <div class="upload-actions"><button class="caption link" data-act="sample">Usar archivo de ejemplo</button></div>`));
  renderers.S2 = state => renderers.P2(state, renderDialog(`<h2 id="dialog-title">Subí tu CV</h2>
    <div class="center-text"><div class="spinner" aria-hidden="true"></div>
    <div class="caption mono">${escapeHtml(state.fileName)}</div>
    <div class="progress-label" id="stepTxt">Subiendo tu CV…</div>
    <div class="bar" role="progressbar" aria-labelledby="stepTxt"><div id="prog"></div></div>
    <p class="helper">Esto tarda unos segundos.</p></div>`));
  renderers.S3 = state => renderers.P2(state, renderDialog(`<button class="close" aria-label="Cerrar" data-go="P2" title="Cerrar">${renderIcon('x')}</button><h2 id="dialog-title" class="with-icon">${renderIcon('triangle-alert', 'dialog-icon')} No pudimos leer tu CV</h2>
    <p class="dialog-copy">El archivo <span class="mono">${escapeHtml(state.fileName)}</span> parece ser una imagen escaneada, así que no encontramos texto para extraer.</p>
    <p class="dialog-detail">Probá con un PDF exportado desde Word o Google Docs.</p>
    <div class="actions actions-end"><button class="btn" data-act="manual">Cargar mis datos a mano</button><button class="btn pri" data-go="S1">Reintentar</button></div>`));

  /* Paneles del editor */
  function renderTemplatePicker(state) {
    const currentTemplate = state.data.tpl || DEFAULT_TEMPLATE;
    const cards = templates.map(([id, name, description]) => {
      const selected = id === currentTemplate;
      const selectedLabel = selected ? `<span class="with-icon">${renderIcon('check')} En uso</span>` : '';
      return `<button class="tpl-card" data-tpl="${id}" aria-pressed="${selected}">
        <div class="tn"><span>${name}</span>${selectedLabel}</div>
        <div class="tpl-thumb ${id}">
          <div class="hd"></div>
          <span class="thumbnail-subtitle"></span>
          <div class="rl"></div>
          <span></span><span class="line-long"></span>
          <div class="rl"></div>
          <span></span><span class="line-medium"></span>
        </div>
        <div class="template-description">${description}</div>
      </button>`;
    }).join('');
    // La plantilla abre y cierra por su cuenta, así queda visible junto a «Datos personales».
    return renderAccordion(state.open, {
      key: 'tpl', title: 'Plantilla', detail: getTemplateName(currentTemplate),
      body: cards, panelClass: 'tpl-list', compact: true, open: state.tplOpen,
    });
  }

  function renderCustomField(field, index, sectionIndex, fieldCount) {
    const path = `${sectionIndex}.${index}`;
    return `<div class="cfield" role="group" aria-label="Campo ${index + 1}">
      <div>
        ${renderField(`custom.${sectionIndex}.fields.${index}.label`, 'Nombre del campo', field.label, { placeholder: 'ej: Organización' })}
        ${renderField(`custom.${sectionIndex}.fields.${index}.value`, 'Contenido', field.value, { multiline: true, placeholder: 'ej: Cruz Roja · 2023' })}
      </div>
      <div class="btns">
        <button class="ic" data-mvf="${path}.-1" aria-label="Subir campo" title="Subir campo" ${index ? '' : 'disabled'}>${renderIcon('arrow-up')}</button>
        <button class="ic" data-mvf="${path}.1" aria-label="Bajar campo" title="Bajar campo" ${index < fieldCount - 1 ? '' : 'disabled'}>${renderIcon('arrow-down')}</button>
        <button class="ic" data-delf="${path}" aria-label="Eliminar campo" title="Eliminar campo">${renderIcon('trash-2')}</button>
      </div>
    </div>`;
  }

  function renderCustomSection(state, section, index) {
    const key = 'c' + section.id;
    const fieldCount = section.fields.length;
    const count = `${fieldCount} campo${fieldCount === 1 ? '' : 's'}`;
    const detail = section.hidden ? 'sección oculta' : count;
    let body = '';

    if (state.open === key) {
      const fields = section.fields.map((field, fieldIndex) => (
        renderCustomField(field, fieldIndex, index, fieldCount)
      )).join('');
      body = `${renderField(`custom.${index}.title`, 'Nombre de la sección *', section.title, {
        placeholder: 'ej: Voluntariado, Publicaciones, Premios', titleIndex: index,
        help: 'Es el título que aparece en tu CV, por ejemplo «Voluntariado».',
      })}
      <label class="checkbox-row"><input type="checkbox" data-chide="${index}" ${section.hidden ? 'checked' : ''}> Ocultar esta sección en el CV</label>
      <div class="field-group-label">CAMPOS</div>
      ${fields || '<p class="hint">Agregá los campos que necesites: cada uno tiene un nombre y un contenido.</p>'}
      <div class="actions actions-between">
        <button class="btn sm with-icon" data-addf="${index}">${renderIcon('plus')} Añadir campo</button>
        <button class="caption link" data-delsec="${index}">Eliminar sección</button>
      </div>`;
    }

    return renderAccordion(state.open, {
      key, title: escapeHtml(section.title) || UNNAMED_LABEL, detail: `${detail} · personalizada`,
      body, titleId: `ct${index}`, titleEmpty: !section.title,
    });
  }
  renderers.P3 = state => `${renderNavigation(state.logged, 'crear')}
   <main class="editor-page">
   <header class="edhead">
    <h1 class="sr-only">Editá tu CV</h1>
    <button class="btn sm ghost with-icon" data-act="home">${renderIcon('arrow-left')} Volver</button>
    <label class="version-name"><span class="sr-only">Nombre de esta versión</span><input id="cvName" value="${escapeHtml(state.cvName)}" placeholder="Nombre de esta versión" title="Nombre de esta versión" spellcheck="true" lang="es"></label>
    <div class="editor-actions">
     <span class="saveind" id="saveInd">${renderSaveStatus(state)}</span>
     ${state.logged ? '' : '<button class="link save-account" data-act="toLogin">Guardar en tu cuenta</button>'}
     <button class="btn sm with-icon" data-act="undo" ${state.undo.length?'':'disabled'} id="undoBtn">${renderIcon('undo-2')} Deshacer</button>
     <button class="btn sm pri with-icon" data-go="P4">${renderIcon('download')} Descargar PDF</button>
    </div>
   </header>
   ${state.fromImport?`<p class="import-hint hint">Cargamos los datos de tu CV. Revisalos: algunos campos pueden haber quedado incompletos.</p>`:''}
   <div class="editor">
    <div class="sidecol" role="region" aria-label="Secciones del CV">${renderTemplatePicker(state)}${sections.map(([k,t])=>renderEditorSection(state, k, t)).join('')}${(state.data.custom||[]).map((section, index) => renderCustomSection(state, section, index)).join('')}
     <button class="add-sec with-icon" data-addsec="1">${renderIcon('plus')} Añadir sección</button></div>
    ${renderPreviewPanel(state.data, `Vista previa · ${getTemplateName(state.data.tpl)}`, { live: true })}
   </div>
   </main>`;
  function renderEditorSection(state, k, t){
    const open=state.open===k, d=state.data;
    let count='';
    if(Array.isArray(d[k])) count=`${d[k].filter(i=>i.on).length}/${d[k].length} incluidas`;
    if(k!=='personal' && d.hidden[k]) count='sección oculta';
    let body='';
    if(open){
      if(k==='personal'){
        const textFields=[['nombre','Nombre completo','name'],['titulo','Título profesional','organization-title']];
        const linkFields=[['web','Sitio web','www.tusitio.com'],['linkedin','LinkedIn','linkedin.com/in/tu-usuario'],['github','GitHub','github.com/tu-usuario']];
        const foto = d.personal.foto;
        body=`<div class="field"><label for="photoFile">Foto (opcional)</label></div>
          <div class="photo-row"><div class="photo-box ${foto?'has':''}">${renderPhoto(foto)}</div>
           <div class="photo-actions">
            ${renderFilePicker('photoFile', 'image/*', foto ? 'Cambiar foto' : 'Subir foto')}
            ${foto?'<button class="caption link" data-act="photoDel">Quitar foto</button>':'<button class="caption link" data-act="photoSample">Usar foto de ejemplo</button>'}</div></div>
          <p class="hint">JPG o PNG, cuadrada. Es opcional: muchas ofertas y filtros ATS prefieren CVs sin foto.</p>`+
          // renderField decide el corrector ortográfico nativo: activo en texto libre, apagado en correo, teléfono y enlaces.
          textFields.map(([n,l,ac])=>renderField(`personal.${n}`, l, d.personal[n], { autocomplete: ac })).join('')+
          renderField('personal.correo', 'Correo electrónico', d.personal.correo, { emailError: state.emailErr })+
          renderField('personal.telefono', 'Teléfono', d.personal.telefono, { rule: 'phone' })+
          renderField('personal.ubicacion', 'Ubicación', d.personal.ubicacion, { autocomplete: 'address-level2' })+
          `<div class="link-group" role="group" aria-label="Enlaces">
            ${linkFields.map(([n,l,example])=>renderField(`personal.${n}`, l, d.personal[n], { link: true, placeholder: example, describedBy: 'links-help' })).join('')}
            <p class="field-help" id="links-help">Opcionales. Pegá el enlace de tu perfil tal como aparece en el navegador.</p>
          </div>`+
          `${renderField(`personal.resumen`, "Resumen profesional", d.personal.resumen, { multiline: true })}
           <p class="hint">Ayuda: 2–3 líneas con tu perfil y lo que buscás. Este dato casi no cambia entre versiones.</p>`;
      } else if(k==='skills'){
        body=renderSectionVisibility(state, k)+[['tecnicas','Habilidades técnicas'],['idiomas','Idiomas'],['certs','Certificaciones y licencias']].map(([name, label]) => renderField(`skills.${name}`, label, d.skills[name])).join('')+
          `<p class="hint">Separá con comas. Priorizá las que pide la oferta.</p>`;
      } else {
        body=renderSectionVisibility(state, k)+(d[k].length?'':`<p class="hint">Todavía no agregaste ninguna. Podés agregar varias y elegir cuáles incluir en cada versión.</p>`)+
        d[k].map((it,i)=>renderEntryCard(state, k, it, i, d[k].length)).join('')+
        `<div class="actions"><button class="btn sm with-icon" data-add="${k}">${renderIcon('plus')} Añadir ${t.toLowerCase()==='experiencia'?'experiencia':t.toLowerCase()==='educación'?'educación':'proyecto'}</button>
         ${d[k].length>1?`<button class="caption link" data-sort="${k}">Ordenar por fecha</button>`:''}</div>`;
      }
    }
    return renderAccordion(state.open, { key: k, title: t, detail: count, body });
  }
  // Resumen de la tarjeta cerrada: cargo y fechas, para distinguir entradas parecidas.
  function renderEntryDetail(it){
    const end = it.h===CURRENT_END ? 'Actualidad' : it.h;
    const dates = [it.d, end].filter(Boolean).join(' – ');
    return [it.b, dates].filter(Boolean).map(escapeHtml).join(' · ');
  }

  // Cada tarjeta se abre y cierra por su cuenta. El nombre sale del primer campo; cerrada muestra
  // solo nombre, resumen e «Incluir en el CV», y abierta suma los campos, subir, bajar y eliminar.
  function renderEntryCard(state, k, it, i, count){
    const L=entryLabels[k];
    const nameId=`item-${k}-${i}`;
    const helpId=`help-${k}-${i}`;
    const bodyId=`item-body-${k}-${i}`;
    const open=Boolean(state.openItems[it.id]);
    const detail=open ? '' : renderEntryDetail(it);
    const current=it.h===CURRENT_END;
    const tools = open ? `<span class="item-tools">
         <button class="ic" data-mv="${k}.${i}.-1" aria-label="Subir elemento" title="Subir elemento" ${i?'':'disabled'}>${renderIcon('arrow-up')}</button>
         <button class="ic" data-mv="${k}.${i}.1" aria-label="Bajar elemento" title="Bajar elemento" ${i<count-1?'':'disabled'}>${renderIcon('arrow-down')}</button>
         <button class="ic" data-del="${k}.${i}" aria-label="Eliminar elemento" title="Eliminar elemento">${renderIcon('trash-2')}</button>
        </span>` : '';
    let body = `<div id="${bodyId}" hidden></div>`;
    if (open) {
      const endField = current
        ? renderField(`${k}.${i}.h`, 'Finalización', 'Actualidad', { disabled: true, spellcheck: false })
        : renderField(`${k}.${i}.h`, 'Finalización', it.h, { placeholder: 'aaaa o mm/aaaa', rule: 'endDate' });
      body = `<div id="${bodyId}" class="item-body">
      ${renderField(`${k}.${i}.a`, L[0], it.a, { titleTarget: nameId })}
      ${renderField(`${k}.${i}.b`, L[1], it.b)}
      <div class="row2">${renderField(`${k}.${i}.d`, 'Inicio', it.d, { placeholder: 'aaaa o mm/aaaa', rule: 'startDate' })}
       <div class="end-date">${endField}
        <label class="checkbox-row current-row"><input type="checkbox" id="cur-${k}-${i}" data-current="${k}.${i}" ${current?'checked':''}> ${currentLabels[k]}</label>
       </div></div>
      ${renderField(`${k}.${i}.t`, L[2], it.t, { multiline: true })}</div>`;
    }
    // La zona del nombre abre la tarjeta con el mouse; con teclado se usa el botón del chevron.
    return `<div class="item ${it.on?'':'off'} ${open?'is-open':'is-closed'}" role="group" aria-labelledby="${nameId}">
      <div class="item-h">
       <div class="item-summary" data-item="${k}.${i}">
        <div class="item-title">
         <span class="item-name${it.a?'':' is-unnamed'}" id="${nameId}">${escapeHtml(it.a)||UNNAMED_LABEL}</span>
         <span class="help-anchor">
          <button type="button" class="help-btn" data-help="${helpId}" aria-label="¿Qué es este nombre?" aria-expanded="false" aria-controls="${helpId}" title="¿Qué es este nombre?">${renderIcon('circle-help')}</button>
          <span class="help-pop" id="${helpId}" hidden>Es el nombre de la tarjeta. Se toma del primer campo (por ejemplo, la empresa) y sirve para que la reconozcas en la lista.</span>
         </span>
        </div>
        ${detail ? `<span class="item-detail">${detail}</span>` : ''}
       </div>
       <div class="item-controls">
        <label class="item-include" title="Incluir en el CV"><input type="checkbox" id="tog-${k}-${i}" data-tog="${k}.${i}" ${it.on?'checked':''} aria-label="Incluir en el CV"><span class="item-include-text">Incluir en el CV</span></label>
        ${tools}
        <button type="button" class="ic item-chevron-btn" id="itog-${k}-${i}" data-item="${k}.${i}" aria-expanded="${open}" aria-controls="${bodyId}" aria-labelledby="itog-${k}-${i}-label ${nameId}"><span class="sr-only" id="itog-${k}-${i}-label">Datos de</span>${renderIcon('chevron-down', 'acc-chevron')}</button>
       </div>
      </div>
      ${body}</div>`;
  }
  function renderSectionVisibility(state, k){
    return `<label class="checkbox-row"><input type="checkbox" data-hide="${k}" ${state.data.hidden[k]?'checked':''}> Ocultar esta sección en el CV</label>`
  }

  const PRINT_NOTE = 'Se va a abrir la ventana de impresión de tu navegador: elegí «Guardar como PDF» como destino.';

  // Resumen de solo lectura: las secciones incluidas como texto y las ocultas en una sola línea.
  function renderReviewSummary(d) {
    const included = [];
    const hidden = [];
    sections.slice(1).forEach(([k, t]) => {
      if (d.hidden[k]) {
        hidden.push(t);
      } else if (k === 'skills') {
        included.push(t);
      } else {
        const total = d[k].length;
        const count = total ? `${d[k].filter(i => i.on).length} de ${total} incluida${total === 1 ? '' : 's'}` : 'sin elementos';
        included.push(`${t} <span class="muted">· ${count}</span>`);
      }
    });
    (d.custom || []).forEach(c => {
      const name = escapeHtml(c.title) || UNNAMED_LABEL;
      (c.hidden ? hidden : included).push(name);
    });
    const rows = included.length
      ? `<ul class="section-summary" aria-labelledby="summary-title">${included.map(row => `<li>${row}</li>`).join('')}</ul>`
      : '<p class="section-summary-empty">Solo tus datos personales.</p>';
    const excluded = hidden.length
      ? `<p class="summary-hidden">No se incluyen en el PDF: ${hidden.join(', ')}</p>`
      : '';
    return `<h2 id="summary-title">Qué incluye tu CV</h2>${rows}${excluded}`;
  }

  // Sin sesión, «Descargar PDF» abre esta elección con dos opciones de igual peso.
  function renderExportDialog() {
    return renderDialog(`<button class="close" aria-label="Cerrar" data-act="exportClose" title="Cerrar">${renderIcon('x')}</button>
      <h2 id="dialog-title">Tu CV está listo</h2>
      <p class="dialog-copy" id="dialog-desc">Si lo guardás en tu cuenta, vas a tener todas tus versiones en un solo lugar y podés editarlas cuando quieras. Si preferís no guardarlo, se descarga igual: no perdés nada de lo que cargaste.</p>
      <div class="dialog-choice">
        <button class="btn" data-act="noSave">Descargar sin guardar</button>
        <button class="btn" data-act="exportLogin">Guardar en mi cuenta</button>
      </div>
      <p class="print-note">${PRINT_NOTE}</p>`, { describedBy: 'dialog-desc' });
  }

  renderers.P4 = state => {
    const d=state.data;
    return `${renderNavigation(state.logged, 'crear')}
   <main class="review">
    <form class="review-form" novalidate>
     <h1>Revisar y exportar</h1>
     <div class="field ${state.exportErr?'err':''}"><label for="expName">Nombre de esta versión *</label><input id="expName" spellcheck="true" lang="es" ${state.exportErr?'aria-invalid="true" aria-describedby="export-error"':''} value="${escapeHtml(state.cvName)}" placeholder="ej: CV – Backend Empresa X">
      ${state.exportErr ? `<span class="errmsg" id="export-error">${renderIcon('circle-alert')} Poné un nombre para identificar esta versión en Mis CV</span>` : ''}</div>
     <div class="field"><label for="tplSel">Plantilla</label><select id="tplSel">${templates.map(([k,n])=>`<option value="${k}" ${k===(d.tpl||'harvard')?'selected':''}>${n}</option>`).join('')}</select></div>
     ${renderReviewSummary(d)}
     <ul class="hint feature-list"><li class="with-icon">${renderIcon('check')} Texto seleccionable compatible con filtros ATS</li><li class="with-icon">${renderIcon('check')} Correo y enlaces clickeables en el PDF</li></ul>
     ${state.logged?'':'<p class="review-note">Podés descargarlo sin crear cuenta. Si querés guardarlo en Mis CVs, vas a poder iniciar sesión.</p>'}
     <div class="actions"><button type="button" class="btn with-icon" data-go="P3">${renderIcon('arrow-left')} Volver a editar</button><button type="submit" class="btn pri with-icon" data-act="export" aria-describedby="print-note">${renderIcon('download')} Descargar PDF</button></div>
     <p class="print-note" id="print-note">${PRINT_NOTE}</p>
    </form>
    ${renderPreviewPanel(state.data, 'Así se va a ver tu PDF')}
   </main>
   ${state.exportDialog ? renderExportDialog() : ''}`
  };

  function renderLoginField(id, label, value, error, attributes) {
    const errorId = `${id}-error`;
    return `<div class="field${error ? ' err' : ''}"><label for="${id}">${label}</label>
      <input id="${id}" value="${escapeHtml(value)}" ${attributes} spellcheck="false" autocorrect="off" autocapitalize="off"${error ? ` aria-invalid="true" aria-describedby="${errorId}"` : ''}>
      <span class="errmsg" id="${errorId}"${error ? '' : ' hidden'}>${renderIcon('circle-alert')} <span class="errmsg-text">${error}</span></span></div>`;
  }

  renderers.S5 = state => {
    const intro = state.pendingExport
      ? 'Tu CV sigue acá. Al iniciar sesión se guarda en Mis CVs y se descarga.'
      : state.loginSavesDraft
        ? 'Así guardamos <b>'+escapeHtml(state.cvName)+'</b> en Mis CV y podés editarlo desde cualquier dispositivo.'
        : state.loginReturn ? 'Después seguís con tu CV donde lo dejaste.' : 'Accedé a tus versiones guardadas.';
    const { mail: mailError, pass: passError } = state.loginErrs;
    return `${renderNavigation(state.logged)}
   <main class="center-panel">
    <form class="login-card" novalidate>
     <h1>Iniciá sesión para guardar</h1>
     <p class="login-intro">${intro}</p>
     ${renderLoginField('lgMail', 'Correo electrónico', state.loginForm.mail, mailError, 'type="email" autocomplete="email" placeholder="nombre@mail.com"')}
     ${renderLoginField('lgPass', 'Contraseña', state.loginForm.pass, passError, 'type="password" autocomplete="current-password"')}
     <button type="submit" class="login-submit btn pri" data-act="login">Iniciar sesión</button>
     ${state.pendingExport?'<button type="button" class="login-secondary btn" data-act="noSave">Descargar sin guardar</button><hr class="login-divider">':''}
     <p class="login-actions">¿No tenés cuenta? <button type="button" class="link" data-act="login">Registrarse</button></p>
    </form></main>`;
  };

  function renderTrashButton(state) {
    return `<button class="btn with-icon" data-go="S9">${renderIcon('trash-2')} Papelera${state.trash.length?` (${state.trash.length})`:''}</button>`;
  }

  renderers.P5 = state => {
    if(!state.cvs.length) return renderers.S7(state);
    const del=state.confirmDel!=null?state.cvs[state.confirmDel]:null;
    return `${renderNavigation(state.logged, 'mis')}
   <main class="page-section">
    <header class="collection-heading"><h1>Mis CV</h1>${renderTrashButton(state)}<button class="btn pri with-icon" data-go="P2">${renderIcon('plus')} Crear nuevo CV</button></header>
    <ul class="cv-grid" role="list">
     ${state.cvs.map((c,i)=>`<li class="cvcard">
       <button class="ph cv-thumbnail" data-edit="${i}" aria-label="Abrir ${escapeHtml(c.name)} en el editor"><span class="lines" aria-hidden="true"><span class="thumbnail-title"></span><span></span><span></span><span class="line-medium"></span><span></span><span></span></span></button>
       <div class="cv-card-info">
        ${renderRecordDetails(c.name, 'Editado hoy')}
        <div class="menu-anchor"><button class="kebab" data-menu="${i}" aria-expanded="${state.menu===i}" title="Más opciones" aria-label="Más opciones">${renderIcon('ellipsis-vertical')}</button>
         ${state.menu===i?`<div class="menu" data-inmenu="1">
          <button class="with-icon" data-edit="${i}">${renderIcon('pencil')} Editar</button>
          <button class="with-icon" data-dup="${i}">${renderIcon('copy')} Duplicar para otra postulación</button>
          <button class="with-icon" data-dl="${i}">${renderIcon('download')} Descargar PDF</button><hr>
          <button class="danger with-icon" data-askdel="${i}">${renderIcon('trash-2')} Eliminar</button></div>`:''}</div>
       </div></li>`).join('')}
    </ul></main>
    ${del?renderDialog(`<button class="close" aria-label="Cerrar" data-act="delNo" title="Cerrar">${renderIcon('x')}</button><h2 id="dialog-title" class="with-icon">${renderIcon('circle-alert', 'dialog-icon')} ¿Eliminar este CV?</h2>
     <p class="dialog-copy">Vas a eliminar <b class="mono">${escapeHtml(del.name)}</b>.</p>
     <p class="dialog-detail">Se mueve a la <b>Papelera</b> y lo podés recuperar durante <b>30 días</b>. Después se borra definitivamente.</p>
     <div class="actions actions-end"><button class="btn" data-act="delNo">Cancelar</button><button class="btn danger-btn" data-act="delYes">Eliminar</button></div>`):''}`
  };
  renderers.S9 = state => {
    const pur=state.confirmPurge!=null?state.trash[state.confirmPurge]:null;
    return `${renderNavigation(state.logged, 'mis')}
   <main class="page-section">
    <button class="back-link btn sm ghost with-icon" data-go="P5">${renderIcon('arrow-left')} Volver a Mis CV</button>
    <h1>Papelera</h1>
    <p class="trash-hint hint">Los CVs eliminados se guardan acá durante 30 días. Pasado ese plazo se borran definitivamente.</p>
    ${state.trash.length?`<ul class="trash-list" role="list">${state.trash.map((c,i)=>`<li class="trash-row"><span class="record-icon" aria-hidden="true">${renderIcon('file-text')}</span>
      ${renderRecordDetails(c.name, `Eliminado ${c.days===30?'hoy':'hace '+(30-c.days)+' días'} · se borra en ${c.days} días`)}
      <button class="btn sm pri with-icon" data-restore="${i}">${renderIcon('rotate-ccw')} Restaurar</button><button class="btn sm ghost danger-btn" data-purge="${i}">Eliminar definitivamente</button></li>`).join('')}</ul>`
     :`<div class="trash-empty">${renderStateArt('trash-2', 'state-art-trash')}<p>La papelera está vacía.</p></div>`}
   </main>
   ${pur?renderDialog(`<button class="close" aria-label="Cerrar" data-act="purgeNo" title="Cerrar">${renderIcon('x')}</button><h2 id="dialog-title" class="with-icon">${renderIcon('triangle-alert', 'dialog-icon')} ¿Eliminar definitivamente?</h2>
     <p class="dialog-detail"><b class="mono">${escapeHtml(pur.name)}</b> se va a borrar para siempre. <b>Esta acción no se puede deshacer.</b></p>
     <div class="actions actions-end"><button class="btn" data-act="purgeNo">Cancelar</button><button class="btn danger-btn" data-act="purgeYes">Eliminar definitivamente</button></div>`):''}`
  };
  renderers.S7 = state => `${renderNavigation(state.logged, 'mis')}
   <main class="center-panel empty-state">
    ${renderStateArt('files')}
    <h1>Todavía no tenés CVs guardados</h1>
    <p class="empty-state-copy">Creá tu primer CV y guardá una versión distinta para cada postulación.</p>
    <button class="btn pri" data-go="P2">Crear mi primer CV</button>
    ${state.trash.length?`<button class="empty-state-link link" data-go="S9">Ver Papelera (${state.trash.length})</button>`:''}</main>`;

  function renderScreen(state) {
    return renderers[state.screen](state);
  }

  return { renderScreen, renderDiscardDialog };
})();
