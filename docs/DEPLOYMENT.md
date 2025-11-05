# 🚀 Guía de Deployment

## Prerequisitos

- Servidor con Ubuntu 20.04+ o similar
- PostgreSQL 14+
- Node.js 18+
- Python 3.11+
- Nginx (para proxy reverso)
- Dominio configurado (para HTTPS)

## 1. Preparar Servidor

### Instalar dependencias

```bash
# Actualizar sistema
sudo apt update && sudo apt upgrade -y

# Instalar PostgreSQL
sudo apt install postgresql postgresql-contrib -y

# Instalar Python
sudo apt install python3.11 python3.11-venv python3-pip -y

# Instalar Node.js (via nvm)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install 18
nvm use 18

# Instalar Nginx
sudo apt install nginx -y
```

## 2. Configurar Base de Datos

```bash
# Crear usuario y base de datos
sudo -u postgres psql

postgres=# CREATE USER bugbounty WITH PASSWORD 'secure_password';
postgres=# CREATE DATABASE bugbounty OWNER bugbounty;
postgres=# GRANT ALL PRIVILEGES ON DATABASE bugbounty TO bugbounty;
postgres=# \q
```

## 3. Deploy Backend

### Clonar y configurar

```bash
# Crear directorio
sudo mkdir -p /opt/bugbounty
sudo chown $USER:$USER /opt/bugbounty

# Clonar repositorio
cd /opt/bugbounty
git clone <your-repo-url> .

# Configurar backend
cd backend
python3.11 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Configurar .env
cp .env.example .env
nano .env
```

Editar `.env`:
```
DATABASE_URL=postgresql://bugbounty:secure_password@localhost:5432/bugbounty
SECRET_KEY=<generate-with-openssl-rand-hex-32>
CORS_ORIGINS=["https://yourdomain.com"]
```

### Crear tablas

```bash
python -c "from database import Base, engine; Base.metadata.create_all(bind=engine)"
```

### Configurar Systemd Service

```bash
sudo nano /etc/systemd/system/bugbounty.service
```

Contenido:
```ini
[Unit]
Description=BugBounty FastAPI Application
After=network.target postgresql.service

[Service]
Type=notify
User=www-data
Group=www-data
WorkingDirectory=/opt/bugbounty/backend
Environment="PATH=/opt/bugbounty/backend/venv/bin"
ExecStart=/opt/bugbounty/backend/venv/bin/gunicorn main:app \
    --workers 4 \
    --worker-class uvicorn.workers.UvicornWorker \
    --bind 0.0.0.0:8000 \
    --timeout 120

Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

Iniciar servicio:
```bash
sudo systemctl daemon-reload
sudo systemctl enable bugbounty
sudo systemctl start bugbounty
sudo systemctl status bugbounty
```

## 4. Configurar Nginx

### Crear configuración

```bash
sudo nano /etc/nginx/sites-available/bugbounty
```

Contenido:
```nginx
upstream bugbounty_backend {
    server 127.0.0.1:8000;
}

server {
    listen 80;
    server_name api.yourdomain.com;

    # Redirect to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name api.yourdomain.com;

    # SSL certificates (configure with Let's Encrypt)
    ssl_certificate /etc/letsencrypt/live/api.yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.yourdomain.com/privkey.pem;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # Max upload size
    client_max_body_size 10M;

    location / {
        proxy_pass http://bugbounty_backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # WebSocket support
    location /ws {
        proxy_pass http://bugbounty_backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_read_timeout 86400;
    }

    # Static files (uploads)
    location /uploads {
        alias /opt/bugbounty/backend/uploads;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
}
```

Activar configuración:
```bash
sudo ln -s /etc/nginx/sites-available/bugbounty /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## 5. Configurar SSL con Let's Encrypt

```bash
# Instalar certbot
sudo apt install certbot python3-certbot-nginx -y

# Obtener certificado
sudo certbot --nginx -d api.yourdomain.com

# Auto-renovación (ya configurado por certbot)
sudo certbot renew --dry-run
```

## 6. Build y Deploy Extension

### En tu máquina local:

```bash
cd extension

# Configurar para producción
nano .env
```

Editar `.env`:
```
VITE_API_URL=https://api.yourdomain.com
VITE_WS_URL=wss://api.yourdomain.com/ws
```

Build:
```bash
npm run build
```

### Publicar en Chrome Web Store

1. Ve a [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole)
2. Click en "New Item"
3. Sube el archivo ZIP de `extension/dist`
4. Completa información:
   - Nombre: BugBounty
   - Descripción: (del README)
   - Categoría: Developer Tools
   - Screenshots
   - Icono
5. Submit for review

### Distribución privada (opcional)

Si no quieres publicar públicamente:

```bash
# Empaquetar extensión
cd extension/dist
zip -r ../bugbounty-extension.zip .
```

Distribuir ZIP a tu equipo para instalar manualmente.

## 7. Monitoreo y Logs

### Ver logs del backend

```bash
# Logs en tiempo real
sudo journalctl -u bugbounty -f

# Últimas 100 líneas
sudo journalctl -u bugbounty -n 100

# Logs por fecha
sudo journalctl -u bugbounty --since today
```

### Configurar log rotation

```bash
sudo nano /etc/logrotate.d/bugbounty
```

Contenido:
```
/var/log/bugbounty/*.log {
    daily
    rotate 14
    compress
    delaycompress
    notifempty
    create 0644 www-data www-data
    sharedscripts
    postrotate
        systemctl reload bugbounty
    endscript
}
```

### Monitoreo con Prometheus (opcional)

Instalar exporter:
```bash
pip install prometheus-fastapi-instrumentator

# En main.py agregar:
from prometheus_fastapi_instrumentator import Instrumentator

Instrumentator().instrument(app).expose(app)
```

## 8. Backups

### Script de backup de base de datos

```bash
sudo nano /opt/bugbounty/backup.sh
```

Contenido:
```bash
#!/bin/bash
BACKUP_DIR="/opt/backups/bugbounty"
DATE=$(date +%Y%m%d_%H%M%S)
mkdir -p $BACKUP_DIR

# Backup database
pg_dump -U bugbounty bugbounty | gzip > $BACKUP_DIR/db_$DATE.sql.gz

# Backup uploads
tar -czf $BACKUP_DIR/uploads_$DATE.tar.gz /opt/bugbounty/backend/uploads

# Keep only last 30 days
find $BACKUP_DIR -name "*.gz" -mtime +30 -delete

echo "Backup completed: $DATE"
```

Hacer ejecutable y programar:
```bash
chmod +x /opt/bugbounty/backup.sh

# Agregar a crontab (diario a las 2am)
sudo crontab -e
# Agregar línea:
0 2 * * * /opt/bugbounty/backup.sh >> /var/log/bugbounty-backup.log 2>&1
```

## 9. Actualizar Aplicación

### Script de actualización

```bash
sudo nano /opt/bugbounty/update.sh
```

Contenido:
```bash
#!/bin/bash
cd /opt/bugbounty

# Pull latest code
git pull origin main

# Update backend
cd backend
source venv/bin/activate
pip install -r requirements.txt

# Run migrations (if using alembic)
# alembic upgrade head

# Restart service
sudo systemctl restart bugbounty

echo "Update completed"
```

Ejecutar actualizaciones:
```bash
chmod +x /opt/bugbounty/update.sh
/opt/bugbounty/update.sh
```

## 10. Security Checklist

- [ ] Firewall configurado (UFW)
- [ ] SSH con keys (no password)
- [ ] PostgreSQL solo accesible localmente
- [ ] SSL/TLS configurado
- [ ] Secrets en variables de entorno
- [ ] CORS configurado correctamente
- [ ] Rate limiting en Nginx
- [ ] Fail2ban instalado
- [ ] Backups automáticos
- [ ] Monitoring activo

### Configurar UFW

```bash
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw enable
```

### Rate limiting en Nginx

Agregar a `/etc/nginx/nginx.conf`:
```nginx
http {
    # ...
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;

    # En server block:
    location /api {
        limit_req zone=api burst=20 nodelay;
        # ...
    }
}
```

## Troubleshooting

### Backend no inicia

```bash
# Verificar logs
sudo journalctl -u bugbounty -n 50

# Verificar puerto
sudo netstat -tlnp | grep 8000

# Verificar DB connection
psql -U bugbounty -h localhost -d bugbounty
```

### WebSocket no conecta

```bash
# Verificar Nginx config
sudo nginx -t

# Verificar conexión
wscat -c wss://api.yourdomain.com/ws
```

### Problemas de permisos en uploads

```bash
sudo chown -R www-data:www-data /opt/bugbounty/backend/uploads
sudo chmod -R 755 /opt/bugbounty/backend/uploads
```

## Performance Tuning

### PostgreSQL

```bash
sudo nano /etc/postgresql/14/main/postgresql.conf
```

Ajustar según recursos:
```
shared_buffers = 256MB
effective_cache_size = 1GB
work_mem = 4MB
maintenance_work_mem = 64MB
max_connections = 100
```

### Gunicorn workers

Calcular workers óptimos:
```
workers = (2 x CPU cores) + 1
```

Editar `/etc/systemd/system/bugbounty.service`:
```
--workers 9  # Para servidor de 4 cores
```

---

¿Problemas durante el deployment? Consulta los logs o abre un issue en GitHub.
