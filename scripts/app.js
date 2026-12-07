(() => {
  const {
    TRASH_RETENTION_DAYS, CURRENT_END, UNNAMED_LABEL, blankData, sampleData, getTemplateName, invalidFieldValue, isValidEmail,
    firstInvalidExportField, serializeCv, hasDraftChanges,
  } = cvModel;
  const { escapeHtml, getPaperClass, renderCvDocument, renderSaveStatus, renderToast } = components;
  const { renderScreen, renderDiscardDialog } = screens;

  const screen = document.getElementById('screen');
  const APP_TITLE = document.title;
  const backButton = document.getElementById('bBack');
  const sessionToggle = document.getElementById('tLog');
  const uploadErrorToggle = document.getElementById('tErr');
  const toolbar = backButton.closest('.toolbar');
  const announcer = document.getElementById('announcer');

  const SCROLL_PANELS = ['.sidecol', '.tpl-list', '.preview-wrap'];
  const SAVE_DELAY = 900;
  const TOAST_DURATION = 1800;
  const EXPORT_TOAST_DURATION = 6000;
  const UNDO_LIMIT = 30;
  const SCREEN_TITLES = {
    P2: 'Crear un CV', S1: 'Subí tu CV', S2: 'Subiendo tu CV', S3: 'No pudimos leer tu CV',
    S5: 'Iniciar sesión', P5: 'Mis CV', S9: 'Papelera',
  };

  let state;
  let previousScreen;
  let nextId = 100;
  let saveTimer;
  let toastTimer;
  let uploadProgressTimer;
  let uploadDoneTimer;
  let recordedTypingSnapshot = false;
  let dialogReturn = null;
  let announceTimer;
  let lastSaveAnnouncement = '';

  /* Estado, navegación y ciclo de renderizado */
  function reset() {
    clearTimeout(uploadProgressTimer);
    clearTimeout(uploadDoneTimer);
    state = {
      screen: 'P1',
      hist: [],
      logged: sessionToggle.checked,
      simErr: uploadErrorToggle.checked,
      data: blankData(),
      cvName: 'Mi CV',
      open: 'personal',
      // El panel de plantillas tiene su propio estado: arranca abierto en CVs nuevos o importados.
      tplOpen: true,
      tplClosedByUser: false,
      // Tarjetas de experiencia, educación y proyectos abiertas, por id de entrada. No forma parte del CV.
      openItems: {},
      save: 'saved',
      undo: [],
      emailErr: false,
      exportErr: false,
      loginErrs: { mail: '', pass: '' },
      loginForm: { mail: '', pass: '' },
      exportDialog: false,
      cvs: [],
      trash: [],
      lastDel: null,
      menu: null,
      confirmDel: null,
      confirmPurge: null,
      fileName: '',
      toast: '',
      draftBaseline: null,
      leaveDraft: null,
    };
    go('P1', true);
  }

  // Al salir del editor con sesión, guarda el último cambio sin esperar al autoguardado.
  function flushPendingSave(destination) {
    if (state.screen !== 'P3' || destination === 'P3' || state.save !== 'saving') return;
    clearTimeout(saveTimer);
    if (state.logged && !isUntouchedNewCv()) saveCv();
    state.save = state.logged ? 'saved' : 'local';
  }

  function go(destination, skipHistory = false) {
    flushPendingSave(destination);
    state.leaveDraft = null;
    state.exportDialog = false;
    state.menu = null;
    state.confirmDel = null;
    state.confirmPurge = null;
    if (destination === 'P3' && state.screen !== 'P3') lastSaveAnnouncement = '';
    if (!skipHistory && state.screen !== destination) {
      state.hist.push(state.screen);
    }
    state.screen = destination;
    render();
  }

  function back() {
    const destination = state.hist.at(-1);
    if (!destination) return;
    // «Atrás» de la barra cierra cualquier diálogo o menú abierto de la pantalla actual.
    state.leaveDraft = null;
    state.exportDialog = false;
    state.menu = null;
    state.confirmDel = null;
    state.confirmPurge = null;
    requestDraftExit(destination, '#bBack', true);
  }

  function isDraftScreen(id) {
    return id === 'P3' || id === 'P4' || (id === 'S5' && (state.pendingExport || state.loginReturn));
  }

  function requestDraftExit(destination, trigger, fromHistory = false) {
    const leavingDraft = isDraftScreen(state.screen) && !isDraftScreen(destination);
    if (!state.logged && leavingDraft && hasDraftChanges(state)) {
      state.leaveDraft = { destination, trigger, fromHistory };
      render();
      return;
    }

    if (fromHistory) {
      flushPendingSave(destination);
      state.screen = state.hist.pop();
      render();
    } else {
      go(destination);
    }
  }

  function navigateFromButton(destination) {
    if (destination === 'P1') {
      requestDraftExit('P1', '.wordmark');
      return;
    }

    if (destination === 'P4') {
      if (state.screen === 'P3') {
        const invalidField = firstInvalidExportField(state.data);
        if (invalidField) {
          state.open = invalidField.section;
          // Si el error está en una tarjeta cerrada, se abre para mostrar el campo.
          const [, index] = invalidField.id.split('.');
          const entry = state.data[invalidField.section][index];
          if (entry?.id != null) state.openItems[entry.id] = true;
          render();
          document.getElementById(invalidField.id)?.focus();
          return;
        }
      }
      state.exportErr = false;
    }

    go(destination);
  }

  // Describe el control enfocado con selectores estables, porque render() lo reemplaza por uno nuevo.
  function describeControl(element) {
    if (!element || !screen.contains(element)) return null;
    const selectors = [];
    const attribute = clickAttributes.find(name => element.hasAttribute(`data-${name}`));
    if (attribute) selectors.push(`[data-${attribute}="${CSS.escape(element.dataset[attribute])}"]`);
    if (element.id) selectors.push(`#${CSS.escape(element.id)}`);
    // Una opción del menú «Más opciones» desaparece al cerrarse: el foco vuelve a su botón.
    const kebab = element.closest('.menu-anchor')?.querySelector('[data-menu]');
    if (kebab && kebab !== element) selectors.push(`[data-menu="${CSS.escape(kebab.dataset.menu)}"]`);
    return selectors.length ? selectors : null;
  }

  // Al cambiar de pantalla, el foco va al título para que el teclado y el lector de pantalla empiecen por ahí.
  function focusHeading() {
    const heading = screen.querySelector('h1');
    if (!heading) return;
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }

  function focusAfterRender(sameScreen, focusedMenu, focusedField, focusedControl, closedDialog, firstRender) {
    const modal = screen.querySelector('.modal');
    if (!modal) {
      const returnTo = dialogReturn;
      dialogReturn = null;
      if (closedDialog) {
        // Tras cerrar un diálogo, el foco vuelve al control que lo abrió.
        const target = returnTo?.map(selector => screen.querySelector(selector)).find(Boolean);
        if (target) {
          target.focus({ preventScroll: true });
          return;
        }
      }
      if (sameScreen && focusedMenu != null) {
        screen.querySelector(`[data-menu="${focusedMenu}"]`)?.focus({ preventScroll: true });
      } else if (sameScreen && focusedField) {
        restoreFocusedField(focusedField);
      } else if (sameScreen && focusedControl && !closedDialog) {
        focusedControl.map(selector => screen.querySelector(selector)).find(Boolean)?.focus({ preventScroll: true });
      } else if (!firstRender && (!sameScreen || closedDialog) && !toolbar.contains(document.activeElement)) {
        // La barra del prototipo conserva su foco para poder usar «Atrás» o «Reiniciar» varias veces seguidas.
        focusHeading();
      }
      return;
    }

    const backdrop = modal.parentElement;
    for (const element of screen.children) {
      if (element !== backdrop) element.inert = true;
    }
    if (state.leaveDraft) modal.setAttribute('aria-modal', 'true');
    const focusTarget = modal.querySelector('[data-act="draftStay"]') || modal;
    focusTarget.focus({ preventScroll: true });
  }

  // El menú de un CV se abre hacia arriba si hacia abajo lo taparía la barra del prototipo o el borde de la ventana.
  function placeRecordMenu() {
    const menu = screen.querySelector('.menu');
    if (!menu) return;
    const rect = menu.getBoundingClientRect();
    const toolbarTop = toolbar.getBoundingClientRect().top;
    const limit = Math.min(window.innerHeight, toolbarTop > rect.top ? toolbarTop : Infinity);
    if (rect.bottom <= limit) return;
    const anchorTop = menu.parentElement.getBoundingClientRect().top;
    if (anchorTop - rect.height >= 0) {
      menu.classList.add('menu-up');
    } else {
      menu.scrollIntoView({ block: 'nearest' });
    }
  }

  // Un nuevo render reemplaza el control enfocado: si sigue en la pantalla, se le devuelve el foco y el cursor.
  function readFocusedField() {
    const active = document.activeElement;
    if (!active?.id || !screen.contains(active)) return null;
    const field = { id: active.id };
    try {
      field.start = active.selectionStart;
      field.end = active.selectionEnd;
    } catch {
      // Algunos tipos de campo, como el correo, no exponen la selección.
    }
    return field;
  }

  function restoreFocusedField({ id, start, end }) {
    const element = document.getElementById(id);
    if (!element || element.disabled || !screen.contains(element)) return;
    element.focus({ preventScroll: true });
    if (start != null) {
      try {
        element.setSelectionRange(start, end);
      } catch {
        // Sin selección disponible, alcanza con el foco.
      }
    }
  }

  function render() {
    const focusedMenu = document.activeElement?.getAttribute('data-menu');
    const focusedField = readFocusedField();
    const focusedControl = describeControl(document.activeElement);
    const hadDialog = Boolean(screen.querySelector('.modal'));
    const scrollPositions = SCROLL_PANELS.map(selector => screen.querySelector(selector)?.scrollTop);
    const firstRender = previousScreen === undefined;
    const sameScreen = previousScreen === state.screen;
    previousScreen = state.screen;

    const dialog = state.leaveDraft ? renderDiscardDialog() : '';
    screen.innerHTML = renderScreen(state) + renderToast(state.toast, state.toastAct) + dialog;
    syncThemeToggle();
    const hasDialog = Boolean(screen.querySelector('.modal'));
    if (hasDialog && !hadDialog) dialogReturn = focusedControl;
    focusAfterRender(sameScreen, focusedMenu, focusedField, focusedControl, hadDialog && !hasDialog, firstRender);
    placeRecordMenu();

    if (sameScreen) {
      SCROLL_PANELS.forEach((selector, index) => {
        const panel = screen.querySelector(selector);
        if (panel && scrollPositions[index] != null) panel.scrollTop = scrollPositions[index];
      });
    }
    if (state.screen === 'S2') runUpload();
    syncDocumentTitle();
  }

  // Cada pantalla tiene su título. Como en un editor de documentos, la pestaña muestra el nombre del CV mientras se edita o revisa.
  function syncDocumentTitle() {
    const cvName = state.cvName.trim() || 'Sin título';
    if (state.screen === 'P3') document.title = `${cvName} · Editar · Uply`;
    else if (state.screen === 'P4') document.title = `${cvName} · Revisar y exportar · Uply`;
    else document.title = SCREEN_TITLES[state.screen] ? `${SCREEN_TITLES[state.screen]} · Uply` : APP_TITLE;
  }

  // Los mensajes de estado se anuncian desde una región viva fija, fuera de lo que render() reemplaza.
  function announce(message) {
    clearTimeout(announceTimer);
    announcer.textContent = '';
    announceTimer = setTimeout(() => {
      const text = document.createElement('div');
      text.innerHTML = message;
      announcer.textContent = text.textContent.trim();
    }, 100);
  }

  function isToastInUse() {
    return Boolean(screen.querySelector('.toast:hover, .toast:focus-within'));
  }

  function notify(message, action = null, duration = TOAST_DURATION) {
    state.toast = message;
    state.toastAct = action;
    render();
    announce(action ? `${message}. Opción disponible en el aviso: ${action[1]}.` : message);
    clearTimeout(toastTimer);
    // Un aviso con acción no se cierra mientras tiene el foco o el puntero encima.
    const hideToast = () => {
      if (action && isToastInUse()) {
        toastTimer = setTimeout(hideToast, 1000);
        return;
      }
      state.toast = '';
      state.toastAct = null;
      render();
    };
    toastTimer = setTimeout(hideToast, duration);
  }

  /* Simulación de importación */
  function startImport(fileName) {
    state.fileName = fileName;
    go('S2');
  }

  function runUpload() {
    clearTimeout(uploadProgressTimer);
    requestAnimationFrame(() => {
      document.getElementById('prog')?.classList.add('is-running');
    });
    announce('Subiendo tu CV…');
    uploadProgressTimer = setTimeout(() => {
      const label = document.getElementById('stepTxt');
      if (label) label.textContent = 'Extrayendo tus datos…';
      announce('Extrayendo tus datos…');
    }, 800);
    clearTimeout(uploadDoneTimer);
    uploadDoneTimer = setTimeout(completeUpload, 1700);
  }

  function completeUpload() {
    if (state.screen !== 'S2') return;
    if (state.simErr) {
      go('S3');
      return;
    }

    state.data = sampleData();
    state.fromImport = true;
    state.cvName = state.fileName.replace(/\.[^.]+$/, '');
    state.undo = [];
    state.openItems = {};
    state.tplOpen = !state.tplClosedByUser;
    startCv();
    state.hist = state.hist.filter(id => id !== 'S1' && id !== 'S2');
    go('P3');
  }

  /* Borradores y guardado del editor */
  function snapshot() {
    state.undo.push(JSON.stringify(state.data));
    if (state.undo.length > UNDO_LIMIT) state.undo.shift();
  }

  function markSaving() {
    state.save = 'saving';
    updateEditor();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      if (state.logged && state.screen === 'P3' && !isUntouchedNewCv()) saveCv();
      state.save = state.logged ? 'saved' : 'local';
      updateEditor();
    }, SAVE_DELAY);
  }

  function updateEditor() {
    const saveIndicator = document.getElementById('saveInd');
    const preview = document.getElementById('preview');
    const undoButton = document.getElementById('undoBtn');
    if (saveIndicator) saveIndicator.innerHTML = renderSaveStatus(state);
    announceSaveStatus();
    if (preview) preview.innerHTML = renderCvDocument(state.data);
    if (undoButton) undoButton.disabled = !state.undo.length;
  }

  // Anuncia el estado del guardado una vez por cambio, sin repetir «Guardando…» en cada tecla.
  function announceSaveStatus() {
    if (state.screen !== 'P3' || state.save === 'saving') return;
    const status = renderSaveStatus(state);
    if (status === lastSaveAnnouncement) return;
    lastSaveAnnouncement = status;
    announce(status);
  }

  function refreshEditor() {
    markSaving();
    render();
  }

  function setFieldValue(path, value) {
    const segments = path.split('.');
    const fieldName = segments.pop();
    let parent = state.data;
    for (const key of segments) parent = parent[key];
    parent[fieldName] = value;
  }

  function startBlankCv(openPersonal) {
    state.data = blankData();
    state.fromImport = false;
    state.cvName = 'Mi CV';
    state.undo = [];
    state.openItems = {};
    state.tplOpen = !state.tplClosedByUser;
    if (openPersonal) state.open = 'personal';
    startCv();
    go('P3');
  }

  function startCv() {
    state.editing = null;
    state.draftBaseline = state.fromImport ? null : serializeCv(state);
    if (state.logged) {
      // Un CV importado aparece en Mis CV al entrar al editor; uno en blanco espera al primer cambio.
      if (!isUntouchedNewCv()) saveCv();
      state.save = 'saved';
    } else {
      state.save = 'local';
    }
  }

  // Un CV nuevo que sigue igual que la plantilla en blanco no se guarda en Mis CV.
  function isUntouchedNewCv() {
    return state.editing == null && !hasDraftChanges(state);
  }

  function saveCv() {
    const record = serializeCv(state);
    state.draftBaseline = record;
    if (state.editing != null && state.cvs[state.editing]) {
      state.cvs[state.editing] = record;
    } else {
      state.cvs.push(record);
      state.editing = state.cvs.length - 1;
    }
  }

  function stayInDraft() {
    const { trigger } = state.leaveDraft;
    state.leaveDraft = null;
    render();
    document.querySelector(trigger)?.focus();
  }

  function discardDraft() {
    const { destination, fromHistory } = state.leaveDraft;
    const saved = state.cvs[state.editing];
    clearTimeout(saveTimer);
    state.data = saved ? JSON.parse(saved.data) : blankData();
    state.cvName = saved ? saved.name : 'Mi CV';
    state.draftBaseline = serializeCv(state);
    state.editing = null;
    state.open = 'personal';
    state.undo = [];
    state.openItems = {};
    state.fromImport = false;
    state.pendingExport = false;
    state.exportDialog = false;
    state.exportErr = false;
    state.emailErr = false;
    state.toast = '';
    state.toastAct = null;
    if (fromHistory) state.hist.pop();
    state.hist = state.hist.filter(id => !isDraftScreen(id));
    go(destination, true);
  }

  function undoDraftChange() {
    if (!state.undo.length) return;
    state.data = JSON.parse(state.undo.pop());
    refreshEditor();
    notify('Se deshizo el último cambio');
  }

  /* Acciones de edición */
  function toggleAccordion(section) {
    if (section === 'tpl') {
      // Cerrar la plantilla no toca el formulario abierto, y la decisión se respeta durante la sesión.
      state.tplOpen = !state.tplOpen;
      state.tplClosedByUser = !state.tplOpen;
    } else {
      state.open = state.open === section ? null : section;
    }
    render();
    screen.querySelector(`[data-open="${section}"]`)?.focus({ preventScroll: true });
  }

  function setTemplate(templateId) {
    snapshot();
    state.data.tpl = templateId;
    refreshEditor();
  }

  function chooseTemplate(templateId) {
    if (state.data.tpl === templateId) return;
    setTemplate(templateId);
    notify('Plantilla: ' + getTemplateName(templateId));
  }

  function setPhoto(photo, message) {
    snapshot();
    state.data.personal.foto = photo;
    refreshEditor();
    notify(message);
  }

  function readPhoto(file) {
    const reader = new FileReader();
    reader.onload = () => setPhoto(reader.result, 'Foto agregada');
    reader.readAsDataURL(file);
  }

  function blankCustomField() {
    return { id: nextId++, label: '', value: '' };
  }

  function addCustomSection() {
    snapshot();
    state.data.custom = state.data.custom || [];
    const section = { id: nextId++, title: '', hidden: false, fields: [blankCustomField()] };
    state.data.custom.push(section);
    state.open = 'c' + section.id;
    refreshEditor();
    const title = screen.querySelector(`[data-ctitle="${state.data.custom.length - 1}"]`);
    if (title) {
      title.focus();
      title.scrollIntoView({ block: 'nearest' });
    }
  }

  function addCustomField(sectionIndex) {
    snapshot();
    state.data.custom[sectionIndex].fields.push(blankCustomField());
    refreshEditor();
  }

  function moveItem(items, index, offset) {
    const destination = Number(index) + Number(offset);
    snapshot();
    [items[index], items[destination]] = [items[destination], items[index]];
    refreshEditor();
  }

  function moveCustomField(path) {
    const [sectionIndex, fieldIndex, offset] = path.split('.');
    moveItem(state.data.custom[sectionIndex].fields, fieldIndex, offset);
  }

  function deleteCustomField(path) {
    const [sectionIndex, fieldIndex] = path.split('.');
    snapshot();
    state.data.custom[sectionIndex].fields.splice(fieldIndex, 1);
    refreshEditor();
    notify('Campo eliminado · podés deshacerlo');
  }

  function deleteCustomSection(index) {
    snapshot();
    state.data.custom.splice(index, 1);
    state.open = null;
    refreshEditor();
    notify('Sección eliminada · podés deshacerla');
  }

  // Una entrada nueva aparece abierta, con el foco en su primer campo.
  function addEntry(section) {
    snapshot();
    const entry = { id: nextId++, a: '', b: '', d: '', h: '', t: '', on: true };
    state.data[section].push(entry);
    state.openItems[entry.id] = true;
    refreshEditor();
    const firstField = document.getElementById(`${section}.${state.data[section].length - 1}.a`);
    if (firstField) {
      firstField.focus();
      firstField.scrollIntoView({ block: 'nearest' });
    }
  }

  function toggleEntry(path) {
    const [section, index] = path.split('.');
    const entry = state.data[section][index];
    if (!entry) return;
    state.openItems[entry.id] = !state.openItems[entry.id];
    render();
    document.getElementById(`itog-${section}-${index}`)?.focus({ preventScroll: true });
  }

  function moveEntry(path) {
    const [section, index, offset] = path.split('.');
    moveItem(state.data[section], index, offset);
  }

  function deleteEntry(path) {
    const [section, index] = path.split('.');
    snapshot();
    state.data[section].splice(index, 1);
    refreshEditor();
    notify('Elemento eliminado · podés deshacerlo');
  }

  function readYear(value) {
    const match = String(value).match(/(\d{4})/);
    return match ? Number(match[1]) : 0;
  }

  function endYear(entry) {
    return entry.h === 'Actual' ? 9999 : readYear(entry.h);
  }

  function sortEntries(section) {
    snapshot();
    state.data[section].sort((first, second) => (
      endYear(second) - endYear(first) || readYear(second.d) - readYear(first.d)
    ));
    refreshEditor();
  }

  /* Versiones guardadas y papelera */
  function editSavedCv(index) {
    const record = state.cvs[index];
    state.data = JSON.parse(record.data);
    state.cvName = record.name;
    state.fromImport = false;
    state.undo = [];
    state.editing = Number(index);
    state.draftBaseline = record;
    state.openItems = {};
    state.tplOpen = false;
    go('P3');
  }

  function startCopy() {
    state.cvName += ' (copia)';
    state.undo = [];
    state.openItems = {};
    state.tplOpen = false;
    state.fromImport = false;
    startCv();
    go('P3');
    notify('Copia creada: adaptala a la nueva postulación');
  }

  function duplicateSavedCv(index) {
    const record = state.cvs[index];
    state.data = JSON.parse(record.data);
    state.cvName = record.name;
    startCopy();
  }

  function toggleRecordMenu(index) {
    const recordIndex = Number(index);
    state.menu = state.menu === recordIndex ? null : recordIndex;
    render();
  }

  function requestDelete(index) {
    state.menu = null;
    state.confirmDel = Number(index);
    render();
  }

  function cancelDelete() {
    state.confirmDel = null;
    render();
  }

  function moveCvToTrash() {
    const index = state.confirmDel;
    const [record] = state.cvs.splice(index, 1);
    const { name, data } = record;
    state.confirmDel = null;
    state.trash.unshift({ name, data, days: TRASH_RETENTION_DAYS });
    state.lastDel = { i: index, c: record };
    if (state.editing === index) state.editing = null;
    else if (state.editing > index) state.editing--;
    notify(`«${escapeHtml(name)}» se movió a la Papelera`, ['undoDel', 'Deshacer'], 6000);
    // El foco pasa a «Deshacer»: así se alcanza con teclado y el aviso no se cierra mientras lo tenga.
    screen.querySelector('#toastAction')?.focus({ preventScroll: true });
  }

  function undoDeletion() {
    if (!state.lastDel) return;
    const { i: index, c: record } = state.lastDel;
    state.trash = state.trash.filter(item => item.data !== record.data || item.name !== record.name);
    state.cvs.splice(index, 0, record);
    if (state.editing != null && state.editing >= index) state.editing++;
    state.lastDel = null;
    notify('Se restauró el CV');
    screen.querySelector(`[data-menu="${index}"]`)?.focus({ preventScroll: true });
  }

  function restoreCv(index) {
    const [record] = state.trash.splice(Number(index), 1);
    state.cvs.push({ name: record.name, data: record.data });
    render();
    notify(`«${escapeHtml(record.name)}» se restauró en Mis CV`);
  }

  function requestPurge(index) {
    state.confirmPurge = Number(index);
    render();
  }

  function cancelPurge() {
    state.confirmPurge = null;
    render();
  }

  function purgeCv() {
    const [record] = state.trash.splice(state.confirmPurge, 1);
    state.confirmPurge = null;
    if (state.lastDel && state.lastDel.c.data === record.data) state.lastDel = null;
    notify(`«${escapeHtml(record.name)}» se eliminó definitivamente`);
  }

  /* Sesión y exportación simuladas */
  // Si se inicia sesión con un CV en curso, el borrador se guarda y se vuelve a la misma pantalla.
  function showLogin() {
    state.pendingExport = false;
    state.loginReturn = ['P3', 'P4'].includes(state.screen) ? state.screen : null;
    state.loginSavesDraft = Boolean(state.loginReturn) && !isUntouchedNewCv();
    clearLoginForm();
    go('S5');
  }

  function loginFromDraftDialog() {
    state.leaveDraft = null;
    showLogin();
  }

  function returnToDraftAfterLogin() {
    const destination = state.loginReturn;
    const saved = state.loginSavesDraft;
    state.loginReturn = null;
    state.loginSavesDraft = false;
    if (saved) {
      saveCv();
      state.save = 'saved';
    }
    state.hist.pop();
    state.screen = destination;
    if (saved) notify(`Guardamos «${escapeHtml(state.cvName.trim() || 'Mi CV')}» en Mis CV`, null, EXPORT_TOAST_DURATION);
    else render();
  }

  /* Exportación a PDF mediante el diálogo de impresión del navegador */
  function printCv(data, name) {
    document.getElementById('print-root')?.remove();
    const printRoot = document.createElement('div');
    printRoot.id = 'print-root';
    printRoot.innerHTML = `<article class="${getPaperClass(data)}">${renderCvDocument(data)}</article>`;
    document.body.append(printRoot);
    // El navegador propone el título del documento como nombre del archivo PDF.
    document.title = name.trim() || 'Mi CV';

    const cleanUp = () => {
      window.removeEventListener('afterprint', cleanUp);
      printRoot.remove();
      syncDocumentTitle();
    };
    window.addEventListener('afterprint', cleanUp);
    window.print();
  }

  // Tras exportar se vuelve a la revisión, así cancelar el diálogo no obliga a rehacer el recorrido.
  function finishExport(savedToAccount) {
    if (state.screen === 'S5') {
      state.hist.pop();
      state.screen = 'P4';
      render();
    }
    // El aviso se muestra después del diálogo, que en la mayoría de los navegadores bloquea la página.
    printCv(state.data, state.cvName);
    if (savedToAccount) {
      notify('Tu CV está listo y quedó guardado en Mis CV', ['toMyCvs', 'Ir a Mis CV'], EXPORT_TOAST_DURATION);
    } else {
      notify('Tu CV está listo. No se guardó en tu cuenta', null, EXPORT_TOAST_DURATION);
    }
    screen.querySelector('[data-act="export"]')?.focus({ preventScroll: true });
  }

  function downloadSavedCv(index) {
    const record = state.cvs[index];
    state.menu = null;
    render();
    if (record) printCv(JSON.parse(record.data), record.name);
  }

  function saveExport() {
    saveCv();
    state.save = 'saved';
  }

  function exportCv() {
    state.exportErr = !state.cvName.trim();
    if (state.exportErr) {
      render();
      return;
    }
    if (state.logged) {
      saveExport();
      finishExport(true);
    } else {
      // Sin sesión no se navega al login: se ofrece descargar o guardar con el mismo peso.
      state.exportDialog = true;
      render();
    }
  }

  function closeExportDialog() {
    state.exportDialog = false;
    render();
    screen.querySelector('[data-act="export"]')?.focus({ preventScroll: true });
  }

  function exportWithLogin() {
    state.exportDialog = false;
    state.pendingExport = true;
    state.loginReturn = null;
    state.loginSavesDraft = false;
    clearLoginForm();
    go('S5');
  }

  function clearLoginForm() {
    state.loginErrs = { mail: '', pass: '' };
    state.loginForm = { mail: '', pass: '' };
  }

  // Cada campo muestra su propio error; el prototipo no simula credenciales incorrectas.
  function validateLogin({ mail, pass }) {
    let mailError = '';
    if (!mail.trim()) mailError = 'Ingresá tu correo electrónico';
    else if (!isValidEmail(mail.trim())) mailError = 'El correo no tiene un formato válido (ej: nombre@mail.com)';
    return { mail: mailError, pass: pass ? '' : 'Ingresá tu contraseña' };
  }

  function logIn() {
    state.loginForm = {
      mail: document.getElementById('lgMail').value,
      pass: document.getElementById('lgPass').value,
    };
    state.loginErrs = validateLogin(state.loginForm);
    if (state.loginErrs.mail || state.loginErrs.pass) {
      render();
      document.getElementById(state.loginErrs.mail ? 'lgMail' : 'lgPass').focus();
      return;
    }

    state.logged = true;
    sessionToggle.checked = true;
    clearLoginForm();
    if (state.pendingExport) {
      saveExport();
      state.pendingExport = false;
      finishExport(true);
    } else if (state.loginReturn) {
      returnToDraftAfterLogin();
    } else {
      go('P5');
    }
  }

  function exportWithoutSaving() {
    state.pendingExport = false;
    if (state.exportDialog) {
      state.exportDialog = false;
      render();
    }
    finishExport(false);
  }

  function simulateSession(event) {
    state.logged = event.target.checked;
    if (state.logged && ['P3', 'P4'].includes(state.screen)) {
      if (!isUntouchedNewCv()) saveCv();
      state.save = 'saved';
    } else if (!state.logged && state.save === 'saved') {
      state.save = 'local';
    }
    render();
  }

  /* Delegación de eventos sobre las pantallas reemplazadas por render() */
  const actions = {
    'start-cero': () => startBlankCv(true),
    'start-exist': () => go('S1'),
    sample: () => startImport('cv-lucia-2025.pdf'),
    manual: () => startBlankCv(false),
    photoSample: () => setPhoto('ejemplo', 'Foto agregada'),
    photoDel: () => setPhoto('', 'Foto quitada · podés deshacerlo'),
    delNo: cancelDelete,
    delYes: moveCvToTrash,
    undoDel: undoDeletion,
    purgeNo: cancelPurge,
    purgeYes: purgeCv,
    undo: undoDraftChange,
    home: () => requestDraftExit(state.logged ? 'P5' : 'P1', '[data-act="home"]'),
    draftStay: stayInDraft,
    draftDiscard: discardDraft,
    draftLogin: loginFromDraftDialog,
    toLogin: showLogin,
    miinfo: () => notify('«Mi información» queda fuera del recorrido de este wireflow'),
    export: exportCv,
    login: logIn,
    noSave: exportWithoutSaving,
    exportLogin: exportWithLogin,
    exportClose: closeExportDialog,
    toMyCvs: () => go('P5'),
  };

  const clickHandlers = {
    menu: toggleRecordMenu,
    askdel: requestDelete,
    restore: restoreCv,
    purge: requestPurge,
    go: navigateFromButton,
    open: toggleAccordion,
    tpl: chooseTemplate,
    addsec: addCustomSection,
    addf: addCustomField,
    mvf: moveCustomField,
    delf: deleteCustomField,
    delsec: deleteCustomSection,
    add: addEntry,
    mv: moveEntry,
    del: deleteEntry,
    sort: sortEntries,
    item: toggleEntry,
    edit: editSavedCv,
    dup: duplicateSavedCv,
    dl: downloadSavedCv,
    act: action => {
      if (Object.hasOwn(actions, action)) actions[action]();
    },
  };
  const clickAttributes = Object.keys(clickHandlers);
  const clickSelector = clickAttributes.map(attribute => `[data-${attribute}]`).join(',');

  /* Ayuda del nombre de las tarjetas: se abre con clic, toque o foco de teclado, y se cierra con Escape o clic afuera */
  function setHelp(button, open) {
    const popover = document.getElementById(button.getAttribute('aria-controls'));
    if (!popover) return;
    button.setAttribute('aria-expanded', String(open));
    popover.hidden = !open;
  }

  function closeHelp(except) {
    screen.querySelectorAll('[data-help][aria-expanded="true"]').forEach(button => {
      if (button !== except) setHelp(button, false);
    });
  }

  function handleClick(event) {
    if (event.target.closest('.help-pop')) return;
    const helpButton = event.target.closest('[data-help]');
    if (helpButton) {
      closeHelp(helpButton);
      setHelp(helpButton, helpButton.getAttribute('aria-expanded') !== 'true');
      return;
    }

    // Clic sobre el fondo del diálogo de descarga: se cierra sin perder nada.
    if (state.exportDialog && event.target.classList.contains('modal-back')) {
      closeExportDialog();
      return;
    }

    const control = event.target.closest(clickSelector);
    const menuAction = control && (control.hasAttribute('data-menu') || control.closest('[data-inmenu]'));
    if (state.menu != null && !menuAction) {
      state.menu = null;
      if (!control) {
        render();
        return;
      }
    }
    if (!control || control.disabled) return;
    const action = clickAttributes.find(attribute => control.hasAttribute(`data-${attribute}`));
    clickHandlers[action](control.dataset[action]);
  }

  function showFieldValidity(input, invalid = invalidFieldValue(input.dataset.validate, input.value)) {
    const field = input.closest('.field');
    const message = field.querySelector('.errmsg');
    field.classList.toggle('err', invalid);
    // Conserva las ayudas visibles que ya describen el campo y solo suma o quita el error.
    const descriptions = (input.getAttribute('aria-describedby') || '').split(' ')
      .filter(id => id && id !== message.id);
    if (invalid) {
      input.setAttribute('aria-invalid', 'true');
      descriptions.push(message.id);
    } else {
      input.removeAttribute('aria-invalid');
    }
    if (descriptions.length) input.setAttribute('aria-describedby', descriptions.join(' '));
    else input.removeAttribute('aria-describedby');
    message.hidden = !invalid;
  }

  function syncCardTitle(title, value) {
    if (!title) return;
    title.textContent = value || UNNAMED_LABEL;
    title.classList.toggle('is-unnamed', !value);
  }

  function handleInput({ target: input }) {
    if (input.dataset.f) {
      if (!recordedTypingSnapshot) {
        snapshot();
        recordedTypingSnapshot = true;
      }
      setFieldValue(input.dataset.f, input.value);
      if (input.dataset.validate && input.hasAttribute('aria-invalid')) showFieldValidity(input);
      if (input.hasAttribute('data-email') && state.emailErr && isValidEmail(input.value)) {
        state.emailErr = false;
        showFieldValidity(input, false);
      }
      markSaving();
    }
    if (input.dataset.ctitle !== undefined) {
      syncCardTitle(document.getElementById('ct' + input.dataset.ctitle), input.value);
    }
    if (input.dataset.titleTarget) {
      syncCardTitle(document.getElementById(input.dataset.titleTarget), input.value);
    }
    if (input.id === 'lgMail' || input.id === 'lgPass') {
      const key = input.id === 'lgMail' ? 'mail' : 'pass';
      state.loginForm[key] = input.value;
      if (state.loginErrs[key]) {
        state.loginErrs[key] = '';
        showFieldValidity(input, false);
      }
    }
    if (input.id === 'cvName') {
      state.cvName = input.value;
      markSaving();
      syncDocumentTitle();
    }
    if (input.id === 'expName') {
      state.cvName = input.value;
      syncDocumentTitle();
    }
  }

  function handleFocusOut({ target: input }) {
    if (input.dataset.validate) showFieldValidity(input);
    if (input.hasAttribute('data-email')) {
      state.emailErr = Boolean(input.value) && !isValidEmail(input.value);
      showFieldValidity(input, state.emailErr);
    }
  }

  function handleChange({ target: input }) {
    if (input.id === 'file' && input.files[0]) startImport(input.files[0].name);
    if (input.id === 'photoFile' && input.files[0]) readPhoto(input.files[0]);
    if (input.id === 'tplSel') setTemplate(input.value);

    const { tog, hide, chide, current } = input.dataset;
    if (tog) {
      const [section, index] = tog.split('.');
      snapshot();
      state.data[section][index].on = input.checked;
      refreshEditor();
      document.getElementById(input.id)?.focus();
    } else if (current) {
      // La casilla reemplaza escribir «Actual»: guarda ese valor o limpia la fecha y lleva el foco al campo.
      const [section, index] = current.split('.');
      snapshot();
      state.data[section][index].h = input.checked ? CURRENT_END : '';
      refreshEditor();
      document.getElementById(input.checked ? input.id : `${current}.h`)?.focus();
    } else if (hide) {
      snapshot();
      state.data.hidden[hide] = input.checked;
      refreshEditor();
    } else if (chide !== undefined) {
      snapshot();
      state.data.custom[chide].hidden = input.checked;
      refreshEditor();
    }
  }

  screen.addEventListener('click', handleClick);
  // Un clic en cualquier otro lugar del documento cierra la ayuda abierta.
  document.addEventListener('click', ({ target }) => {
    if (!target.closest('[data-help], .help-pop')) closeHelp();
  });
  // Los formularios son semánticos, pero la acción la resuelve el clic del botón de envío.
  screen.addEventListener('submit', event => event.preventDefault());
  screen.addEventListener('input', handleInput);
  screen.addEventListener('change', handleChange);
  screen.addEventListener('focusout', handleFocusOut);
  screen.addEventListener('focusin', ({ target }) => {
    if (target.dataset.f) recordedTypingSnapshot = false;
    // Con teclado, la ayuda se muestra al llegar al botón; con mouse o toque la abre el clic.
    if (target.dataset.help && target.matches(':focus-visible')) {
      closeHelp(target);
      setHelp(target, true);
    }
  });
  screen.addEventListener('focusout', ({ target, relatedTarget }) => {
    if (target.dataset.help && !target.closest('.help-anchor').contains(relatedTarget)) setHelp(target, false);
  });
  screen.addEventListener('dragover', event => {
    if (event.target.closest('#drop')) event.preventDefault();
  });
  screen.addEventListener('drop', event => {
    if (!event.target.closest('#drop')) return;
    event.preventDefault();
    startImport(event.dataTransfer.files[0]?.name ?? 'mi-cv.pdf');
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const openHelp = screen.querySelector('[data-help][aria-expanded="true"]');
    if (openHelp) {
      event.preventDefault();
      setHelp(openHelp, false);
      openHelp.focus();
    } else if (state.leaveDraft) {
      event.preventDefault();
      stayInDraft();
    } else if (state.exportDialog) {
      event.preventDefault();
      closeExportDialog();
    } else if (screen.querySelector('.modal .close')) {
      // Escape equivale a la X en el resto de los diálogos: subir CV, error de lectura y confirmaciones de borrado.
      event.preventDefault();
      screen.querySelector('.modal .close').click();
    } else if (state.menu != null) {
      event.preventDefault();
      const menuIndex = state.menu;
      state.menu = null;
      render();
      screen.querySelector(`[data-menu="${menuIndex}"]`)?.focus({ preventScroll: true });
    }
  });

  backButton.onclick = back;
  document.getElementById('bReset').onclick = reset;
  sessionToggle.onchange = simulateSession;
  uploadErrorToggle.onchange = event => {
    state.simErr = event.target.checked;
  };
  reset();
})();
