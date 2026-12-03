# Uply

## Ejecución local

Desde la raíz del proyecto, iniciá un servidor estático con `python -m http.server 8000` y abrí `http://localhost:8000/wireflow-tp3.html`. El prototipo también se puede abrir directamente en el navegador. Usá el servidor para probar la persistencia del tema con un origen estable.

La aplicación ocupa toda la ventana. La barra inferior de controles del prototipo permite simular una sesión activa y un error de importación, volver al paso anterior y reiniciar el recorrido. La carga, la sesión, el guardado y la exportación representan simulaciones del prototipo.

## Organización del código

```text
.
├── .gitignore
├── LICENSE-lucide.txt
├── README.md
├── wireflow-tp3.html
├── styles.css
├── assets/
│   └── uply-hero.svg
└── scripts/
    ├── theme.js
    ├── cv.js
    ├── components.js
    ├── screens.js
    └── app.js
```

- `wireflow-tp3.html` contiene el punto de montaje y la barra de simulación, ubicada al pie. Carga los scripts en el orden requerido para abrir el prototipo desde un archivo o un servidor estático.
- `scripts/theme.js` aplica y conserva la preferencia de tema.
- `scripts/cv.js` reúne los datos iniciales, las plantillas disponibles y las reglas de validación.
- `scripts/components.js` contiene los componentes compartidos y la generación de la vista del CV.
- `scripts/screens.js` compone las pantallas a partir de esos componentes.
- `scripts/app.js` coordina el estado, la navegación, el renderizado, los eventos y las simulaciones.
- `styles.css` organiza los tokens, los estilos de interfaz, las plantillas y las adaptaciones responsive. `assets/uply-hero.svg` contiene la ilustración del inicio.

## Identidad visual

`styles.css` reúne los tokens semánticos de superficies, texto, bordes, acciones, foco y estados. `:root` define el modo claro y `:root[data-theme="dark"]` cambia esos valores para el modo oscuro. Los componentes comparten los mismos tokens. La escala tipográfica conserva 68 y 42 px para display, 26, 20 y 16 px para encabezados y 16, 14 y 12 px para texto, etiquetas y notas. Lora se usa en los títulos de página, la marca y los encabezados editoriales. Source Sans 3 se usa en los controles, acordeones y textos funcionales.

La selección del método ofrece dos tarjetas de igual jerarquía. El editor y la revisión usan una superficie diferenciada para la vista previa, mientras que el documento `.paper` conserva su paleta y tipografías propias en los tres modelos. Las formas decorativas aparecen en el inicio, la selección y los estados vacíos o de confirmación. Los iconos de interfaz se incluyeron localmente con su licencia en `LICENSE-lucide.txt`. [Lucide 0.468.0](https://github.com/lucide-icons/lucide/tree/0.468.0)

## Tema

`scripts/theme.js` se ejecuta antes de cargar la hoja de estilos. Aplica la preferencia guardada en `localStorage` con la clave `uply-theme` o sigue `prefers-color-scheme` si todavía no hubo una selección explícita. El interruptor de la navegación actualiza `data-theme`, la posición del interruptor y `aria-checked` en el mismo documento, conservando el formulario, su estado y el foco del botón. El SVG del inicio toma el esquema de color del documento y respeta la preferencia de movimiento reducido.

## Verificación

- Ejecutá `node --check` sobre cada archivo de `scripts/` para verificar la sintaxis.
- Probá los dos temas en escritorio y móvil, alterná con Tab y Enter, recargá y usá «Reiniciar». Verificá que el tema persista y que alternarlo con un borrador abierto conserve los campos.
- Recorré las dos formas de crear un CV, la carga de ejemplo con y sin error, la edición, la selección de plantilla, la revisión, la exportación a PDF desde el diálogo de impresión y las acciones de Mis CVs y Papelera.
- Probá el ajuste de movimiento reducido del sistema y verificá los siguientes pares de contraste. [WCAG 2.2](https://www.w3.org/TR/WCAG22/#contrast-minimum)

| Par de contraste | Claro | Oscuro | Mínimo |
| --- | ---: | ---: | ---: |
| Texto principal sobre el fondo general | 11,08:1 | 14,68:1 | 4,5:1 |
| Texto sobre el botón primario | 5,80:1 | 7,58:1 | 4,5:1 |
| Texto de acción secundaria sobre superficie seleccionada | 5,11:1 | 5,67:1 | 4,5:1 |
| Borde de campo junto a superficie seleccionada | 4,13:1 | 3,31:1 | 3:1 |
| Anillo de foco junto a superficie seleccionada | 5,03:1 | 5,25:1 | 3:1 |
| Texto de error sobre su superficie | 5,91:1 | 6,80:1 | 4,5:1 |
