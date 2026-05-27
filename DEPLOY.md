# Инструкция по деплою Admin Panel

## Быстрый старт

### Локальный деплой

```bash
# 1. Создайте .env файл
cp .env.example .env
# Отредактируйте .env

# 2. Запустите скрипт деплоя
./deploy.sh
```

### Docker деплой

```bash
# 1. Создайте .env файл
cp .env.example .env

# 2. Запустите через Docker Compose
docker-compose up -d
```

### Деплой на VPS

```bash
# Деплой на удалённый сервер
./deploy-vps.sh user@server-ip
```

---

## Подробная инструкция

### Вариант 1: Docker (рекомендуется)

#### Требования
- Docker
- Docker Compose

#### Шаги

1. **Клонируйте репозиторий**
```bash
git clone <repo-url>
cd admin-panel-with-sidebar
```

2. **Создайте .env файл**
```bash
cp .env.example .env
nano .env
```

Обязательно измените:
- `JWT_SECRET` - секретный ключ для JWT
- `ADMIN_PASSWORD` - пароль администратора
- `DEEPSEEK_API_KEY` - API ключ для генерации текста

3. **Запустите**
```bash
docker-compose up -d
```

4. **Проверьте**
Откройте http://localhost:3000

---

### Вариант 2: Прямая установка на сервер

#### Требования
- Node.js 20+
- PostgreSQL 16+
- npm или yarn

#### Шаги

1. **Установите PostgreSQL**
```bash
# Ubuntu/Debian
sudo apt install postgresql postgresql-contrib

# Создайте базу данных
sudo -u postgres psql
CREATE DATABASE admin_panel;
CREATE USER admin WITH PASSWORD 'your-password';
GRANT ALL PRIVILEGES ON DATABASE admin_panel TO admin;
```

2. **Клонируйте репозиторий**
```bash
git clone <repo-url>
cd admin-panel-with-sidebar
```

3. **Создайте .env файл**
```bash
cp .env.example .env
nano .env
```

4. **Запустите скрипт деплоя**
```bash
chmod +x deploy.sh
./deploy.sh
```

5. **Настройте systemd (автозапуск)**
```bash
sudo cp admin-panel.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable admin-panel
sudo systemctl start admin-panel
```

6. **Настройте Nginx (опционально)**
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---

### Вариант 3: Vercel

1. Подключите репозиторий к Vercel
2. Установите переменные окружения в настройках проекта
3. Используйте внешнюю PostgreSQL базу данных (например, Supabase, Railway, Neon)

**Важно:** Для Vercel нужно добавить `prisma generate` в build команду.

---

### Вариант 4: PM2 (VPS без Docker)

```bash
# Установите PM2
npm install -g pm2

# Запустите деплой
./deploy.sh

# Запустите через PM2
pm2 start npm --name "admin-panel" -- start
pm2 save
pm2 startup
```

---

## Переменные окружения

| Переменная | Описание | Обязательно |
|------------|----------|-------------|
| `DATABASE_URL` | URL подключения к PostgreSQL | ✅ |
| `JWT_SECRET` | Секретный ключ для JWT токенов | ✅ |
| `DEEPSEEK_API_KEY` | API ключ DeepSeek для генерации текста | ❌ |
| `ADMIN_LOGIN` | Логин администратора по умолчанию | ❌ |
| `ADMIN_PASSWORD` | Пароль администратора | ❌ |
| `DIRECTOR_POSITION` | Должность директора | ❌ |
| `DIRECTOR_FIO` | ФИО директора (сокращённо) | ❌ |
| `DIRECTOR_FULL_NAME` | Имя Отчество директора | ❌ |

---

## Мониторинг и логи

### Docker
```bash
# Логи
docker-compose logs -f app

# Статус
docker-compose ps
```

### Systemd
```bash
# Логи
journalctl -u admin-panel -f

# Статус
systemctl status admin-panel
```

### PM2
```bash
# Логи
pm2 logs admin-panel

# Мониторинг
pm2 monit
```

---

## Обновление

### Docker
```bash
git pull
docker-compose down
docker-compose build --no-cache
docker-compose up -d
```

### Прямая установка
```bash
git pull
./deploy.sh
sudo systemctl restart admin-panel
```

---

## Резервное копирование

```bash
# Бэкап базы данных
pg_dump -U postgres admin_panel > backup_$(date +%Y%m%d).sql

# Восстановление
psql -U postgres admin_panel < backup_20240115.sql
```

---

## Безопасность

1. **Смените пароль администратора** после первого входа
2. **Используйте HTTPS** (настройте SSL сертификат)
3. **Ограничьте доступ к базе данных** (только localhost)
4. **Регулярно обновляйте зависимости** `npm audit fix`
5. **Используйте сильный JWT_SECRET** (минимум 32 символа)
