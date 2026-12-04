# 🕷️ SPIDER ROULETTE — Multijugador 3D Web

Juego multijugador 3D inspirado en **Spider Roulette** para jugar con amigos directo desde el navegador (PC o celular), con la función de **Grabar tu Propio Susto (Record Your Own Scare)**, Action Packs (cartas especiales), personalización de personajes y Bots IA.

## 🚀 Cómo iniciar el juego

Desde la carpeta `spider-roulette`:

```bash
npm run build
npm start
```

Luego abre en tu navegador: **http://localhost:3000**

## 🌐 Cómo jugar con tus amigos por internet (Gratis)

### Opción 1: Rápido al instante (túnel temporal desde tu PC)
Con el servidor corriendo (`npm start`), abre otra terminal y ejecuta:

```bash
npx cloudflared tunnel --url http://localhost:3000
```

Te dará un enlace `https://....trycloudflare.com` (con HTTPS, necesario para que el micrófono funcione en celulares y otros navegadores). ¡Compártelo con tus amigos o usa el botón **INVITAR** dentro del lobby!

### Opción 2: Subirlo gratis 24/7 (Render.com)
1. Sube la carpeta `spider-roulette` a un repositorio de GitHub.
2. En [render.com](https://render.com), crea un **Web Service**.
3. **Build Command:** `npm run install:all && npm run build`
4. **Start Command:** `npm start`
5. ¡Listo! Tendrás tu propia URL permanente para jugar cuando quieran.

## 🎮 Características incluidas
- **Lobby en Telaraña** con personajes colgando, código de sala y modo streamer (ocultar código).
- **Graba tu propio susto** con el micrófono + filtros de voz (Normal, 👹 Demonio, 🐿️ Ardilla).
- **Mesa 3D oscura (Three.js)** con lámpara colgante, 30 vasos rojos con animación de caída, personajes 3D que siguen con la mirada el vaso que señalas y arañas 3D que saltan a la cámara.
- **Modo Memoria** (tus propias arañas desaparecen al iniciar — ¡cuidado con pisar la tuya!).
- **Action Packs (Cartas)**: 🔍 Espiar, 🔄 Intercambiar vasos, 🛡️ Escudo anti-araña y ⏭️ Rebote de turno.
- **Bots IA** para practicar solo o completar la mesa.
