# Mushaf page data (Madani Mushaf, 15 lines, 604 pages)

Used by the Mushaf page view of the Al Ibada Quran reader.

## v4: the newest edition, 1441 H (used by the website)

The Madinah Mushaf in the Hafs reading, edition 1441 H, of the King Fahd Glorious Quran Printing Complex (KFGQPC), Madinah. © King Fahd Complex, all rights reserved. The Complex allows the free use of its digital Mushaf in personal and non-profit work, websites and software (https://qurancomplex.gov.sa/mushaf-printing/). The page fonts carry the notice "Not for sale, only charitable purpose. Printing and publishing not permitted without prior permission from King Fahad Glorious Quran Printing Complex." Al Ibada is free and non-profit, and it shows the pages only on the screen.

- `v4/f/pNNN.woff2`: one font per page, from the Quranic Universal Library (https://qul.tarteel.ai, "QPC V4", copied from the npm package `@tlawat/mushaf-fonts-qpc-v4` 1.20260912.0). Copied byte for byte.
- `v4/f/QCF4_Hafs_01.woff2`, `QCF4_Hafs_13.woff2`, `QCF4_Hafs_27.woff2`: fonts of the same edition for a group of pages (npm package `quran-qcf4`). Copied byte for byte. The first one draws the basmala line, with its special form before surahs 95 and 97. The other two draw pages 161 and 351: browsers refuse the single page font of page 161, and the one of page 351 has no sign for one word of ayah 24:19.
- `v4/f/surah-name-v4.woff2`: surah names in the calligraphy of the print, from the Quranic Universal Library.
- `v4/p/NNN.json`: `{"p": page, "f": font, "l": [line, ...]}`. Lines: `[n, "h", surah]` title, `[n, "b", sign]` basmala, `[n, "x", words, text, options]` text. Words: `[global ayah number, sign]`, with a third value 1 for an ayah number and 2 for a quarter sign. `text` is the Unicode text of the line for screen readers (KFGQPC Hafs V30). Options: `c` = a short line that stands in the middle, `k` = factor for a line that is a little wider than the others.

Checks (2026-12-29):

- The outline of each of the 83,883 signs in the page fonts was compared with the same word in the `quran-qcf4` fonts. All are the same, except the missing word on page 351 described above.
- The words and the line breaks of all 604 pages are the same as in the printed layout of KFGQPC Hafs V30.
- Every ayah has exactly one ayah number (6,236), every page starts and ends with the same ayah as in KFGQPC Hafs data v18, and every page was drawn and measured in the app: no line is too wide, no sign is empty.

## v2: the 1421 H print (used by phone app 1.1 and older)

Keep this folder. Phone app 1.1 reads it.

- `v2/f/pNNN.woff2`: KFGQPC QCF V2 page fonts, one per page (font names QCF2001 to QCF2604), copied unchanged.
  `v2/f/bsml.ttf`: KFGQPC QCF2BSML basmala font, unchanged. © King Fahad Complex, all rights reserved. KFGQPC terms permit free use in websites and software: https://dm.qurancomplex.gov.sa/en/?p=138
- `v2/p/NNN.json`: the words of each line with their QCF V2 glyph codes, taken from Quran.com's Mushaf layout data as packaged in https://github.com/zonetecde/mushaf-layout (branch v2, `mushaf/QPC2`). Only the fields the app needs are kept: line number, line type (`h` surah title, `b` basmala, `x` text), and for text lines `[global ayah number, glyphs]` per word plus the line's Unicode text for screen readers. No glyph or text was changed.

Check: the page of every one of the 6,236 ayahs matches KFGQPC Hafs data v18 (https://github.com/thetruetruth/quran-data-kfgqpc).
