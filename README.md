# Uply

Prototipo publicado: https://abrilvj.github.io/OptativaUX/

## Ejecución local

Desde la raíz del proyecto, iniciá un servidor estático con `python -m http.server 8000` y abrí `http://localhost:8000/`. El prototipo también se puede abrir directamente en el navegador. Usá el servidor para probar la persistencia del tema con un origen estable.

La aplicación ocupa toda la ventana. La barra inferior de controles del prototipo permite simular una sesión activa y un error de importación, volver al paso anterior y reiniciar el recorrido. Estos controles responden también con un diálogo abierto: por ejemplo, «Simular error al subir CV» se puede tildar mientras se sube el archivo. La carga, la sesión, el guardado y la exportación representan simulaciones del prototipo.

## Organización del código

```text
.
├── .gitignore
├── LICENSE-lucide.txt
├── README.md
├── index.html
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

- `index.html` contiene el punto de montaje y la barra de simulación, ubicada al pie. Carga los scripts en el orden requerido para abrir el prototipo desde un archivo o un servidor estático.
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
- Recorré las dos formas de crear un CV, la carga de ejemplo con y sin error, la edición, la selección de plantilla, la revisión, la exportación a PDF desde el diálogo de impresión y las acciones de Mis CV y Papelera. En móvil, abrí «Más opciones» en el último CV de la lista y verificá que «Descargar PDF» y «Eliminar» queden visibles y no los tape la barra del prototipo.
- Fechas: en Experiencia, Educación y Proyectos escribí solo el año (2023) o mes y año (03/2023) y verificá que se acepten y que 0000, 13/2023 o 3/2023 muestren el error. Tildá «Trabajo actual», «Lo estoy cursando» o «Proyecto en curso»: el fin se deshabilita y la vista previa muestra «03/2024 – Actualidad». Destildala (el foco vuelve al campo de fin) y probá «Deshacer».
- Plantillas: al crear un CV nuevo o importado, el panel «Plantilla» aparece abierto junto a «Datos personales», con las tres tarjetas apiladas dentro de un panel con scroll propio, para que «Datos personales» siga a la vista. Cerralo, abrí otra sección y creá otro CV: se respeta el cierre durante la sesión. Al editar un CV guardado empieza colapsado.
- Tarjetas: el encabezado muestra «(sin nombre)» atenuado hasta completar el primer campo. Con Tab, el botón de ayuda abre la explicación del nombre; también se abre con clic o toque y se cierra con Escape o clic afuera. La casilla «Incluir en el CV» queda con los controles de la derecha. Cada tarjeta se abre y cierra con el chevron (o con clic en su nombre) y se pueden tener varias abiertas. Cerrada muestra el nombre, el cargo y las fechas, y la casilla de inclusión; subir, bajar y eliminar aparecen al abrirla. Una entrada nueva aparece abierta con el foco en su primer campo. Al editar, duplicar o importar un CV, las tarjetas empiezan cerradas, y si al descargar hay una fecha inválida en una tarjeta cerrada, se abre y se enfoca el campo.
- Corrector ortográfico: escribí mal una palabra en el resumen y en el contenido de una sección personalizada y verificá el subrayado del navegador. Correo, teléfono, enlaces, fechas e inicio de sesión no lo tienen.
- Revisión: ocultá una sección y verificá que «Qué incluye tu CV» liste solo las incluidas como texto, sin casillas, y agrupe las ocultas en «No se incluyen en el PDF: …».
- Diálogo de descarga: sin sesión, «Descargar PDF» abre «Tu CV está listo» con «Descargar sin guardar» y «Guardar en mi cuenta» del mismo peso. Cerralo con la X, con Escape y con clic en el fondo: se vuelve a la revisión con los datos intactos. «Descargar sin guardar» abre la impresión sin pasar por el inicio de sesión; «Guardar en mi cuenta» lleva al inicio de sesión, que también ofrece descargar sin guardar. Con sesión iniciada, la descarga guarda y abre la impresión directamente.
- Inicio de sesión: enviá el formulario vacío, con un correo inválido y sin contraseña. Cada campo muestra su propio error, el foco va al primero inválido y el error se borra al escribir en ese campo.
- Foco y teclado: al cambiar de pantalla el foco va al título (`h1`) y la pestaña muestra el nombre de la pantalla. Escape cierra todos los diálogos y el menú «Más opciones», y el foco vuelve al botón que los abrió. Al eliminar un CV, el foco pasa a «Deshacer» y el aviso no se cierra mientras tenga el foco o el puntero encima.
- Mensajes de estado: el aviso, el estado del guardado y el progreso de la subida se anuncian desde la región viva fija `#announcer` de `index.html`, que `render()` no reemplaza. Verificalo con NVDA o VoiceOver.
- Probá el ajuste de movimiento reducido del sistema y verificá los siguientes pares de contraste. [WCAG 2.2](https://www.w3.org/TR/WCAG22/#contrast-minimum)

| Par de contraste | Claro | Oscuro | Mínimo |
| --- | ---: | ---: | ---: |
| Texto principal sobre el fondo general | 11,08:1 | 14,68:1 | 4,5:1 |
| Texto sobre el botón primario | 5,80:1 | 7,58:1 | 4,5:1 |
| Texto de acción secundaria sobre superficie seleccionada | 5,11:1 | 5,67:1 | 4,5:1 |
| Borde de campo junto a superficie seleccionada | 4,13:1 | 3,31:1 | 3:1 |
| Anillo de foco junto a superficie seleccionada | 5,03:1 | 5,25:1 | 3:1 |
| Texto de error sobre su superficie | 5,91:1 | 6,80:1 | 4,5:1 |
