# Changelog

## [0.3.2](https://github.com/bleach41/IntegrAlo/compare/v0.3.1...v0.3.2) (2026-12-13)


### Correcciones

* **client:** change server and sign out at once, without waiting for the server ([5e49e6c](https://github.com/bleach41/IntegrAlo/commit/5e49e6c942ca05534c92f9e5fd84b6eb1195362a))
* **client:** one screen change on sign-in, and nothing kept from a closed session ([6bfe2f7](https://github.com/bleach41/IntegrAlo/commit/6bfe2f7280426ff4e5cdbff45f58eac3f6442a59))

## [0.3.1](https://github.com/bleach41/IntegrAlo/compare/v0.3.0...v0.3.1) (2026-12-12)


### Correcciones

* **build:** export the web app without the bundler cache and refuse an export with another version ([6fcd6d5](https://github.com/bleach41/IntegrAlo/commit/6fcd6d52cfd3ff6cc7194a983a674fc4d92a7977))
* **server:** export the whole CSV window in batches instead of stopping at 200 000 rows ([72509a4](https://github.com/bleach41/IntegrAlo/commit/72509a416ab287f27acd632c8e7dcfb8a400d654))

## [0.3.0](https://github.com/bleach41/IntegrAlo/compare/v0.2.0...v0.3.0) (2026-12-12)


### Novedades

* **client:** about section with the app version, documentation links and an update check ([f3bf1a5](https://github.com/bleach41/IntegrAlo/commit/f3bf1a5ef16c00fa524e22d059d14e86ecfaba03))
* **firmware:** fill the server data from the panel's setup code ([c2c923d](https://github.com/bleach41/IntegrAlo/commit/c2c923d33b03e0066bf0664ce703b491558be544))
* **supervisor:** mark the local network address to write in the ESP32 on the server panel ([ff25e15](https://github.com/bleach41/IntegrAlo/commit/ff25e15e75710c990b2e2bc14a71834f364ac42a))
* **supervisor:** show a QR on the server panel that fills the ESP32 portal ([829b5f3](https://github.com/bleach41/IntegrAlo/commit/829b5f36a87376054d12783ec2f84d9da672edc8))


### Correcciones

* **client:** spin the refresh icon while checking for updates instead of replacing the button ([41d7c08](https://github.com/bleach41/IntegrAlo/commit/41d7c0881cf8f1b0141ad23d51d0ca8b6f14d7e6))
* **firmware:** open the configuration portal by itself and explain the node port ([36300e7](https://github.com/bleach41/IntegrAlo/commit/36300e73731a12da3db8aa593e069ab57019e571))
* **firmware:** serve the portal at 4.3.2.1 so Android opens it, with the app's look ([3592968](https://github.com/bleach41/IntegrAlo/commit/3592968325efb3b5ee43ec6ab8764d8715fa0dea))
* **supervisor:** set the panel's note on other addresses in the text font ([14a570a](https://github.com/bleach41/IntegrAlo/commit/14a570a23a851d06235a1e2320956a2c633c7c4b))

## [0.2.0](https://github.com/bleach41/IntegrAlo/compare/v0.1.0...v0.2.0) (2026-12-01)


### Novedades

* **firmware:** ESP32 layer with a configuration portal and esp-mqtt ([df79078](https://github.com/bleach41/IntegrAlo/commit/df79078779b72bf7713781b9dfc7ea91c348e4d1))
* **firmware:** portable C++ node core with a PC build for software-in-the-loop tests ([c8881a8](https://github.com/bleach41/IntegrAlo/commit/c8881a8f28f977f55ce225c4844c2402bce87e00))


### Correcciones

* **client:** keep the node name input from clipping its text on Android ([b14446b](https://github.com/bleach41/IntegrAlo/commit/b14446bae80307b766eb37fef8578c60dbb887ff))
* detect a dead real-time connection with a heartbeat ([ef51397](https://github.com/bleach41/IntegrAlo/commit/ef513975a55a349b625462a07c8beb02b351f4eb))
* **firmware:** say why the PC node cannot connect to the broker ([a4b531c](https://github.com/bleach41/IntegrAlo/commit/a4b531cc1e03e35c4735121f9b0d5cc53ced0e0f))

## 0.1.0 (2026-11-15)


### Novedades

* add audit log screen with category filter ([2936d7f](https://github.com/bleach41/IntegrAlo/commit/2936d7f0024e242f12f403ec9c09e8f814a04783))
* arc and slider controls, named trend charts ([4d0df9b](https://github.com/bleach41/IntegrAlo/commit/4d0df9b1351a41fea1e445a6e71fcd76c4ddd1ff))
* **client:** add alarm settings, user management and node access screens ([1ac734a](https://github.com/bleach41/IntegrAlo/commit/1ac734ae817e0f8bfd84780a80d32c6d13be74bb))
* **client:** add green light/dark theme and i18next translations ([c2677e2](https://github.com/bleach41/IntegrAlo/commit/c2677e27668e6eb9c3b5133a53acec3a83b1d325))
* **client:** add ISA-101 flat synoptics for temperature and tank level ([4172d39](https://github.com/bleach41/IntegrAlo/commit/4172d39f0ae0201f3f9cf2c5a95713e16f66644a))
* **client:** add isometric process views with style preference ([b266f5c](https://github.com/bleach41/IntegrAlo/commit/b266f5c184d9f3557e507eedcfcdabbe708541d1))
* **client:** add live node dashboard and settings screen ([5911c83](https://github.com/bleach41/IntegrAlo/commit/5911c83bb6c9328757f3ad6cd680595931dd10b1))
* **client:** add node detail with trends, commands and alarms ([9308e81](https://github.com/bleach41/IntegrAlo/commit/9308e813b1c64d7922b443d76a10ed9e1c7aecf7))
* **client:** add server connection, first-run setup and sign-in ([505b2ef](https://github.com/bleach41/IntegrAlo/commit/505b2ef6a4337ea26ae62cc0a25eb05cb1cb5aad))
* **client:** audit events with an icon and a severity colour ([e77c808](https://github.com/bleach41/IntegrAlo/commit/e77c80812e640c2781d2796187fee7c21a44554c))
* **client:** compact node cards ([e2818c0](https://github.com/bleach41/IntegrAlo/commit/e2818c098f8e98961f1b504a31b3efd8f242378d))
* **client:** export the trend window as CSV ([a2b75cf](https://github.com/bleach41/IntegrAlo/commit/a2b75cff64824437fa8fc4685865a0114e3a6deb))
* **client:** find the paired server again when its address changes ([420f538](https://github.com/bleach41/IntegrAlo/commit/420f538b43fbacfedd13278860ab475cad8ea58c))
* **client:** floating translucent tab bar on phones ([828a21d](https://github.com/bleach41/IntegrAlo/commit/828a21daa67932ab9602ab3612c95fb3b1910a72))
* **client:** fold engineering settings with the node's current values ([980aa0e](https://github.com/bleach41/IntegrAlo/commit/980aa0e6a21284d7eb2059a946e2d34c9eb48408))
* **client:** hide node connection data and change server from settings ([8c08c85](https://github.com/bleach41/IntegrAlo/commit/8c08c8572d32fd7b2356e5d78c2a6749ea4b8475))
* **client:** identify modules on node cards and manage nodes ([908d7d8](https://github.com/bleach41/IntegrAlo/commit/908d7d85ef5eda223c2bd096be427d5b25b869d8))
* **client:** IntegrAlo icon in the app's brand green ([ec402f8](https://github.com/bleach41/IntegrAlo/commit/ec402f884ba22acfac83dcb941cf3e655f0bbed3))
* **client:** IntegrAlo logo next to the app name ([0fe281e](https://github.com/bleach41/IntegrAlo/commit/0fe281e8d41a29d573d80b59339f582d595abe67))
* **client:** keep audit filters pinned while scrolling ([7b4b532](https://github.com/bleach41/IntegrAlo/commit/7b4b532a46a0c5dea3e3ca2f53858ea2a516da08))
* **client:** mark node data as stale while the server is unreachable ([6b37a3a](https://github.com/bleach41/IntegrAlo/commit/6b37a3a2ba6d8194d3f92a322a8b504a0d458893))
* **client:** node answer under the value, fading into a trace ([3944e0e](https://github.com/bleach41/IntegrAlo/commit/3944e0e2b80b178d81102d133bad2bb2f89ab562))
* **client:** offer QR pairing and network search on the web too ([54baa21](https://github.com/bleach41/IntegrAlo/commit/54baa2155108e162568fcaf33fe5c1dad0eac29c))
* **client:** pair with the server by QR or network search ([4113709](https://github.com/bleach41/IntegrAlo/commit/41137097f8ef6531abb846379ac7ed335f61a661))
* **client:** propose the serving host as server address on the web ([822f66d](https://github.com/bleach41/IntegrAlo/commit/822f66d445db98ffba4bc129a5fa679888afd0b5))
* **client:** readable audit details from the module manifest ([ee81e94](https://github.com/bleach41/IntegrAlo/commit/ee81e9478b927870f76b38e4e8ac7701210567f7))
* **client:** redesign with tab navigation, responsive layout and icons ([6d9d1b4](https://github.com/bleach41/IntegrAlo/commit/6d9d1b486f8fa3064a18901bf78ed133a0ce3ce9))
* **client:** scaffold Expo app with Expo Router and NativeWind ([d172a3d](https://github.com/bleach41/IntegrAlo/commit/d172a3d3cb7141d9d38a36567846d8d4d781a750))
* **client:** show pending commands and lock unavailable ones ([2bdfd17](https://github.com/bleach41/IntegrAlo/commit/2bdfd17b4aabbdbd6e0818da2c7c6567d0a77640))
* **client:** use compact send buttons in command forms ([be3abdf](https://github.com/bleach41/IntegrAlo/commit/be3abdfd71181cb1c14157570a69b4382092fbda))
* **client:** user list with create and edit modal ([857d0bd](https://github.com/bleach41/IntegrAlo/commit/857d0bd084c3514249f4c520249a2e3b21828683))
* **client:** users tab and node disconnection ([b935258](https://github.com/bleach41/IntegrAlo/commit/b935258225ff1cd9d1acc8f9c7eaba8d998481d4))
* **contract:** add display range to numeric manifest variables ([75623c1](https://github.com/bleach41/IntegrAlo/commit/75623c1aa614ae639da7733be2d3c4c10043617d))
* **contract:** add module label and card summary to manifests ([1660afd](https://github.com/bleach41/IntegrAlo/commit/1660afd906ca8a2bf6469567e0670447d90cccf7))
* **contract:** add shared MQTT contract and temperature module manifest ([2652cd3](https://github.com/bleach41/IntegrAlo/commit/2652cd310016b2b9f09fd797dd7914a6ce23db45))
* **contract:** declare command fields and alarm labels in manifests ([bf1a2b6](https://github.com/bleach41/IntegrAlo/commit/bf1a2b671a81c351c25cd538aaa56b8129d1bc0c))
* **docs:** documentation and downloads site with Astro Starlight ([621db14](https://github.com/bleach41/IntegrAlo/commit/621db14d0d6e08e925841d364165193036c87c2e))
* filter the audit log by day ([669740d](https://github.com/bleach41/IntegrAlo/commit/669740dbda339f27aac0de75db49230c2ee44f63))
* **installer:** own icons and optional desktop shortcuts ([bfd8cfe](https://github.com/bleach41/IntegrAlo/commit/bfd8cfe60c8cd2552e6c2bb1a4f37c394f1856de))
* **installer:** Start menu shortcuts to start and stop the server ([d2cd426](https://github.com/bleach41/IntegrAlo/commit/d2cd426cfda3ae9af61ade3158b645e753bdfb6c))
* **installer:** Windows service and Inno Setup installer ([b7cb9a9](https://github.com/bleach41/IntegrAlo/commit/b7cb9a99a315689aad84fa5f81f8a0ae6c81b6c2))
* **module-tank-level:** add tank level module as modularity proof (P6) ([129cffc](https://github.com/bleach41/IntegrAlo/commit/129cffc8b41d99980995032aae72d9e14b85b72e))
* **release:** self-contained package with bundled Node.js and Mosquitto ([9c54bd3](https://github.com/bleach41/IntegrAlo/commit/9c54bd375f139778c5ee3e1d42ef95f53ef6870e))
* **server:** accept supervisor shutdown and serve the web client ([be6178a](https://github.com/bleach41/IntegrAlo/commit/be6178a1e586a3527659b59549eeac0f1afd4b4f))
* **server:** add alarms and authenticated real-time WebSocket ([6970304](https://github.com/bleach41/IntegrAlo/commit/6970304a419555aba6184add01ae94237c1b052f))
* **server:** add NestJS core with node registry, telemetry and commands ([03ddd6d](https://github.com/bleach41/IntegrAlo/commit/03ddd6dcf453551001c2b86c6806791dc8d5c2eb))
* **server:** add users, sign-in and configurable permissions ([b73d402](https://github.com/bleach41/IntegrAlo/commit/b73d4024a61fe01ae0ded733bf274314676922e1))
* **server:** allow cross-origin API calls ([03a7633](https://github.com/bleach41/IntegrAlo/commit/03a763384c5fd16109aa09c54e1d1a9b8e4925ad))
* **server:** disconnect online nodes ([3907244](https://github.com/bleach41/IntegrAlo/commit/39072449e27533e8484be751374e551a78362f37))
* **server:** export telemetry as CSV ([dd316d9](https://github.com/bleach41/IntegrAlo/commit/dd316d99da9c41f7f646c5d4d463b73d2d25a0b0))
* **server:** expose node connection data to engineers ([9720f11](https://github.com/bleach41/IntegrAlo/commit/9720f11f70f7e20492183ec512b4132bf997d8cb))
* **server:** keep one alarm per point with reactivation and on-delay ([6492f5e](https://github.com/bleach41/IntegrAlo/commit/6492f5e43d1b33d01ddead5099031cc13ab5b628))
* **server:** rename and retire nodes ([29925fb](https://github.com/bleach41/IntegrAlo/commit/29925fb1b3b0bb95c299ee02213b7ba9b6fc3ae2))
* **server:** server identity for pairing ([385c14a](https://github.com/bleach41/IntegrAlo/commit/385c14a8a4f48d4601717589e804a6f8f60ad9a1))
* **sim-node:** add minimum on/off times to hysteresis control ([75ca7b4](https://github.com/bleach41/IntegrAlo/commit/75ca7b4cefb7ebe37305ed0469665ad05d7f10d1))
* **sim-node:** add simulated temperature node core ([a2c7e88](https://github.com/bleach41/IntegrAlo/commit/a2c7e88e2b128ed1661f2064604f611e8b6c5ba2))
* **sim-node:** connect simulated node to the broker over MQTT ([1e53ef6](https://github.com/bleach41/IntegrAlo/commit/1e53ef60fcb15eed76727486b5e303192b2302fd))
* **sim-node:** open-loop, PI gains, control period and timed disturbance in simulate ([beecee4](https://github.com/bleach41/IntegrAlo/commit/beecee481c7712c8244a54da94878d2a7cb3b09d))
* **sim-node:** read broker access from supervisor settings ([ca4dad4](https://github.com/bleach41/IntegrAlo/commit/ca4dad48f0a10d34c5ae8645fb777c68e33a9d63))
* **supervisor:** add all-in-one launcher for broker and core ([62aee87](https://github.com/bleach41/IntegrAlo/commit/62aee87b1e5ccabfc0a2eb87befa5bdd3ea729cd))
* **supervisor:** IntegrAlo logo and tab icon in the server panel ([5c3b033](https://github.com/bleach41/IntegrAlo/commit/5c3b0337842c024b37a8cd88653a227c78e1cc1c))
* **supervisor:** print the pairing QR on start ([2a011d5](https://github.com/bleach41/IntegrAlo/commit/2a011d5f201c90564fbc88e19ffa0e1d57535749))
* **supervisor:** server panel ([37d11bc](https://github.com/bleach41/IntegrAlo/commit/37d11bc6c0327c219feea780f05026178fd9d21d))
* trend windows, cursor, thresholds and state bands ([0051dcc](https://github.com/bleach41/IntegrAlo/commit/0051dcca7f3b003696633fdd0f4b44fb8942631d))


### Correcciones

* **client:** alarm card that fits a phone ([d62a75d](https://github.com/bleach41/IntegrAlo/commit/d62a75dd14e1cc4f7887b45cfcc980b252e2b4e0))
* **client:** card height on phones and colors of destructive actions ([89d46b8](https://github.com/bleach41/IntegrAlo/commit/89d46b8a2721f6e167914601aaaae3761ebe23fe))
* **client:** command status without layout shift ([eb71ee1](https://github.com/bleach41/IntegrAlo/commit/eb71ee17da2773498a658754d914fd9604ab8606))
* **client:** drag the dial with pointer events on the web ([11eff5b](https://github.com/bleach41/IntegrAlo/commit/11eff5bd2e11d6655dd9b55cb412242a1a53ff9a))
* **client:** fast trend cursor that goes away ([21f771d](https://github.com/bleach41/IntegrAlo/commit/21f771d0a290815f1c28fee80762b21a45e80f8e))
* **client:** find trend gaps before thinning the curve ([6ac3192](https://github.com/bleach41/IntegrAlo/commit/6ac319256e1eebfad2d7d8567ebb5367793cc18c))
* **client:** hold the sent value from the press, not from the request state ([b175499](https://github.com/bleach41/IntegrAlo/commit/b175499ebdaef9eff651aa81fe2e89a46186296d))
* **client:** keep the sent value on screen until the node reports it ([a3d1326](https://github.com/bleach41/IntegrAlo/commit/a3d13261c3e5bba7aa40a8686a2082e5c87d1c7c))
* **client:** keep the session while the server is unreachable ([e40efd7](https://github.com/bleach41/IntegrAlo/commit/e40efd7db8871ec3644b7b75a14b6d8363fa4741))
* **client:** let every tab scroll ([39ef3b4](https://github.com/bleach41/IntegrAlo/commit/39ef3b4efc946f5b77a85172ef9b485fac97027e))
* **client:** let tab screens scroll ([1883175](https://github.com/bleach41/IntegrAlo/commit/18831753a57b8541e8a33b5fb333b09af7bd33d3))
* **client:** load native modules lazily so the app opens in Expo Go ([6a74e8a](https://github.com/bleach41/IntegrAlo/commit/6a74e8a67099c19092caf4f6f033e857262c9396))
* **client:** lock the screen scroll while dragging a dial or slider ([2a6e8b2](https://github.com/bleach41/IntegrAlo/commit/2a6e8b2b2d2dce2351867b948c321de595be2eca))
* **client:** long command errors wrap instead of being cut ([7a20442](https://github.com/bleach41/IntegrAlo/commit/7a20442c228f336964baee338357c08fba6714b8))
* **client:** make the app work on phones ([7159af9](https://github.com/bleach41/IntegrAlo/commit/7159af9369c323db42a6f75b6d78be1d0346df2c))
* **client:** no layout jump when searching the network ([f50272e](https://github.com/bleach41/IntegrAlo/commit/f50272ea22d51f04b1838d4d0fba2e5377bfefbe))
* **client:** only drags that start on the track move the dial or slider ([cb135f2](https://github.com/bleach41/IntegrAlo/commit/cb135f2f3c5d945e42829ceb9ca9ae746c4bd51d))
* **client:** set NativeWind dark mode to class ([89e18bc](https://github.com/bleach41/IntegrAlo/commit/89e18bc08f6a16961857cab586e98f2413d0a091))
* **client:** trend legend in two fixed columns ([96db128](https://github.com/bleach41/IntegrAlo/commit/96db128402b22cd98441c0bc2d89a2c798a1da29))
* **server:** mark silent nodes offline ([6807ab0](https://github.com/bleach41/IntegrAlo/commit/6807ab0bb3fe567c4f4e718ed5d109b1ffbb9bcb))
* **server:** shut down in order and without hanging ([cab2d59](https://github.com/bleach41/IntegrAlo/commit/cab2d59f2d8fbf920a1ea62e327a6d48c4d63f5d))
* **sim-node:** bumpless PI retuning ([47857a4](https://github.com/bleach41/IntegrAlo/commit/47857a4fee244836fb10f7e93052169a11903099))
* **sim-node:** keep node identity across network changes ([df39b85](https://github.com/bleach41/IntegrAlo/commit/df39b856488376dcc78dd10898ff2f8771067b11))
* trend history no longer redraws its past ([7dc0c7f](https://github.com/bleach41/IntegrAlo/commit/7dc0c7fab2443dd16afb1e9fdf11cd8c9cef3a2a))
