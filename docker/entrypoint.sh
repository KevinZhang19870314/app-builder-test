#!/bin/sh
# 锁定文件：请勿修改。容器入口：没有 DATABASE_URL 时先在容器内启动 PostgreSQL 18，再启动应用。
set -eu

mkdir -p /data/uploads
pg_started=0

start_pg() {
  mkdir -p "$PGDATA"
  chown -R postgres:postgres "$PGDATA"
  chmod 700 "$PGDATA"
  if [ ! -s "$PGDATA/PG_VERSION" ]; then
    gosu postgres initdb -D "$PGDATA" -U postgres -E UTF8 --locale=C.UTF-8 --auth-local=trust --auth-host=trust >/dev/null
  fi
  # 只监听容器内的 127.0.0.1，外部访问不到。
  gosu postgres pg_ctl -D "$PGDATA" -o "-c listen_addresses=127.0.0.1 -p 5432" -l "$PGDATA/server.log" -w -t 60 start >/dev/null
  pg_started=1
  if ! gosu postgres psql -h 127.0.0.1 -tAc "select 1 from pg_database where datname='app'" | grep -q 1; then
    gosu postgres createdb -h 127.0.0.1 app
  fi
  export KIT_EMBEDDED_DATABASE_URL="postgresql://postgres@127.0.0.1:5432/app"
  echo "[demo-kit] 内置 PostgreSQL $(gosu postgres postgres --version | awk '{print $3}') 已启动"
}

stop_pg() {
  if [ "$pg_started" = 1 ]; then
    gosu postgres pg_ctl -D "$PGDATA" -m fast -w stop >/dev/null 2>&1 || true
  fi
}

if [ -z "${DATABASE_URL:-}" ]; then
  start_pg
else
  echo "[demo-kit] 使用外部数据库（DATABASE_URL）"
fi

node /app/server.js &
child=$!

shutdown() {
  kill -TERM "$child" 2>/dev/null || true
  wait "$child" 2>/dev/null || true
  stop_pg
  exit 0
}
trap shutdown TERM INT

set +e
wait "$child"
code=$?
set -e
stop_pg
exit "$code"
