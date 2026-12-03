const syncThemeToggle = (() => {
  const root = document.documentElement;
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
  const storageKey = 'uply-theme';
  let preference = null;

  try {
    const storedTheme = window.localStorage.getItem(storageKey);
    if (storedTheme === 'light' || storedTheme === 'dark') preference = storedTheme;
  } catch {
    // La preferencia del sistema sigue disponible si el navegador bloquea el almacenamiento.
  }

  function applyTheme() {
    root.dataset.theme = preference ?? (systemTheme.matches ? 'dark' : 'light');
    syncThemeToggle();
  }

  function toggleTheme(event) {
    event.stopPropagation();
    preference = root.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme();

    try {
      window.localStorage.setItem(storageKey, preference);
    } catch {
      // El tema del documento se conserva durante esta visita.
    }
  }

  function syncThemeToggle() {
    const button = document.querySelector('[data-theme-toggle]');
    if (!button) return;

    const isDark = root.dataset.theme === 'dark';
    button.setAttribute('aria-checked', String(isDark));
    button.title = isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro';
    button.addEventListener('click', toggleTheme);
  }

  applyTheme();
  systemTheme.addEventListener('change', () => {
    if (!preference) applyTheme();
  });
  return syncThemeToggle;
})();
