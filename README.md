# ¿Quién usa la CPU?

Un simulador para ver por dentro cómo un sistema operativo reparte la CPU, la memoria y una impresora entre varios programas. Cada programa es un personaje que espera en la cola, entra a la CPU, va a la impresora y termina.

Hecho con Next.js, TypeScript, Tailwind CSS y Motion.

## Qué se puede ver

- **Cuatro formas de repartir la CPU:** por orden de llegada (FCFS), por prioridad, por prioridad con expropiación y por turnos (Round Robin). Las dos de prioridad tienen aging: quien espera mucho sube de prioridad.
- **Dos computadoras a la vez,** con los mismos programas y distinto algoritmo, para comparar cuánto espera cada uno.
- **La memoria paginada:** 32 celdas en 8 frames, la tabla de páginas de cada proceso y la celda que está leyendo la CPU.
- **El diagrama de Gantt,** que se dibuja tick a tick.
- **Tus propios programas:** se pueden editar las instrucciones, la prioridad y el momento en que llegan.

## Créditos

Está basado en el trabajo práctico de Sistemas Operativos que hice en la universidad con **Martin Tchurukian** y **Nicole Lopez Botto**. La cátedra dio el hardware simulado (CPU, memoria, MMU, reloj, timer e impresora) y nosotros programamos el kernel en Python: procesos, interrupciones, schedulers y paginación.

Esta versión web es mía: pasé el kernel a TypeScript y diseñé la parte visual y los personajes.

## Cómo sé que hace lo mismo que el original

`src/sim/fixtures/python.json` guarda 88 corridas del kernel original en Python (2.268 ticks). Los tests corren los mismos programas en `src/sim/engine.ts` y comparan, en cada tick, el Gantt, la cola de listos con sus prioridades, las tablas de páginas y los frames libres.

La simulación se calcula completa de entrada y guarda una foto de cada tick. Por eso se puede avanzar, retroceder y saltar a cualquier momento.

## Correrlo

```bash
npm install
npm run dev
```

```bash
npm test
npm run lint
npm run build
```
