# onyx Client

![Onyx Logo](https://github.com/marcschuler/onyx-client/blob/main/public/assets/logo/logo.png?raw=true)

onyx is a VoIP instant messanger inspired by TeamSpeak and Discord.

It's free, open source and self-hostable.

## Quick Setup

## Development server
Run `npm install` once, then:
```bash
npm start                  # browser, http://localhost:4200
npm run electron:serve     # Electron with live reload, starts the dev server itself
```

## Build
Use Node 24 (`nvm use`). On Node 26, Electron Forge stops without an error and creates no files.

```bash
npm run electron:start     # production build, opened in Electron
npm run electron:package   # packaged app without installer, in out/
npm run electron:make      # installers, in out/make/
```
