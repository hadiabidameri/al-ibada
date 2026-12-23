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

Books uploaded by admins are not stored in this repository. Library admins upload them in the app
(Profile > menu > Library admin) with their licence, and they become visible only after the review
checks are ticked and the edition is published.

## Starter books (`starter/`)

A prepared set of free-to-share classics that a Library admin can add from Library admin >
Starter books. Adding one creates a **draft** edition with its source and licence filled in; it is
not public until an admin checks it and publishes it. `index.json` lists the books; each text book
has `<slug>.json` with its chapters (`{"slug", "ch": [{"t": title, "b": [[kind, text], ...]}]}`).
Scanned books are not copied here: the app links to the PDF on Wikimedia and loads it page by page.

Texts from Arabic Wikisource are shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
by the Wikisource contributors (the works themselves are in the public domain). They were copied on
2026-12-19; the changes are: laid out in chapters, Wikisource navigation, editors' notes and page
headers removed, and for al-Arba'in al-Nawawiyya the commentary by an unnamed author left out. These
files are shared under the same licence. Project Gutenberg texts are public domain; the Project
Gutenberg header and licence were removed. The books added on 2026-12-23 (English and French) also
had Project Gutenberg's `_italic_` marks and margin line numbers removed, footnotes placed after their
paragraphs, and the parts that may still be under copyright left out (A. G. Widgery's introduction to the
al-Ghazzali extracts; the illustrations of the Dinet book). Books whose translator could not be confirmed
carry a `hold` note: the admin list and the editor say why they should stay drafts.

| File | Book | Author | Format | Source | Licence |
|---|---|---|---|---|---|
| `tahawiyya` | Matn al-Aqida al-Tahawiyya | أبو جعفر الطحاوي | text, 1 chapter | [source](https://ar.wikisource.org/wiki/%D9%85%D8%AA%D9%86_%D8%A7%D9%84%D8%B9%D9%82%D9%8A%D8%AF%D8%A9_%D8%A7%D9%84%D8%B7%D8%AD%D8%A7%D9%88%D9%8A%D8%A9) | CC BY-SA 4.0 (Wikisource contributors) |
| `abu-shuja` | Matn Abi Shuja' (al-Ghaya wa al-Taqrib), with a French translation | أبو شجاع الأصفهاني | scan (PDF, 198 pages), linked from Wikimedia | [source](https://ar.wikisource.org/wiki/%D9%85%D9%84%D9%81%3A%D9%85%D8%AA%D9%86_%D8%A3%D8%A8%D9%8A_%D8%B4%D8%AC%D8%A7%D8%B9_%D9%81%D9%8A_%D8%A7%D9%84%D9%81%D9%82%D9%87_%D8%A7%D9%84%D8%B4%D8%A7%D9%81%D8%B9%D9%8A.pdf) | Public domain |
| `adab-tilawa` | Kitab Adab Tilawat al-Quran (from Ihya Ulum al-Din) | أبو حامد الغزالي | text, 4 chapters | [source](https://ar.wikisource.org/wiki/%D8%A5%D8%AD%D9%8A%D8%A7%D8%A1_%D8%B9%D9%84%D9%88%D9%85_%D8%A7%D9%84%D8%AF%D9%8A%D9%86/%D9%83%D8%AA%D8%A7%D8%A8_%D8%A2%D8%AF%D8%A7%D8%A8_%D8%AA%D9%84%D8%A7%D9%88%D8%A9_%D8%A7%D9%84%D9%82%D8%B1%D8%A2%D9%86) | CC BY-SA 4.0 (Wikisource contributors) |
| `jalalayn` | Tafsir al-Jalalayn | جلال الدين المحلي وجلال الدين السيوطي | scan (PDF, 788 pages), linked from Wikimedia | [source](https://ar.wikisource.org/wiki/%D9%85%D9%84%D9%81%3A%D8%AA%D9%81%D8%B3%D9%8A%D8%B1_%D8%A7%D9%84%D8%AC%D9%84%D8%A7%D9%84%D9%8A%D9%86.pdf) | Public domain |
| `arbain-nawawi` | al-Arba'in al-Nawawiyya (Forty Hadith) | يحيى بن شرف النووي | text, 42 chapters | [source](https://ar.wikisource.org/wiki/%D8%A7%D9%84%D8%A3%D8%B1%D8%A8%D8%B9%D9%88%D9%86_%D8%A7%D9%84%D9%86%D9%88%D9%88%D9%8A%D8%A9) | CC BY-SA 4.0 (Wikisource contributors) |
| `riyad-salihin` | Riyad al-Salihin | يحيى بن شرف النووي | text, 371 chapters | [source](https://ar.wikisource.org/wiki/%D8%B1%D9%8A%D8%A7%D8%B6_%D8%A7%D9%84%D8%B5%D8%A7%D9%84%D8%AD%D9%8A%D9%86) | CC BY-SA 4.0 (Wikisource contributors) |
| `nur-al-yaqin` | Nur al-Yaqin fi Sirat Sayyid al-Mursalin | محمد الخضري بك | scan (PDF, 352 pages), linked from Wikimedia | [source](https://ar.wikisource.org/wiki/%D9%85%D9%84%D9%81%3A%D0%9A%D0%B8%D1%82%D0%B0%D0%B1_%D0%9D%D1%83%D1%80_%D0%B0%D0%BB%D1%8C-%D0%B9%D0%B0%D0%BA%D1%8B%D0%BD_%D1%84%D0%B8_%D1%81%D0%B8%D1%80%D0%B0_%D1%81%D0%B0%D0%B9%D0%B8%D0%B4_%D0%B0%D0%BB%D1%8C-%D0%BC%D1%83%D1%80%D1%81%D0%B0%D0%BB%D0%B8%D0%BD._%D9%83%D8%AA%D8%A7%D8%A8_%D9%86%D9%88%D8%B1_%D8%A7%D9%84%D9%8A%D9%82%D9%8A%D9%86_%D9%81%D9%8A_%D8%B3%D9%8A%D8%B1%D8%A9_%D8%B3%D9%8A%D9%91%D8%AF_%D8%A7%D9%84%D9%85%D8%B1%D8%B3%D9%84%D9%8A%D9%86.pdf) | Public domain |
| `tarikh-khulafa` | Tarikh al-Khulafa (History of the Caliphs) | جلال الدين السيوطي | scan (PDF, 544 pages), linked from Wikimedia | [source](https://ar.wikisource.org/wiki/%D9%85%D9%84%D9%81%3A%D8%AA%D8%A7%D8%B1%D9%8A%D8%AE_%D8%A7%D9%84%D8%AE%D9%84%D9%81%D8%A7%D8%A1.pdf) | Public domain |
| `preaching-of-islam` | A History of the Propagation of the Muslim Faith (2nd edition, 1913) | T. W. Arnold | text, 19 chapters | [source](https://www.gutenberg.org/ebooks/66960) | Public domain |
| `qisas-anbiya` | Qisas al-Anbiya (Stories of the Prophets) | إسماعيل بن كثير | text, 72 chapters | [source](https://ar.wikisource.org/wiki/%D9%82%D8%B5%D8%B5_%D8%A7%D9%84%D8%A3%D9%86%D8%A8%D9%8A%D8%A7%D8%A1_%D9%84%D8%A7%D8%A8%D9%86_%D9%83%D8%AB%D9%8A%D8%B1) | CC BY-SA 4.0 (Wikisource contributors) |
| `ayyuha-al-walad` | Ayyuha al-Walad (O Dear Son) | أبو حامد الغزالي | text, 1 chapter | [source](https://ar.wikisource.org/wiki/%D8%A3%D9%8A%D9%87%D8%A7_%D8%A7%D9%84%D9%88%D9%84%D8%AF) | CC BY-SA 4.0 (Wikisource contributors) |
| `adhkar-nawawi` | al-Adhkar | يحيى بن شرف النووي | scan (PDF, 188 pages), linked from Wikimedia | [source](https://ar.wikisource.org/wiki/%D9%85%D9%84%D9%81%3A%D8%A7%D9%84%D8%A3%D8%B0%D9%83%D8%A7%D8%B1_%D8%A7%D9%84%D9%85%D9%86%D8%AA%D8%AE%D8%A8_%D9%85%D9%86_%D9%83%D9%84%D8%A7%D9%85_%D8%B3%D9%8A%D8%AF_%D8%A7%D9%84%D8%A3%D8%A8%D8%B1%D8%A7%D8%B1.pdf) | Public domain |
| `ajurrumiyya` | al-Ajurrumiyya | ابن آجروم | text, 1 chapter | [source](https://ar.wikisource.org/wiki/%D8%A7%D9%84%D8%A2%D8%AC%D8%B1%D9%88%D9%85%D9%8A%D8%A9_%D9%81%D9%8A_%D9%82%D9%88%D8%A7%D8%B9%D8%AF_%D8%B9%D9%84%D9%85_%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A%D8%A9) | CC BY-SA 4.0 (Wikisource contributors) |
| `tuhfat-al-mawdud` | Tuhfat al-Mawdud bi Ahkam al-Mawlud | ابن قيم الجوزية | text, 18 chapters | [source](https://ar.wikisource.org/wiki/%D9%83%D8%AA%D8%A7%D8%A8_%D8%AA%D8%AD%D9%81%D8%A9_%D8%A7%D9%84%D9%85%D9%88%D8%AF%D9%88%D8%AF) | CC BY-SA 4.0 (Wikisource contributors) |
| `confessions-ghazali` | al-Munqidh min al-Dalal | Abu Hamid al-Ghazali | text, 10 chapters | [source](https://www.gutenberg.org/ebooks/58977) | Public domain |
| `kashf-al-mahjub` | The Kashf al-Mahjub | Ali ibn Uthman al-Hujwiri (Data Ganj Bakhsh), tr. Reynold A. Nicholson | en, text, 27 chapters | [source](https://www.gutenberg.org/ebooks/64786) | Public domain |
| `ghazali-teachings` | Some Religious and Moral Teachings of al-Ghazzali | Abu Hamid al-Ghazali, tr. Syed Nawab Ali | en, text, 10 chapters | [source](https://www.gutenberg.org/ebooks/73140) | Public domain |
| `secrets-of-the-self` | The Secrets of the Self | Muhammad Iqbal, tr. Reynold A. Nicholson | en, text, 20 chapters | [source](https://www.gutenberg.org/ebooks/57317) | Public domain |
| `bustan-sadi` | The Bustan of Sadi | Sa'di of Shiraz, tr. A. Hart Edwards | en, text, 12 chapters | [source](https://www.gutenberg.org/ebooks/60471) | Public domain in the US (not yet confirmed outside the US; stays a draft) |
| `life-of-mohammad-dinet` | The Life of Mohammad, the Prophet of Allah | E. Dinet (Nasreddine Dinet) and Sliman ben Ibrahim | en, text, 11 chapters | [source](https://www.gutenberg.org/ebooks/39523) | Public domain in the US (not yet confirmed outside the US; stays a draft) |
| `voyage-ambassadeur-marocain` | Voyage en Espagne d'un ambassadeur marocain (1690-1691) | Muhammad ibn Abd al-Wahhab al-Ghassani, tr. Henri Sauvaire | fr, text, 6 chapters | [source](https://www.gutenberg.org/ebooks/58063) | Public domain |


`vendor/pdfjs` is [PDF.js](https://github.com/mozilla/pdf.js) 6.5.438 legacy build (Apache-2.0), used
to show PDF books, with its `wasm` image decoders (OpenJPEG, JBIG2, QCMS; licences in `vendor/pdfjs/wasm`),
`standard_fonts` (Foxit and Liberation, licences inside) and `cmaps` from the pdfjs-dist package. `vendor/jszip` is [JSZip](https://github.com/Stuk/jszip) 3.10.2 (MIT), used by the
admin to import EPUB files.
