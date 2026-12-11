# Mushaf page data (Madani Mushaf, 1421 H, 15 lines, 604 pages)

Used by the Mushaf page view of the Al Ibada Quran reader. Files are served unchanged from this folder.

- `v2/f/pNNN.woff2`: King Fahd Glorious Quran Printing Complex (KFGQPC) QCF V2 page fonts, one per page (font names QCF2001 to QCF2604), copied unchanged.
  `v2/f/bsml.ttf`: KFGQPC QCF2BSML basmala font, unchanged. © King Fahad Complex, all rights reserved. KFGQPC terms permit free use in websites and software: https://dm.qurancomplex.gov.sa/en/?p=138
- `v2/p/NNN.json`: the words of each line with their QCF V2 glyph codes, taken from Quran.com's Mushaf layout data as packaged in https://github.com/zonetecde/mushaf-layout (branch v2, `mushaf/QPC2`). Only the fields the app needs are kept: line number, line type (`h` surah title, `b` basmala, `x` text), and for text lines `[global ayah number, glyphs]` per word plus the line's Unicode text for screen readers. No glyph or text was changed.

Check: the page of every one of the 6,236 ayahs matches KFGQPC Hafs data v18 (https://github.com/thetruetruth/quran-data-kfgqpc).
