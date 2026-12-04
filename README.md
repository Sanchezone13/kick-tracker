# Kick Tracker

App web (PWA) de entrenamiento especializado en pateo para karate. El plan de entrenamiento y la evidencia que lo respalda están en [PLAN.md](PLAN.md).

## Funciones
- **Evaluación inicial (baseline)** con 16 métricas: altura de patada relativa a la estatura, splits, kick hold, fuerza, prevención, potencia, velocidad, reacción y resistencia. Fija el nivel de partida de cada pilar. Se re-evalúa cada ~4 semanas y se compara contra el baseline.
- **Plan de 12 semanas** (Base → Potencia → Específica → Descarga) según objetivo (kumite/kata/general) y días por semana (2-5).
- **Reproductor de sesión guiado** con temporizadores, descansos, lados izquierdo/derecho, pitidos y pantalla siempre encendida.
- **Progresión adaptativa**: 5 niveles por ejercicio. Sube tras 2 sesiones completadas con RPE ≤ 7 y baja tras 2 fallos.
- **Entrenador de reacción** por voz y **test de tiempo de reacción**.
- **Biblioteca** de 38 ejercicios y **constructor** de entrenamientos propios.
- Datos guardados en el dispositivo (localStorage). Dentro de claude.ai también se sincronizan con la cuenta de Claude del usuario (capacidad `db`, en la ruta privada `data/users/<id>/`: un documento `core` y un `h-AAAA-MM` por mes de historial). El mismo usuario ve los mismos datos en el celular y en la PC.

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
- `data.js`: ejercicios, plantillas por fase, métricas y umbrales.
- `app.js`: lógica y vistas.
- `styles.css`, `index.html`, `manifest.webmanifest`, `sw.js`, `icon.svg`.
