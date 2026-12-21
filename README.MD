# 🐶 Pet Generator

React Ionic App that consumes multiple APIs to generate images, GIFs, and videos.

🔗 View it live: [Pet Generator Website](https://rafagomezguillen.github.io/pet-generator/)

## 🎥 Watch the YouTube video to see the pets in action!

[![Watch the video](https://img.youtube.com/vi/_msSj4NIROc/0.jpg)](https://www.youtube.com/watch?v=_msSj4NIROc)

## Local setup

Use Node.js 26.15.1 LTS, npm 12.2.3 and Git. With nvm installed, run the following from the repository root. The npm install command updates npm for the selected Node version.

```sh
nvm install
nvm use
npm install --global npm@12.2.3
npm ci --strict-peer-deps
npm run dev
```

Open [the local app](http://localhost:5173/pet-generator/). Vite serves the web app under `/pet-generator/`. No API key, account or global Ionic CLI is required. The generators need internet access. Text entered for a cat image is sent to Cataas in the image URL.

## Checks and web builds

```sh
npm ls --all
npm run typecheck
npm run lint
npm test
npm run build:dev
npm run build
npm audit
npm run preview -- --port 5173 --strictPort
```

With the preview or development server running on port 5173, run `npm run test.e2e` in another terminal. Cypress uses an installed Google Chrome and intercepts the external media services. Use `npm run test.unit` for interactive Vitest runs.

The production build goes to `dist/`. The existing `npm run deploy` command rebuilds and publishes to GitHub Pages. Only run it when you intend to publish.

## Android

The native directory is generated locally. Set `JAVA_HOME` and `ANDROID_HOME` for your JDK and Android SDK. The tested toolchain uses JDK 27, Android SDK 37, Build Tools 37.0.0, Gradle 9.9.4 and Android Gradle Plugin 9.5.3. Install platform-tools for device testing.

```sh
# Only once on a fresh checkout without an android directory
npm run init:android

# After web or plugin changes
npm run sync:android
cd android
./gradlew assembleDebug assembleRelease :app:testDebugUnitTest :app:lintDebug
```

Initialization applies [the toolchain patch](scripts/android-toolchain.patch) to the Capacitor 9.2 template. Recheck that patch when upgrading Capacitor. Keep existing native projects and migrate their customizations separately. Release builds are unsigned until signing is configured outside the repository. Android uses local assets at `/`. Run `npm run build` again before previewing the web version.

See [the migration report](MIGRATION_REPORT.md) for tested versions, browser support and remaining checks.

## 🌐 APIs Used

- [Cataas](https://cataas.com/#/)
- [Dog API](https://dog.ceo/dog-api/)
- [Random.dog](https://random.dog/)
