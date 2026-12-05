# Reporta tu Campus (App Móvil)

Aplicación móvil Android desarrollada con **React Native, Expo y TypeScript** para reportar incidencias de infraestructura dentro de instituciones educativas (universidades, preparatorias o colegios): luminarias fundidas, fugas, mobiliario dañado y fallas en salones, entre otros.

La aplicación es **genérica y multiinstitución**: cada cuenta se vincula a la institución educativa seleccionada al registrarse y los reportes visibles corresponden a esa institución. El backend REST (Node.js + Prisma + PostgreSQL) vive en un repositorio separado.

## Funcionalidades principales

- **Autenticación y sesión persistente:** inicio de sesión y registro con selección o búsqueda de institución educativa, validaciones de formulario y almacenamiento seguro del JWT en el dispositivo (`expo-secure-store`).
- **Feed del campus y filtros:** listado de reportes recientes acotado a la institución del usuario, filtros por categoría y estado (*Pendiente*, *En atención*, *Resuelto*), recarga manual y *pull-to-refresh*.
- **Mis reportes:** resumen por estado, listado compacto de incidencias propias y estado vacío guiado.
- **Captura fotográfica nativa obligatoria:** visor de cámara integrado (`expo-camera`), cambio de cámara/flash, vista previa con opciones *Volver a tomar* y *Usar foto*, y envío `multipart/form-data` al backend.
- **Detalle y gestión por autoría:** actualización de estado (`PATCH`) y eliminación con confirmación (`DELETE`) disponibles únicamente para la persona autora; vista de solo lectura para reportes de otros usuarios.
- **Perfil y cierre de sesión:** datos de la cuenta, institución asociada, conteo de reportes enviados y cierre de sesión seguro con confirmación.

## Requisitos previos

- [Node.js](https://nodejs.org/) (v20 o superior recomendado)
- `npm` (incluido con Node.js)
- Dispositivo Android con **Expo Go** (para pruebas locales) o cuenta gratuita de [Expo](https://expo.dev/) para generar el `.apk` con **EAS Build**

## Instalación y configuración

1. Instala las dependencias del proyecto:

```bash
npm install
```

2. Crea tu archivo local `.env` a partir de `.env.example` (el archivo `.env` está ignorado por Git y nunca debe subirse al repositorio):

```bash
cp .env.example .env
```

En PowerShell:

```powershell
Copy-Item .env.example .env
```

3. Edita `.env` y define la URL base de tu API REST (sin barra final):

```env
EXPO_PUBLIC_API_BASE_URL=https://tu-api-desplegada.onrender.com
```

> Para pruebas en un teléfono físico con tu backend local, usa la IP de tu computadora en la misma red Wi-Fi (por ejemplo `http://192.168.1.50:3000`) o directamente la URL desplegada en la nube.

## Ejecución en desarrollo

```bash
npm start
```

Si usas **Expo Go** en Windows y el teléfono no conecta por red local (firewall o aislamiento de Wi-Fi), inicia en modo túnel:

```bash
npx expo start --tunnel -c
```

Otros comandos útiles:

```bash
npm run android    # Abrir en dispositivo/emulador Android
npm run web        # Abrir vista previa web
npm run typecheck  # Verificar tipos de TypeScript sin emitir archivos
```

## Endpoints esperados del backend REST

| Método | Ruta | Uso en la app |
|---|---|---|
| `POST` | `/auth/register` | Registro de usuario asociado a una institución (`token` + `user`) |
| `POST` | `/auth/login` | Validación de credenciales y emisión de JWT (`token` + `user`) |
| `GET` | `/institutions` | Catálogo opcional de instituciones (si no existe, usa opciones neutrales y registro personalizado) |
| `GET` | `/reports` | Listado de reportes filtrados por la institución del usuario |
| `GET` | `/reports/mine` | Listado de reportes creados por la persona usuaria |
| `GET` | `/reports/:id` | Detalle completo de un reporte |
| `POST` | `/reports` | Creación de reporte enviando `title`, `description`, `category`, `location` y `photo` como `multipart/form-data` |
| `PATCH` | `/reports/:id` | Actualización de `status` (`PENDING`, `IN_PROGRESS`, `RESOLVED`); solo autor |
| `DELETE` | `/reports/:id` | Eliminación del reporte; solo autor |

Las rutas privadas reciben el encabezado `Authorization: Bearer <token>`. Si el backend responde `401`, la app limpia el token guardado y redirige a *Iniciar sesión*.

## Compilación del archivo `.apk` con EAS Build

El archivo [eas.json](eas.json) ya está configurado para generar un instalador `.apk` de Android en la nube de Expo sin necesidad de instalar Android Studio.

1. Inicia sesión en tu cuenta de Expo:

```bash
npx eas-cli@latest login
```

2. Vincula el proyecto con EAS (solo la primera vez):

```bash
npx eas-cli@latest init
```

3. Configura la variable de entorno `EXPO_PUBLIC_API_BASE_URL` en EAS para el entorno `preview` apuntando a tu **API desplegada en internet** (no `localhost`), para que el `.apk` funcione desde cualquier red Wi-Fi o datos móviles:

```bash
npx eas-cli@latest env:create --environment preview --name EXPO_PUBLIC_API_BASE_URL --value https://tu-api-desplegada.onrender.com --visibility plaintext
```

4. Genera el ejecutable `.apk`:

```bash
npm run build:apk
```

*(Equivalente a `npx eas-cli@latest build -p android --profile preview`).*

5. Al finalizar la compilación, EAS mostrará el enlace de descarga directa del archivo `.apk` (y un código QR para instalarlo directamente en un teléfono Android).

## Lista de verificación para pruebas y video demostrativo

Antes de grabar el video de respaldo (máximo 2 minutos) y subir los entregables, verifica en el teléfono físico con el `.apk` instalado:

1. **Registro e institución:** crear cuenta seleccionando o buscando una institución educativa.
2. **Inicio de sesión y validación:** comprobar error con credenciales incorrectas y acceso exitoso con cuenta válida.
3. **Cámara nativa y creación:** abrir cámara desde *Crear reporte*, capturar foto, revisar vista previa (*Volver a tomar* / *Usar foto*) y publicar el reporte.
4. **Persistencia tras reiniciar:** cerrar completamente la app, volver a abrirla y verificar que la sesión continúa activa y que el reporte y su fotografía en la nube se muestran en *Inicio* y *Mis reportes*.
5. **Gestión del autor y cierre de sesión:** actualizar el estado de un reporte propio, eliminar un reporte con confirmación y cerrar sesión desde *Perfil*.

## Estructura del proyecto

```text
src/
├── components/   # Componentes reutilizables del sistema de diseño (botones, tarjetas, badges, cámara, modales)
├── config/       # Lectura tipada de variables de entorno públicas
├── constants/    # Catálogo neutral inicial de instituciones educativas
├── context/      # Contexto de autenticación y restauración de sesión con JWT
├── navigation/   # RootNavigator (protección de rutas), AuthNavigator y MainTabNavigator
├── screens/      # Pantallas de autenticación (auth/) y flujo principal (main/)
├── services/     # Cliente HTTP con timeout/errores, SecureStore y servicios de auth y reportes
├── theme/        # Tokens de color, tipografía, espaciados, marca neutral y fuentes de Stitch
├── types/        # Tipos de dominio, autenticación y navegación en TypeScript
└── utils/        # Validadores de formularios y formateadores de fechas/folios/autoría
```
