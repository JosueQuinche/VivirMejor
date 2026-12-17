# Guía visual · Vivir Mejor

Referencia para armar el archivo de Figma (guía visual, pantallas y prototipo) con los mismos valores que usa el
código (`src/index.css`). Si el equipo envía logo y colores propios, se cambian aquí y en `src/index.css`.

## Colores

| Token            | Claro                     | Oscuro    | Uso                                                |
| ---------------- | ------------------------- | --------- | -------------------------------------------------- |
| primary          | `#0F766E` (verde azulado) | `#4FD1C0` | Botones principales, enlaces, temporizador         |
| energy           | `#E8734A` (coral)         | `#F0875E` | Racha, logros, últimos 5 segundos del temporizador |
| background       | `#F7FAF9`                 | `#0B1513` | Fondo                                              |
| card             | `#FFFFFF`                 | `#141F1D` | Tarjetas                                           |
| secondary        | `#E6F4F0`                 | `#1D2E2B` | Fondos suaves, chips                               |
| accent           | `#FCE5DA`                 | `#4A2B22` | Insignias de duración y precauciones               |
| muted-foreground | `#5E6E6C`                 | `#A6B5B2` | Texto secundario                                   |
| destructive      | `#D9363E`                 | `#F0545A` | Errores y borrar cuenta                            |
| WhatsApp         | `#1F9D55`                 | `#1F9D55` | Botón de WhatsApp                                  |

Contraste: el texto principal y los botones cumplen WCAG AA en ambos modos (Lighthouse: accesibilidad 98–100).

## Tipografía

- **Plus Jakarta Sans** (variable), incluida en la app.
- Títulos: ExtraBold 800, interlineado ajustado. H1 36–60 px, H2 24–30 px.
- Texto: Regular 400 / Semibold 600, 14–18 px.

## Forma y espacio

- Radio de esquinas: 14 px (tarjetas 24 px, botones 12 px, chips completamente redondos).
- Botones de al menos 44 px de alto (aptos para el dedo); principal de 52 px.
- Márgenes: 16 px en celular, 24 px en computadora; ancho máximo 1152 px.

## Componentes

Botón (principal, secundario, contorno, fantasma, WhatsApp, peligro) · tarjeta · insignia · chip de filtro ·
campo de texto · selector · interruptor · casilla · pestañas · barra de avance · temporizador circular ·
tarjeta de rutina · ilustración de ejercicio · aviso (toast) · diálogo.

Estados: normal, hover, presionado, foco (anillo de 3 px), deshabilitado (50 % de opacidad), error (borde rojo y
mensaje debajo), cargando (ícono girando).

## Íconos

Lucide (trazo de 2 px). Ilustraciones de ejercicios: figuras de línea animadas (`src/components/exercise/poses.ts`).

## Pantallas para Figma (celular 390 px y computadora 1366 px)

1. Inicio · 2. Entrar / Perfil · 3. Diagnóstico (3 preguntas + resultado) · 4. Biblioteca · 5. Detalle y rutina
   guiada + «Pausa completada» · 6. Mi progreso · 7. Recordatorios · 8. Panel (estadísticas, rutinas, ejercicios,
   encuesta).

Prototipo navegable: Inicio → Diagnóstico → Resultado → Rutina guiada → Pausa completada → Mi progreso.
