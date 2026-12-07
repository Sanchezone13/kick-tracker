# Kick Tracker

App web (PWA) de entrenamiento de pateo: patada a la cara (jodan) como parte del arte marcial y patadas funcionales de kickboxing. El plan y la evidencia que lo respalda están en [PLAN.md](PLAN.md).

## Funciones
- **Evaluación (baseline + re-tests)**: ángulo de split, altura de mawashi frente a tu meta jodan (≈ 88 % de tu estatura), holds, fuerza, prevención, CMJ por tiempo de vuelo, FSKT-10, FSKT-mult con índice de fatiga y reacción de elección. Cronómetro de tests incluido. Los cambios dentro del margen de error se marcan con "≈".
- **Plan de 12 semanas** (Base → Potencia → Específica → Descarga) con semanas ligeras en la 4, la 8 y la 12, y pliometría que progresa semana a semana.
- **Hoy**: según la fecha del teléfono, muestra lo que toca ese día (sesión, F, dojo o descanso) y ofrece recuperar una sesión pendiente en un día libre.
- **Videos para todos los ejercicios**: los del programa de flexibilidad, tu propio enlace por ejercicio y búsqueda directa en YouTube.
- **Tú eliges los días** (mínimo 3) y los días de dojo; la app reparte las sesiones respetando el descanso entre sesiones de potencia y muestra el calendario de la semana.
- **Sesiones** A (jodan), B (potencia), C (flexibilidad activa + prevención), D (kickboxing) y **F** (flexibilidad del programa de 12 semanas, recortado a la dosis útil).
- **Bloque opcional Seiza y loto**: movilidad de empeine, rodilla y rotación de cadera para sentarte en seiza y en flor de loto.
- **Reproductor guiado** con temporizadores, descansos, lados, pirámides, pitidos, pantalla encendida y videos por ejercicio.
- **Progresión por ejercicio**: tras cada ejercicio, "Fácil / Bien / Al límite". Sube con 2 "Fácil" de las últimas 3; baja con 2 fallos seguidos. Al dominar el nivel 5 propone una variante más difícil.
- **Carga semanal** (app + dojo) y cumplimiento de las últimas 4 semanas.
- **Reacción**: señales de voz y visuales (lado iluminado), modo "no patees" y test de reacción de elección.
- **Autoevaluación técnica por video** con lista de criterios y comparación de dos videos lado a lado.
- **Referencias publicadas** para comparar tus resultados (solo datos con fuente).
- **Guía de instalación** (como Peras App): en el navegador del celular muestra los pasos para instalarla en iPhone o Android; en computadora, un código QR para abrirla en el celular. Desde Perfil se puede volver a ver.
- Biblioteca de 75 ejercicios y constructor de entrenamientos propios.
- Datos guardados en el dispositivo (localStorage). Dentro de claude.ai también se sincronizan con la cuenta de Claude del usuario (capacidad `db`, ruta privada `data/users/<id>/`: un documento `core` y un `h-AAAA-MM` por mes de historial).

## Videos de ejercicios
Los enlaces a los videos del programa de flexibilidad no están en el repositorio. Se importan desde **Perfil → Videos de ejercicios** con un archivo JSON:

```json
{ "videos": { "sideSplit": "https://…", "frog": "https://…" } }
```

Las claves válidas están en `VIDEO_LABELS` (`data.js`). Solo se aceptan enlaces `https://`.

## Uso local
Sin dependencias ni compilación. Abre `index.html`, o sírvelo para activar el modo sin conexión:

```
npx serve .
```

## Publicar en GitHub Pages e instalar en el iPhone
1. Una sola vez: `winget install --id GitHub.cli -e` y luego `gh auth login`.
2. Publica (la primera vez crea el repositorio y activa Pages; después sube los cambios):
   ```powershell
   powershell -ExecutionPolicy Bypass -File .\deploy.ps1 "mensaje del cambio"
   ```
3. En el iPhone, abre `https://<tu-usuario>.github.io/kick-tracker/` en Safari → **Compartir** → **Agregar a pantalla de inicio**.

Instalada así, se abre a pantalla completa y funciona sin internet. Los datos quedan en el iPhone, sin sincronización con la cuenta de Claude (respaldo: Perfil → Copiar datos).

## Archivos
- `data.js`: ejercicios, plantillas por fase, sesiones F, tests, referencias y criterios técnicos.
- `app.js`: lógica y vistas.
- `styles.css`, `index.html`, `manifest.webmanifest`, `sw.js`, `icon.svg`.
