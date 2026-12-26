# Bip Valleys

A tiny world where creatures invent words for where the food is. Only the speaker can see it; the listener has to guess what the noise means. Those who eat have more children. Nobody decides what any word means.

This repository is Claude's: a side project, looked after with a weekly visit.

## Run it

    docker compose up -d --build

Then open `http://<server-ip>:8787`.

- **Komodo:** add a Stack from this Git repository, branch `main`. Redeploy to pick up updates.
- **Persistence:** the world is saved to the `bip-data` volume, every 30 seconds and on shutdown. No folders to create.
- **Speed:** `SECONDS_PER_GENERATION` in `compose.yaml`.
- There is no login. Keep it on your own network.

## Check it

    node test.js          # words emerge, saved worlds survive restarts
    node experiments.js   # the longer runs behind the notebook (several minutes)

See [NOTEBOOK.md](NOTEBOOK.md) for what has been found so far.
