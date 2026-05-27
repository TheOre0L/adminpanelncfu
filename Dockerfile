# ============================================
# Dockerfile для Admin Panel НТИ (филиал) СКФУ
# ============================================

FROM node:20-alpine AS base

# Установка зависимостей для Prisma
RUN apk add --no-cache openssl

# ============================================
# Stage 1: Установка зависимостей
# ============================================
FROM base AS deps

WORKDIR /app

# Копируем package файлы
COPY package.json package-lock.json* ./
COPY prisma ./prisma/

# Устанавливаем зависимости
RUN npm ci --prefer-offline

# Генерируем Prisma клиент
RUN npx prisma generate

# ============================================
# Stage 2: Сборка
# ============================================
FROM base AS builder

WORKDIR /app

# Копируем зависимости
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Генерируем Prisma клиент снова (на случай изменений)
RUN npx prisma generate

# Собираем проект
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# ============================================
# Stage 3: Production образ
# ============================================
FROM base AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Создаём непривилегированного пользователя
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Копируем публичные файлы
COPY --from=builder /app/public ./public

# Копируем .next папку
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Копируем Prisma для миграций
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma
COPY --from=builder /app/prisma ./prisma

# Копируем node_modules для Prisma CLI
COPY --from=builder /app/node_modules/prisma ./node_modules/prisma

# Копируем шаблоны документов
COPY --from=builder /app/templates ./templates

# Переключаемся на непривилегированного пользователя
USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Скрипт запуска с миграциями
COPY --chown=nextjs:nodejs docker-entrypoint.sh /docker-entrypoint.sh
RUN chmod +x /docker-entrypoint.sh

ENTRYPOINT ["/docker-entrypoint.sh"]
