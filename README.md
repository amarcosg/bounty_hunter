# 🐛 BugBounty - Chrome Extension

Sistema de gestión de Bug Bounties integrado con GitLab. Permite a los desarrolladores reportar bugs, hunters resolverlos, y hacer seguimiento del proceso completo desde una extensión de Chrome.

## ✨ Características Principales

### 👤 ROL 1: CREADOR DEL BOUNTY
- ✅ Crear bounties desde cero con formulario intuitivo
- ✅ Importar issues directamente desde GitLab
- ✅ Captura de pantalla integrada
- ✅ Grabación de video (hasta 30 segundos)
- ✅ Sistema de tags y prioridades
- ✅ Notificaciones en tiempo real

### 👥 ROL 2: HUNTER (Quien resuelve)
- ✅ Ver bounties disponibles en dashboard
- ✅ Tomar bounties con tiempo estimado
- ✅ Pausar/reanudar trabajo
- ✅ Enviar soluciones con merge requests
- ✅ Chat directo con creador
- ✅ Temporizador de progreso

### 👨‍💼 ROL 3: REVISOR
- ✅ Revisar soluciones entregadas
- ✅ Aprobar/rechazar con feedback
- ✅ Vista previa de merge requests
- ✅ Métricas de tiempo de resolución

## 🏗️ Arquitectura del Proyecto

```
bounty_hunter/
├── extension/          # Chrome Extension (React + TypeScript)
│   ├── src/
│   │   ├── popup/      # UI principal
│   │   ├── background/ # Service worker
│   │   ├── components/ # Componentes React
│   │   ├── stores/     # Zustand state management
│   │   ├── api/        # Cliente API
│   │   └── types/      # TypeScript types
│   └── manifest.json   # Manifest V3
│
├── backend/            # API FastAPI + PostgreSQL
│   ├── routes/         # Endpoints API
│   ├── models/         # SQLAlchemy models
│   ├── services/       # Lógica de negocio
│   └── websockets/     # WebSocket handlers
│
└── docs/              # Documentación
```

## 🚀 Instalación y Setup

### Prerrequisitos

- Node.js 18+ y npm
- Python 3.11+
- PostgreSQL 14+
- Chrome/Chromium browser

### 1. Backend Setup

```bash
cd backend

# Crear entorno virtual
python -m venv venv
source venv/bin/activate  # En Windows: venv\Scripts\activate

# Instalar dependencias
pip install -r requirements.txt

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus configuraciones

# Crear base de datos PostgreSQL
createdb bugbounty

# Ejecutar migraciones (crear tablas)
python -c "from database import Base, engine; Base.metadata.create_all(bind=engine)"

# Iniciar servidor
python main.py
```

El backend estará disponible en `http://localhost:8000`
- API docs: `http://localhost:8000/docs`
- WebSocket: `ws://localhost:8000/ws`

### 2. Extension Setup

```bash
cd extension

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env
# La configuración por defecto debería funcionar con el backend local

# Modo desarrollo (con hot reload)
npm run dev

# Build para producción
npm run build
```

### 3. Cargar Extension en Chrome

1. Abre Chrome y ve a `chrome://extensions/`
2. Activa "Modo de desarrollador" (esquina superior derecha)
3. Click en "Cargar extensión sin empaquetar"
4. Selecciona la carpeta `extension/dist`
5. La extensión debería aparecer en tu toolbar

### 4. Configuración Inicial

1. Click en el ícono de la extensión
2. Ve a configuración ⚙️
3. Configura tu perfil:
   - Nombre
   - Usuario de GitLab
   - Token de GitLab (para importar issues)

## 🎨 Tech Stack

### Frontend (Extension)
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **TailwindCSS** - Styling
- **Zustand** - State management
- **React Query** - Data fetching
- **Lucide React** - Icons
- **Chrome Extension Manifest V3** - Extension API

### Backend
- **FastAPI** - Web framework
- **PostgreSQL** - Database
- **SQLAlchemy** - ORM
- **WebSockets** - Real-time notifications
- **Pydantic** - Data validation
- **HTTPX** - Async HTTP client (GitLab integration)

## 📖 Guía de Uso

### Crear un Bounty

1. Click en el ícono de extensión (o `Ctrl+Shift+B`)
2. Click en "Crear Nuevo Bounty"
3. Completa el formulario:
   - Título del bug
   - Descripción detallada
   - Pasos para reproducir (opcional)
   - Adjuntar capturas/videos
   - Agregar tags
   - Seleccionar prioridad
4. Click en "Publicar"

### Importar desde GitLab

1. Click en "Importar de GitLab"
2. Pega la URL del issue
3. Click en "Cargar Issue"
4. Revisa el preview
5. Selecciona qué datos importar
6. Click en "Publicar"

### Tomar un Bounty

1. En el dashboard, navega a "Bounties Disponibles"
2. Click en un bounty para ver detalles
3. Click en "Tomar este Bounty"
4. Selecciona tiempo estimado
5. Agrega una nota (opcional)
6. Click en "Empezar"

### Entregar Solución

1. En "Mis Bounties", click en el bounty en progreso
2. Click en "Entregar Solución"
3. Explica cómo resolviste el bug
4. Pega URL del Merge Request (opcional)
5. Adjunta capturas/demos
6. Marca ✅ "He probado que funciona"
7. Click en "Enviar"

### Revisar Solución

1. Recibirás notificación cuando hunter entregue solución
2. Click en "Revisar ahora"
3. Revisa el MR y explicación
4. Selecciona: Aprobar / Necesita ajustes / Rechazar
5. Agrega feedback (opcional)
6. Click en "Aprobar" o "Rechazar"

## ⌨️ Atajos de Teclado

- `Ctrl+Shift+B` (Mac: `Cmd+Shift+B`) - Crear bounty
- `Ctrl+Shift+D` (Mac: `Cmd+Shift+D`) - Abrir dashboard

## 🔔 Sistema de Notificaciones

La extensión enviará notificaciones Chrome para:

- 🆕 Nuevos bounties disponibles
- ✅ Tu bounty fue tomado
- 🎯 Solución entregada (si eres creador)
- ✅/❌ Solución aprobada/rechazada (si eres hunter)
- 🚫 Bounty abandonado
- 💬 Preguntas/respuestas

Configura tus preferencias en ⚙️ Configuración → Notificaciones

## 🔧 Configuración Avanzada

### GitLab Integration

Para usar la función de importar issues:

1. Ve a GitLab → Settings → Access Tokens
2. Crea un token con scope `read_api`
3. Copia el token
4. En la extensión: ⚙️ → Integraciones → GitLab → Pegar token

### Tags de Interés

Para recibir solo notificaciones de bounties relevantes:

1. Ve a ⚙️ → Preferencias
2. Agrega tus tags de interés (ej: `frontend`, `backend`, `pos`)
3. Activa "Sólo notificarme bounties con estos tags"

## 📊 Estados del Bounty

| Estado | Ícono | Descripción |
|--------|-------|-------------|
| Disponible | 🟢 | Esperando hunter |
| Asignado | 🔵 | Hunter trabajando |
| En revisión | 🟡 | Solución entregada |
| Completado | ✅ | Aprobado |
| Rechazado | ❌ | Necesita rehacer |
| Pausado | ⏸️ | Hunter pausó trabajo |
| Abandonado | 🚫 | Vuelve a disponible |

## 🐛 Troubleshooting

### La extensión no carga

1. Verifica que el backend esté corriendo (`http://localhost:8000/health`)
2. Revisa la consola de la extensión (chrome://extensions → BugBounty → "inspeccionar vista de service worker")
3. Recarga la extensión

### No puedo importar de GitLab

1. Verifica tu token de GitLab en configuración
2. Asegúrate que la URL del issue sea pública o tengas acceso
3. Formato correcto: `https://gitlab.com/group/project/-/issues/123`

### Notificaciones no funcionan

1. Verifica permisos de Chrome para notificaciones
2. Revisa configuración de notificaciones en la extensión
3. Asegúrate que el WebSocket esté conectado (ver consola)

## 🤝 Contribuir

1. Fork el repositorio
2. Crea una branch para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la branch (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📝 Licencia

Este proyecto está bajo la licencia MIT.

## 👥 Autores

- Equipo de desarrollo BugBounty

## 🙏 Agradecimientos

- Iconos por Lucide
- UI components inspirados en shadcn/ui
- GitLab API por la integración

---

¿Preguntas o problemas? Abre un issue en GitHub.
