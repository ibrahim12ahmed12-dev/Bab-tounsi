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

The friends' faces on calls (`people/`) are adapted from the [Microsoft Rocketbox Avatar Library](https://github.com/microsoft/Microsoft-Rocketbox), MIT License, Copyright (c) 2020 Microsoft; see `people/LICENSE.txt`. They are not real people. `faces.js` is built from `faces.src.js` with three.js and meshoptimizer (both MIT) using esbuild.

Videos play in YouTube’s own player; podcasts play from their public feeds. Nothing of theirs is stored here.

`speech.js` is Microsoft's Speech SDK; its licence is in `speech-LICENSE.txt`.
