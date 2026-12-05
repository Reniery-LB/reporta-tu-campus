# Reporta tu Campus (App Móvil)

Aplicación móvil Android desarrollada con **React Native, Expo y TypeScript** para reportar incidencias de infraestructura dentro de instituciones educativas (universidades, preparatorias o colegios): luminarias fundidas, fugas, mobiliario dañado y fallas en salones, entre otros.

La aplicación es **genérica y multiinstitución**: cada cuenta se vincula a la institución educativa seleccionada al registrarse y los reportes visibles corresponden a esa institución. El backend REST (Node.js + Prisma + PostgreSQL) vive en un repositorio separado.

## Requisitos previos

- [Node.js](https://nodejs.org/) (v20 o superior recomendado)
- `npm` (incluido con Node.js)
- Dispositivo Android con **Expo Go** o emulador Android configurado

## Instalación

1. Instala las dependencias del proyecto:

```bash
npm install
```

2. Crea tu archivo local de variables de entorno a partir de la plantilla (este archivo `.env` está ignorado por Git y no debe subirse al repositorio):

```bash
cp .env.example .env
```

En PowerShell:

```powershell
Copy-Item .env.example .env
```

3. Edita `.env` y define la URL base de tu API REST en `EXPO_PUBLIC_API_BASE_URL`.

## Ejecución

Iniciar el servidor de desarrollo de Expo:

```bash
npm start
```

Otros comandos útiles:

```bash
npm run android    # Abrir en dispositivo/emulador Android
npm run web        # Abrir vista previa web
npm run typecheck  # Verificar tipos de TypeScript sin emitir archivos
```

## Estructura del proyecto

```text
src/
├── components/   # Componentes reutilizables del sistema de diseño (Etapa 2)
├── config/       # Lectura tipada de variables de entorno públicas
├── context/      # Contexto de sesión y persistencia segura de JWT (Etapa 4)
├── navigation/   # Navegación base: RootStack, AuthNavigator y MainTabNavigator
├── screens/      # Pantallas organizadas por flujo (auth/ y main/)
├── services/     # Cliente HTTP y capa de consumo de API REST (Etapa 4)
├── theme/        # Tokens visuales derivados del diseño en Stitch (Etapa 2)
└── types/        # Tipos de dominio y navegación en TypeScript
```
