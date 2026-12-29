# Doubtful Arabic choices — website (new ones)

The earlier list `docs/arabic/doubtful-words.md` was not found in any repo I can read, so the shared choices below are taken from the approved app file (`src/i18n/ar.ts` in the app, proposal pmy8kt2hohit). Please check them against that list if it exists elsewhere.

## Kept the same as the app
- KWD = د.ك
- Not published = غير منشور (never غير متوفر, which reads as "no seats")
- Full = ممتلئ; Notify me = نبّهني; Sibling discount = خصم الإخوة; Tuition = الرسوم الدراسية
- Ministry cut-off date = التاريخ الفاصل لدى الوزارة; Nickname = اسم مستعار

## New doubtful items (web only)
| English | Chosen | Alternative | Why doubtful |
|---|---|---|---|
| Primary (bottom-bar name, `tabbar.primary`) | الرئيسي | التنقل الرئيسي | "Primary" here names the navigation; the longer form adds a word |
| Direction (`school.map.direction`) | الاتجاهات | الاتجاه | English is singular; a map link normally means "Directions" (app uses the plural) |
| {count} open (`school.fees.open`) | {count} متاحة | {count} مفتوحة | "open seats" = available seats; app uses متاحة |
| Add a child to pre-fill + "the grade from a birth month" | أضف طفلًا لتعبئة + الصف من شهر الميلاد | أضف طفلًا للتعبئة المسبقة (app link) | the link and the rest are joined in one sentence; the app's link text does not fit |
| Min 6 characters with an upper, lower & a number | حرف كبير وحرف صغير | — | Arabic has no letter case; the rule applies to Latin letters in a password |
| Pan and zoom | حرّك الخريطة وكبّرها | حرّك وكبّر | names "the map", which English leaves out |
| nurseries (gate.lead) | دور الحضانة | ما قبل المدرسة | the stage is called ما قبل المدرسة elsewhere; "nurseries" here is the owner's English word |
| Clear the filters | امسح عوامل التصفية | مسح التصفية (app) | English says "the filters", plural |
| No grade yet | بلا صف بعد | بلا صف (app) | "yet" kept |
| shortlist (`saved.title`, consent) | القائمة المختصرة | قائمة المفضلة | "shortlist" is not "favourites" |
| Log in (compare.login.cta, signup) | تسجيل الدخول | — | English uses Sign in and Log in for the same action; Arabic uses one phrase |
| Names in placeholders (Noura, Al-Ahmad, Sara) | نورة، الأحمد، سارة | Latin | example people, not schools; school names stay Latin, area words (Salwa, Hawally) stay Latin |
| Seat plurals | .one / .two / .few / .other | .many | `.other` (singular after the number) serves 0 and 11+, the correct form for those counts |

## Left empty on purpose (6)
gate.brand, auth.login.logoAlt, auth.signup.logoAlt (brand name only: owner picks the Arabic brand); footer.privacy, footer.terms, footer.cookies (privacy/terms/cookies are excluded from this round).
