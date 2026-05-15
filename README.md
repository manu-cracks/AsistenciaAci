# 🎓 SPA Asistencia

[![Next.js](https://img.shields.io/badge/Next.js-16.2.6-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2.4-61dafb?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-Private-red?style=for-the-badge)]()

> Sistema de gestión de asistencia con QR y reportes en tiempo real.

---

## 📋 Tabla de Contenidos

- [Características](#-características)
- [Tecnologías](#-tecnologías)
- [Requisitos Previos](#-requisitos-previos)
- [Instalación](#-instalación)
- [Uso](#-uso)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Despliegue](#-despliegue)
- [Recursos](#-recursos)

---

## ✨ Características

- 📱 Escaneo de códigos QR para registro de asistencia
- 📊 Reportes y visualización de datos con gráficos
- 🍪 Gestión de sesiones con cookies
- 🌐 Soporte para zonas horarias
- 📥 Exportación de datos a Excel
- ✅ Validación de datos con Zod
- 🎨 Diseño moderno con Tailwind CSS

---

## 🛠️ Tecnologías

| Tecnología | Versión | Descripción |
|------------|---------|-------------|
| **Next.js** | 16.2.6 | Framework React para producción |
| **React** | 19.2.4 | Biblioteca para interfaces de usuario |
| **TypeScript** | 5 | JavaScript con tipos |
| **Tailwind CSS** | 4 | Framework CSS utilitario |
| **Recharts** | 3.8.1 | Librería de gráficos para React |
| **date-fns** | 4.1.0 | Manipulación de fechas moderna |
| **Zod** | 4.4.3 | Validación y tipado de esquemas |
| **html5-qrcode** | 2.3.8 | Escaneo de códigos QR en el navegador |
| **xlsx** | 0.18.5 | Lectura y escritura de archivos Excel |
| **googleapis** | 171.4.0 | Integración con servicios de Google |

---

## 📦 Requisitos Previos

Asegúrate de tener instalado:

- [Node.js](https://nodejs.org/) (v20 o superior recomendado)
- [pnpm](https://pnpm.io/) (gestor de paquetes recomendado)

Otras opciones de gestores de paquetes:
- [npm](https://www.npmjs.com/)
- [yarn](https://yarnpkg.com/)
- [bun](https://bun.sh/)

---

## 🚀 Instalación

1. **Clona el repositorio:**
   ```bash
   git clone <tu-repositorio>
   cd spa-asistencia
   ```

2. **Instala las dependencias:**
   ```bash
   pnpm install
   # o
   npm install
   # o
   yarn install
   # o
   bun install
   ```

3. **Configura las variables de entorno (si es necesario):**
   ```bash
   cp .env.example .env.local
   ```

---

## 💻 Uso

### Servidor de Desarrollo

Inicia el servidor de desarrollo:

```bash
pnpm dev
# o
npm run dev
# o
yarn dev
# o
bun dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador para ver la aplicación.

La página se actualiza automáticamente a medida que editas los archivos en `app/page.tsx`.

### Comandos Disponibles

| Comando | Descripción |
|---------|-------------|
| `pnpm dev` | Inicia el servidor de desarrollo |
| `pnpm build` | Compila la aplicación para producción |
| `pnpm start` | Inicia el servidor de producción |
| `pnpm lint` | Ejecuta el linter de ESLint |

---

## 📁 Estructura del Proyecto

```
spa-asistencia/
├── app/                 # Directorio principal de la aplicación (App Router)
├── components/          # Componentes reutilizables
├── lib/                 # Utilidades y funciones auxiliares
├── public/              # Archivos estáticos
├── README.md            # Documentación del proyecto
├── package.json         # Dependencias y scripts
├── tsconfig.json        # Configuración de TypeScript
├── tailwind.config.*    # Configuración de Tailwind CSS
└── middleware.ts        # Middleware de Next.js
```

---

## 🌐 Despliegue

La forma más fácil de desplegar tu aplicación Next.js es usar la plataforma [Vercel](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme).

Consulta la [documentación de despliegue de Next.js](https://nextjs.org/docs/app/building-your-application/deploying) para más detalles.

### Pasos para desplegar en Vercel:

1. Ve a [Vercel](https://vercel.com/)
2. Importa tu repositorio
3. Configura las variables de entorno
4. ¡Despliega!

---

## 📚 Recursos

- [Documentación de Next.js](https://nextjs.org/docs) - Aprende sobre las características y API de Next.js
- [Tutorial interactivo de Next.js](https://nextjs.org/learn) - Un tutorial paso a paso
- [Repositorio de Next.js en GitHub](https://github.com/vercel/next.js) - Tus contribuciones son bienvenidas
- [Documentación de React](https://react.dev/) - La biblioteca oficial de React
- [Documentación de Tailwind CSS](https://tailwindcss.com/docs) - Guía completa de Tailwind
- [Documentación de TypeScript](https://www.typescriptlang.org/docs/) - Manual de TypeScript

---

## 🤝 Contribuir

Las contribuciones son bienvenidas. Por favor, sigue estos pasos:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

---

## 📄 Licencia

Este proyecto es privado y propiedad de sus autores.

---

<div align="center">

**Hecho con ❤️ usando Next.js**

[⬆️ Volver al inicio](#-spa-asistencia)

</div>
