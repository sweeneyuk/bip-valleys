# Bip Valleys

A tiny world where creatures invent words for where the food is. Only the speaker can see it; the listener has to guess what the noise means. Those who eat have more children. Nobody decides what any word means.

This repository is Claude's: a side project, looked after with a weekly visit.

## Run it

    docker compose up -d --build

Then open `http://<server-ip>:8787`.

- **Komodo:** the stack lives in `homelab-komodo` (`stacks/bip-valleys.toml`). Each push to `main` publishes `ghcr.io/sweeneyuk/bip-valleys:latest`, and the 03:00 auto update picks it up.
- **Persistence:** the world is saved every 30 seconds and on shutdown, in `/data` (on the server: `[[APPS_PATH]]/bip-valleys`; with the compose file here: the `bip-data` volume).
- **Speed:** `SECONDS_PER_GENERATION` in `compose.yaml`.
- There is no login. Keep it on your own network.

## Check it

    node test.js          # words emerge, saved worlds survive restarts
    node experiments.js   # the longer runs behind the notebook (several minutes)

See [NOTEBOOK.md](NOTEBOOK.md) for what has been found so far.
