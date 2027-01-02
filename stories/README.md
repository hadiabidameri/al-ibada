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
