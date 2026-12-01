# Uply — Inicio editorial

## Integración con Codex
- Trabajar en una rama de diseño, sin integrar automáticamente en main.
- Reemplazar solo `R.P1` de `app.js` con `P1-snippet.txt`. Mantener `nav()` original y `data-go="P2"`.
- Agregar `inicio-editorial.css` al final de `styles.css` (o integrar sus reglas sin duplicarlas). Conservar tokens de marca existentes.
- Copiar `uply-hero.svg` junto al HTML; ajustar la ruta si el proyecto tiene otro directorio de assets.
- Agregar Lora 600/700 al enlace existente de Google Fonts, manteniendo Outfit y Source Sans 3. No cambiar tipografías del editor ni de las plantillas.
- El SVG representa la idea del CV, plantillas y ATS: no es un control interactivo, ni acredita una certificación ATS. No implementar nuevos controles a partir de la ilustración.
- Conservar la barra de navegación original (incluidas variantes de sesión) y el único CTA grande Crear mi CV. No agregar enlaces ni botón Importar CV en el inicio.
- Conservar la ayuda de que no hace falta registrarse. No cambiar la lógica, toolbar de pruebas ni otras pantallas.
- Probar P1/P2, navegación con y sin sesión, teclado, tamaños móviles y preferencias de movimiento reducido. No usar animaciones perpetuas.

Los archivos `index.html`, `app.js` y `styles.css` son copias completas adaptadas de los adjuntos del prototipo, útiles para una preview local. No reemplazar directamente los archivos de un repositorio más actualizado: aplicar los fragmentos y conservar las modificaciones posteriores.

## Animación
El SVG usa entrada suave del CV (650 ms), plantillas (750 ms con retraso de 140 ms) y ATS (750 ms con retraso de 260 ms). Solo se ejecuta una vez por carga del SVG. El CTA tiene hover de 180 ms con desplazamiento de 2 px, sombra y cambio de tono; no pulsa permanentemente. Las animaciones respetan prefers-reduced-motion.
