# Third Party Notices

## @dicebear/core and @dicebear/pixel-art

- Author: Florian Körner
- Source: https://github.com/dicebear/dicebear
- Licence: MIT
- Version: 9.4.3, declared as a **peerDependency** — and, since 0.2.0, **also
  redistributed**: `dist/tygazen.browser.js` has both packages compiled into it at
  that exact version, so a page with no bundler can load one file. This notice used to
  say the package "does not bundle or redistribute them", and that stopped being true
  the moment that bundle existed.

  The MIT licence permits the redistribution and requires the copyright notice and
  permission notice to travel with it, which is what the text below is. If you install
  via npm instead, you get them directly from npm under the same licence and this
  notice travels with those packages too.

`src/avatar/pixel-options.cjs` contains the pixel-art part catalogue transcribed
from the style package's own JSON schema, and the mapping from a tygazen config to
DiceBear options. That transcription is derived from MIT-licensed source, so the
notice is reproduced here in full.

```
MIT License

Copyright (c) 2024 Florian Körner

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### The artwork

The "Pixel Art" character artwork the catalogue describes is by DiceBear, published
at https://www.figma.com/community/file/1198754108850888330 and licensed
**CC0 1.0 Universal** (https://creativecommons.org/publicdomain/zero/1.0/). CC0
requires no attribution; it is credited because crediting it is right.

## uqr

- Author: Anthony Fu (after Project Nayuki's QR Code generator)
- Source: https://github.com/unjs/uqr
- Licence: MIT
- Version: 0.1.3, a **dependency** since 0.23.0 (the voxel body encodes the citizen id on its
  back as a QR with it), and **redistributed** inside `dist/tygazen-voxel.browser.js`.

```
MIT License

Copyright (c) Project Nayuki
Copyright (c) 2023 Anthony Fu <https://github.com/antfu>

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Chakra Petch SemiBold (font)

The candy button's label face (UI GDD 5, Cropsicles' in-game recipe), bundled as `fonts/ChakraPetch-SemiBold.ttf` and, base64,
in `dist/title/fonts/chakra-petch-semibold.js`. Copyright 2018 The Chakra Petch Project Authors
(https://github.com/m4rc1e/Chakra-Petch.git). Licensed under the SIL Open Font License, Version 1.1; the full text is in
`fonts/OFL-ChakraPetch.txt`.

## Luckiest Guy (font)

The animated heading's default face (FEAT-2026-1229-0112, Cropsicles' page-title recipe), bundled as
`fonts/LuckiestGuy-Regular.ttf` and, base64, in `dist/title/fonts/luckiest-guy.js`. Licensed under the Apache License,
Version 2.0; the full text is in `fonts/LICENSE-LuckiestGuy.txt`.
