const cvModel = (() => {
  const DEFAULT_TEMPLATE = 'harvard';
  const TRASH_RETENTION_DAYS = 30;
  // Valor guardado en la fecha de fin cuando el trabajo, el estudio o el proyecto sigue en curso.
  const CURRENT_END = 'Actual';
  // Nombre que se muestra cuando una tarjeta o sección todavía no tiene título.
  const UNNAMED_LABEL = '(sin nombre)';

  const blankData = () => ({
    personal: {
      foto: '', nombre: '', titulo: '', correo: '', telefono: '', ubicacion: '',
      web: '', linkedin: '', github: '', resumen: '',
    },
    exp: [],
    edu: [],
    skills: { tecnicas: '', idiomas: '', certs: '' },
    proy: [],
    custom: [],
    tpl: DEFAULT_TEMPLATE,
    hidden: { exp: false, edu: false, skills: false, proy: false },
  });

  const sampleData = () => ({
    personal: {
      foto: '',
      nombre: 'Lucía Gómez',
      titulo: 'Desarrolladora Backend',
      correo: 'lucia.gomez@mail.com',
      telefono: '+54 249 400 0000',
      ubicacion: 'Tandil, Buenos Aires',
      web: '',
      linkedin: 'linkedin.com/in/luciagomez',
      github: 'github.com/lgomez',
      resumen: 'Desarrolladora con 2 años de experiencia en APIs REST y bases de datos.',
    },
    exp: [
      { id: 1, a: 'Empresa A', b: 'Desarrolladora Backend Jr.', d: '03/2024', h: 'Actual', t: 'APIs en Node.js, PostgreSQL.', on: true },
      { id: 2, a: 'Bar Centro', b: 'Moza', d: '01/2022', h: '12/2023', t: 'Atención al público.', on: true },
    ],
    edu: [{ id: 3, a: 'UNICEN', b: 'Ingeniería de Sistemas', d: '03/2020', h: 'Actual', t: '', on: true }],
    skills: { tecnicas: 'Node.js, SQL, Docker, Git', idiomas: 'Inglés B2', certs: '' },
    proy: [{
      id: 4, a: 'Armador de CVs', b: 'Proyecto de cátedra', d: '03/2026', h: '06/2026',
      t: 'Wireflow y prototipo.', on: true,
    }],
    custom: [],
    tpl: DEFAULT_TEMPLATE,
    hidden: { exp: false, edu: false, skills: false, proy: false },
  });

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
      message: 'Ingresá un año (2023) o mes y año (03/2023).',
      accepts: isYearOrMonthYear,
    },
    // «Actual» lo guarda la casilla de trabajo o estudio en curso; ya no se escribe a mano.
    endDate: {
      message: 'Ingresá un año (2023) o mes y año (03/2023).',
      accepts: value => isYearOrMonthYear(value) || value === CURRENT_END,
    },
  };

  // Acepta aaaa o mm/aaaa, sin año 0000 ni meses fuera de 01–12.
  function isYearOrMonthYear(value) {
    return /^((0[1-9]|1[0-2])\/)?\d{4}$/.test(value) && !value.endsWith('0000');
  }

  function invalidFieldValue(rule, value) {
    const trimmed = String(value ?? '').trim();
    return trimmed !== '' && !fieldRules[rule].accepts(trimmed);
  }

  const templates = [
    [DEFAULT_TEMPLATE, 'Harvard (estándar)', 'Clásica, centrada. La más segura para ATS.'],
    ['compacta', 'Harvard compacta', 'Menos espacio: entra más en una página.'],
    ['moderna', 'Moderna', 'Alineada a la izquierda, títulos destacados.'],
  ];

  const sections = [
    ['personal', 'Datos personales'],
    ['exp', 'Experiencia'],
    ['edu', 'Educación'],
    ['skills', 'Habilidades'],
    ['proy', 'Proyectos'],
  ];

  const entryLabels = {
    exp: ['Empresa / Organización', 'Cargo', 'Responsabilidades y logros'],
    edu: ['Institución', 'Título', 'Descripción / logros'],
    proy: ['Nombre del proyecto', 'Rol', 'Descripción'],
  };

  // Etiqueta de la casilla que marca la fecha de fin como «Actualidad».
  const currentLabels = {
    exp: 'Trabajo actual',
    edu: 'Lo estoy cursando',
    proy: 'Proyecto en curso',
  };

  function getTemplateName(templateId) {
    const template = templates.find(([id]) => id === templateId) || templates[0];
    return template[1];
  }

  function isValidEmail(value) {
    return /^\S+@\S+\.\S+$/.test(value);
  }

  function firstInvalidExportField(data) {
    if (invalidFieldValue('phone', data.personal.telefono)) {
      return { section: 'personal', id: 'personal.telefono' };
    }

    for (const section of ['exp', 'edu', 'proy']) {
      if (data.hidden[section]) continue;
      const entries = data[section];
      for (const [index, entry] of entries.entries()) {
        if (!entry.on) continue;
        if (invalidFieldValue('startDate', entry.d)) return { section, id: `${section}.${index}.d` };
        if (invalidFieldValue('endDate', entry.h)) return { section, id: `${section}.${index}.h` };
      }
    }
    return null;
  }

  function serializeCv(state) {
    return { name: state.cvName, data: JSON.stringify(state.data) };
  }

  function hasDraftChanges(state) {
    return !state.draftBaseline ||
      state.cvName !== state.draftBaseline.name ||
      JSON.stringify(state.data) !== state.draftBaseline.data;
  }

  return {
    DEFAULT_TEMPLATE, TRASH_RETENTION_DAYS, CURRENT_END, UNNAMED_LABEL,
    blankData, sampleData, templates, sections, entryLabels, currentLabels, getTemplateName, fieldRules,
    invalidFieldValue, isValidEmail, firstInvalidExportField, serializeCv, hasDraftChanges,
  };
})();
