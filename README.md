# 📡 GitHub Pulse

> Un dashboard que muestra el pulso de GitHub en tiempo real: los repositorios que están despegando, los desarrolladores más seguidos y los lenguajes que dominan la conversación. Construido con React y la API pública de GitHub.

![Stack](https://img.shields.io/badge/React-18-61dafb) ![Vite](https://img.shields.io/badge/Vite-5-646cff) ![API](https://img.shields.io/badge/GitHub_API-REST-39d353)

---

## ✨ Qué hace

- **Repositorios en auge** — los repos más estrellados creados en los últimos 7, 30 o 90 días.
- **Filtro por lenguaje** — explora las tendencias de JavaScript, Python, Rust, Go y más.
- **Desarrolladores destacados** — ranking de los usuarios con más seguidores.
- **Lenguajes del momento** — gráfico de los lenguajes más frecuentes entre los repos en tendencia.
- **Detalle de cada repo** — al hacer clic: estrellas, forks, issues, watchers, topics y la composición real por lenguaje (en bytes de código).

---

## 🧠 Decisiones técnicas (lo interesante)

Este proyecto es de **solo frontend**, y eso obliga a resolver bien dos problemas reales:

### 1. La API de GitHub no tiene "trending" oficial

`github.com/trending` es una página interna de GitHub, no un endpoint de la API. La solución: usar la **Search API** buscando repos por fecha de creación reciente ordenados por estrellas (`created:>FECHA sort:stars`), que funciona como un proxy fiel de "tendencia". Es la misma técnica que usan muchos clones de trending.

### 2. Rate limiting

GitHub limita las peticiones anónimas a **60 por hora** (y la Search API a solo **10 por minuto**). Para que el dashboard sea usable sin agotar la cuota:

- **Caché en memoria** (5 min de vida) para no repetir peticiones idénticas.
- **Indicador de cuota** en vivo, leído de los headers `X-RateLimit-Remaining` y `X-RateLimit-Reset`.
- **Manejo explícito del error 403** con mensaje claro y tiempo de reset.
- **Token opcional**: el usuario puede pegar su propio token personal para subir el límite a 5.000/hora. **El token vive solo en memoria del navegador**, nunca se incluye en el código (lo que sería un grave fallo de seguridad en un frontend público).

---

## 🛠️ Stack

- **React 18** + **Vite** — UI y tooling
- **Recharts** — gráfico de lenguajes
- **GitHub REST API** — fuente de datos
- **CSS puro** — sin frameworks, con variables y diseño responsive

---

## 📂 Estructura

```
src/
├── components/      # Componentes de UI (tarjetas, modal, gráfico, estados)
├── hooks/           # useAsync: manejo de carga/error/datos
├── services/        # github.js: cliente de la API con caché y rate limit
├── utils/           # formato de números, fechas y colores de lenguajes
├── App.jsx          # composición del dashboard
└── index.css        # estilos
```

---

## 🚀 Cómo ejecutarlo

Necesitas [Node.js](https://nodejs.org/) v18 o superior.

```bash
# 1. Instalar dependencias
npm install

# 2. Modo desarrollo
npm run dev
# abre la URL que aparece (normalmente http://localhost:5173)

# 3. Build de producción (opcional)
npm run build
npm run preview
```

No necesitas ninguna clave ni configuración para empezar: funciona con la cuota anónima de GitHub. Si quieres más cuota, usa el botón **"+ añadir token"** dentro de la app.

---

## 🔑 Crear un token (opcional)

1. Ve a GitHub → Settings → Developer settings → **Personal access tokens** → Fine-grained tokens.
2. Crea uno sin permisos especiales (solo lectura pública es suficiente).
3. Pégalo en el botón "+ añadir token" del dashboard.

---

## 📝 Licencia

MIT

---

Construido por **Fernando Aguilera Simpson**
[GitHub](https://github.com/FCoderN) · [LinkedIn](https://www.linkedin.com/in/fernando-aguilera-simpson/)

*Sin afiliación con GitHub. Usa únicamente datos públicos de su API.*
