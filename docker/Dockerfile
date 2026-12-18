# 锁定文件：请勿修改。整个应用（前端 + 后端 + 可选的内置 PostgreSQL 18）打成一个镜像。
#   docker build -f docker/Dockerfile -t my-app .
#   docker run -p 3000:3000 -v appdata:/data my-app                         # 内置数据库
#   docker run -p 3000:3000 -e DATABASE_URL=postgresql://... my-app        # 外部数据库
FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run check

FROM postgres:18-bookworm
ENV NODE_ENV=production \
    HOSTNAME=0.0.0.0 \
    PORT=3000 \
    PGDATA=/data/pg \
    KIT_UPLOAD_DIR=/data/uploads \
    NEXT_TELEMETRY_DISABLED=1
COPY --from=build /usr/local/bin/node /usr/local/bin/node
WORKDIR /app
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
COPY --from=build /app/src/server/db/migrations ./src/server/db/migrations
COPY docker/entrypoint.sh /usr/local/bin/kit-entrypoint
RUN chmod +x /usr/local/bin/kit-entrypoint
EXPOSE 3000
STOPSIGNAL SIGTERM
ENTRYPOINT ["kit-entrypoint"]
