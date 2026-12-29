# Quran translations

One file for each translation, used by the Quran reader and the Library of Al Ibada: `{"id": ..., "t": [6236 texts]}` in the order of the ayahs (1:1 to 114:6). An empty text means that the ayah is missing in this copy, the app says so. The app keeps opened files on the device for offline reading (cache `quran-tr-v1`). The list in `app/index.html` (`QTL`) carries a version for each file: change it whenever a file changes.

Together with Saheeh International (English) and Abdul Hameed and Parappoor (Malayalam), which come from Al Quran Cloud as before, readers can choose from **73 languages**.

## Where they come from

The texts are the published works of the named translators. Nothing here was translated or rewritten by a computer. They were first published by [QuranEnc.com](https://quranenc.com), [Tanzil.net](https://tanzil.net/trans/), the [King Fahd Quran Complex](https://qurancomplex.gov.sa) and other Islamic organisations, and were copied from the open collection [fawazahmed0/quran-api](https://github.com/fawazahmed0/quran-api) on 2026-12-29. The rights stay with the translators and publishers. Tanzil allows non-commercial use with a link to tanzil.net, QuranEnc asks that its name and the publisher are shown and that the text is not changed. Al Ibada is free and non-profit. Take a file out at once if a rights holder asks for it.

Left out on purpose: copies without the name of a translator, copies read from pictures by a computer (OCR), machine translations, and works from groups outside the mainstream of Islam.

## How they were checked

1. Every file has 6,236 texts. No page headings, code or footnote numbers without their notes.
2. Each ayah was compared with its neighbours by its words: a small statistical dictionary was learned between each translation and two English ones, which shows when a text stands under the wrong number.
3. The Tanzil texts were compared with a second copy (npm package `@ghoran/translation`).

Copies in which many ayahs stand under the wrong number were left out: Kannada (Puthige), Rundi (Ntamba), Xhosa (Ngqoyiyana), Zulu (Iqembu), Shona (Adini), Sotho (Lelia), Twi (Harun Ismail), Hebrew (Dar Al-Salam), Albanian (Ahmeti), Hindi (Farooq Khan and Nadwi), Tamil (Jan Trust).

Numbers corrected, words unchanged:

- Polish: the text of 17:32 stood at 17:81, and 17:33 to 17:81 were one too early.
- Romanian: 53:35 to 55:10 were one too early. 53:34 is missing.
- Hausa: 27:48 holds 48 and 49, 27:50 to 27:55 were one too early.
- Hindi (Al-Umary): 70:17 to 70:23 were one too late, 70:25 holds 24 and 25.
- Telugu: 17:71 to 17:77 were one too early. 17:70 is missing.
- Bulgarian: 75:31 to 75:36 were one too late. 75:37 is missing.
- Lingala: 26:87 was a page heading and 26:87 to 26:99 were one too late. 26:100 is missing.
- Portuguese (El-Hayek): 55:29 and 55:30, and 55:31 and 55:32, were exchanged.

In these files one ayah repeated the words of its neighbour by mistake, so it is empty: Bosnian (Mehanović) 21:67, Burmese 79:45, Chinese (Makin) 9:114, Filipino 25:20, Gujarati 4:72, 11:88 and 16:70, Indonesian (Sabiq) 26:58, Korean 7:79 and 40:45, Kurdish 3:2, Nepali 14:39 and 23:64, Oromo 2:156 and 51:30, Romanian 14:11, Uzbek (Mansour) 26:37, Vietnamese 89:4, Yoruba 42:34.

The two Turkish translations of Diyanet and Elmalılı, and the Uyghur, Tamil and Divehi ones, put some ayahs together. There the same words stand under each of these ayahs, as the translator wrote them.

## The files

| Language | Translator | First published by | File |
|---|---|---|---|
| Afrikaans | Imam M. A. Baker | Islamic Dawah Movement of Southern Africa | `af-baker.json` |
| Albanian | Hasan Efendi Nahi | QuranEnc | `sq-nahi.json` |
| Amharic | Muhammed Sadiq and Muhammed Sani Habib | Tanzil | `am-sadiq.json` |
| Assamese | Rafeequl Islam Habibur-Rahman | QuranEnc | `as-rafeequl.json` |
| Azerbaijani | Vasim Mammadaliyev and Ziya Bunyadov | Tanzil | `az-mammadaliyev.json` |
| Azerbaijani | Alikhan Musayev | Tanzil | `az-musayev.json` |
| Bengali | Muhiuddin Khan | Tanzil | `bn-muhiuddin.json` |
| Bengali | Abu Bakr Muhammad Zakaria | King Fahd Quran Complex | `bn-zakaria.json` |
| Bosnian | Besim Korkut | Tanzil | `bs-korkut.json` |
| Bosnian | Muhamed Mehanović | QuranEnc | `bs-mehanovic.json` |
| Bulgarian | Tzvetan Theophanov | Tanzil | `bg-theophanov.json` |
| Burmese | Ghazi Mohammad Hashim | Myanmar Muslim Students | `my-hashim.json` |
| Catalan | Youssef Lyoussi | fawazahmed0/quran-api (no publisher named there) | `ca-lyoussi.json` |
| Chichewa | Khaled Ibrahim Betala | QuranEnc | `ny-betala.json` |
| Chinese (Simplified) | Muhammad Makin (Ma Jian) | QuranEnc | `zh-makin.json` |
| Chinese (Traditional) | Ma Jian | Tanzil | `zh-hant-majian.json` |
| Czech | Ivan Hrbek | Tanzil | `cs-hrbek.json` |
| Dagbani | Muhammad Baba Gbetobu | Islamic Invitation | `dag-gbetobu.json` |
| Dari | Mawlawi Muhammad Anwar Badakhshani | QuranEnc | `prs-badakhshani.json` |
| Divehi | Office of the President of Maldives | Tanzil | `dv-president.json` |
| Dutch | Sofian S. Siregar | Tanzil | `nl-siregar.json` |
| English | Muhammad Taqi-ud-Din al-Hilali and Muhammad Muhsin Khan | Tanzil | `en-hilali-khan.json` |
| English | Marmaduke Pickthall | Tanzil | `en-pickthall.json` |
| English | Rowwad Translation Center | QuranEnc | `en-rowwad.json` |
| English | Abdullah Yusuf Ali | Tanzil | `en-yusufali.json` |
| Filipino (Tagalog) | Rowwad Translation Center | QuranEnc | `fil-rowwad.json` |
| French | Muhammad Hamidullah | QuranEnc | `fr-hamidullah.json` |
| French | Rashid Maash | QuranEnc | `fr-maash.json` |
| French | Montada Islamic Foundation | QuranEnc | `fr-montada.json` |
| Fulah | Rowwad Translation Center | QuranEnc | `ff-rowwad.json` |
| Ganda (Luganda) | Fareeq Musa | fawazahmed0/quran-api (no publisher named there) | `lg-musa.json` |
| German | Frank Bubenheim and Nadeem Elyas | QuranEnc | `de-bubenheim.json` |
| German | Abu Rida Muhammad ibn Ahmad ibn Rassoul | Tanzil | `de-rassoul.json` |
| Gujarati | Rabila Al-Omari | Al Birr Foundation | `gu-omari.json` |
| Hausa | Abubakar Mahmood Gummi | QuranEnc | `ha-gummi.json` |
| Hindi | Azizul-Haqq Al-Umary | QuranEnc | `hi-umari.json` |
| Indonesian | King Fahd Quran Complex | QuranEnc | `id-complex.json` |
| Indonesian | Indonesian Ministry of Religious Affairs | QuranEnc | `id-ministry.json` |
| Indonesian | Sabiq Company | QuranEnc | `id-sabiq.json` |
| Italian | Hamza Roberto Piccardo | Tanzil | `it-piccardo.json` |
| Japanese | Ryoichi Mita | QuranEnc | `ja-mita.json` |
| Kabyle (Berber) | Ramdane At Mansour | Tanzil | `kab-mansour.json` |
| Kazakh | Khalifa Altai | Khalifa Altai Charity Foundation | `kk-altai.json` |
| Khmer | Cambodian Muslim Community Development | QuranEnc | `km-cmcd.json` |
| Kinyarwanda | Rwanda Muslims Association | QuranEnc | `rw-association.json` |
| Korean | Hamid Choi | King Fahd Quran Complex | `ko-choi.json` |
| Kurdish (Sorani) | Muhammad Saleh Bamoki | QuranEnc | `ckb-bamoki.json` |
| Lingala | Zakariya Muhammed Balingongo | QuranEnc | `ln-balingongo.json` |
| Luhya | Mohammad Ramadhan Sebwa and others | Islamic Invitation | `luy-sebwa.json` |
| Macedonian | Group of Macedonian scholars | QuranEnc | `mk-scholars.json` |
| Malay | Abdullah Muhammad Basmeih | Tanzil | `ms-basmeih.json` |
| Malayalam | Muhammad Karakunnu and Vanidas Elayavoor | Tanzil | `ml-karakunnu.json` |
| Maranao | Guro Alim Saromantang | qurandatabase.org | `mrw-saromantang.json` |
| Marathi | Muhammad Shafi Ansari | Al Birr Foundation | `mr-ansari.json` |
| N'Ko (Bambara) | Baba Mamadi Jani | QuranEnc | `nqo-jani.json` |
| N'Ko (Bambara) | Fodi Suliman Kanti | QuranEnc | `nqo-kanti.json` |
| Nepali | Ahl Al-Hadith Central Society of Nepal | fawazahmed0/quran-api (no publisher named there) | `ne-ahlalhadith.json` |
| Norwegian | Einar Berg | Tanzil | `no-berg.json` |
| Oromo | Ghali Apapur Apaghuna | QuranEnc | `om-ababor.json` |
| Pashto | Abdulwali Khan | Tanzil | `ps-abdulwali.json` |
| Persian | Mohammad Mahdi Fooladvand | Tanzil | `fa-fooladvand.json` |
| Persian | IslamHouse Persian Team | QuranEnc | `fa-islamhouse.json` |
| Persian | Hussein Taji Kal Dari | QuranEnc | `fa-taji.json` |
| Polish | Józef Bielawski | Tanzil | `pl-bielawski.json` |
| Portuguese | Samir El-Hayek | Tanzil | `pt-elhayek.json` |
| Portuguese | Helmi Nasr | QuranEnc | `pt-nasr.json` |
| Romanian | George Grigore | Tanzil | `ro-grigore.json` |
| Russian | Abu Adel | Tanzil | `ru-abuadel.json` |
| Russian | Elmir Kuliev | Tanzil | `ru-kuliev.json` |
| Serbian | Rowwad Translation Center | QuranEnc | `sr-rowwad.json` |
| Sindhi | Taj Mehmood Amroti | Tanzil | `sd-amroti.json` |
| Sinhala | IslamHouse | IslamHouse | `si-islamhouse.json` |
| Somali | Mahmud Muhammad Abduh | Tanzil | `so-abduh.json` |
| Somali | Abdullah Hasan Yacoub | QuranEnc | `so-yacoub.json` |
| Spanish | Muhammad Isa García | Tanzil | `es-garcia.json` |
| Spanish | Montada Islamic Foundation (Spain) | QuranEnc | `es-montada.json` |
| Spanish | Montada Islamic Foundation (Latin America) | QuranEnc | `es-montada-latin.json` |
| Swahili | Abdullah Muhammad Abu Bakr | fawazahmed0/quran-api (no publisher named there) | `sw-abubakr.json` |
| Swahili | Ali Muhsin Al-Barwani | Tanzil | `sw-barwani.json` |
| Swedish | Knut Bernström | Tanzil | `sv-bernstrom.json` |
| Tajik | Khoja Mirov (Arifi) | QuranEnc | `tg-arifi.json` |
| Tajik | Abdolmohammad Ayati | Tanzil | `tg-ayati.json` |
| Tamil | Abdulhameed Baqavi | QuranEnc | `ta-baqavi.json` |
| Tatar | Yakub Ibn Nugman | Tanzil | `tt-nugman.json` |
| Telugu | Abdul Raheem Mohammad Moulana | King Fahd Quran Complex | `te-moulana.json` |
| Thai | Society of Graduates of Thai Universities and Institutes | fawazahmed0/quran-api (no publisher named there) | `th-graduates.json` |
| Turkish | Shaban Britch | QuranEnc | `tr-britch.json` |
| Turkish | Diyanet İşleri | Tanzil | `tr-diyanet.json` |
| Turkish | Elmalılı Hamdi Yazır | Tanzil | `tr-elmalili.json` |
| Ukrainian | Mykhaylo Yakubovych | QuranEnc | `uk-yakubovych.json` |
| Urdu | Fateh Muhammad Jalandhry | Tanzil | `ur-jalandhry.json` |
| Urdu | Muhammad Junagarhi | Tanzil | `ur-junagarhi.json` |
| Urdu | Abul A'la Maududi | Tanzil | `ur-maududi.json` |
| Uyghur | Muhammad Saleh | QuranEnc | `ug-saleh.json` |
| Uzbek | Alauddin Mansour | QuranEnc | `uz-mansour.json` |
| Uzbek | Muhammad Sodiq Muhammad Yusuf | Tanzil | `uz-sodik.json` |
| Vietnamese | Rowwad Translation Center | QuranEnc | `vi-rowwad.json` |
| Yao | Muhammad bin Abdul-Hamid Silika | QuranEnc | `yao-silika.json` |
| Yoruba | Abu Rahimah Mikael Aykyuni | QuranEnc | `yo-mikail.json` |
