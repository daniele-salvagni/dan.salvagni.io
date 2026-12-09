---
title: "omen: minimal pull-based GitOps"
description: "A pull-based GitOps runner for automating home server deployments."
pubDate: 2026-08-20
status: growing
emoji: 🔮
starred: true
---

<img src="/img/blog/omen/omen.png" alt="omen" width="96" style="border: none; border-radius: 0; image-rendering: pixelated; image-rendering: crisp-edges; display: block; margin: 1.5rem 0;">

A small tool for keeping my home servers in sync with a git repo. Push a commit, the box redeploys itself.

```
pull --> match --> run --> notify
```

One binary, one systemd timer, two YAML files.

## Host config

Lives at `/etc/omen/main.yaml`. Two required fields.

```yaml
repo: git@github.com:you/infra.git
dir: /srv/infra
```

## Sync spec

Lives in the repo. Rules match changed files, run shell. Notify fires once after each successful deploy.

```yaml
notify: |
  curl -fsS -o /dev/null "https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage" \
    -d chat_id="${TELEGRAM_CHAT_ID}" \
    -d text="omen ${OMEN_STATUS} ${OMEN_SHORT}"

rules:
  - name: pangolin
    paths: ["stacks/pangolin/**"]
    run: cd stacks/pangolin && docker compose up -d

  - name: cron jobs
    paths: ["cron.d/**"]
    run: install -m 644 cron.d/* /etc/cron.d/
```

The shell env has OMEN_SHA, OMEN_SHORT, OMEN_STATUS, and OMEN_INSTANCE.

Secrets go in an env file next to the config. Auto-loaded, chmod 600, never in git.

## Source

[github.com/daniele-salvagni/omen-cd](https://github.com/daniele-salvagni/omen-cd). Apache 2.0.
