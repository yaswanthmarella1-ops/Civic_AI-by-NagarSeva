#!/usr/bin/env bash
# Deploy NagarSeva to a server (Oracle Cloud Always Free or any Ubuntu machine) from this computer.
#
# First time (the server is a fresh Ubuntu VM you can SSH into):
#   ./deploy/deploy.sh --setup <server-ip> <ssh-key-file> <duckdns-name> <duckdns-token>
#   e.g. ./deploy/deploy.sh --setup 152.67.10.20 ~/Downloads/ssh-key-2026-11-29.key nagarseva a1b2c3d4-...
#
# After that (sends the current code and restarts, data is kept):
#   ./deploy/deploy.sh                 deploy again
#   ./deploy/deploy.sh --status        is it up? container list + health
#   ./deploy/deploy.sh --logs          follow the app logs on the server
#   ./deploy/deploy.sh --ssh           open a shell on the server
#   ./deploy/deploy.sh --backup        download a database dump + photos into ./backups/
#
# Settings are kept in deploy/server.conf and the server's settings in deploy/.env.server
# (both git-ignored; they hold secrets).
set -euo pipefail
cd "$(dirname "$0")/.."

GREEN=$'\033[32m'; YELLOW=$'\033[33m'; RED=$'\033[31m'; BOLD=$'\033[1m'; RESET=$'\033[0m'
say()  { printf '%s\n' "${GREEN}==>${RESET} $*"; }
warn() { printf '%s\n' "${YELLOW}!!${RESET} $*"; }
die()  { printf '%s\n' "${RED}xx${RESET} $*" >&2; exit 1; }

CONF=deploy/server.conf
SERVER_ENV=deploy/.env.server
REMOTE_DIR=nagarseva
COMPOSE="docker compose -f docker-compose.yml -f deploy/docker-compose.prod.yml"

rand() { LC_ALL=C tr -dc 'A-Za-z0-9' </dev/urandom | head -c "${1:-32}"; }

set_kv() {  # set_kv FILE KEY VALUE  (replace the line, or add it)
  local f="$1" k="$2" v="$3"
  if grep -q "^${k}=" "$f"; then
    awk -v k="$k" -v v="$v" 'BEGIN{FS=OFS="="} $1==k{$0=k"="v} {print}' "$f" > "$f.tmp" && mv "$f.tmp" "$f"
  else
    [[ -s "$f" && -n "$(tail -c1 "$f")" ]] && echo >> "$f"  # file without a final newline
    printf '%s=%s\n' "$k" "$v" >> "$f"
  fi
}
kv() { grep -E "^$2=" "$1" 2>/dev/null | tail -1 | cut -d= -f2-; }

load_conf() {
  [[ -f "$CONF" ]] || die "Not set up yet. Run: ./deploy/deploy.sh --setup <server-ip> <ssh-key-file> <duckdns-name> <duckdns-token>"
  # shellcheck disable=SC1090
  source "$CONF"
  SSH=(ssh -i "$SSH_KEY" -o StrictHostKeyChecking=accept-new -o ServerAliveInterval=30 "$SSH_USER@$SERVER_IP")
}

remote() { "${SSH[@]}" "$@"; }

# ---------------------------------------------------------------- first-time settings
setup_conf() {
  local ip="$1" key="$2" name="$3" token="$4"
  name="${name%.duckdns.org}"
  [[ -f "$key" ]] || die "SSH key file not found: $key"
  [[ "$ip" =~ ^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$ ]] || die "Server IP looks wrong: $ip"
  [[ -f .env ]] || die "No .env here. Run ./start_project.sh once first (it creates .env)."
  chmod 600 "$key"
  cat > "$CONF" <<EOF
SERVER_IP=$ip
SSH_KEY=$key
SSH_USER=ubuntu
DUCKDNS_NAME=$name
DUCKDNS_TOKEN=$token
DOMAIN=$name.duckdns.org
EOF
  chmod 600 "$CONF"
  say "Saved server settings in $CONF"
}

make_server_env() {
  if [[ -f "$SERVER_ENV" ]]; then
    set_kv "$SERVER_ENV" DOMAIN "$DOMAIN"
    return
  fi
  say "Creating $SERVER_ENV from your .env, with fresh passwords for the server"
  cp .env "$SERVER_ENV"
  chmod 600 "$SERVER_ENV"
  set_kv "$SERVER_ENV" DOMAIN "$DOMAIN"
  set_kv "$SERVER_ENV" APP_SECRET "$(rand 48)"
  set_kv "$SERVER_ENV" DB_PASSWORD "$(rand 24)"
  set_kv "$SERVER_ENV" S3_SECRET_KEY "$(rand 32)"
  set_kv "$SERVER_ENV" DEMO_STAFF_PASSWORD "Seva@$(rand 10)"
  set_kv "$SERVER_ENV" STAFF_COOKIE_SECURE true
  set_kv "$SERVER_ENV" CORS_ORIGINS ""
  # Push works on the server only if the Firebase key file is in secrets/ (it is copied along).
  if [[ -f secrets/firebase-service-account.json ]] && [[ -n "$(kv "$SERVER_ENV" FCM_PROJECT_ID)" ]]; then
    set_kv "$SERVER_ENV" PUSH_ENABLED true
  fi
  [[ -n "$(kv "$SERVER_ENV" GOOGLE_CLIENT_ID)" ]] || warn "GOOGLE_CLIENT_ID is empty: citizens cannot sign in."
  [[ -n "$(kv "$SERVER_ENV" GROQ_API_KEY)" ]] || warn "GROQ_API_KEY is empty: complaints go to the Triage Desk."
}

# ---------------------------------------------------------------- DuckDNS: name -> server IP
update_duckdns() {
  say "Pointing $DOMAIN at $SERVER_IP (DuckDNS)"
  local r
  r=$(curl -fsS "https://www.duckdns.org/update?domains=${DUCKDNS_NAME}&token=${DUCKDNS_TOKEN}&ip=${SERVER_IP}" || true)
  [[ "$r" == "OK" ]] || die "DuckDNS refused the update (answer: '${r:-no answer}'). Check the name and token on duckdns.org."
}

# ---------------------------------------------------------------- server preparation (idempotent)
prepare_server() {
  say "Preparing the server (Docker, firewall). Safe to repeat."
  remote 'bash -s' <<'EOF'
set -euo pipefail
if ! command -v docker >/dev/null 2>&1; then
  echo "Installing Docker..."
  curl -fsSL https://get.docker.com | sudo sh >/dev/null
  sudo usermod -aG docker "$USER"
fi
sudo systemctl enable --now docker >/dev/null 2>&1 || true
# Oracle's Ubuntu images block every port except 22 in iptables (on top of the cloud firewall).
for p in 80 443; do
  sudo iptables -C INPUT -p tcp --dport $p -m conntrack --ctstate NEW -j ACCEPT 2>/dev/null \
    || sudo iptables -I INPUT 1 -p tcp --dport $p -m conntrack --ctstate NEW -j ACCEPT
done
if command -v netfilter-persistent >/dev/null 2>&1; then sudo netfilter-persistent save >/dev/null 2>&1 || true; fi
# Small servers: add 2 GB swap once so image builds do not run out of memory.
if [[ ! -f /swapfile ]] && [[ $(free -m | awk '/Mem:/{print $2}') -lt 4000 ]]; then
  sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile >/dev/null && sudo swapon /swapfile
  echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab >/dev/null
fi
mkdir -p ~/nagarseva/images ~/nagarseva/secrets
EOF
}

# ---------------------------------------------------------------- send code + start
send_code() {
  say "Sending the code to the server"
  rsync -az --delete -e "ssh -i $SSH_KEY -o StrictHostKeyChecking=accept-new" \
    --exclude '.git/' --exclude 'images/' --exclude 'backups/' --exclude 'releases/' \
    --exclude 'mobile/' --exclude 'web/node_modules/' --exclude '*.pptx' --exclude '.DS_Store' \
    --exclude '.env' --exclude '.env.*' --exclude 'deploy/server.conf' --exclude 'deploy/.env.server' \
    --exclude '__pycache__/' --exclude '.pytest_cache/' --exclude '.playwright-mcp/' \
    ./ "$SSH_USER@$SERVER_IP:$REMOTE_DIR/"
  scp -q -i "$SSH_KEY" "$SERVER_ENV" "$SSH_USER@$SERVER_IP:$REMOTE_DIR/.env"
  remote "chmod 600 $REMOTE_DIR/.env"
}

start_remote() {
  say "Building and starting on the server (first time takes 5-10 minutes)"
  remote "cd $REMOTE_DIR && sudo chown -R 65532 images && sudo $COMPOSE up -d --build --remove-orphans && sudo docker image prune -f >/dev/null"
}

wait_healthy() {
  say "Waiting for https://$DOMAIN (the first HTTPS certificate can take a minute)"
  for _ in $(seq 1 60); do
    curl -fs "https://$DOMAIN/api/health" >/dev/null 2>&1 && break
    sleep 5
  done
  curl -fs "https://$DOMAIN/api/health" >/dev/null 2>&1 || {
    warn "Not answering on https://$DOMAIN yet. Recent logs:"
    remote "cd $REMOTE_DIR && sudo $COMPOSE logs --tail 30 caddy api" || true
    die "Check that ports 80 and 443 are open in Oracle (Networking > Security List), then run ./deploy/deploy.sh again."
  }
}

report() {
  local pw; pw=$(kv "$SERVER_ENV" DEMO_STAFF_PASSWORD)
  cat <<EOF

${BOLD}NagarSeva is live${RESET}  $(curl -fs "https://$DOMAIN/api/health")

  Citizen portal      https://$DOMAIN
  Staff login         https://$DOMAIN/staff        (password for demo staff: $pw)
  Central dashboard   https://$DOMAIN/central

  Still to do once (see deploy/README.md):
   1. Google Cloud > Clients > web client > Authorized JavaScript origins: add https://$DOMAIN
   2. Phone app:  ./start_project.sh --apk-for https://$DOMAIN
      (or in the app you already have: Settings > Server address > https://$DOMAIN)

EOF
}

backup() {
  local d; d="backups/$(date +%Y%m%d-%H%M)"
  mkdir -p "$d"
  say "Downloading database dump and photos into $d"
  remote "cd $REMOTE_DIR && sudo $COMPOSE exec -T db pg_dump -U nagarseva -Fc nagarseva" > "$d/nagarseva.dump"
  remote "cd $REMOTE_DIR && sudo tar -czf - images" > "$d/images.tar.gz"
  ls -lh "$d"
}

case "${1:-}" in
  --setup)
    [[ $# -eq 5 ]] || die "Usage: ./deploy/deploy.sh --setup <server-ip> <ssh-key-file> <duckdns-name> <duckdns-token>"
    setup_conf "$2" "$3" "$4" "$5"
    load_conf; make_server_env; update_duckdns; prepare_server; send_code; start_remote; wait_healthy; report ;;
  "")
    load_conf; make_server_env; update_duckdns; send_code; start_remote; wait_healthy; report ;;
  --status)  load_conf; remote "cd $REMOTE_DIR && sudo $COMPOSE ps"; curl -s "https://$DOMAIN/api/health"; echo ;;
  --logs)    load_conf; remote "cd $REMOTE_DIR && sudo $COMPOSE logs -f --tail 50 api" ;;
  --ssh)     load_conf; "${SSH[@]}" ;;
  --backup)  load_conf; backup ;;
  -h|--help) sed -n '2,16p' "$0" ;;
  *)         die "Unknown option '$1'. Try --help." ;;
esac
