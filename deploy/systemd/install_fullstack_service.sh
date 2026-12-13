#!/usr/bin/env bash
set -euo pipefail

COMPOSE_BIN="$(command -v docker-compose || true)"
if [ -z "$COMPOSE_BIN" ]; then
  if docker compose version >/dev/null 2>&1; then
    printf '#!/usr/bin/env bash\nexec docker compose "$@"\n' | sudo tee /usr/local/bin/docker-compose >/dev/null
    sudo chmod +x /usr/local/bin/docker-compose
    COMPOSE_BIN="/usr/local/bin/docker-compose"
  else
    echo "docker-compose not found. Install docker-compose first." >&2
    exit 1
  fi
elif [ "$COMPOSE_BIN" != "/usr/local/bin/docker-compose" ]; then
  sudo ln -sf "$COMPOSE_BIN" /usr/local/bin/docker-compose
fi

sudo cp /opt/django-react-starter/deploy/systemd/fullstack.service /etc/systemd/system/fullstack.service
sudo systemctl daemon-reload
sudo systemctl enable fullstack.service
sudo systemctl start fullstack.service
sudo systemctl status fullstack.service --no-pager