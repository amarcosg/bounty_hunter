# 🏗️ Arquitectura del Sistema BugBounty

## Overview

El sistema BugBounty está compuesto por dos componentes principales:

1. **Chrome Extension** - Frontend (React + TypeScript)
2. **FastAPI Backend** - API REST + WebSockets

```
┌─────────────────────────────────────────────────────────────┐
│                     Chrome Extension                         │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │   Popup UI  │  │  Background │  │   Content   │         │
│  │   (React)   │  │   Worker    │  │   Scripts   │         │
│  └──────┬──────┘  └──────┬──────┘  └─────────────┘         │
│         │                │                                   │
│         │    ┌───────────▼────────────┐                     │
│         └────►  Zustand State Manager │                     │
│              └───────────┬────────────┘                     │
│                          │                                   │
└──────────────────────────┼───────────────────────────────────┘
                           │
                           │ HTTP/WebSocket
                           │
┌──────────────────────────▼───────────────────────────────────┐
│                    FastAPI Backend                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   REST API   │  │  WebSockets  │  │    GitLab    │      │
│  │   Routes     │  │   Manager    │  │  Integration │      │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘      │
│         │                 │                  │               │
│         └────────┬────────┴──────────────────┘               │
│                  │                                            │
│         ┌────────▼─────────┐                                 │
│         │   SQLAlchemy     │                                 │
│         │      ORM         │                                 │
│         └────────┬─────────┘                                 │
└──────────────────┼──────────────────────────────────────────┘
                   │
                   │
         ┌─────────▼──────────┐
         │    PostgreSQL      │
         │     Database       │
         └────────────────────┘
```

## Componentes de la Extensión

### 1. Popup UI (React)

**Ubicación**: `extension/src/popup/`

La interfaz principal que se muestra cuando el usuario hace click en el icono de la extensión.

**Componentes principales**:
- `App.tsx` - Componente raíz, maneja routing entre vistas
- `Dashboard.tsx` - Vista principal con lista de bounties
- `CreateBountyForm.tsx` - Formulario de creación
- `ImportGitLabForm.tsx` - Importación desde GitLab
- `BountyDetail.tsx` - Vista detallada de un bounty

**Estado**:
- Usa Zustand para state management global
- React Query para cache y sincronización de datos

### 2. Background Service Worker

**Ubicación**: `extension/src/background/index.ts`

Service worker que corre en background y maneja:
- Notificaciones Chrome
- Comandos de teclado (shortcuts)
- WebSocket connection persistente
- Sincronización periódica (cada 30s)

**Responsabilidades**:
```typescript
- Escuchar mensajes WebSocket del backend
- Mostrar notificaciones al usuario
- Manejar eventos de la extensión
- Mantener conexión WebSocket activa
```

### 3. State Management (Zustand)

**Ubicación**: `extension/src/stores/`

Tres stores principales:

#### `bountyStore.ts`
- Lista de bounties
- Bounty seleccionado
- Filtros y queries
- Acciones CRUD

#### `notificationStore.ts`
- Lista de notificaciones
- Contador de no leídas
- Marcar como leídas

#### `settingsStore.ts`
- Configuración de usuario
- Preferencias
- Integraciones (GitLab token)

Todos los stores usan `persist` middleware para guardar en localStorage.

### 4. API Client

**Ubicación**: `extension/src/api/client.ts`

Cliente HTTP usando Axios para comunicarse con el backend:

```typescript
bountyApi.getAll()
bountyApi.create()
bountyApi.take()
bountyApi.abandon()
...
```

## Componentes del Backend

### 1. FastAPI Application

**Ubicación**: `backend/main.py`

Aplicación principal que:
- Configura CORS
- Monta rutas
- Sirve archivos estáticos (uploads)
- Maneja WebSocket endpoint

### 2. Database Models

**Ubicación**: `backend/models/models.py`

Modelos SQLAlchemy:

```
User
├── created_bounties (1:N)
├── assigned_bounties (1:N)
├── solutions (1:N)
└── reviews (1:N)

Bounty
├── creator (N:1 User)
├── assignee (N:1 User)
├── attachments (1:N)
└── solutions (1:N)

Solution
├── bounty (N:1)
├── hunter (N:1 User)
├── attachments (1:N)
└── review (1:1)

Review
├── solution (1:1)
└── reviewer (N:1 User)

Attachment
├── bounty (N:1)
└── solution (N:1)
```

### 3. API Routes

**Ubicación**: `backend/routes/`

#### `bounties.py`
```
GET    /bounties           - Lista todos los bounties
GET    /bounties/{id}      - Obtiene bounty por ID
POST   /bounties           - Crea nuevo bounty
PATCH  /bounties/{id}      - Actualiza bounty
DELETE /bounties/{id}      - Elimina bounty
POST   /bounties/{id}/take - Tomar bounty
POST   /bounties/{id}/abandon - Abandonar
POST   /bounties/{id}/pause - Pausar
POST   /bounties/{id}/resume - Reanudar
```

#### `solutions.py`
```
POST   /bounties/{id}/solutions              - Enviar solución
GET    /bounties/{id}/solutions              - Lista soluciones
POST   /bounties/{id}/solutions/{id}/review  - Revisar solución
```

#### `gitlab.py`
```
POST   /gitlab/import-issue     - Importar issue de GitLab
POST   /gitlab/validate-token   - Validar token de GitLab
```

### 4. WebSocket Manager

**Ubicación**: `backend/websockets/connection_manager.py`

Maneja conexiones WebSocket para notificaciones en tiempo real:

```python
class ConnectionManager:
    - connect(websocket, user_id)
    - disconnect(websocket, user_id)
    - broadcast(message)              # A todos
    - send_to_user(user_id, message)  # A usuario específico
```

**Eventos emitidos**:
- `new_bounty` - Nuevo bounty creado
- `bounty_taken` - Bounty asignado
- `solution_submitted` - Solución enviada
- `solution_reviewed` - Solución revisada

### 5. File Storage Service

**Ubicación**: `backend/services/file_service.py`

Maneja uploads de archivos:
- Genera nombres únicos (UUID)
- Guarda en sistema de archivos local
- En producción se puede adaptar para S3/MinIO

## Flujo de Datos

### Crear un Bounty

```
1. Usuario completa CreateBountyForm
   └─> Captura screenshots/videos

2. Form submit → bountyApi.create(formData)
   └─> POST /bounties con multipart/form-data

3. Backend:
   - Crea registro en DB
   - Guarda attachments en disco
   - Retorna bounty creado

4. Extension:
   - Añade bounty al store
   - Muestra notificación de éxito
   - Redirige a dashboard

5. WebSocket:
   - Backend emite "new_bounty" event
   - Todos los hunters reciben notificación
```

### Tomar un Bounty

```
1. Usuario ve BountyDetail y click "Tomar"
   └─> Completa formulario con tiempo estimado

2. Form submit → bountyApi.take(bountyId, data)
   └─> POST /bounties/{id}/take

3. Backend:
   - Verifica bounty está disponible
   - Asigna a usuario
   - Cambia status a "assigned"
   - Retorna bounty actualizado

4. Extension:
   - Actualiza bounty en store
   - Muestra timer
   - Redirige a dashboard

5. WebSocket:
   - Backend emite "bounty_taken" al creador
   - Creador recibe notificación
```

### Entregar Solución

```
1. Usuario completa SubmitSolutionForm
   └─> Adjunta MR URL o capturas

2. Form submit → solutionApi.submit(bountyId, data)
   └─> POST /bounties/{id}/solutions

3. Backend:
   - Crea solution
   - Guarda attachments
   - Cambia bounty status a "reviewing"
   - Retorna solution creada

4. Extension:
   - Actualiza bounty en store
   - Muestra mensaje de éxito

5. WebSocket:
   - Backend emite "solution_submitted" al creador
   - Creador recibe notificación para revisar
```

## Seguridad

### Autenticación
- Por implementar: JWT tokens
- Actualmente: user_id en requests (dev only)

### CORS
- Configurado para localhost en desarrollo
- En producción: whitelist de dominios específicos

### File Uploads
- Límite de tamaño: 10MB
- Tipos permitidos: images, videos
- Nombres únicos con UUID

### WebSocket
- Conexión autenticada
- Mensajes solo a usuarios autorizados

## Performance

### Frontend
- Code splitting por ruta
- Lazy loading de componentes pesados
- Imágenes optimizadas
- Debouncing en búsquedas

### Backend
- Async I/O con FastAPI
- Connection pooling en DB
- Índices en campos frecuentes
- Paginación en listas largas

### Caching
- React Query cache (5 min)
- Zustand persist en localStorage
- ETags para recursos estáticos

## Escalabilidad

### Horizontal Scaling
- Backend stateless (excepto WebSocket)
- Para WebSocket: Redis pub/sub
- DB: PostgreSQL con replicas

### File Storage
- Migrar a S3/MinIO
- CDN para servir archivos
- Thumbnails generados async

### Database
- Índices en campos frecuentes
- Partitioning por fecha
- Archive de bounties antiguos

## Monitoreo

### Logs
- Structured logging (JSON)
- Niveles: DEBUG, INFO, WARNING, ERROR

### Métricas
- Bounties creados/día
- Tiempo promedio de resolución
- Tasa de aprobación de soluciones

### Alertas
- WebSocket disconnections
- Errores de DB
- File upload failures

## Deployment

### Extension
```bash
npm run build
# Genera dist/ para Chrome Web Store
```

### Backend
```bash
# Docker
docker build -t bugbounty-api .
docker run -p 8000:8000 bugbounty-api

# O manual
gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker
```

### Database
```bash
# Migrations
alembic revision --autogenerate -m "message"
alembic upgrade head
```

## Testing

### Frontend
- Jest para unit tests
- React Testing Library para components
- Playwright para E2E

### Backend
- pytest para unit tests
- FastAPI TestClient para integration
- SQLAlchemy in-memory DB para tests

## Próximas Mejoras

1. **Autenticación completa** con JWT
2. **Sistema de puntos** para hunters
3. **Estadísticas** y analytics
4. **Chat en tiempo real** entre users
5. **Notificaciones push** vía Firebase
6. **Mobile app** (React Native)
7. **Integración con Jira** además de GitLab
8. **AI suggestions** para soluciones similares
