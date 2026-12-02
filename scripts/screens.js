const screens = (() => {
  const { DEFAULT_TEMPLATE, TRASH_RETENTION_DAYS, templates, sections, entryLabels, getTemplateName } = cvModel;
  const {
    escapeHtml, renderAccordion, renderDialog, renderField, renderFilePicker, renderIcon,
    renderNavigation, renderPhoto, renderPreviewPanel, renderRecordDetails, renderSaveStatus, renderStateArt,
  } = components;

  // Los identificadores de pantalla son los mismos que usa el historial del prototipo.
  const renderers = {};
  renderers.P1 = state => `${renderNavigation(state.logged)}
    <section class="home-editorial" aria-labelledby="home-title">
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
    </section>`;

  renderers.P2 = (state, dialog = '') => `${renderNavigation(state.logged, 'crear')}
   <div class="page-section choice-section">
    <div class="choice-intro">
     <h1>¿Cómo querés empezar?</h1>
     <p class="section-intro">Después vas a poder editar todo igual.</p>
    </div>
    <div class="choice-grid">
     ${renderMethodCard('Desde cero', 'Completá tus datos sección por sección, con ayudas en cada campo.', 'cero', 'Crear desde cero', 'file-plus-2')}
     ${renderMethodCard('Importar un CV', 'Subí tu CV actual (PDF o Word) y cargamos los datos por vos.', 'exist', 'Importar CV', 'file-up')}
    </div>
   </div>
   ${dialog}`;
  function renderMethodCard(title, description, method, action, illustration) {
    return `<div class="choice-card${method === 'exist' ? ' import-choice' : ''}">
      <span class="choice-icon" aria-hidden="true">${renderIcon(illustration)}</span>
      <h2>${title}</h2>
      <p class="choice-description">${description}</p>
      <div class="card-actions"><button class="btn" data-act="start-${method}">${action}</button></div>
    </div>`;
  }


  function renderDiscardDialog() {
    return renderDialog(`
      <h2 id="dialog-title">¿Salir sin guardar?</h2>
      <p class="dialog-copy">Si salís ahora, vas a perder los cambios de este CV porque no iniciaste sesión.</p>
      <div class="actions actions-end">
        <button class="btn" data-act="draftStay">Seguir editando</button>
        <button class="btn danger-btn" data-act="draftDiscard">Salir sin guardar</button>
      </div>
    `);
  }
  renderers.S1 = state => renderers.P2(state, renderDialog(`<button class="close" aria-label="Cerrar" data-go="P2" title="Cerrar">${renderIcon('x')}</button><h2 id="dialog-title">Subí tu CV</h2>
    <div class="drop" id="drop"><div class="upload-icon">${renderIcon('upload')}</div>Soltalo acá<br>o<br>
     ${renderFilePicker('file', '.pdf,.doc,.docx', 'Seleccionar archivo')}</div>
    <div class="helper">PDF o DOCX · hasta 5 MB</div>
    <div class="upload-actions"><button class="caption link" data-act="sample">Usar archivo de ejemplo</button></div>`));
  renderers.S2 = state => renderers.P2(state, renderDialog(`<h2 id="dialog-title">Subí tu CV</h2>
    <div class="center-text"><div class="spinner" aria-hidden="true"></div>
    <div class="caption mono">${escapeHtml(state.fileName)}</div>
    <div class="progress-label" id="stepTxt" role="status">Subiendo tu CV…</div>
    <div class="bar" role="progressbar" aria-labelledby="stepTxt"><div id="prog"></div></div>
    <div class="helper">Esto tarda unos segundos.</div></div>`));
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
    return renderAccordion(state.open, {
      key: 'tpl', title: 'Plantilla', detail: getTemplateName(currentTemplate),
      body: cards, panelClass: 'tpl-list', compact: true,
    });
  }

  function renderCustomField(field, index, sectionIndex, fieldCount) {
    const path = `${sectionIndex}.${index}`;
    return `<div class="cfield">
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
      })}
      <label class="checkbox-row"><input type="checkbox" data-chide="${index}" ${section.hidden ? 'checked' : ''}> Ocultar esta sección en el CV</label>
      <div class="field-group-label">CAMPOS</div>
      ${fields || '<div class="hint">Agregá los campos que necesites: cada uno tiene un nombre y un contenido.</div>'}
      <div class="actions actions-between">
        <button class="btn sm with-icon" data-addf="${index}">${renderIcon('plus')} Añadir campo</button>
        <button class="caption link" data-delsec="${index}">Eliminar sección</button>
      </div>`;
    }

    return renderAccordion(state.open, {
      key, title: escapeHtml(section.title) || '(sin nombre)', detail: `${detail} · personalizada`,
      body, titleId: `ct${index}`,
    });
  }
  renderers.P3 = state => `${renderNavigation(state.logged, 'crear')}
   <div class="edhead">
    <h1 class="sr-only">Editá tu CV</h1>
    <button class="btn sm ghost with-icon" data-act="home">${renderIcon('arrow-left')} Volver</button>
    <label class="version-name"><span class="sr-only">Nombre de esta versión</span><input id="cvName" value="${escapeHtml(state.cvName)}" placeholder="Nombre de esta versión" title="Nombre de esta versión"></label>
    <div class="editor-actions">
     <span class="saveind" id="saveInd" role="status">${renderSaveStatus(state)}</span>
     <button class="btn sm with-icon" data-act="undo" ${state.undo.length?'':'disabled'} id="undoBtn">${renderIcon('undo-2')} Deshacer</button>
     <button class="btn sm pri with-icon" data-go="P4">${renderIcon('download')} Exportar PDF</button>
    </div>
   </div>
   ${state.fromImport?`<div class="import-hint hint">Cargamos los datos de tu CV. Revisalos: algunos campos pueden haber quedado incompletos.</div>`:''}
   <div class="editor">
    <div class="sidecol">${renderTemplatePicker(state)}${sections.map(([k,t])=>renderEditorSection(state, k, t)).join('')}${(state.data.custom||[]).map((section, index) => renderCustomSection(state, section, index)).join('')}
     <button class="add-sec with-icon" data-addsec="1">${renderIcon('plus')} Añadir sección</button></div>
    ${renderPreviewPanel(state.data, `Vista previa · ${getTemplateName(state.data.tpl)}`, { live: true })}
   </div>`;
  function renderEditorSection(state, k, t){
    const open=state.open===k, d=state.data;
    let count='';
    if(Array.isArray(d[k])) count=`${d[k].filter(i=>i.on).length}/${d[k].length} incluidas`;
    if(k!=='personal' && d.hidden[k]) count='sección oculta';
    let body='';
    if(open){
      if(k==='personal'){
        const f=[['nombre','Nombre completo'],['titulo','Título profesional'],['correo','Correo electrónico'],['telefono','Teléfono'],['ubicacion','Ubicación'],['web','Sitio web'],['linkedin','LinkedIn'],['github','GitHub']];
        const foto = d.personal.foto;
        body=`<div class="field"><label>Foto (opcional)</label></div>
          <div class="photo-row"><div class="photo-box ${foto?'has':''}">${renderPhoto(foto)}</div>
           <div class="photo-actions">
            ${renderFilePicker('photoFile', 'image/*', foto ? 'Cambiar foto' : 'Subir foto')}
            ${foto?'<button class="caption link" data-act="photoDel">Quitar foto</button>':'<button class="caption link" data-act="photoSample">Usar foto de ejemplo</button>'}</div></div>
          <div class="hint">JPG o PNG, cuadrada. Es opcional: muchas ofertas y filtros ATS prefieren CVs sin foto.</div>`+
          f.map(([n,l])=>n === 'telefono' ? renderField('personal.telefono', l, d.personal.telefono, { rule: 'phone' }) : `<div class="field ${n==='correo'&&state.emailErr?'err':''}"><label for="personal.${n}">${l}</label><input id="personal.${n}" data-f="personal.${n}" value="${escapeHtml(d.personal[n])}" ${n==='correo'?'type="email" data-email':''} ${n==='correo'&&state.emailErr?'aria-invalid="true" aria-describedby="email-error"':''}>
          ${n==='correo'?`<span class="errmsg" id="email-error"${state.emailErr?'':' hidden'}>${renderIcon('circle-alert')} El correo no tiene un formato válido (ej: nombre@mail.com)</span>`:''}</div>`).join('')+
          `${renderField(`personal.resumen`, "Resumen profesional", d.personal.resumen, { multiline: true })}
           <div class="hint">Ayuda: 2–3 líneas con tu perfil y lo que buscás. Este dato casi no cambia entre versiones.</div>`;
      } else if(k==='skills'){
        body=renderSectionVisibility(state, k)+[['tecnicas','Habilidades técnicas'],['idiomas','Idiomas'],['certs','Certificaciones y licencias']].map(([name, label]) => renderField(`skills.${name}`, label, d.skills[name])).join('')+
          `<div class="hint">Separá con comas. Priorizá las que pide la oferta.</div>`;
      } else {
        const L=entryLabels[k];
        body=renderSectionVisibility(state, k)+(d[k].length?'':`<div class="hint">Todavía no agregaste ninguna. Podés agregar varias y elegir cuáles incluir en cada versión.</div>`)+
        d[k].map((it,i)=>`<div class="item ${it.on?'':'off'}">
          <div class="item-h"><input type="checkbox" data-tog="${k}.${i}" ${it.on?'checked':''} title="Incluir en esta versión">
           <span class="grow">${escapeHtml(it.a)||'(sin nombre)'}</span>
           <button class="ic" data-mv="${k}.${i}.-1" aria-label="Subir elemento" title="Subir elemento" ${i?'':'disabled'}>${renderIcon('arrow-up')}</button>
           <button class="ic" data-mv="${k}.${i}.1" aria-label="Bajar elemento" title="Bajar elemento" ${i<d[k].length-1?'':'disabled'}>${renderIcon('arrow-down')}</button>
           <button class="ic" data-del="${k}.${i}" aria-label="Eliminar elemento" title="Eliminar elemento">${renderIcon('trash-2')}</button></div>
          ${renderField(`${k}.${i}.a`, L[0], it.a)}
          ${renderField(`${k}.${i}.b`, L[1], it.b)}
          <div class="row2">${renderField(`${k}.${i}.d`, "Inicio", it.d, { placeholder: "mm/aaaa", rule: 'startDate' })}
          ${renderField(`${k}.${i}.h`, "Finalización", it.h, { placeholder: "mm/aaaa o Actual", rule: 'endDate' })}</div>
          ${renderField(`${k}.${i}.t`, L[2], it.t, { multiline: true })}</div>`).join('')+
        `<div class="actions"><button class="btn sm with-icon" data-add="${k}">${renderIcon('plus')} Añadir ${t.toLowerCase()==='experiencia'?'experiencia':t.toLowerCase()==='educación'?'educación':'proyecto'}</button>
         ${d[k].length>1?`<button class="caption link" data-sort="${k}">Ordenar por fecha</button>`:''}</div>`;
      }
    }
    return renderAccordion(state.open, { key: k, title: t, detail: count, body });
  }
  function renderSectionVisibility(state, k){
    return `<label class="checkbox-row"><input type="checkbox" data-hide="${k}" ${state.data.hidden[k]?'checked':''}> Ocultar esta sección en el CV</label>`
  }

  renderers.P4 = state => {
    const d=state.data;
    const sum=sections.slice(1).map(([k,t])=>{
      const indicator = renderIcon(d.hidden[k] ? 'square' : 'square-check');
      if(d.hidden[k]) return `<li>${indicator} <span>${t} <span class="muted">— oculta</span></span></li>`;
      if(k==='skills') return `<li>${indicator} <span>${t}</span></li>`;
      return `<li>${indicator} <span>${t} <span class="muted">— ${d[k].filter(i=>i.on).length} de ${d[k].length}</span></span></li>`;
    }).join('') + (d.custom || []).map(c => `
      <li>${renderIcon(c.hidden ? 'square' : 'square-check')}
        <span>${escapeHtml(c.title) || '(sin nombre)'} <span class="muted">— ${c.hidden ? 'oculta' : 'personalizada'}</span></span>
      </li>`).join('');
    return `${renderNavigation(state.logged, 'crear')}
   <div class="review">
    <div class="review-form">
     <h1>Revisar y exportar</h1>
     <div class="field ${state.exportErr?'err':''}"><label for="expName">Nombre de esta versión *</label><input id="expName" ${state.exportErr?'aria-invalid="true" aria-describedby="export-error"':''} value="${escapeHtml(state.cvName)}" placeholder="ej: CV – Backend Empresa X">
      ${state.exportErr ? `<span class="errmsg" id="export-error">${renderIcon('circle-alert')} Poné un nombre para identificar esta versión en Mis CVs</span>` : ''}</div>
     <div class="field"><label for="tplSel">Plantilla</label><select id="tplSel">${templates.map(([k,n])=>`<option value="${k}" ${k===(d.tpl||'harvard')?'selected':''}>${n}</option>`).join('')}</select></div>
     <h2>Secciones incluidas</h2>
     <ul class="section-summary">${sum}</ul>
     <div class="hint"><span class="with-icon">${renderIcon('check')} Texto seleccionable compatible con filtros ATS</span><br><span class="with-icon">${renderIcon('check')} Correo y enlaces clickeables en el PDF</span></div>
     ${state.logged?'':'<div class="review-note">Para guardar esta versión en Mis CVs te vamos a pedir iniciar sesión.</div>'}
     <div class="actions"><button class="btn with-icon" data-go="P3">${renderIcon('arrow-left')} Volver a editar</button><button class="btn pri with-icon" data-act="export">${renderIcon('download')} Descargar PDF</button></div>
    </div>
    ${renderPreviewPanel(state.data, 'Así se va a ver tu PDF')}
   </div>`
  };

  renderers.S5 = state => `${renderNavigation(state.logged)}
   <div class="center-panel">
    <div class="login-card">
     <h1>Iniciá sesión para guardar</h1>
     <div class="login-intro">${state.pendingExport?'Así guardamos <b>'+escapeHtml(state.cvName)+'</b> en Mis CVs y podés editarlo desde cualquier dispositivo.':'Accedé a tus versiones guardadas.'}</div>
     ${state.loginErr?`<div class="form-error errmsg" id="login-error" role="alert">${renderIcon('circle-alert')} ${state.loginErr}</div>`:''}
     <div class="field ${state.loginErr?'err':''}"><label for="lgMail">Correo electrónico</label><input id="lgMail" ${state.loginErr?'aria-invalid="true" aria-describedby="login-error"':''} placeholder="nombre@mail.com"></div>
     <div class="field ${state.loginErr?'err':''}"><label for="lgPass">Contraseña</label><input id="lgPass" ${state.loginErr?'aria-invalid="true" aria-describedby="login-error"':''} type="password"></div>
     <button class="login-submit btn pri" data-act="login">Iniciar sesión</button>
     <div class="login-actions">¿No tenés cuenta? <button class="link" data-act="login">Registrarse</button></div>
     ${state.pendingExport?`<hr class="login-divider"><div class="center-text"><button class="link" data-act="noSave">Descargar sin guardar</button></div>`:''}
    </div></div>`;

  renderers.S6 = state => `${renderNavigation(state.logged)}
   <div class="center-panel empty-state">
    ${renderStateArt('check', 'state-art-success')}
    <h1>Tu CV se descargó</h1>
    <div class="small-text mono">${escapeHtml(state.cvName)}.pdf</div>
    <div class="empty-state-copy">${state.savedToCloud?'También quedó guardado en <b>Mis CVs</b>. Podés duplicarlo para adaptarlo a otra postulación.':'No se guardó en tu cuenta. Si cerrás la página, los cambios solo quedan en este navegador.'}</div>
    <div class="actions">
     <button class="btn" data-act="newVersion">Crear otra versión</button>
     ${state.savedToCloud?'<button class="btn pri" data-go="P5">Ir a Mis CVs</button>':'<button class="btn pri" data-act="toLogin">Iniciar sesión y guardar</button>'}
    </div></div>`;

  function renderTrashButton(state) {
    return `<button class="btn with-icon" data-go="S9">${renderIcon('trash-2')} Papelera${state.trash.length?` (${state.trash.length})`:''}</button>`;
  }

  renderers.P5 = state => {
    if(!state.cvs.length) return renderers.S7(state);
    const del=state.confirmDel!=null?state.cvs[state.confirmDel]:null;
    return `${renderNavigation(state.logged, 'mis')}
   <div class="page-section">
    <div class="collection-heading"><h1>Mis CVs</h1>${renderTrashButton(state)}<button class="btn pri with-icon" data-go="P2">${renderIcon('plus')} Crear nuevo CV</button></div>
    <div class="cv-grid">
     ${state.cvs.map((c,i)=>`<div class="cvcard">
       <button class="ph cv-thumbnail" data-edit="${i}" aria-label="Abrir CV en el editor"><span class="lines" aria-hidden="true"><span class="thumbnail-title"></span><span></span><span></span><span class="line-medium"></span><span></span><span></span></span></button>
       <div class="cv-card-info">
        ${renderRecordDetails(c.name, 'Editado hoy')}
        <div class="menu-anchor"><button class="kebab" data-menu="${i}" aria-expanded="${state.menu===i}" title="Más opciones" aria-label="Más opciones">${renderIcon('ellipsis-vertical')}</button>
         ${state.menu===i?`<div class="menu" data-inmenu="1">
          <button class="with-icon" data-edit="${i}">${renderIcon('pencil')} Editar</button>
          <button class="with-icon" data-dup="${i}">${renderIcon('copy')} Duplicar para otra postulación</button>
          <button class="with-icon" data-act="dl">${renderIcon('download')} Descargar PDF</button><hr>
          <button class="danger with-icon" data-askdel="${i}">${renderIcon('trash-2')} Eliminar</button></div>`:''}</div>
       </div></div>`).join('')}
    </div></div>
    ${del?renderDialog(`<button class="close" aria-label="Cerrar" data-act="delNo" title="Cerrar">${renderIcon('x')}</button><h2 id="dialog-title" class="with-icon">${renderIcon('circle-alert', 'dialog-icon')} ¿Eliminar este CV?</h2>
     <p class="dialog-copy">Vas a eliminar <b class="mono">${escapeHtml(del.name)}</b>.</p>
     <p class="dialog-detail">Se mueve a la <b>Papelera</b> y lo podés recuperar durante <b>30 días</b>. Después se borra definitivamente.</p>
     <div class="actions actions-end"><button class="btn" data-act="delNo">Cancelar</button><button class="btn danger-btn" data-act="delYes">Eliminar</button></div>`):''}`
  };
  renderers.S9 = state => {
    const pur=state.confirmPurge!=null?state.trash[state.confirmPurge]:null;
    return `${renderNavigation(state.logged, 'mis')}
   <div class="page-section">
    <button class="back-link btn sm ghost with-icon" data-go="P5">${renderIcon('arrow-left')} Volver a Mis CVs</button>
    <h1>Papelera</h1>
    <div class="trash-hint hint">Los CVs eliminados se guardan acá durante 30 días. Pasado ese plazo se borran definitivamente.</div>
    ${state.trash.length?state.trash.map((c,i)=>`<div class="trash-row"><span class="record-icon" aria-hidden="true">${renderIcon('file-text')}</span>
      ${renderRecordDetails(c.name, `Eliminado ${c.days===30?'hoy':'hace '+(30-c.days)+' días'} · se borra en ${c.days} días`)}
      <button class="btn sm pri with-icon" data-restore="${i}">${renderIcon('rotate-ccw')} Restaurar</button><button class="btn sm ghost danger-btn" data-purge="${i}">Eliminar definitivamente</button></div>`).join('')
     :`<div class="trash-empty">${renderStateArt('trash-2', 'state-art-trash')}La papelera está vacía.</div>`}
   </div>
   ${pur?renderDialog(`<button class="close" aria-label="Cerrar" data-act="purgeNo" title="Cerrar">${renderIcon('x')}</button><h2 id="dialog-title" class="with-icon">${renderIcon('triangle-alert', 'dialog-icon')} ¿Eliminar definitivamente?</h2>
     <p class="dialog-detail"><b class="mono">${escapeHtml(pur.name)}</b> se va a borrar para siempre. <b>Esta acción no se puede deshacer.</b></p>
     <div class="actions actions-end"><button class="btn" data-act="purgeNo">Cancelar</button><button class="btn danger-btn" data-act="purgeYes">Eliminar definitivamente</button></div>`):''}`
  };
  renderers.S7 = state => `${renderNavigation(state.logged, 'mis')}
   <div class="center-panel empty-state">
    ${renderStateArt('files')}
    <h1>Todavía no tenés CVs guardados</h1>
    <div class="empty-state-copy">Creá tu primer CV y guardá una versión distinta para cada postulación.</div>
    <button class="btn pri" data-go="P2">Crear mi primer CV</button>
    ${state.trash.length?`<button class="empty-state-link link" data-go="S9">Ver Papelera (${state.trash.length})</button>`:''}</div>`;

  function renderScreen(state) {
    return renderers[state.screen](state);
  }

  return { renderScreen, renderDiscardDialog };
})();
