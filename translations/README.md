# Quran translations

One file for each translation, used by the Quran reader and the Library of Al Ibada: `{"id": ..., "t": [6236 texts]}` in the order of the ayahs (1:1 to 114:6). An empty text means that the ayah is missing in this copy, the app says so. `notes/<id>.json` holds the notes of the translator: `{"id": ..., "f": {"global ayah number": notes}}`; `[1]` in a text points to them, and `x` in the text file lists ayahs that have a note without such a mark. The app keeps opened files on the device for offline reading (cache `quran-tr-v1`). The list in `app/index.html` (`QTL`) carries a version for each file: change it whenever a file changes.

Together with Saheeh International (English) and Abdul Hameed and Parappoor (Malayalam), which come from Al Quran Cloud as before, readers can choose from **85 languages**.

## Where they come from

The texts are the published works of the named translators. Nothing here was translated or rewritten by a computer.

- **QuranEnc.com** (Encyclopedia of the Noble Quran): the official files, downloaded from https://quranenc.com on 2026-12-29, with notes and version numbers. Its terms: no change of the content, name the publisher and the source, mention the version number, tell the source about mistakes, update to the latest version, no unsuitable advertisements. **Look for new versions from time to time** (`https://quranenc.com/api/v1/translations/list`).
- **[Tanzil.net](https://tanzil.net/trans/)**, the **[King Fahd Quran Complex](https://qurancomplex.gov.sa)** and other Islamic organisations: copied from the open collection [fawazahmed0/quran-api](https://github.com/fawazahmed0/quran-api) on 2026-12-29. Tanzil allows non-commercial use with a link to tanzil.net.

The rights stay with the translators and publishers. Al Ibada is free and non-profit. Take a file out at once if a rights holder asks for it.

Left out on purpose: copies without the name of a translator, copies read from pictures by a computer (OCR), machine translations, and works from groups outside the mainstream of Islam.

## How they were checked

1. Every file has 6,236 texts. No page headings, code or footnote numbers without their notes.
2. Each ayah was compared with its neighbours by its words: a small statistical dictionary was learned between each translation and two English ones, which shows when a text stands under the wrong number.
3. The official QuranEnc files were compared ayah by ayah with the earlier copies of the same translations.
4. The Tanzil texts were compared with a second copy (npm package `@ghoran/translation`).

Copies in which many ayahs stand under the wrong number were left out: Rundi (Ntamba), Xhosa (Ngqoyiyana), Zulu (Iqembu), Shona (Adini), Sotho (Lelia), Hebrew (Dar Al-Salam), Albanian (Ahmeti), Hindi (Farooq Khan and Nadwi), Tamil (Jan Trust). Kannada and Twi come from QuranEnc now.

Numbers corrected, words unchanged:

- Polish: the text of 17:32 stood at 17:81, and 17:33 to 17:81 were one too early.
- Romanian (Grigore): 53:35 to 55:10 were one too early. 53:34 is missing.
- Hausa (also in the official file): 27:48 holds 48 and 49, 27:49 to 27:54 were one too early.
- Lingala (also in the official file): 26:87 was a page heading and 26:87 to 26:99 were one too late. 26:100 is missing.
- Bulgarian: 75:31 to 75:36 were one too late. 75:37 is missing.
- Portuguese (El-Hayek): 55:29 and 55:30, and 55:31 and 55:32, were exchanged.

Ayahs that hold the words of another ayah in the official file. The right words of the same translator were taken from the earlier copy:

- Swahili (Al-Barwani): 17:84, 21:90, 26:99, 26:121, 26:122, 26:125, 37:71, 37:119, 43:56.
- Sinhala: 2:162, 4:10, 18:16.
- N'Ko (Baba Mamadi Jani): 16:49 holds the words of 49:16.

In these files one ayah repeats the words of its neighbour by mistake and no right copy was found, so it is empty: Bosnian (Mehanović) 21:67, Burmese 79:45, Cebuano 18:107 and 39:26, Chinese (Makin) 9:114, Khmer (Rowwad) 7:103, Korean 7:79 and 40:45, Kurdish 3:2, Nepali 14:39 and 23:64, Punjabi 4:174, Romanian (Grigore) 14:11, Turkish (Rowwad) 75:27, Uzbek (Mansour) 26:37.

QuranEnc asks to be told about such mistakes. This list can be sent to them.

The two Turkish translations of Diyanet and Elmalılı, and the Uyghur, Tamil and Divehi ones, put some ayahs together. There the same words stand under each of these ayahs, as the translator wrote them.

## The files

| Language | Translator | First published by | File |
|---|---|---|---|
| Afar | Mahmoud Abdulqader Hamza and other scholars | QuranEnc.com, version 1.0.2 | `aa-hamza.json` |
| Afrikaans | Imam M. A. Baker | Islamic Dawah Movement of Southern Africa | `af-baker.json` |
| Akan (Asante Twi) | Harun Ismail | QuranEnc.com, version 1.0.3 | `ak-harun.json` |
| Albanian | Hasan Efendi Nahi | QuranEnc.com, version 1.1.0 | `sq-nahi.json` + notes |
| Albanian | Rowwad Translation Center | QuranEnc.com, version 1.0.5 | `sq-rowwad.json` + notes |
| Amharic | Muhammed Sadiq and Muhammed Sani Habib | QuranEnc.com, version 1.1.2 | `am-sadiq.json` + notes |
| Amharic | Muhammad Zain Zahruddin (Africa Academy) | QuranEnc.com, version 1.0.4 | `am-zain.json` + notes |
| Assamese | Rafeequl Islam Habibur-Rahman | QuranEnc.com, version 1.0.5 | `as-rafeequl.json` + notes |
| Azerbaijani | Vasim Mammadaliyev and Ziya Bunyadov | Tanzil | `az-mammadaliyev.json` |
| Azerbaijani | Alikhan Musayev | QuranEnc.com, version 1.0.4 | `az-musayev.json` + notes |
| Bengali | Muhiuddin Khan | Tanzil | `bn-muhiuddin.json` |
| Bengali | Rowwad Translation Center | QuranEnc.com, version 1.1.4 | `bn-rowwad.json` + notes |
| Bengali | Abu Bakr Muhammad Zakaria | King Fahd Quran Complex | `bn-zakaria.json` |
| Bosnian | Besim Korkut | Tanzil | `bs-korkut.json` |
| Bosnian | Muhamed Mehanović | QuranEnc.com, version 1.1.2 | `bs-mehanovic.json` |
| Bosnian | Rowwad Translation Center | QuranEnc.com, version 2.0.4 | `bs-rowwad.json` + notes |
| Bulgarian | Tzvetan Theophanov | Tanzil | `bg-theophanov.json` |
| Burmese | Ghazi Mohammad Hashim | Myanmar Muslim Students | `my-hashim.json` |
| Catalan | Youssef Lyoussi | fawazahmed0/quran-api (no publisher named there) | `ca-lyoussi.json` |
| Catalan | Catalan language team, supervised by Muhammad Isa Garcia | QuranEnc.com, version 1.0.1 | `ca-team.json` + notes |
| Cebuano (Bisaya) | Rowwad Translation Center | QuranEnc.com, version 1.1.3 | `ceb-rowwad.json` + notes |
| Chichewa | Khaled Ibrahim Betala | QuranEnc.com, not in its list of 2026-12-29 | `ny-betala.json` + notes |
| Chinese (Simplified) | Muhammad Makin (Ma Jian) | QuranEnc.com, version 1.0.2 | `zh-makin.json` |
| Chinese (Simplified) | Muhammad Makin, reviewed by Muhammad Sulaiman | QuranEnc.com, version 1.0.8 | `zh-suliman.json` |
| Chinese (Traditional) | Ma Jian | Tanzil | `zh-hant-majian.json` |
| Croatian | Rowwad Translation Center | QuranEnc.com, version 1.0.1 | `hr-rowwad.json` + notes |
| Czech | Ivan Hrbek | Tanzil | `cs-hrbek.json` |
| Dagbani | Muhammad Baba Gbetobu | Islamic Invitation | `dag-gbetobu.json` |
| Dari | Mawlawi Muhammad Anwar Badakhshani | QuranEnc.com, not in its list of 2026-12-29 | `prs-badakhshani.json` |
| Divehi | Office of the President of Maldives | Tanzil | `dv-president.json` |
| Dutch | Rowwad Translation Center | QuranEnc.com, version 2.0.10 | `nl-rowwad.json` + notes |
| Dutch | Sofian S. Siregar | Tanzil | `nl-siregar.json` |
| English | Muhammad Taqi-ud-Din al-Hilali and Muhammad Muhsin Khan | QuranEnc.com, version 1.1.3 | `en-hilali-khan.json` + notes |
| English | Marmaduke Pickthall | Tanzil | `en-pickthall.json` |
| English | Rowwad Translation Center | QuranEnc.com, version 1.0.22 | `en-rowwad.json` + notes |
| English | Abdullah Yusuf Ali | Tanzil | `en-yusufali.json` |
| Filipino (Tagalog) | Rowwad Translation Center | QuranEnc.com, version 1.1.4 | `fil-rowwad.json` + notes |
| French | Muhammad Hamidullah | QuranEnc.com, not in its list of 2026-12-29 | `fr-hamidullah.json` + notes |
| French | Rashid Maash | QuranEnc.com, version 1.0.6 | `fr-maash.json` + notes |
| French | Montada Islamic Foundation | QuranEnc.com, version 1.0.0 | `fr-montada.json` + notes |
| Fulah | Rowwad Translation Center | QuranEnc.com, version 1.0.3 | `ff-rowwad.json` + notes |
| Ganda (Luganda) | Fareeq Musa | fawazahmed0/quran-api (no publisher named there) | `lg-musa.json` |
| Georgian | Rowwad Translation Center | QuranEnc.com, version 1.0.8 | `ka-rowwad.json` + notes |
| German | Frank Bubenheim and Nadeem Elyas | QuranEnc.com, version 1.1.6 | `de-bubenheim.json` |
| German | Abu Rida Muhammad ibn Ahmad ibn Rassoul | Tanzil | `de-rassoul.json` |
| German | Rowwad Translation Center | QuranEnc.com, version 1.0.16 | `de-rowwad.json` + notes |
| Gujarati | Rabila Al-Omari | QuranEnc.com, version 1.1.4 | `gu-omari.json` + notes |
| Hausa | Abubakar Mahmood Gummi | QuranEnc.com, version 1.2.3 | `ha-gummi.json` + notes |
| Hindi | Azizul-Haqq Al-Umary | QuranEnc.com, version 1.1.5 | `hi-umari.json` + notes |
| Indonesian | King Fahd Quran Complex | QuranEnc.com, version 1.0.1 | `id-complex.json` + notes |
| Indonesian | Indonesian Ministry of Religious Affairs | QuranEnc.com, version 1.0.1 | `id-ministry.json` + notes |
| Indonesian | Sabiq Company | QuranEnc.com, version 1.1.3 | `id-sabiq.json` + notes |
| Italian | Hamza Roberto Piccardo | Tanzil | `it-piccardo.json` |
| Japanese | Ryoichi Mita | QuranEnc.com, not in its list of 2026-12-29 | `ja-mita.json` |
| Japanese | Saeed Sato | QuranEnc.com, version 1.0.13 | `ja-sato.json` + notes |
| Kabyle (Berber) | Ramdane At Mansour | Tanzil | `kab-mansour.json` |
| Kannada | Muhammad Hamza Batur | QuranEnc.com, version 1.0.3 | `kn-hamza.json` + notes |
| Kazakh | Khalifa Altai | Khalifa Altai Charity Foundation | `kk-altai.json` |
| Khmer | Cambodian Muslim Community Development | QuranEnc.com, version 1.0.2 | `km-cmcd.json` |
| Khmer | Rowwad Translation Center | QuranEnc.com, version 1.0.4 | `km-rowwad.json` |
| Kinyarwanda | Rwanda Muslims Association | QuranEnc.com, version 1.0.5 | `rw-association.json` + notes |
| Kirundi | Yusuf Gahiti | QuranEnc.com, version 1.0.5 | `rn-gahiti.json` + notes |
| Korean | Hamid Choi | King Fahd Quran Complex | `ko-choi.json` |
| Kurdish (Sorani) | Muhammad Saleh Bamoki | QuranEnc.com, version 1.1.1 | `ckb-bamoki.json` |
| Kyrgyz | Shamsuddin Hakimov Abdulkhaliq | QuranEnc.com, version 1.0.2 | `ky-hakimov.json` + notes |
| Lingala | Zakariya Muhammed Balingongo | QuranEnc.com, version 1.0.2 | `ln-balingongo.json` + notes |
| Lithuanian | Rowwad Translation Center | QuranEnc.com, version 1.0.9 | `lt-rowwad.json` + notes |
| Luhya | Mohammad Ramadhan Sebwa and others | Islamic Invitation | `luy-sebwa.json` |
| Macedonian | Group of Macedonian scholars | QuranEnc.com, version 1.0.1 | `mk-scholars.json` + notes |
| Maguindanaon | Rowwad Translation Center | QuranEnc.com, version 1.0.4 | `mdh-rowwad.json` |
| Malay | Abdullah Muhammad Basmeih | Tanzil | `ms-basmeih.json` |
| Malayalam | Muhammad Karakunnu and Vanidas Elayavoor | Tanzil | `ml-karakunnu.json` |
| Maranao | Guro Alim Saromantang | qurandatabase.org | `mrw-saromantang.json` |
| Marathi | Muhammad Shafi Ansari | Al Birr Foundation | `mr-ansari.json` |
| Moore | Rowwad Translation Center | QuranEnc.com, version 1.0.2 | `mos-rowwad.json` + notes |
| N'Ko (Bambara) | Baba Mamadi Jani | QuranEnc.com, version 1.0.5 | `nqo-jani.json` |
| N'Ko (Bambara) | Fodi Suliman Kanti | QuranEnc.com, not in its list of 2026-12-29 | `nqo-kanti.json` |
| Nepali | Ahl Al-Hadith Central Society of Nepal | fawazahmed0/quran-api (no publisher named there) | `ne-ahlalhadith.json` |
| Norwegian | Einar Berg | Tanzil | `no-berg.json` |
| Oromo | Ghali Apapur Apaghuna | QuranEnc.com, version 1.0.4 | `om-ababor.json` + notes |
| Oromo | Rowwad Translation Center | QuranEnc.com, version 1.0.1 | `om-rowwad.json` + notes |
| Pashto | Abdulwali Khan | Tanzil | `ps-abdulwali.json` |
| Pashto | Rowwad Translation Center | QuranEnc.com, version 1.0.1 | `ps-rowwad.json` + notes |
| Persian | Mohammad Mahdi Fooladvand | Tanzil | `fa-fooladvand.json` |
| Persian | Rowwad Translation Center and IslamHouse | QuranEnc.com, version 1.1.3 | `fa-islamhouse.json` |
| Persian | Hussein Taji Kal Dari | QuranEnc.com, not in its list of 2026-12-29 | `fa-taji.json` |
| Polish | Józef Bielawski | Tanzil | `pl-bielawski.json` |
| Portuguese | Samir El-Hayek | Tanzil | `pt-elhayek.json` |
| Portuguese | Helmi Nasr | QuranEnc.com, version 1.4.1 | `pt-nasr.json` + notes |
| Punjabi | Arif Haleem | QuranEnc.com, version 1.0.1 | `pa-arif.json` + notes |
| Romanian | George Grigore | Tanzil | `ro-grigore.json` |
| Romanian | Islam4ro.com | QuranEnc.com, version 1.0.5 | `ro-islam4ro.json` + notes |
| Russian | Abu Adel | Tanzil | `ru-abuadel.json` |
| Russian | Elmir Kuliev | Tanzil | `ru-kuliev.json` |
| Serbian | Rowwad Translation Center | QuranEnc.com, version 1.0.4 | `sr-rowwad.json` + notes |
| Sindhi | Taj Mehmood Amroti | Tanzil | `sd-amroti.json` |
| Sinhala | Rowwad Translation Center | QuranEnc.com, version 1.0.6 | `si-islamhouse.json` + notes |
| Somali | Mahmud Muhammad Abduh | Tanzil | `so-abduh.json` |
| Somali | Abdullah Hasan Yacoub | QuranEnc.com, version 1.0.28 | `so-yacoub.json` + notes |
| Spanish | Muhammad Isa García | QuranEnc.com, version 1.0.3 | `es-garcia.json` + notes |
| Spanish | Montada Islamic Foundation (Spain) | QuranEnc.com, version 1.0.1 | `es-montada.json` + notes |
| Spanish | Montada Islamic Foundation (Latin America) | QuranEnc.com, version 1.0.1 | `es-montada-latin.json` + notes |
| Swahili | Abdullah Muhammad Abu Bakr | fawazahmed0/quran-api (no publisher named there) | `sw-abubakr.json` |
| Swahili | Ali Muhsin Al-Barwani | QuranEnc.com, version 1.0.1 | `sw-barwani.json` + notes |
| Swahili | Rowwad Translation Center | QuranEnc.com, version 1.0.6 | `sw-rowwad.json` + notes |
| Swedish | Knut Bernström | Tanzil | `sv-bernstrom.json` |
| Swedish | Rowwad Translation Center | QuranEnc.com, version 1.0.2 | `sv-rowwad.json` + notes |
| Tajik | Khoja Mirov (Arifi) | QuranEnc.com, version 1.0.2 | `tg-arifi.json` + notes |
| Tajik | Abdolmohammad Ayati | Tanzil | `tg-ayati.json` |
| Tamil | Abdulhameed Baqavi | QuranEnc.com, version 1.0.1 | `ta-baqavi.json` |
| Tamil | Omar Sharif | QuranEnc.com, version 1.0.4 | `ta-omar.json` + notes |
| Tamil | Omar Sharif, shorter version | QuranEnc.com, version 1.0.2 | `ta-omar-brief.json` + notes |
| Tatar | Yakub Ibn Nugman | Tanzil | `tt-nugman.json` |
| Telugu | Abdul Raheem Mohammad Moulana | QuranEnc.com, version 1.0.9 | `te-moulana.json` + notes |
| Thai | Society of Graduates of Thai Universities and Institutes | fawazahmed0/quran-api (no publisher named there) | `th-graduates.json` |
| Thai | Rowwad Translation Center | QuranEnc.com, version 1.0.1 | `th-rowwad.json` + notes |
| Turkish | Shaban Britch | QuranEnc.com, version 1.1.0 | `tr-britch.json` |
| Turkish | Diyanet İşleri | Tanzil | `tr-diyanet.json` |
| Turkish | Elmalılı Hamdi Yazır | Tanzil | `tr-elmalili.json` |
| Turkish | Ali Özek and others | QuranEnc.com, version 1.0.1 | `tr-ozek.json` |
| Turkish | Rowwad Translation Center | QuranEnc.com, version 1.0.4 | `tr-rowwad.json` + notes |
| Ukrainian | Mykhaylo Yakubovych | QuranEnc.com, not in its list of 2026-12-29 | `uk-yakubovych.json` + notes |
| Urdu | Fateh Muhammad Jalandhry | Tanzil | `ur-jalandhry.json` |
| Urdu | Muhammad Junagarhi | QuranEnc.com, version 1.1.3 | `ur-junagarhi.json` + notes |
| Urdu | Abul A'la Maududi | Tanzil | `ur-maududi.json` |
| Uyghur | Muhammad Saleh | QuranEnc.com, version 1.0.3 | `ug-saleh.json` |
| Uzbek | Alauddin Mansour | QuranEnc.com, version 1.0.1 | `uz-mansour.json` + notes |
| Uzbek | Rowwad Translation Center | QuranEnc.com, version 1.0.5 | `uz-rowwad.json` |
| Uzbek | Muhammad Sodiq Muhammad Yusuf | Tanzil | `uz-sodik.json` |
| Vietnamese | Rowwad Translation Center | QuranEnc.com, version 1.0.10 | `vi-rowwad.json` + notes |
| Yao | Muhammad bin Abdul-Hamid Silika | QuranEnc.com, not in its list of 2026-12-29 | `yao-silika.json` |
| Yoruba | Abu Rahimah Mikael Aykyuni | QuranEnc.com, version 1.0.11 | `yo-mikail.json` + notes |
