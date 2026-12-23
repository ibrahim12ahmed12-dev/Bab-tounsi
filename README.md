# Bab Tounsi

A personal web app for practising spoken Tunisian Arabic. No keys or personal data are stored in this repository; keys are typed on the device and stay in its browser. `sync.js` shares the memory between his devices: it is encrypted in the browser and stored by the Worker in `relay.js` (needs a D1 database bound as `DB`).

Photographs from Wikimedia Commons, cropped, resized, and animated in the app (adaptations under the same licences):

- Doors of Sidi Bou Said, and the courtyard, by Mstyslav Chernov, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)
- Montée vers le bleu, by Ammelluna, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- Tunezja, Sidi Bou Said, CAFE des Delices, by Mietek Ł, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)
- Cafe des delices in Sidi Bou Said, by Helder da Rocha, [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/)
- Tunis (22042821080), by Jorge Franganillo, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)
- Boutique souk Tunis, by Cimoi, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)
- Stade municipal de Hammam Lif, by JUVENISTA, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)

The people on calls (`face/`) do not exist: their portraits were generated with AI in Canva. `faces.js` moves a portrait to follow the voice, using face points stored in `faces.json` (found once with MediaPipe Face Mesh). It is built from `faces.src.js` with esbuild and uses Delaunator (ISC).

The three friends are filmed: `face/v/` holds AI-generated footage of invented people made in Canva. `film.js` plays it uncut and picks, for each phrase, the stretch of talking that rises and falls most like the voice; the portraits are the fallback.

Videos play in YouTube’s own player; podcasts play from their public feeds. Nothing of theirs is stored here.

`speech.js` is Microsoft's Speech SDK; its licence is in `speech-LICENSE.txt`.

`real.html` is a trial of live faces from Simli. `simli.js` is its browser kit, simli-client (MIT), bundled with livekit-client (Apache 2.0).
