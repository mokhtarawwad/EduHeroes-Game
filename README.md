# EduHeroes: أبطال التعليم

لعبة تعليمية بالعربي للصف الأول والرابع الابتدائي (رياضيات، لغة عربية، إنجليزي، علوم، دراسات، دين). بتشتغل في المتصفح من غير إنترنت، من غير تسجيل، ومن غير إعلانات. التقدّم بيتحفظ على الجهاز بس.

An Arabic learning game for grades 1 and 4 that runs in the browser with no internet, no account and no ads. Progress stays on the device unless a parent connects the family's own Google Sheet.

## العب أونلاين

**https://mokhtarawwad.github.io/EduHeroes-Game/**

## شغّلها على جهازك من غير إنترنت

نزّل المشروع (Code ثم Download ZIP)، وفي الفولدر اكتب:

```
python -m http.server 4791
```

وافتح `http://localhost:4791/index.html`

| الصفحة | اللعبة |
|---|---|
| `home.html` | الصفحة العامة: كل الألعاب في مراحل، والنجوم اللي بتتجمع من لعبة الصحرا بتفتحها |
| `map.html` | اختيار الاسم والسن والترم والمادة، والحفظ للعيلة |
| `index.html?lessons=1` | خريطة الدروس والألعاب السريعة: سباق، متاهة، مرايا النور، مقلاع، بالونات، ألغاز، ميزان، ذاكرة، توصيل، كلمات |
| `keepers.html` | حُرّاس النيل: مغامرة بمراحل ومهمات وكروت قوة |
| `forest.html` | غابة الأسرار: علوم رابعة بتجارب وخريطة كنز |
| `find.html` | اسمع ودوّر: صور ورق وألغاز صوتية |
| `francais.html` | مغامرات فيلو: فرنساوي للمبتدئين، أصوات وأغاني وكروت مذاكرة وألعاب، ومكتبة 200 قصة مسموعة ومقروءة |
| `tales.html` | حكايات بالصوت: عشر حكايات بالفصحى، اللعبة بتقراها، والطفل بيقرا ويجاوب بصوته |

## التقدّم والنجوم

كل لاعب ليه نجوم لكل مادة، وكلها بتتحفظ على الجهاز. لو حد كبير عايز البنات يكمّلوا من جهاز تاني، من الجزيرة يدوس «حفظ أونلاين» ويوصّل جوجل شيت في حسابه هو (الكود في `data/family_sheet.txt`). من غير الخطوة دي مفيش حاجة بتتبعت. لينك العيلة سري: اللي معاه اللينك يقدر يشوف الأسماء والنجوم.

## النسخ

كل تعديل نسخة مرقّمة (`v1`, `v2`, ...) في [CHANGELOG.md](CHANGELOG.md) وفي صفحة Tags. افتح أي رقم وحمّل النسخة زي ما كانت.

## قبل ما تستخدمها مع أطفال

- الأسئلة مكتوبة على مواضيع المنهج المصري بمساعدة الذكاء الاصطناعي، و**لسه ما راجعهاش مدرّس**، وخصوصًا أسئلة الدين.
- ده مشروع شخصي، ومش تابع لوزارة التربية والتعليم. الكتب المدرسية نفسها مش موجودة هنا.
- أصوات الكلام متسجّلة مسبقًا بصوت آلي (Microsoft Edge TTS). الفرنساوي بصوت fr-FR-YvetteNeural من نفس الخدمة، وأصوات الحروف المنفردة بصوت Piper fr_FR-siwis-medium (رخصة CC BY 4.0، قاعدة SIWIS، جامعة إدنبرة).

## Third-party parts

Voice (2027): words and sentences fr-FR-YvetteNeural, Microsoft Edge TTS, recorded by `tools/build_french_voice.py`. Single sounds and older clips: Piper fr_FR-siwis-medium, CC BY 4.0, SIWIS database (University of Edinburgh); Piper is GPL-3.0 and only used offline to record.

French stories: 150 were written for this game with AI help. 50 come from [African Storybook](https://www.africanstorybook.org) and [Global Storybooks](https://globalstorybooks.net); 29 of these are read by Monique Bournot-Trites. Each story names its author, illustrator, translator, reader and licence (CC BY or CC BY-NC) in `data/french_stories.js`, on the story page and in the grown-ups corner. Texts of the 20 stories without a reader were lightly corrected. Stories marked BY-NC may not be used commercially.

Story voice and spoken Arabic help: Supertonic 3 (code MIT, model OpenRAIL-M) through sherpa-onnx (Apache-2.0), used offline to record. Some single words: Kokoro 82M (Apache-2.0), voice ff_siwis.

Tales with a voice (`tales.html`, 2027): the ten tales are old Arab stories retold with AI help. Voice: [tiny-voca-arabic](https://huggingface.co/oddadmix/tiny-voca-arabic) (Apache-2.0), a synthetic voice, recorded offline by `tools/build_tales_voice.py`. Listening: [tinyasr](https://github.com/dkaraush/tinyasr) (Apache-2.0, trained mainly on YODAS v3, CC BY 3.0) with Silero VAD (MIT), in `vendor/tinyasr`. It runs on the device: the child's voice is never saved or sent. It is fetched once (33 MB), only after someone agrees.

Short sounds of Nile Keepers (`js/keepers/sfx.js`): made for this game by `tools/build_sfx.js` with [jsfxr](https://github.com/chr15m/jsfxr) (Unlicense, public domain).

[Papermorph](https://github.com/DozenTwelve/Papermorph) (MIT: paper puppets in `vendor/papermorph`, skill in `.claude/skills/papermorph`), three.js (MIT), Rough.js (MIT), canvas-confetti (ISC), GSAP (its own standard licence), fonts Readex Pro, Cairo and Amiri (OFL). Space Garden planets (`games/space_garden/assets/planets/`): 20 planet sprites by Wisedawn from [OpenGameArt](https://opengameart.org/content/20-cc0-planet-sprites), licence CC0 (public domain, no credit required; credited here anyway).

Cartoon pictures of the French words (`assets/toons/`): OpenMoji 15.1.0, openmoji.org, the open-source emoji and icon project, licence CC BY-SA 4.0, unchanged, fetched by `tools/build_toons.py`. `own_jupe.svg` and the worlds and mazes of the letter train (`js/francais/ride.js`) were drawn for this project.

English voice (`assets/audio/english/`, 2026): machine voice en-GB-HollieNeural, Microsoft Edge TTS, recorded by `tools/build_english_voice.py` from `data/words.js` and the lessons. The crossword (`crossword.html`) and the word bank were written for this project; its pictures are the emoji of the device.

Pixel games (`arcade.html`, `birds.html`, `js/arcade/`): every character, animal, place and sound is drawn or played by code written for this project. No outside picture, sound or game file is used.

No licence has been chosen yet for the rest of the project.
