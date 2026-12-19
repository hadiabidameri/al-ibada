# Library data files

These small files are read by the Library pages of the app (`app/index.html`). They hold
indexes only: no book, Hadith or Tafsir text is stored here.

| File | What it is | Source | Licence |
|---|---|---|---|
| `hadith-index.json` | Collections, books/sections, hadith number ranges and the editions (languages) each collection has | [fawazahmed0/hadith-api](https://github.com/fawazahmed0/hadith-api) `info.json` + `editions.json` | The Unlicense (data from public sources, see that repository) |
| `quran-topics.json` | Topic list (Salah, Patience, Gratitude, ...) with the ayahs where each topic's Arabic root words occur | [Quranic Arabic Corpus](https://corpus.quran.com) morphology v0.4 via [mustafa0x/quran-morphology](https://github.com/mustafa0x/quran-morphology) | GNU GPL (credit shown in the app) |

Hadith text, translations and grades are fetched at reading time from hadith-api; Tafsir text from
[spa5k/tafsir_api](https://github.com/spa5k/tafsir_api); Quran translations from
[fawazahmed0/quran-api](https://github.com/fawazahmed0/quran-api) and alquran.cloud. Each page shows
the source and translator of what it displays.

Books are not stored in this repository. Library admins upload them in the app (Profile > menu >
Library admin) with their licence, and they become visible only after the review checks are ticked
and the edition is published.

`vendor/pdfjs` is [PDF.js](https://github.com/mozilla/pdf.js) 6.5.438 legacy build (Apache-2.0), used
to show PDF books. `vendor/jszip` is [JSZip](https://github.com/Stuk/jszip) 3.10.2 (MIT), used by the
admin to import EPUB files.
