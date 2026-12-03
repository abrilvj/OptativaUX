(() => {
  const {
    TRASH_RETENTION_DAYS, blankData, sampleData, getTemplateName, invalidFieldValue, isValidEmail,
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

  const SCROLL_PANELS = ['.sidecol', '.tpl-list', '.preview-wrap'];
  const SAVE_DELAY = 900;
  const TOAST_DURATION = 1800;
  const EXPORT_TOAST_DURATION = 6000;
  const UNDO_LIMIT = 30;

  let state;
  let previousScreen;
  let nextId = 100;
  let saveTimer;
  let toastTimer;
  let uploadProgressTimer;
  let recordedTypingSnapshot = false;

  /* Estado, navegación y ciclo de renderizado */
  function reset() {
    state = {
      screen: 'P1',
      hist: [],
      logged: sessionToggle.checked,
      simErr: uploadErrorToggle.checked,
      data: blankData(),
      cvName: 'Mi CV',
      open: 'personal',
      save: 'saved',
      undo: [],
      emailErr: false,
      exportErr: false,
      loginErr: '',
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
    state.menu = null;
    state.confirmDel = null;
    state.confirmPurge = null;
    if (!skipHistory && state.screen !== destination) {
      state.hist.push(state.screen);
    }
    state.screen = destination;
    render();
  }

  function back() {
    const destination = state.hist.at(-1);
    if (destination) requestDraftExit(destination, '#bBack', true);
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
          render();
          document.getElementById(invalidField.id)?.focus();
          return;
        }
      }
      state.exportErr = false;
    }

    go(destination);
  }

  function focusAfterRender(sameScreen, focusedMenu) {
    const modal = screen.querySelector('.modal');
    if (!modal) {
      if (sameScreen && focusedMenu != null) {
        screen.querySelector(`[data-menu="${focusedMenu}"]`)?.focus({ preventScroll: true });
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

  function render() {
    const focusedMenu = document.activeElement?.getAttribute('data-menu');
    const scrollPositions = SCROLL_PANELS.map(selector => screen.querySelector(selector)?.scrollTop);
    const sameScreen = previousScreen === state.screen;
    previousScreen = state.screen;

    const dialog = state.leaveDraft ? renderDiscardDialog() : '';
    screen.innerHTML = renderScreen(state) + renderToast(state.toast, state.toastAct) + dialog;
    syncThemeToggle();
    toolbar.inert = Boolean(state.leaveDraft);
    focusAfterRender(sameScreen, focusedMenu);

    if (sameScreen) {
      SCROLL_PANELS.forEach((selector, index) => {
        const panel = screen.querySelector(selector);
        if (panel && scrollPositions[index] != null) panel.scrollTop = scrollPositions[index];
      });
    }
    if (state.screen === 'S2') runUpload();
    syncDocumentTitle();
  }

  // Como en un editor de documentos, la pestaña muestra el nombre del CV mientras se edita o revisa.
  function syncDocumentTitle() {
    const editingCv = state.screen === 'P3' || state.screen === 'P4';
    document.title = editingCv ? `${state.cvName.trim() || 'Sin título'} · Uply` : APP_TITLE;
  }

  function notify(message, action = null, duration = TOAST_DURATION) {
    state.toast = message;
    state.toastAct = action;
    render();
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      state.toast = '';
      state.toastAct = null;
      render();
    }, duration);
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
    uploadProgressTimer = setTimeout(() => {
      const label = document.getElementById('stepTxt');
      if (label) label.textContent = 'Extrayendo tus datos…';
    }, 800);
    setTimeout(completeUpload, 1700);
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
    if (preview) preview.innerHTML = renderCvDocument(state.data);
    if (undoButton) undoButton.disabled = !state.undo.length;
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
    if (openPersonal) state.open = 'personal';
    startCv();
    go('P3');
  }

  function startCv() {
    state.editing = null;
    state.draftBaseline = state.fromImport ? null : serializeCv(state);
    if (state.logged) {
      // Un CV importado aparece en Mis CVs al entrar al editor; uno en blanco espera al primer cambio.
      if (!isUntouchedNewCv()) saveCv();
      state.save = 'saved';
    } else {
      state.save = 'local';
    }
  }

  // Un CV nuevo que sigue igual que la plantilla en blanco no se guarda en Mis CVs.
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
    state.fromImport = false;
    state.pendingExport = false;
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
    state.open = state.open === section ? null : section;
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

  function addEntry(section) {
    snapshot();
    state.data[section].push({ id: nextId++, a: '', b: '', d: '', h: '', t: '', on: true });
    refreshEditor();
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
    go('P3');
  }

  function startCopy() {
    state.cvName += ' (copia)';
    state.undo = [];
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
  }

  function undoDeletion() {
    if (!state.lastDel) return;
    const { i: index, c: record } = state.lastDel;
    state.trash = state.trash.filter(item => item.data !== record.data || item.name !== record.name);
    state.cvs.splice(index, 0, record);
    if (state.editing != null && state.editing >= index) state.editing++;
    state.lastDel = null;
    notify('Se restauró el CV');
  }

  function restoreCv(index) {
    const [record] = state.trash.splice(Number(index), 1);
    state.cvs.push({ name: record.name, data: record.data });
    render();
    notify(`«${escapeHtml(record.name)}» se restauró en Mis CVs`);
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
    state.loginErr = '';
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
    if (saved) notify(`Guardamos «${escapeHtml(state.cvName.trim() || 'Mi CV')}» en Mis CVs`, null, EXPORT_TOAST_DURATION);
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
      notify('Tu CV está listo y quedó guardado en Mis CVs', ['toMyCvs', 'Ir a Mis CVs'], EXPORT_TOAST_DURATION);
    } else {
      notify('Tu CV está listo. No se guardó en tu cuenta', null, EXPORT_TOAST_DURATION);
    }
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
      state.pendingExport = true;
      state.loginReturn = null;
      state.loginSavesDraft = false;
      state.loginErr = '';
      go('S5');
    }
  }

  function logIn() {
    const email = document.getElementById('lgMail').value;
    const password = document.getElementById('lgPass').value;
    if (!isValidEmail(email) || !password) {
      state.loginErr = 'Revisá el correo y la contraseña.';
      render();
      return;
    }

    state.logged = true;
    sessionToggle.checked = true;
    state.loginErr = '';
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
    edit: editSavedCv,
    dup: duplicateSavedCv,
    dl: downloadSavedCv,
    act: action => {
      if (Object.hasOwn(actions, action)) actions[action]();
    },
  };
  const clickAttributes = Object.keys(clickHandlers);
  const clickSelector = clickAttributes.map(attribute => `[data-${attribute}]`).join(',');

  function handleClick(event) {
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
    if (invalid) {
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', message.id);
    } else {
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
    }
    message.hidden = !invalid;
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
      const title = document.getElementById('ct' + input.dataset.ctitle);
      if (title) title.textContent = input.value || '(sin nombre)';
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

    const { tog, hide, chide } = input.dataset;
    if (tog) {
      const [section, index] = tog.split('.');
      snapshot();
      state.data[section][index].on = input.checked;
      refreshEditor();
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
  // Los formularios son semánticos, pero la acción la resuelve el clic del botón de envío.
  screen.addEventListener('submit', event => event.preventDefault());
  screen.addEventListener('input', handleInput);
  screen.addEventListener('change', handleChange);
  screen.addEventListener('focusout', handleFocusOut);
  screen.addEventListener('focusin', ({ target }) => {
    if (target.dataset.f) recordedTypingSnapshot = false;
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
    if (event.key === 'Escape' && state.leaveDraft) {
      event.preventDefault();
      stayInDraft();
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
