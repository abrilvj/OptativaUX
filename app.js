/* ---------------- estado ---------------- */
const blankData = () => ({
  personal:{foto:'',nombre:'',titulo:'',correo:'',telefono:'',ubicacion:'',web:'',linkedin:'',github:'',resumen:''},
  exp:[], edu:[], skills:{tecnicas:'',idiomas:'',certs:''}, proy:[], custom:[], tpl:'harvard',
  hidden:{exp:false,edu:false,skills:false,proy:false}
});
const sampleData = () => ({
  personal:{foto:'',nombre:'Lucía Gómez',titulo:'Desarrolladora Backend',correo:'lucia.gomez@mail.com',telefono:'+54 249 400 0000',ubicacion:'Tandil, Buenos Aires',web:'',linkedin:'linkedin.com/in/luciagomez',github:'github.com/lgomez',resumen:'Desarrolladora con 2 años de experiencia en APIs REST y bases de datos.'},
  exp:[{id:1,a:'Empresa A',b:'Desarrolladora Backend Jr.',d:'03/2024',h:'Actual',t:'APIs en Node.js, PostgreSQL.',on:true},
       {id:2,a:'Bar Centro',b:'Moza',d:'01/2022',h:'12/2023',t:'Atención al público.',on:true}],
  edu:[{id:3,a:'UNICEN',b:'Ingeniería de Sistemas',d:'03/2020',h:'Actual',t:'',on:true}],
  skills:{tecnicas:'Node.js, SQL, Docker, Git',idiomas:'Inglés B2',certs:''},
  proy:[{id:4,a:'Armador de CVs',b:'Proyecto de cátedra',d:'03/2026',h:'06/2026',t:'Wireflow y prototipo.',on:true}],
  custom:[], tpl:'harvard',
  hidden:{exp:false,edu:false,skills:false,proy:false}
});
let S;
function reset(){
  S = {screen:'P1',hist:[],logged:document.getElementById('tLog').checked,simErr:document.getElementById('tErr').checked,
       data:blankData(),cvName:'Mi CV',open:'personal',save:'saved',undo:[],emailErr:false,
       exportErr:false,loginErr:'',savedToCloud:false,cvs:[],trash:[],lastDel:null,menu:null,confirmDel:null,confirmPurge:null,fileName:'',toast:'',
       draftBaseline:null,leaveDraft:null};
  go('P1',true);
}
let uid=100;

/* ---------------- navegación ---------------- */
function go(id,noHist){
  S.leaveDraft=null;
  S.menu=null;
  S.confirmDel=null;
  S.confirmPurge=null;
  if(!noHist && S.screen!==id) S.hist.push(S.screen);
  S.screen=id;
  render();
}
function back(){
  const previous = S.hist.at(-1);
  if (previous) requestDraftExit(previous, '#bBack', true);
}

function isDraftScreen(screen) {
  return screen === 'P3' || screen === 'P4' || (screen === 'S5' && S.pendingExport);
}

function requestDraftExit(destination, trigger, fromHistory = false) {
  if (!S.logged && isDraftScreen(S.screen) && !isDraftScreen(destination) && hasDraftChanges()) {
    S.leaveDraft = { destination, trigger, fromHistory };
    render();
    return;
  }

  if (fromHistory) {
    S.screen = S.hist.pop();
    render();
  } else go(destination);
}
let timer=null;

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
  'square-check': '<rect width="18" height="18" x="3" y="3" rx="2" /><path d="m9 12 2 2 4-4" />',
  'square': '<rect width="18" height="18" x="3" y="3" rx="2" />',
  'file-text': '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4" /><path d="M10 9H8" /><path d="M16 13H8" /><path d="M16 17H8" />',
};

function icon(name, extraClass = '') {
  return `<svg class="icon ${extraClass}" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${iconShapes[name]}</svg>`;
}

/* ---------------- piezas comunes ---------------- */
function nav(current) {
  const actions = S.logged ? `
    <button class="nav-link ${current === 'crear' ? 'cur' : ''}" data-go="P2"${current === 'crear' ? ' aria-current="page"' : ''}>Crear CV</button>
    <button class="nav-link ${current === 'mis' ? 'cur' : ''}" data-go="P5"${current === 'mis' ? ' aria-current="page"' : ''}>Mis CV</button>
    <button class="nav-link" data-act="miinfo">Mi información</button>
    <div class="avatar" title="Mi perfil"></div>
  ` : `
    <button class="btn sm" data-act="toLogin">Iniciar sesión</button>
    <button class="btn sm register-btn" data-act="toLogin">Registrarse</button>
  `;

  return `
    <nav class="nav" aria-label="Navegación principal">
      <button type="button" class="wordmark" data-go="P1" aria-label="Uply, ir al inicio">Uply</button>
      <span class="spacer"></span>
      <button type="button" class="btn theme-toggle" data-theme-toggle aria-label="Modo oscuro" aria-pressed="false">
        ${icon('moon', 'theme-icon-moon')}${icon('sun', 'theme-icon-sun')}
      </button>
      ${actions}
    </nav>
  `;
}

function accordion({ key, title, detail, body, titleId, panelClass = 'acc-b', compact = false }) {
  const open = S.open === key;
  const panelId = `acc-panel-${key}`;
  return `
    <section class="acc">
      <h2 class="acc-heading">
        <button class="acc-h${compact ? ' small' : ''}" data-open="${key}" aria-expanded="${open}" aria-controls="${panelId}">
          <span class="t"${titleId ? ` id="${titleId}"` : ''}>${title}</span>
          <small>${detail}</small>
          ${icon('chevron-down', 'acc-chevron')}
        </button>
      </h2>
      ${open ? `<div id="${panelId}" class="${panelClass}">${body}</div>` : `<div id="${panelId}" hidden></div>`}
    </section>
  `;
}

const fieldRules = {
  phone: {
    attributes: 'type="tel" autocomplete="tel"',
    message: 'Ingresá entre 7 y 15 dígitos. Podés usar + al inicio, espacios, paréntesis, puntos o guiones.',
    accepts(value) {
      const digits = value.replace(/\D/g, '').length;
      const withoutParentheses = value.replace(/\(\d+\)/g, '0');
      return digits >= 7 && digits <= 15 && /^\+?\d(?:[\d .-]*\d)?$/.test(withoutParentheses);
    },
  },
  startDate: {
    message: 'Ingresá una fecha en formato mm/aaaa, por ejemplo 03/2024.',
    accepts: isMonthYear,
  },
  endDate: {
    message: 'Ingresá una fecha en formato mm/aaaa, por ejemplo 03/2024, o escribí «Actual».',
    accepts: value => isMonthYear(value) || value === 'Actual',
  },
};

function isMonthYear(value) {
  return /^(0[1-9]|1[0-2])\/\d{4}$/.test(value) && !value.endsWith('/0000');
}

function invalidFieldValue(rule, value) {
  const trimmed = String(value ?? '').trim();
  return trimmed !== '' && !fieldRules[rule].accepts(trimmed);
}

function editorField(id, label, value, { multiline = false, placeholder, titleIndex, rule } = {}) {
  const invalid = rule && invalidFieldValue(rule, value);
  const errorId = id + '-error';
  const attributes = [
    `id="${id}"`,
    `data-f="${id}"`,
    placeholder ? `placeholder="${esc(placeholder)}"` : '',
    titleIndex === undefined ? '' : `data-ctitle="${titleIndex}"`,
    rule ? `data-validate="${rule}" ${fieldRules[rule].attributes || ''}` : '',
    invalid ? `aria-invalid="true" aria-describedby="${errorId}"` : '',
  ].filter(Boolean).join(' ');

  const control = multiline
    ? `<textarea ${attributes}>${esc(value)}</textarea>`
    : `<input ${attributes} value="${esc(value)}">`;

  return `
    <div class="field${invalid ? ' err' : ''}">
      <label for="${id}">${label}</label>
      ${control}
      ${rule ? `<span class="errmsg" id="${errorId}"${invalid ? '' : ' hidden'}>${icon('circle-alert')} ${fieldRules[rule].message}</span>` : ''}
    </div>
  `;
}

function filePicker(id, accept, label) {
  return `
    <label class="btn sm file-button">
      ${label}
      <input class="file-picker" type="file" id="${id}" accept="${accept}">
    </label>
  `;
}

function previewPanel(label, { live = false } = {}) {
  return `
    <div class="preview-wrap${live ? '' : ' review-preview'}">
      <span class="tag"${live ? ' id="tplTag"' : ''}>${label}</span>
      <div class="${paperCls()}"${live ? ' id="preview"' : ''}>${preview()}</div>
    </div>
  `;
}

function recordDetails(name, detail) {
  return `
    <div class="record-details">
      <div class="record-name">${esc(name)}</div>
      <div class="record-meta">${detail}</div>
    </div>
  `;
}

function stateArt(name, variant = '') {
  return `<div class="state-art ${variant}" aria-hidden="true">${icon(name, 'state-art-icon')}</div>`;
}

const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------------- pantallas ---------------- */
const R = {};
R.P1 = () => `${nav()}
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
      <img src="uply-hero.svg" alt="" width="650" height="610" fetchpriority="high">
    </div>
  </section>`;

R.P2 = (dialog = '') => `${nav('crear')}
 <div class="page-section choice-section">
  <div class="choice-intro">
   <h1>¿Cómo querés empezar?</h1>
   <p class="section-intro">Después vas a poder editar todo igual.</p>
  </div>
  <div class="choice-grid">
   ${card('Desde cero', 'Completá tus datos sección por sección, con ayudas en cada campo.', 'cero', 'Crear desde cero', 'file-plus-2')}
   ${card('Importar un CV', 'Subí tu CV actual (PDF o Word) y cargamos los datos por vos.', 'exist', 'Importar CV', 'file-up')}
  </div>
 </div>
 ${dialog}`;
function card(title, description, method, action, illustration) {
  return `<div class="choice-card${method === 'exist' ? ' import-choice' : ''}">
    <span class="choice-icon" aria-hidden="true">${icon(illustration)}</span>
    <h2>${title}</h2>
    <p class="choice-description">${description}</p>
    <div class="card-actions"><button class="btn" data-act="start-${method}">${action}</button></div>
  </div>`;
}

function modalWrap(inner){
  return `<div class="modal-back"><div class="modal" tabindex="-1" role="dialog" aria-labelledby="dialog-title">${inner}</div></div>`
}

function discardDraftDialog() {
  return modalWrap(`
    <h2 id="dialog-title">¿Salir sin guardar?</h2>
    <p class="dialog-copy">Si salís ahora, vas a perder los cambios de este CV porque no iniciaste sesión.</p>
    <div class="actions actions-end">
      <button class="btn" data-act="draftStay">Seguir editando</button>
      <button class="btn danger-btn" data-act="draftDiscard">Salir sin guardar</button>
    </div>
  `);
}
R.S1 = () => R.P2(modalWrap(`<button class="close" aria-label="Cerrar" data-go="P2" title="Cerrar">${icon('x')}</button><h2 id="dialog-title">Subí tu CV</h2>
  <div class="drop" id="drop"><div class="upload-icon">${icon('upload')}</div>Soltalo acá<br>o<br>
   ${filePicker('file', '.pdf,.doc,.docx', 'Seleccionar archivo')}</div>
  <div class="helper">PDF o DOCX · hasta 5 MB</div>
  <div class="upload-actions"><button class="caption link" data-act="sample">Usar archivo de ejemplo</button></div>`));
R.S2 = () => R.P2(modalWrap(`<h2 id="dialog-title">Subí tu CV</h2>
  <div class="center-text"><div class="spinner" aria-hidden="true"></div>
  <div class="caption mono">${esc(S.fileName)}</div>
  <div class="progress-label" id="stepTxt" role="status">Subiendo tu CV…</div>
  <div class="bar" role="progressbar" aria-labelledby="stepTxt"><div id="prog"></div></div>
  <div class="helper">Esto tarda unos segundos.</div></div>`));
R.S3 = () => R.P2(modalWrap(`<button class="close" aria-label="Cerrar" data-go="P2" title="Cerrar">${icon('x')}</button><h2 id="dialog-title" class="with-icon">${icon('triangle-alert', 'dialog-icon')} No pudimos leer tu CV</h2>
  <p class="dialog-copy">El archivo <span class="mono">${esc(S.fileName)}</span> parece ser una imagen escaneada, así que no encontramos texto para extraer.</p>
  <p class="dialog-detail">Probá con un PDF exportado desde Word o Google Docs.</p>
  <div class="actions actions-end"><button class="btn" data-act="manual">Cargar mis datos a mano</button><button class="btn pri" data-go="S1">Reintentar</button></div>`));

/* editor */
function saveInd(){
  if (!S.logged) return hasDraftChanges() ? `${icon('circle-alert', 'status-warning')} Cambios sin guardar` : 'Sin cambios';
  if(S.save==='saving') return `<span class="spinner-inline spinner" aria-hidden="true"></span> Guardando…`;
  if(S.save==='local') return 'Guardado en este navegador';
  return `${icon('check', 'status-success')} Guardado en Mis CVs`;
}
const TPLS=[['harvard','Harvard (estándar)','Clásica, centrada. La más segura para ATS.'],['compacta','Harvard compacta','Menos espacio: entra más en una página.'],['moderna','Moderna','Alineada a la izquierda, títulos destacados.']];
const tplName=k=>(TPLS.find(t=>t[0]===k)||TPLS[0])[1];
function paperCls(){
  return 'paper tpl-'+(S.data.tpl||'harvard')
}
function tplAcc(){
  const cur=S.data.tpl||'harvard';
  const list=TPLS.map(([k,n,desc])=>`<button class="tpl-card ${k===cur?'on':''}" data-tpl="${k}" aria-pressed="${k===cur}">
    <div class="tn"><span>${n}</span>${k===cur ? `<span class="with-icon">${icon('check')} En uso</span>` : ''}</div>
    <div class="tpl-thumb ${k}"><div class="hd"></div><span class="thumbnail-subtitle"></span><div class="rl"></div><span></span><span class="line-long"></span><div class="rl"></div><span></span><span class="line-medium"></span></div>
    <div class="template-description">${desc}</div></button>`).join('');
  return accordion({ key: 'tpl', title: 'Plantilla', detail: tplName(cur), body: list, panelClass: 'tpl-list', compact: true });
}
function customAcc(c,i){
  const k='c'+c.id, open=S.open===k;
  let body='';
  if(open){
    body=`${editorField(`custom.${i}.title`, "Nombre de la sección *", c.title, { placeholder: "ej: Voluntariado, Publicaciones, Premios", titleIndex: i })}
     <label class="checkbox-row"><input type="checkbox" data-chide="${i}" ${c.hidden?'checked':''}> Ocultar esta sección en el CV</label>
     <div class="field-group-label">CAMPOS</div>
     ${c.fields.length?'':'<div class="hint">Agregá los campos que necesites: cada uno tiene un nombre y un contenido.</div>'}
     ${c.fields.map((f,j)=>`<div class="cfield"><div>
        ${editorField(`custom.${i}.fields.${j}.label`, "Nombre del campo", f.label, { placeholder: "ej: Organización" })}
        ${editorField(`custom.${i}.fields.${j}.value`, "Contenido", f.value, { multiline: true, placeholder: "ej: Cruz Roja · 2023" })}</div>
       <div class="btns">
         <button class="ic" data-mvf="${i}.${j}.-1" aria-label="Subir campo" title="Subir campo" ${j?'':'disabled'}>${icon('arrow-up')}</button>
         <button class="ic" data-mvf="${i}.${j}.1" aria-label="Bajar campo" title="Bajar campo" ${j<c.fields.length-1?'':'disabled'}>${icon('arrow-down')}</button>
         <button class="ic" data-delf="${i}.${j}" aria-label="Eliminar campo" title="Eliminar campo">${icon('trash-2')}</button>
       </div></div>`).join('')}
     <div class="actions actions-between"><button class="btn sm with-icon" data-addf="${i}">${icon('plus')} Añadir campo</button><button class="caption link" data-delsec="${i}">Eliminar sección</button></div>`;
  }
  const count=c.hidden?'sección oculta':`${c.fields.length} campo${c.fields.length===1?'':'s'}`;
  return accordion({ key: k, title: esc(c.title) || '(sin nombre)', detail: `${count} · personalizada`, body, titleId: `ct${i}` });
}
const SECS=[['personal','Datos personales'],['exp','Experiencia'],['edu','Educación'],['skills','Habilidades'],['proy','Proyectos']];
const ITEMLBL={exp:['Empresa / Organización','Cargo','Responsabilidades y logros'],edu:['Institución','Título','Descripción / logros'],proy:['Nombre del proyecto','Rol','Descripción']};
R.P3 = () => `${nav('crear')}
 <div class="edhead">
  <div class="editor-heading">
   <button class="btn sm ghost with-icon" data-act="home">${icon('arrow-left')} Volver</button>
   <h1 class="editor-title">Editá tu CV</h1>
  </div>
  <label class="version-name">Nombre de esta versión<input id="cvName" value="${esc(S.cvName)}" ></label>
  <div class="editor-actions">
   <span class="saveind" id="saveInd" role="status">${saveInd()}</span>
   <button class="btn sm with-icon" data-act="undo" ${S.undo.length?'':'disabled'} id="undoBtn">${icon('undo-2')} Deshacer</button>
   <button class="btn sm pri with-icon" data-go="P4">${icon('download')} Exportar PDF</button>
  </div>
 </div>
 ${S.fromImport?`<div class="import-hint hint">Cargamos los datos de tu CV. Revisalos: algunos campos pueden haber quedado incompletos.</div>`:''}
 <div class="editor">
  <div class="sidecol">${tplAcc()}${SECS.map(([k,t])=>acc(k,t)).join('')}${(S.data.custom||[]).map(customAcc).join('')}
   <button class="add-sec with-icon" data-addsec="1">${icon('plus')} Añadir sección</button></div>
  ${previewPanel(`Vista previa · ${tplName(S.data.tpl)}`, { live: true })}
 </div>`;
function acc(k,t){
  const open=S.open===k, d=S.data;
  let count='';
  if(Array.isArray(d[k])) count=`${d[k].filter(i=>i.on).length}/${d[k].length} incluidas`;
  if(k!=='personal' && d.hidden[k]) count='sección oculta';
  let body='';
  if(open){
    if(k==='personal'){
      const f=[['nombre','Nombre completo'],['titulo','Título profesional'],['correo','Correo electrónico'],['telefono','Teléfono'],['ubicacion','Ubicación'],['web','Sitio web'],['linkedin','LinkedIn'],['github','GitHub']];
      const foto = d.personal.foto;
      body=`<div class="field"><label>Foto (opcional)</label></div>
        <div class="photo-row"><div class="photo-box ${foto?'has':''}">${photoContent(foto)}</div>
         <div class="photo-actions">
          ${filePicker('photoFile', 'image/*', foto ? 'Cambiar foto' : 'Subir foto')}
          ${foto?'<button class="caption link" data-act="photoDel">Quitar foto</button>':'<button class="caption link" data-act="photoSample">Usar foto de ejemplo</button>'}</div></div>
        <div class="hint">JPG o PNG, cuadrada. Es opcional: muchas ofertas y filtros ATS prefieren CVs sin foto.</div>`+
        f.map(([n,l])=>n === 'telefono' ? editorField('personal.telefono', l, d.personal.telefono, { rule: 'phone' }) : `<div class="field ${n==='correo'&&S.emailErr?'err':''}"><label for="personal.${n}">${l}</label><input id="personal.${n}" data-f="personal.${n}" value="${esc(d.personal[n])}" ${n==='correo'?'type="email" data-email':''} ${n==='correo'&&S.emailErr?'aria-invalid="true" aria-describedby="email-error"':''}>
        ${n==='correo'?`<span class="errmsg" id="email-error"${S.emailErr?'':' hidden'}>${icon('circle-alert')} El correo no tiene un formato válido (ej: nombre@mail.com)</span>`:''}</div>`).join('')+
        `${editorField(`personal.resumen`, "Resumen profesional", d.personal.resumen, { multiline: true })}
         <div class="hint">Ayuda: 2–3 líneas con tu perfil y lo que buscás. Este dato casi no cambia entre versiones.</div>`;
    } else if(k==='skills'){
      body=hideToggle(k)+[['tecnicas','Habilidades técnicas'],['idiomas','Idiomas'],['certs','Certificaciones y licencias']].map(([name, label]) => editorField(`skills.${name}`, label, d.skills[name])).join('')+
        `<div class="hint">Separá con comas. Priorizá las que pide la oferta.</div>`;
    } else {
      const L=ITEMLBL[k];
      body=hideToggle(k)+(d[k].length?'':`<div class="hint">Todavía no agregaste ninguna. Podés agregar varias y elegir cuáles incluir en cada versión.</div>`)+
      d[k].map((it,i)=>`<div class="item ${it.on?'':'off'}">
        <div class="item-h"><input type="checkbox" data-tog="${k}.${i}" ${it.on?'checked':''} title="Incluir en esta versión">
         <span class="grow">${esc(it.a)||'(sin nombre)'}</span>
         <button class="ic" data-mv="${k}.${i}.-1" aria-label="Subir elemento" title="Subir elemento" ${i?'':'disabled'}>${icon('arrow-up')}</button>
         <button class="ic" data-mv="${k}.${i}.1" aria-label="Bajar elemento" title="Bajar elemento" ${i<d[k].length-1?'':'disabled'}>${icon('arrow-down')}</button>
         <button class="ic" data-del="${k}.${i}" aria-label="Eliminar elemento" title="Eliminar elemento">${icon('trash-2')}</button></div>
        ${editorField(`${k}.${i}.a`, L[0], it.a)}
        ${editorField(`${k}.${i}.b`, L[1], it.b)}
        <div class="row2">${editorField(`${k}.${i}.d`, "Inicio", it.d, { placeholder: "mm/aaaa", rule: 'startDate' })}
        ${editorField(`${k}.${i}.h`, "Finalización", it.h, { placeholder: "mm/aaaa o Actual", rule: 'endDate' })}</div>
        ${editorField(`${k}.${i}.t`, L[2], it.t, { multiline: true })}</div>`).join('')+
      `<div class="actions"><button class="btn sm with-icon" data-add="${k}">${icon('plus')} Añadir ${t.toLowerCase()==='experiencia'?'experiencia':t.toLowerCase()==='educación'?'educación':'proyecto'}</button>
       ${d[k].length>1?`<button class="caption link" data-sort="${k}">Ordenar por fecha</button>`:''}</div>`;
    }
  }
  return accordion({ key: k, title: t, detail: count, body });
}
function hideToggle(k){
  return `<label class="checkbox-row"><input type="checkbox" data-hide="${k}" ${S.data.hidden[k]?'checked':''}> Ocultar esta sección en el CV</label>`
}
function photoContent(photo) {
  if (!photo || photo === "ejemplo") return photo ? "FOTO" : "Sin foto";
  return `<img src="${esc(photo)}" alt="">`;
}

function preview(){
  const d=S.data,p=d.personal;
  const ph=(v,t)=>v?esc(v):`<span class="empty">${t}</span>`;
  const contact=[p.correo,p.telefono,p.ubicacion,p.linkedin,p.github,p.web].filter(Boolean).map(esc).join(' · ');
  const photo = p.foto ? `<div class="cv-photo">${photoContent(p.foto)}</div>` : '';
  let h=`<div class="cv-head ${photo?'wp':''}">${photo}<h2>${ph(p.nombre,'Nombre completo')}</h2><div class="sub">${ph(p.titulo,'Título profesional')}</div>
   <div class="ct">${contact||'<span class="empty">correo · teléfono · ubicación</span>'}</div></div>
   ${p.resumen?`<div>${esc(p.resumen)}</div>`:''}`;
  const block=(k,title)=>{
    if(d.hidden[k])return '';
    const its=d[k].filter(i=>i.on);
    return `<h4>${title}</h4>`+(its.length?its.map(i=>`<div class="cv-entry"><div class="ent"><b>${esc(i.a)||'—'}</b><span>${esc(i.d)}${i.h?' – '+esc(i.h):''}</span></div><i>${esc(i.b)}</i>${i.t?`<div>${esc(i.t)}</div>`:''}</div>`).join(''):`<div class="empty">Sin elementos</div>`)
  };
  h+=block('exp','Experiencia')+block('edu','Educación');
  if(!d.hidden.skills){
    const s=d.skills;
    h+=`<h4>Habilidades</h4>`+((s.tecnicas||s.idiomas||s.certs)?
    `${s.tecnicas?`<div><b>Técnicas:</b> ${esc(s.tecnicas)}</div>`:''}${s.idiomas?`<div><b>Idiomas:</b> ${esc(s.idiomas)}</div>`:''}${s.certs?`<div><b>Certificaciones:</b> ${esc(s.certs)}</div>`:''}`:`<div class="empty">Sin elementos</div>`);
  }
  h+=block('proy','Proyectos');
  (d.custom||[]).forEach(c=>{
    if(c.hidden) return;
    const fs=c.fields.filter(f=>f.label||f.value);
    h+=`<h4>${esc(c.title)||'<span class="empty">Sección sin nombre</span>'}</h4>`+(fs.length?fs.map(f=>`<div class="cv-custom-field">${f.label?`<b>${esc(f.label)}:</b> `:''}${esc(f.value)}</div>`).join(''):`<div class="empty">Sin campos</div>`);
  });
  return h;
}

R.P4 = () => {
  const d=S.data;
  const sum=SECS.slice(1).map(([k,t])=>{
    const indicator = icon(d.hidden[k] ? 'square' : 'square-check');
    if(d.hidden[k]) return `<li>${indicator} <span>${t} <span class="muted">— oculta</span></span></li>`;
    if(k==='skills') return `<li>${indicator} <span>${t}</span></li>`;
    return `<li>${indicator} <span>${t} <span class="muted">— ${d[k].filter(i=>i.on).length} de ${d[k].length}</span></span></li>`;
  }).join('') + (d.custom || []).map(c => `
    <li>${icon(c.hidden ? 'square' : 'square-check')}
      <span>${esc(c.title) || '(sin nombre)'} <span class="muted">— ${c.hidden ? 'oculta' : 'personalizada'}</span></span>
    </li>`).join('');
  return `${nav('crear')}
 <div class="review">
  <div class="review-form">
   <h1>Revisar y exportar</h1>
   <div class="field ${S.exportErr?'err':''}"><label for="expName">Nombre de esta versión *</label><input id="expName" ${S.exportErr?'aria-invalid="true" aria-describedby="export-error"':''} value="${esc(S.cvName)}" placeholder="ej: CV – Backend Empresa X">
    ${S.exportErr ? `<span class="errmsg" id="export-error">${icon('circle-alert')} Poné un nombre para identificar esta versión en Mis CVs</span>` : ''}</div>
   <div class="field"><label for="tplSel">Plantilla</label><select id="tplSel">${TPLS.map(([k,n])=>`<option value="${k}" ${k===(d.tpl||'harvard')?'selected':''}>${n}</option>`).join('')}</select></div>
   <h2>Secciones incluidas</h2>
   <ul class="section-summary">${sum}</ul>
   <div class="hint"><span class="with-icon">${icon('check')} Texto seleccionable compatible con filtros ATS</span><br><span class="with-icon">${icon('check')} Correo y enlaces clickeables en el PDF</span></div>
   ${S.logged?'':'<div class="review-note">Para guardar esta versión en Mis CVs te vamos a pedir iniciar sesión.</div>'}
   <div class="actions"><button class="btn with-icon" data-go="P3">${icon('arrow-left')} Volver a editar</button><button class="btn pri with-icon" data-act="export">${icon('download')} Descargar PDF</button></div>
  </div>
  ${previewPanel('Así se va a ver tu PDF')}
 </div>`
};

R.S5 = () => `${nav()}
 <div class="center-panel">
  <div class="login-card">
   <h1>Iniciá sesión para guardar</h1>
   <div class="login-intro">${S.pendingExport?'Así guardamos <b>'+esc(S.cvName)+'</b> en Mis CVs y podés editarlo desde cualquier dispositivo.':'Accedé a tus versiones guardadas.'}</div>
   ${S.loginErr?`<div class="form-error errmsg" id="login-error" role="alert">${icon('circle-alert')} ${S.loginErr}</div>`:''}
   <div class="field ${S.loginErr?'err':''}"><label for="lgMail">Correo electrónico</label><input id="lgMail" ${S.loginErr?'aria-invalid="true" aria-describedby="login-error"':''} placeholder="nombre@mail.com"></div>
   <div class="field ${S.loginErr?'err':''}"><label for="lgPass">Contraseña</label><input id="lgPass" ${S.loginErr?'aria-invalid="true" aria-describedby="login-error"':''} type="password"></div>
   <button class="login-submit btn pri" data-act="login">Iniciar sesión</button>
   <div class="login-actions">¿No tenés cuenta? <button class="link" data-act="login">Registrarse</button></div>
   ${S.pendingExport?`<hr class="login-divider"><div class="center-text"><button class="link" data-act="noSave">Descargar sin guardar</button></div>`:''}
  </div></div>`;

R.S6 = () => `${nav()}
 <div class="center-panel empty-state">
  ${stateArt('check', 'state-art-success')}
  <h1>Tu CV se descargó</h1>
  <div class="small-text mono">${esc(S.cvName)}.pdf</div>
  <div class="empty-state-copy">${S.savedToCloud?'También quedó guardado en <b>Mis CVs</b>. Podés duplicarlo para adaptarlo a otra postulación.':'No se guardó en tu cuenta. Si cerrás la página, los cambios solo quedan en este navegador.'}</div>
  <div class="actions">
   <button class="btn" data-act="newVersion">Crear otra versión</button>
   ${S.savedToCloud?'<button class="btn pri" data-go="P5">Ir a Mis CVs</button>':'<button class="btn pri" data-act="toLogin">Iniciar sesión y guardar</button>'}
  </div></div>`;

const trashBtn=()=>`<button class="btn with-icon" data-go="S9">${icon('trash-2')} Papelera${S.trash.length?` (${S.trash.length})`:''}</button>`;
R.P5 = () => {
  if(!S.cvs.length) return R.S7();
  const del=S.confirmDel!=null?S.cvs[S.confirmDel]:null;
  return `${nav('mis')}
 <div class="page-section">
  <div class="collection-heading"><h1>Mis CVs</h1>${trashBtn()}<button class="btn pri with-icon" data-go="P2">${icon('plus')} Crear nuevo CV</button></div>
  <div class="cv-grid">
   ${S.cvs.map((c,i)=>`<div class="cvcard">
     <button class="ph cv-thumbnail" data-edit="${i}" aria-label="Abrir CV en el editor"><span class="lines" aria-hidden="true"><span class="thumbnail-title"></span><span></span><span></span><span class="line-medium"></span><span></span><span></span></span></button>
     <div class="cv-card-info">
      ${recordDetails(c.name, 'Editado hoy')}
      <div class="menu-anchor"><button class="kebab ${S.menu===i?'on':''}" data-menu="${i}" aria-expanded="${S.menu===i}" title="Más opciones" aria-label="Más opciones">${icon('ellipsis-vertical')}</button>
       ${S.menu===i?`<div class="menu" data-inmenu="1">
        <button class="with-icon" data-edit="${i}">${icon('pencil')} Editar</button>
        <button class="with-icon" data-dup="${i}">${icon('copy')} Duplicar para otra postulación</button>
        <button class="with-icon" data-act="dl">${icon('download')} Descargar PDF</button><hr>
        <button class="danger with-icon" data-askdel="${i}">${icon('trash-2')} Eliminar</button></div>`:''}</div>
     </div></div>`).join('')}
  </div></div>
  ${del?modalWrap(`<button class="close" aria-label="Cerrar" data-act="delNo" title="Cerrar">${icon('x')}</button><h2 id="dialog-title" class="with-icon">${icon('circle-alert', 'dialog-icon')} ¿Eliminar este CV?</h2>
   <p class="dialog-copy">Vas a eliminar <b class="mono">${esc(del.name)}</b>.</p>
   <p class="dialog-detail">Se mueve a la <b>Papelera</b> y lo podés recuperar durante <b>30 días</b>. Después se borra definitivamente.</p>
   <div class="actions actions-end"><button class="btn" data-act="delNo">Cancelar</button><button class="btn danger-btn" data-act="delYes">Eliminar</button></div>`):''}`
};
R.S9 = () => {
  const pur=S.confirmPurge!=null?S.trash[S.confirmPurge]:null;
  return `${nav('mis')}
 <div class="page-section">
  <button class="back-link btn sm ghost with-icon" data-go="P5">${icon('arrow-left')} Volver a Mis CVs</button>
  <h1>Papelera</h1>
  <div class="trash-hint hint">Los CVs eliminados se guardan acá durante 30 días. Pasado ese plazo se borran definitivamente.</div>
  ${S.trash.length?S.trash.map((c,i)=>`<div class="trash-row"><span class="record-icon" aria-hidden="true">${icon('file-text')}</span>
    ${recordDetails(c.name, `Eliminado ${c.days===30?'hoy':'hace '+(30-c.days)+' días'} · se borra en ${c.days} días`)}
    <button class="btn sm pri with-icon" data-restore="${i}">${icon('rotate-ccw')} Restaurar</button><button class="btn sm ghost danger-btn" data-purge="${i}">Eliminar definitivamente</button></div>`).join('')
   :`<div class="trash-empty">${stateArt('trash-2', 'state-art-trash')}La papelera está vacía.</div>`}
 </div>
 ${pur?modalWrap(`<button class="close" aria-label="Cerrar" data-act="purgeNo" title="Cerrar">${icon('x')}</button><h2 id="dialog-title" class="with-icon">${icon('triangle-alert', 'dialog-icon')} ¿Eliminar definitivamente?</h2>
   <p class="dialog-detail"><b class="mono">${esc(pur.name)}</b> se va a borrar para siempre. <b>Esta acción no se puede deshacer.</b></p>
   <div class="actions actions-end"><button class="btn" data-act="purgeNo">Cancelar</button><button class="btn danger-btn" data-act="purgeYes">Eliminar definitivamente</button></div>`):''}`
};
R.S7 = () => `${nav('mis')}
 <div class="center-panel empty-state">
  ${stateArt('files')}
  <h1>Todavía no tenés CVs guardados</h1>
  <div class="empty-state-copy">Creá tu primer CV y guardá una versión distinta para cada postulación.</div>
  <button class="btn pri" data-go="P2">Crear mi primer CV</button>
  ${S.trash.length?`<button class="empty-state-link link" data-go="S9">Ver Papelera (${S.trash.length})</button>`:''}</div>`;

/* ---------------- render ---------------- */
const KEEP_SCROLL=['.sidecol','.tpl-list','.preview-wrap'];
function render(){
  const focusedMenu = document.activeElement?.getAttribute('data-menu');
  const sc=KEEP_SCROLL.map(q=>{
    const el=document.querySelector('#screen '+q);
    return el?el.scrollTop:null
  });
  const sameScreen=render.last===S.screen;
  render.last=S.screen;
  const dialog = S.leaveDraft ? discardDraftDialog() : '';
  document.getElementById('screen').innerHTML=R[S.screen]()+(S.toast?`<div class="toast" role="status"><span>${S.toast}</span>${S.toastAct?`<button data-act="${S.toastAct[0]}">${S.toastAct[1]}</button>`:''}</div>`:'')+dialog;
  window.syncThemeToggle?.();
  document.getElementById('bBack').closest('.toolbar').inert = Boolean(S.leaveDraft);
  const modal = document.querySelector('.modal');
  if (modal) {
    for (const element of modal.parentElement.parentElement.children) {
      if (element !== modal.parentElement) element.inert = true;
    }
    if (S.leaveDraft) modal.setAttribute('aria-modal', 'true');
    (modal.querySelector('[data-act="draftStay"]') || modal).focus({preventScroll:true});
  } else if (sameScreen && focusedMenu != null) {
    document.querySelector(`[data-menu="${focusedMenu}"]`)?.focus({preventScroll:true});
  }
  if(sameScreen) KEEP_SCROLL.forEach((q,i)=>{
    const el=document.querySelector('#screen '+q);
    if(el&&sc[i]!=null) el.scrollTop=sc[i];
  });
  if(S.screen==='S2') runUpload();
}
let toastT;
function toast(t,act,ms){
  S.toast=t;
  S.toastAct=act||null;
  render();
  clearTimeout(toastT);
  toastT=setTimeout(()=>{
    S.toast='';
    S.toastAct=null;
    render()
  },ms||1800)
}

function runUpload(){
  clearTimeout(timer);
  requestAnimationFrame(()=>{
    const p=document.getElementById('prog');
    if(p)p.classList.add('is-running');
  });
  timer=setTimeout(()=>{
    const t=document.getElementById('stepTxt');
    if(t)t.textContent='Extrayendo tus datos…'
  },800);
  setTimeout(()=>{
    if(S.screen!=='S2')return;
    if(S.simErr) go('S3');
    else {
      S.data=sampleData();
      S.fromImport=true;
      S.cvName=S.fileName.replace(/\.[^.]+$/,'');
      S.undo=[];
      startCv();
      S.hist=S.hist.filter(h=>!['S1','S2'].includes(h));
      go('P3');
    }
  },1700);
}

/* ---------------- edición ---------------- */
function snapshot(){
  S.undo.push(JSON.stringify(S.data));
  if(S.undo.length>30)S.undo.shift()
}
let saveT;
function markSaving(){
  S.save='saving';
  updEditor();
  clearTimeout(saveT);
  saveT=setTimeout(()=>{
    if(S.logged&&S.screen==='P3') saveCv();
    S.save=S.logged?'saved':'local';
    updEditor()
  },900);
}
function updEditor(){
  const si=document.getElementById('saveInd');
  if(si) si.innerHTML=saveInd();
  const pv=document.getElementById('preview');
  if(pv) pv.innerHTML=preview();
  const ub=document.getElementById('undoBtn');
  if(ub) ub.disabled=!S.undo.length;
}
function setPath(path,val){
  const parts=path.split('.');
  let o=S.data;
  for(let i=0;i<parts.length-1;i++) o=o[parts[i]];
  o[parts.at(-1)]=val;
}

function showFieldValidity(input, invalid = invalidFieldValue(input.dataset.validate, input.value)) {
  const field = input.closest('.field');
  const message = field.querySelector('.errmsg');
  field.classList.toggle('err', invalid);
  if (invalid) {
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', message.id);
  } else {
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-describedby');
  }
  message.hidden = !invalid;
}

function firstInvalidExportField() {
  if (invalidFieldValue('phone', S.data.personal.telefono)) {
    return { section: 'personal', id: 'personal.telefono' };
  }

  for (const section of ['exp', 'edu', 'proy']) {
    if (S.data.hidden[section]) continue;
    const entries = S.data[section];
    for (const [index, entry] of entries.entries()) {
      if (!entry.on) continue;
      if (invalidFieldValue('startDate', entry.d)) return { section, id: `${section}.${index}.d` };
      if (invalidFieldValue('endDate', entry.h)) return { section, id: `${section}.${index}.h` };
    }
  }
  return null;
}

/* ---------------- eventos ---------------- */
const scr=document.getElementById('screen');
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && S.leaveDraft) {
    event.preventDefault();
    stayInDraft();
  }
});
let typingSnap=false;
scr.addEventListener('focusin',e=>{
  if(e.target.dataset.f) typingSnap=false;
});
scr.addEventListener('input',e=>{
  const t=e.target;
  if(t.dataset.f){
    if(!typingSnap){
      snapshot();
      typingSnap=true;
    }
    setPath(t.dataset.f,t.value);
    if (t.dataset.validate && t.hasAttribute('aria-invalid')) showFieldValidity(t);
    if(t.hasAttribute('data-email')&&S.emailErr&&/^\S+@\S+\.\S+$/.test(t.value)){
      S.emailErr=false;
      showFieldValidity(t, false);
    }
    markSaving();
  }
  if(t.dataset.ctitle!==undefined){
    const h=document.getElementById('ct'+t.dataset.ctitle);
    if(h)h.textContent=t.value||'(sin nombre)';
  }
  if(t.id==='cvName'){
    S.cvName=t.value;
    markSaving();
  }
  if(t.id==='expName'){
    S.cvName=t.value;
  }
});
scr.addEventListener('focusout',e=>{
  const t=e.target;
  if (t.dataset.validate) showFieldValidity(t);
  if(t.hasAttribute('data-email')){
    S.emailErr=Boolean(t.value) && !/^\S+@\S+\.\S+$/.test(t.value);
    showFieldValidity(t, S.emailErr);
  }
});
scr.addEventListener('change',e=>{
  const t=e.target;
  if(t.id==='file'&&t.files[0]){
    S.fileName=t.files[0].name;
    go('S2');
  }
  if(t.id==='photoFile'&&t.files[0]){
    const r=new FileReader();
    r.onload=()=>{
      snapshot();
      S.data.personal.foto=r.result;
      markSaving();
      render();
      toast('Foto agregada');
    };
    r.readAsDataURL(t.files[0]);
  }
  if(t.dataset.tog){
    const [k,i]=t.dataset.tog.split('.');
    snapshot();
    S.data[k][i].on=t.checked;
    markSaving();
    render();
  }
  if(t.dataset.hide){
    snapshot();
    S.data.hidden[t.dataset.hide]=t.checked;
    markSaving();
    render();
  }
  if(t.dataset.chide!==undefined){
    snapshot();
    S.data.custom[t.dataset.chide].hidden=t.checked;
    markSaving();
    render();
  }
  if(t.id==='tplSel'){
    snapshot();
    S.data.tpl=t.value;
    markSaving();
    render();
  }
});
scr.addEventListener('dragover',e=>{
  if(e.target.closest('#drop'))e.preventDefault()
});
scr.addEventListener('drop',e=>{
  if(e.target.closest('#drop')){
    e.preventDefault();
    const f=e.dataTransfer.files[0];
    S.fileName=f?f.name:'mi-cv.pdf';
    go('S2');
  }
});
scr.addEventListener('click',e=>{
  const b=e.target.closest('[data-go],[data-act],[data-open],[data-add],[data-mv],[data-del],[data-sort],[data-edit],[data-dup],[data-tpl],[data-addsec],[data-addf],[data-mvf],[data-delf],[data-delsec],[data-menu],[data-askdel],[data-restore],[data-purge]');
  // cualquier clic fuera del menú ⋮ lo cierra
  if(S.menu!=null && !(b&&(b.dataset.menu!==undefined||b.closest('[data-inmenu]')))){
    S.menu=null;
    if(!b){
      render();
      return;
    }
  }
  if(!b||b.disabled)return;
  const d=b.dataset;
  if(d.menu!==undefined){
    S.menu=S.menu===+d.menu?null:+d.menu;
    render();
    return;
  }
  if(d.askdel!==undefined){
    S.menu=null;
    S.confirmDel=+d.askdel;
    render();
    return;
  }
  if(d.restore!==undefined){
    const [c]=S.trash.splice(+d.restore,1);
    S.cvs.push({name:c.name,data:c.data});
    render();
    toast(`«${esc(c.name)}» se restauró en Mis CVs`);
    return;
  }
  if(d.purge!==undefined){
    S.confirmPurge=+d.purge;
    render();
    return;
  }
  if(d.go){
    if (d.go === 'P1') {
      requestDraftExit('P1', '.wordmark');
      return;
    }
    if(d.go==='P4'){
      const invalidField = S.screen === 'P3' && firstInvalidExportField();
      if (invalidField) {
        S.open = invalidField.section;
        render();
        document.getElementById(invalidField.id)?.focus();
        return;
      }
      S.exportErr=false;
    }
    go(d.go);
    return;
  }
  if(d.open){
    S.open=S.open===d.open?null:d.open;
    render();
    scr.querySelector(`[data-open="${d.open}"]`)?.focus({preventScroll:true});
    return;
  }
  if(d.tpl){
    if(S.data.tpl!==d.tpl){
      snapshot();
      S.data.tpl=d.tpl;
      markSaving();
      render();
      toast('Plantilla: '+tplName(d.tpl));
    }
    return;
  }
  if(d.addsec){
    snapshot();
    S.data.custom=S.data.custom||[];
    const c={id:uid++,title:'',hidden:false,fields:[{id:uid++,label:'',value:''}]};
    S.data.custom.push(c);
    S.open='c'+c.id;
    markSaving();
    render();
    const el=scr.querySelector(`[data-ctitle="${S.data.custom.length-1}"]`);
    if(el){
      el.focus();
      el.scrollIntoView({block:'nearest'});
    }
    return;
  }
  if(d.addf){
    snapshot();
    S.data.custom[d.addf].fields.push({id:uid++,label:'',value:''});
    markSaving();
    render();
    return;
  }
  if(d.mvf){
    const [i,j,dir]=d.mvf.split('.');
    const a=S.data.custom[i].fields,k=+j+ +dir;
    snapshot();
    [a[j],a[k]]=[a[k],a[j]];
    markSaving();
    render();
    return;
  }
  if(d.delf){
    const [i,j]=d.delf.split('.');
    snapshot();
    S.data.custom[i].fields.splice(j,1);
    markSaving();
    render();
    toast('Campo eliminado · podés deshacerlo');
    return;
  }
  if(d.delsec){
    snapshot();
    S.data.custom.splice(d.delsec,1);
    S.open=null;
    markSaving();
    render();
    toast('Sección eliminada · podés deshacerla');
    return;
  }
  if(d.add){
    snapshot();
    S.data[d.add].push({id:uid++,a:'',b:'',d:'',h:'',t:'',on:true});
    markSaving();
    render();
    return;
  }
  if(d.mv){
    const [k,i,dir]=d.mv.split('.');
    const a=S.data[k],j=+i+ +dir;
    snapshot();
    [a[i],a[j]]=[a[j],a[i]];
    markSaving();
    render();
    return;
  }
  if(d.del){
    const [k,i]=d.del.split('.');
    snapshot();
    S.data[k].splice(i,1);
    markSaving();
    render();
    toast('Elemento eliminado · podés deshacerlo');
    return;
  }
  if(d.sort){
    snapshot();
    const yr=s=>{
      const m=String(s).match(/(\d{4})/);
      return m?+m[1]:0
    };
    S.data[d.sort].sort((x,y)=>(y.h==='Actual'?9999:yr(y.h))-(x.h==='Actual'?9999:yr(x.h))||yr(y.d)-yr(x.d));
    markSaving();
    render();
    return;
  }
  if(d.edit!==undefined){
    const c=S.cvs[d.edit];
    S.data=JSON.parse(c.data);
    S.cvName=c.name;
    S.fromImport=false;
    S.undo=[];
    S.editing=+d.edit;
    S.draftBaseline=c;
    go('P3');
    return;
  }
  if(d.dup!==undefined){
    const c=S.cvs[d.dup];
    S.data=JSON.parse(c.data);
    S.cvName=c.name+' (copia)';
    S.fromImport=false;
    S.undo=[];
    startCv();
    go('P3');
    toast('Copia creada: adaptala a la nueva postulación');
    return;
  }
  switch(d.act){
    case 'start-cero':
      S.data=blankData();
      S.fromImport=false;
      S.cvName='Mi CV';
      S.undo=[];
      S.open='personal';
      startCv();
      go('P3');
      break;
    case 'start-exist':
      go('S1');
      break;
    case 'sample':
      S.fileName='cv-lucia-2025.pdf';
      go('S2');
      break;
    case 'manual':
      S.data=blankData();
      S.fromImport=false;
      S.cvName='Mi CV';
      S.undo=[];
      startCv();
      go('P3');
      break;
    case 'photoSample':
      snapshot();
      S.data.personal.foto='ejemplo';
      markSaving();
      render();
      toast('Foto agregada');
      break;
    case 'photoDel':
      snapshot();
      S.data.personal.foto='';
      markSaving();
      render();
      toast('Foto quitada · podés deshacerlo');
      break;
    case 'delNo':
      S.confirmDel=null;
      render();
      break;
    case 'delYes': {
      const i=S.confirmDel, [c]=S.cvs.splice(i,1);
      S.confirmDel=null;
      S.trash.unshift({name:c.name,data:c.data,days:30});
      S.lastDel={i,c};
      if(S.editing===i) S.editing=null; else if(S.editing>i) S.editing--;
      toast(`«${esc(c.name)}» se movió a la Papelera`,['undoDel','Deshacer'],6000);
      break;
    }
    case 'undoDel':
      if(S.lastDel){
        const {i,c}=S.lastDel;
        S.trash=S.trash.filter(t=>t.data!==c.data||t.name!==c.name);
        S.cvs.splice(i,0,c);
        if(S.editing!=null&&S.editing>=i) S.editing++;
        S.lastDel=null;
        toast('Se restauró el CV');
      }
      break;
    case 'purgeNo':
      S.confirmPurge=null;
      render();
      break;
    case 'purgeYes': {
      const [c]=S.trash.splice(S.confirmPurge,1);
      S.confirmPurge=null;
      if(S.lastDel&&S.lastDel.c.data===c.data) S.lastDel=null;
      toast(`«${esc(c.name)}» se eliminó definitivamente`);
      break;
    }
    case 'undo':
      if(S.undo.length){
        S.data=JSON.parse(S.undo.pop());
        markSaving();
        render();
        toast('Se deshizo el último cambio');
      }
      break;
    case 'home':
      requestDraftExit(S.logged ? 'P5' : 'P1', '[data-act="home"]');
      break;
    case 'draftStay':
      stayInDraft();
      break;
    case 'draftDiscard':
      discardDraft();
      break;
    case 'toLogin':
      S.pendingExport = S.screen==='S6';
      S.loginErr='';
      go('S5');
      break;
    case 'miinfo':
      toast('«Mi información» queda fuera del recorrido de este wireflow');
      break;
    case 'dl':
      toast('Descargando PDF…');
      break;
    case 'export':
      if(!S.cvName.trim()){
        S.exportErr=true;
        render();
        return;
      }
      S.exportErr=false;
      if(S.logged){
        saveCv();
        S.savedToCloud=true;
        go('S6');
      }
      else {
        S.pendingExport=true;
        S.loginErr='';
        go('S5');
      }
      break;
    case 'login': {
      const m=document.getElementById('lgMail').value, p=document.getElementById('lgPass').value;
      if(!/^\S+@\S+\.\S+$/.test(m)||!p){
        S.loginErr='Revisá el correo y la contraseña.';
        render();
        return;
      }
      S.logged=true;
      document.getElementById('tLog').checked=true;
      S.loginErr='';
      if(S.pendingExport){
        saveCv();
        S.savedToCloud=true;
        S.pendingExport=false;
        go('S6');
      } else go('P5');
      break;
    }
    case 'noSave':
      S.savedToCloud=false;
      S.pendingExport=false;
      go('S6');
      break;
    case 'newVersion':
      S.cvName=S.cvName+' (copia)';
      S.undo=[];
      S.fromImport=false;
      startCv();
      go('P3');
      toast('Copia creada: adaptala a la nueva postulación');
      break;
  }
});
function startCv(){
  // con sesión iniciada, el CV se crea en Mis CVs apenas se empieza a editar
  S.editing=null;
  S.draftBaseline = S.fromImport ? null : currentCvRecord();
  if(S.logged){
    saveCv();
    S.save='saved';
  } else S.save='local';
}
function saveCv(){
  const rec = currentCvRecord();
  S.draftBaseline = rec;
  if(S.editing!=null&&S.cvs[S.editing]) S.cvs[S.editing]=rec; else {
    S.cvs.push(rec);
    S.editing=S.cvs.length-1;
  }
}

function currentCvRecord() {
  return { name: S.cvName, data: JSON.stringify(S.data) };
}

function hasDraftChanges() {
  return !S.draftBaseline ||
    S.cvName !== S.draftBaseline.name ||
    JSON.stringify(S.data) !== S.draftBaseline.data;
}

function stayInDraft() {
  const { trigger } = S.leaveDraft;
  S.leaveDraft = null;
  render();
  document.querySelector(trigger)?.focus();
}

function discardDraft() {
  const { destination, fromHistory } = S.leaveDraft;
  const saved = S.cvs[S.editing];
  clearTimeout(saveT);
  S.data = saved ? JSON.parse(saved.data) : blankData();
  S.cvName = saved ? saved.name : 'Mi CV';
  S.draftBaseline = currentCvRecord();
  S.editing = null;
  S.open = 'personal';
  S.undo = [];
  S.fromImport = false;
  S.pendingExport = false;
  S.exportErr = false;
  S.emailErr = false;
  S.toast = '';
  S.toastAct = null;
  if (fromHistory) S.hist.pop();
  S.hist = S.hist.filter(screen => !isDraftScreen(screen));
  go(destination, true);
}

/* toolbar */
document.getElementById('bBack').onclick=back;
document.getElementById('bReset').onclick=reset;
document.getElementById('tErr').onchange=e=>{
  S.simErr=e.target.checked
};
document.getElementById('tLog').onchange=e=>{
  S.logged=e.target.checked;
  if(S.logged&&['P3','P4'].includes(S.screen)){
    saveCv();
    S.save='saved';
  } else if(!S.logged&&S.save==='saved') S.save='local';
  render()
};
reset();
