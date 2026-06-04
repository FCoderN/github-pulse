# GitHub Pulse

> Un dashboard que muestra el pulso de GitHub en tiempo real: los repositorios que están despegando, los desarrolladores más seguidos y los lenguajes que dominan la conversación. Construido con React y la API pública de GitHub.

![Stack](https://img.shields.io/badge/React-18-61dafb) ![Vite](https://img.shields.io/badge/Vite-5-646cff) ![API](https://img.shields.io/badge/GitHub_API-REST-39d353)

---

## Qué hace

- **Repositorios en auge** — los repos más estrellados creados en los últimos 7, 30 o 90 días.
- **Filtro por lenguaje** — explora las tendencias de JavaScript, Python, Rust, Go y más.
- **Desarrolladores destacados** — ranking de los usuarios con más seguidores.
- **Lenguajes del momento** — gráfico de los lenguajes más frecuentes entre los repos en tendencia.
- **Detalle de cada repo** — al hacer clic: estrellas, forks, issues, watchers, topics y la composición real por lenguaje (en bytes de código).

---

## Stack

- **React 18** + **Vite** — UI y tooling
- **Recharts** — gráfico de lenguajes
- **GitHub REST API** — fuente de datos
- **CSS puro** — sin frameworks, con variables y diseño responsive

---

## Estructura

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

## Cómo ejecutarlo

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

## Crear un token (opcional)

1. Ve a GitHub → Settings → Developer settings → **Personal access tokens** → Fine-grained tokens.
2. Crea uno sin permisos especiales (solo lectura pública es suficiente).
3. Pégalo en el botón "+ añadir token" del dashboard.

---

Construido por **Fernando Aguilera Simpson**
[GitHub](https://github.com/FCoderN) · [LinkedIn](https://www.linkedin.com/in/fernando-aguilera-simpson/)

