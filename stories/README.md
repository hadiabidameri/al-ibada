# Stories of the Prophets

The texts and pictures of the 25 story books in the app (`#prophets`, `#story/<book>/<page>`). Made on 2027-01-02.

| File | What is in it | Source |
|---|---|---|
| `books.json` | The books in order: name, one line, pages. A page is a title, a picture description and the verses (`2:30-33;7:23`) or the number of a hadith | Own work |
| `text.json` | The 851 verses in Arabic (Uthmani) and English (Saheeh International) | Tanzil.net through api.alquran.cloud |
| `ml.json` | The same verses in Malayalam (Cheriyamundam Abdul Hameed and Kunhi Mohammed Parappoor) | Tanzil.net through api.alquran.cloud |
| `hadith/<language>.json` | The 18 hadith: text, narrator, grade, explanation. A file holds only what the source has in that language | HadeethEnc.com |

- Every text is copied unchanged. Nothing is translated by a computer and nothing is retold.
- The other languages of the verses come from `../translations/` (85 languages, translators named there).
- The explanation of the verses is Al-Mukhtasar (Tafsir Center for Quranic Studies), loaded when a reader asks for it.
- HadeethEnc.com terms: keep the text, name the source, link to it. The app links every hadith to its page.
- The app keeps these files on the device (cache `quran-stories-v1`). After a change, raise `PS_V` in `app/index.html`.
- The choice and order of the verses, the page titles and the pictures are ours and have not been reviewed by a scholar yet.
- The pictures are drawn by the app from short descriptions. They show places and things: no Prophet, no angel, no person, no animal, no Quran text.

## The life of Prophet Muhammad ﷺ (`life/`)

A whole published book in the same book view (`#prophets/life`, `#story/life/<chapter>/<page>`). Made on 2027-01-02.

Book: *Al-Istifa min Seerat al-Mustafa* by Prof. Dr. Abdulaziz bin Ibrahim al-Omary, former professor of Seerah at Imam Muhammad ibn Saud Islamic University in Riyadh (omaryforum.com).

| Folder | Edition | Chapters | Footnotes |
|---|---|---|---|
| `life/en` | Noble Life of The Last Prophet & Messenger of Allah Muhammad, Religion & State, Darussalam, Riyadh, 2020, ISBN 978-603-500-457-2 | 99 | 650 |
| `life/ta` | Tamil, translated by A. F. Zainul Hussain (Naleemi), Thanweer Academy, Thihariya | 96 | 437 |
| `life/si` | Sinhala, Thanweer Academy, Thihariya, 2025 | 90 | 547 |
| `life/sw` | Swahili, Ruwwad Translation Center, IslamHouse, 2019 | 99 | 705 |

- Permission, printed in these four editions: everyone may reproduce the book in any form "without changing or distorting its content, provided that the author is supplied with an electronic copy". The editions in other languages (Arabic, Urdu, Turkish, French, Indonesian, Portuguese and more) ask for the author's written permission first, so they are not here.
- `index.json`: parts, topics, chapters (`[id, part, topics, picture]`) and a list of contents for each language (`[id, title, words, printed page]`). `<language>/<part>.json`: `{chapter: {t: title, b: [[kind, text, printed page]], n: [footnotes]}}`. Kinds: `p` text, `v` and `q` quotations, `li` list, `h` and `H` headings. Marks in the text: U+E010 and U+E011 italic, U+E012 number U+E013 footnote, U+E014 number U+E015 a number without a footnote in the print, U+E001 to U+E005 the words of blessing that the print shows as one sign.
- The text was taken from the PDF files of the publisher. Every letter on the pages was counted against every letter in these files. The Tamil and Sinhala files use old fonts without Unicode: converted with the tables of `bamini.js` and `fmabhaya.js` (MIT), then compared with a reading of the page pictures. About 1,900 Tamil words that the print cuts at the end of a line were put together again. Left out: covers, page headers, lists of contents and, in Tamil, the foreword and the list of reference books.
- Ours: the 13 groups, the 9 topic words, the pictures, and one note at Al-Isra' wal-Mi'raj (the English and Swahili headings print the year 9 AH, but the journey was before the Hijrah).
- The pages are cut on the device, so they fit every screen and text size. A saved place is `[block, word]`.
- `#prophets/full` only links to longer stories of the other Prophets: articles by IslamReligion.com on IslamHouse.com (all rights reserved) and the book of Ibn Kathir in the Library.
