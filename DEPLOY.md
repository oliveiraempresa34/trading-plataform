# 🚀 Deployment Guide - Trading Platform

## Production Deployment Steps

### 1. Server Requirements

- **OS**: Ubuntu 20.04+ or similar Linux distribution
- **RAM**: Minimum 4GB, Recommended 8GB+
- **CPU**: Minimum 2 cores, Recommended 4+ cores
- **Storage**: Minimum 20GB SSD
- **Domains**: 3 subdomains configured:
  - `app.yourdomain.com` → Port 3000
  - `admin.yourdomain.com` → Port 3002
  - `api.yourdomain.com` → Port 3001

### 2. Install Dependencies

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Install Node.js (for local development)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
```

### 3. Configure DNS

Point your domains to your server IP:

```
A Record: app.yourdomain.com    → YOUR_SERVER_IP
A Record: admin.yourdomain.com  → YOUR_SERVER_IP
A Record: api.yourdomain.com    → YOUR_SERVER_IP
```

### 4. Setup SSL Certificates (Let's Encrypt)

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx -y

# Obtain certificates
sudo certbot certonly --standalone -d app.yourdomain.com
sudo certbot certonly --standalone -d admin.yourdomain.com
sudo certbot certonly --standalone -d api.yourdomain.com
```

### 5. Clone and Configure

```bash
# Clone project
cd /opt
git clone <your-repo-url> trading-platform
cd trading-platform

# Configure environment variables
nano .env
```

**Update these values in .env:**
```env
NODE_ENV=production
DATABASE_URL=postgresql://trading_user:YOUR_STRONG_PASSWORD@postgres:5432/trading_platform
REDIS_PASSWORD=YOUR_REDIS_PASSWORD
JWT_SECRET=YOUR_VERY_STRONG_SECRET_KEY_HERE
CORS_ORIGIN=https://app.yourdomain.com,https://admin.yourdomain.com
FRONTEND_APP_URL=https://app.yourdomain.com
FRONTEND_ADMIN_URL=https://admin.yourdomain.com
```

### 6. Update Docker Compose for Production

Create `docker-compose.prod.yml`:

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:16-alpine
    restart: always
    environment:
      POSTGRES_USER: trading_user
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      POSTGRES_DB: trading_platform
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./backups:/backups
    networks:
      - trading_network

  redis:
    image: redis:7-alpine
    restart: always
    command: redis-server --requirepass ${REDIS_PASSWORD}
    volumes:
      - redis_data:/data
    networks:
      - trading_network

  backend:
    build: ./backend
    restart: always
    environment:
      NODE_ENV: production
      DATABASE_URL: ${DATABASE_URL}
      REDIS_PASSWORD: ${REDIS_PASSWORD}
      JWT_SECRET: ${JWT_SECRET}
    depends_on:
      - postgres
      - redis
    networks:
      - trading_network

  frontend-app:
    build: ./frontend-app
    restart: always
    environment:
      NODE_ENV: production
      NEXT_PUBLIC_API_URL: https://api.yourdomain.com
      NEXT_PUBLIC_WS_URL: https://api.yourdomain.com
    depends_on:
      - backend
    networks:
      - trading_network

  frontend-admin:
    build: ./frontend-admin
    restart: always
    environment:
      NODE_ENV: production
      NEXT_PUBLIC_API_URL: https://api.yourdomain.com
      NEXT_PUBLIC_WS_URL: https://api.yourdomain.com
    depends_on:
      - backend
    networks:
      - trading_network

  nginx:
    image: nginx:alpine
    restart: always
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf
      - /etc/letsencrypt:/etc/letsencrypt
    depends_on:
      - backend
      - frontend-app
      - frontend-admin
    networks:
      - trading_network

volumes:
  postgres_data:
  redis_data:

networks:
  trading_network:
```

### 7. Create Nginx Configuration

Create `nginx/nginx.conf`:

```nginx
events {
    worker_connections 1024;
}

http {
    upstream backend {
        server backend:3001;
    }

    upstream frontend_app {
        server frontend-app:3000;
    }

    upstream frontend_admin {
        server frontend-admin:3000;
    }

    # API subdomain
    server {
        listen 80;
        server_name api.yourdomain.com;
        return 301 https://$server_name$request_uri;
    }

    server {
        listen 443 ssl http2;
        server_name api.yourdomain.com;

        ssl_certificate /etc/letsencrypt/live/api.yourdomain.com/fullchain.pem;
        ssl_certificate_key /etc/letsencrypt/live/api.yourdomain.com/privkey.pem;

        location / {
            proxy_pass http://backend;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_cache_bypass $http_upgrade;
        }

        location /socket.io/ {
            proxy_pass http://backend;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection "upgrade";
        }
    }

    # App subdomain
    server {
        listen 80;
        server_name app.yourdomain.com;
        return 301 https://$server_name$request_uri;
    }

    server {
        listen 443 ssl http2;
        server_name app.yourdomain.com;

        ssl_certificate /etc/letsencrypt/live/app.yourdomain.com/fullchain.pem;
        ssl_certificate_key /etc/letsencrypt/live/app.yourdomain.com/privkey.pem;

        location / {
            proxy_pass http://frontend_app;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_cache_bypass $http_upgrade;
        }
    }

    # Admin subdomain
    server {
        listen 80;
        server_name admin.yourdomain.com;
        return 301 https://$server_name$request_uri;
    }

    server {
        listen 443 ssl http2;
        server_name admin.yourdomain.com;

        ssl_certificate /etc/letsencrypt/live/admin.yourdomain.com/fullchain.pem;
        ssl_certificate_key /etc/letsencrypt/live/admin.yourdomain.com/privkey.pem;

        location / {
            proxy_pass http://frontend_admin;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_cache_bypass $http_upgrade;
        }
    }
}
```

### 8. Deploy

```bash
# Build and start services
docker-compose -f docker-compose.prod.yml up -d --build

# Run migrations
docker-compose exec backend npx prisma migrate deploy

# Seed initial data
docker-compose exec backend npm run seed

# Check logs
docker-compose logs -f
```

### 9. Setup Automated Backups

Create `/opt/trading-platform/backup.sh`:

```bash
#!/bin/bash
BACKUP_DIR="/opt/trading-platform/backups"
DATE=$(date +%Y%m%d_%H%M%S)

# Backup PostgreSQL
docker-compose exec -T postgres pg_dump -U trading_user trading_platform > "$BACKUP_DIR/db_backup_$DATE.sql"

# Compress
gzip "$BACKUP_DIR/db_backup_$DATE.sql"

# Keep only last 7 days
find $BACKUP_DIR -name "db_backup_*.sql.gz" -mtime +7 -delete

echo "Backup completed: db_backup_$DATE.sql.gz"
```

Add to crontab:
```bash
chmod +x /opt/trading-platform/backup.sh
crontab -e

# Add this line (daily backup at 2 AM)
0 2 * * * /opt/trading-platform/backup.sh
```

### 10. Monitoring

Install monitoring tools:

```bash
# Install htop for system monitoring
sudo apt install htop -y

# View container stats
docker stats

# Check service status
docker-compose ps
```

### 11. Security Hardening

```bash
# Setup firewall
sudo ufw allow 22/tcp   # SSH
sudo ufw allow 80/tcp   # HTTP
sudo ufw allow 443/tcp  # HTTPS
sudo ufw enable

# Fail2ban for SSH protection
sudo apt install fail2ban -y
sudo systemctl enable fail2ban
sudo systemctl start fail2ban

# Auto-update security patches
sudo apt install unattended-upgrades -y
```

### 12. Performance Optimization

**Redis Cache:**
- Increase max memory in `docker-compose.yml`
- Configure eviction policy

**PostgreSQL:**
- Tune `shared_buffers` and `effective_cache_size`
- Setup connection pooling

**Node.js:**
- Use PM2 or similar for process management
- Enable clustering

### 13. Troubleshooting

**Check service logs:**
```bash
docker-compose logs backend
docker-compose logs frontend-app
docker-compose logs postgres
```

**Restart services:**
```bash
docker-compose restart backend
docker-compose restart nginx
```

**Database access:**
```bash
docker-compose exec postgres psql -U trading_user trading_platform
```

### 14. Maintenance

**Update application:**
```bash
git pull origin main
docker-compose -f docker-compose.prod.yml up -d --build
docker-compose exec backend npx prisma migrate deploy
```

**SSL Certificate renewal (auto-renews):**
```bash
sudo certbot renew --dry-run
```

---

## 🎉 Deployment Complete!

Your trading platform is now live at:
- **User App**: https://app.yourdomain.com
- **Admin Panel**: https://admin.yourdomain.com
- **API**: https://api.yourdomain.com

Remember to change all default passwords before going live!
