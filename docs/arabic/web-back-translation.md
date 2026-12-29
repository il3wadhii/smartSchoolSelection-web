# Website Arabic — back-translation check

File checked: `src/i18n/ar.ts` (proposal pmy8kyy1b34a, then corrected, see "Fixed" below) against `src/i18n/en.ts`.
Method: each Arabic value read back into English word for word, then compared with the English source.
**Limit:** the member cap was reached, so the translator and the checker are the same person (Omar). This is NOT the independent second reading the owner rule asks for; a second reader should still go through the "style" rows.

Status words: **same** = says exactly what English says; **style** = same meaning, wording choice worth a second look; **added / dropped** = Arabic says more / less than English; **wrong** = different meaning.

## Totals (494 English keys; plural keys counted once per English key)

| Status | Count |
|---|---|
| same | 477 |
| style | 11 |
| added | 1 (fixed) |
| dropped | 0 |
| wrong | 0 |
| left empty on purpose | 6 (gate.brand, auth.login.logoAlt, auth.signup.logoAlt, footer.privacy, footer.terms, footer.cookies) |

Plural keys: Arabic adds `.two` and `.few` next to `.one` / `.other` (`.other` serves 0 and 11+). Not counted as added text: they are the same sentence in the grammatical form for that number.

## Fixed

| Key | Was (back-translation) | English | Now |
|---|---|---|---|
| gate.receivedText | "the address you gave **us**" | "the address you gave" | 'العنوان الذي قدّمته' = "the address you provided" |

## Style rows (meaning kept; second reader please confirm)

| Key | Arabic | Back-translation | English | Status |
|---|---|---|---|---|
| tabbar.primary | الرئيسي | "the main one" | Primary (name of the bottom navigation) | style |
| school.map.direction | الاتجاهات | "Directions" | Direction | style |
| school.fees.open | {count} متاحة | "{count} available" | {count} open | style |
| cost.addChild + cost.addChild.link | {link} الصف من شهر الميلاد. / أضف طفلًا لتعبئة | "Add a child to fill in the grade from the birth month." | {link} the grade from a birth month. / Add a child to pre-fill | style (link text split differs from the app) |
| auth.signup.passwordHint | الحد الأدنى 6 أحرف مع حرف كبير وحرف صغير ورقم. | "Minimum 6 characters with a big letter, a small letter and a number." | Min 6 characters with an upper, lower & a number. | style (Arabic has no letter case; the rule means Latin letters) |
| map.subtitle | حرّك الخريطة وكبّرها … | "Move the map and enlarge it …" | Pan and zoom … | style (the word "map" is named) |
| gate.lead | … المدارس الخاصة ودور الحضانة … | "private schools and nursery houses" | private schools and nurseries | style (stage name in the app is 'ما قبل المدرسة') |
| home.noMatch / home.clear | امسح عوامل التصفية | "Clear the filter factors" | Clear the filters | style (app says 'مسح التصفية') |
| saved.alerts.none | في تبويب *الرسوم* لأي مدرسة | "on the Fees tab of any school" | On a school's *Fees* tab | style |
| compare.oneSelected | تم اختيار 1 — اختر واحدة أخرى على الأقل. | "1 chosen — choose one more at least." | 1 selected — pick at least one more. | style |
| family.noGrade | بلا صف بعد | "without a grade yet" | No grade yet | style (app says 'بلا صف') |

## All keys

Grouped where the same English word repeats. Back-translation is literal.

### Shared, header, portal, theme, footer
| Key | Arabic | Back-translation | Status |
|---|---|---|---|
| common.kwd | د.ك | KWD | same |
| header.skip | تخطَّ إلى المحتوى الرئيسي | Skip to the main content | same |
| header.brandHome | الصفحة الرئيسية لـ Smart School Selection | The home page of Smart School Selection | same |
| header.logoAlt | شعار Smart School Selection | Smart School Selection logo | same |
| header.nav.find | ابحث عن المدارس | Search for schools | same |
| header.nav.map, tabbar.map, home.tools.map.title | الخريطة | The map | same |
| header.nav.compare, compare.title, tabbar.compare, school.action.compare, home.tools.compare.title | مقارنة | Comparison | same |
| header.nav.saved, tabbar.saved, save.remove (…المحفوظات) | المحفوظات / إزالة من المحفوظات | Saved / Remove from saved | same |
| header.nav.family, family.title, familyCompare.back | عائلتي | My family | same |
| header.account, assist.account | الحساب | Account | same |
| header.signOut | تسجيل الخروج | Sign out | same |
| header.signIn, auth.login.title, auth.login.submit, school.fees.signIn, family.signIn, familyCompare.signIn, compare.login.cta | تسجيل الدخول | Sign in / Log in | same |
| header.signUp | سجّل مجانًا | Sign up free | same |
| header.menu.open / close / label | فتح القائمة / إغلاق القائمة / القائمة | Open menu / Close menu / Menu | same |
| portal.nav / parents / schools / admin | البوابات / أولياء الأمور / المدارس / الإدارة | Portals / Parents / Schools / Admin | same |
| theme.toDay / toNight / day / night | التبديل إلى الوضع النهاري / الليلي / نهار / ليل | Switch to day mode / night mode / Day / Night | same |
| footer.copyright | © 2026 Smart School Selection · الكويت | © 2026 Smart School Selection · Kuwait | same |
| footer.nav | الشؤون القانونية والتواصل | Legal affairs and contact | same |
| footer.contact | اتصل بنا | Contact us | same |
| footer.privacy / terms / cookies | (empty) | falls back to English | left empty (excluded) |

### Home
| Key | Arabic | Back-translation | Status |
|---|---|---|---|
| home.h1 | اعثر على المدارس في الكويت *وقارن* بينها | Find the schools in Kuwait *and compare* among them | same |
| home.sub | ما قبل المدرسة والروضات والمدارس — الرسوم والمناهج والمقاعد ومراجعات أولياء الأمور. في مكان واحد. | Preschool, KGs and schools — fees, curricula, seats and parents' reviews. In one place. | same |
| home.searchPlaceholder, map.searchPlaceholder | اسم المدرسة أو المنطقة، مثل Salwa… | School name or area, such as Salwa… | same |
| home.chip.* / map.chip.* | ما قبل المدرسة · الروضة · الصف 1–5 · 6–9 · 10–12 | Preschool · KG · Grade 1–5 · 6–9 · 10–12 | same |
| home.seatsAvailable, map.seatsAvailable | مقاعد متاحة | Seats available | same |
| home.showAll | عرض المدارس | Show schools | same |
| home.show.* | عرض {count} مدرسة / مدرستين / مدارس | Show {count} school / two schools / schools | same |
| home.explore | استكشف الخريطة | Explore the map | same |
| home.tools.title | طريقة *أسهل* لاختيار مدرسة | An *easier* way to choose a school | same |
| home.tools.map.text | كل المدارس على خريطة واحدة، مع ما يقع قرب منزلك أو عملك. | All schools on one map, with what lies near your home or work. | same |
| home.tools.compare.text | من مدرستين إلى أربع مدارس جنبًا إلى جنب، الرسوم والمقاعد صفًا بصف. | From two to four schools side by side, fees and seats grade by grade. | same |
| home.tools.fees.title / text | الرسوم والمقاعد / الرسوم السنوية لكل صف والأماكن المتاحة الآن، تُعرض لأولياء الأمور المسجّلين وتحدّثها المدارس. | Fees and seats / Annual fees per grade and places available now, shown to registered parents and updated by the schools. | same |
| home.find.title / sub | اعثر على *مدرستك* / المدارس الخاصة في الدليل. استخدم البحث أعلاه لتضييق القائمة. | Find *your school* / The private schools in the guide. Use the search above to narrow the list. | same |
| home.loadFailed, home.retry | تعذّر تحميل المدارس / حاول مرة أخرى | Schools could not be loaded / Try again | same |
| home.noMatch, home.clear | see style rows | | style |
| home.count.*, map.count.* | {count} مدرسة / مدرستان / مدارس | {count} school(s) | same |
| home.guide.title / sub | المدارس *في الدليل* / {total} مدرسة مدرجة. الشعارات ملك للمدارس؛ والإدراج هنا لا يعني شراكة أو تأييدًا. | Schools *in the guide* / {total} schools are listed. Logos belong to the schools; being listed here does not mean a partnership or an endorsement. | same |
| home.cta.title / text / button | هل أنت مستعد لإيجاد *المدرسة المناسبة؟* / مجاني لأولياء الأمور، وتحدّثه المدارس. / تصفّح المدارس | Are you ready to find *the right school?* / Free for parents, and updated by the schools. / Browse the schools | same |
| marquee.play / pause | تشغيل الشعارات المتحركة / إيقاف الشعارات المتحركة مؤقتًا | Play the moving logos / Pause the moving logos | same |

### Cards, tab bar
| Key | Arabic | Back-translation | Status |
|---|---|---|---|
| card.compare.remove / add | إزالة من المقارنة / إضافة إلى المقارنة | Remove from comparison / Add to comparison | same |
| card.compare.max | يمكنك مقارنة ما يصل إلى 4 مدارس | You can compare up to 4 schools | same |
| card.seats | المقاعد | Seats | same |
| card.view | عرض المدرسة | View school | same |
| card.stage.*, school.stage.*, compare.stage.* | ما قبل المدرسة · الروضة · الابتدائية · المتوسطة · الثانوية | Preschool · KG · Primary · Intermediate · High school | same |
| tabbar.primary | الرئيسي | | style |
| tabbar.home | الرئيسية | Home | same |

### School page
| Key | Arabic | Back-translation | Status |
|---|---|---|---|
| school.tab.info / location / fees / reviews | معلومات / الموقع / الرسوم / المراجعات | Info / Location / Fees / Reviews | same |
| school.notFound.title / back, school.back.aria | لم يتم العثور على المدرسة / العودة إلى المدارس | School not found / Back to schools | same |
| school.hero.rating.* | {rating} ({count} مراجعة / مراجعتان / مراجعات) | {rating} ({count} review(s)) | same |
| school.hero.noReviews | لا توجد مراجعات بعد | There are no reviews yet | same |
| school.action.call / website, school.contact.website | اتصال / الموقع الإلكتروني | Call / Website | same |
| school.info.about | نبذة | About | same |
| school.info.noDescription | لا يوجد وصف متاح لهذه المدرسة بعد. | No description is available for this school yet. | same |
| school.info.key / stage / curriculum / languages / coed / classSize | معلومات أساسية / المرحلة الدراسية / المنهج / اللغات / حالة الاختلاط / حجم الصف | Key information / Educational stage / Curriculum / Languages / Co-ed status / Class size | same |
| school.info.students | {count} طالبًا | {count} students | same |
| school.contact.title / address / phone | معلومات الاتصال / العنوان / الهاتف | Contact information / Address / Phone | same |
| school.map.title / show / cookies | خريطة {name} / إظهار خريطة Google / يحمّل خرائط Google؛ وقد تضع Google ملفات تعريف الارتباط. | Map of {name} / Show Google map / Loads Google Maps; Google may set cookies. | same |
| school.map.direction | الاتجاهات | | style |
| school.map.unavailable | الموقع غير متوفر لهذه المدرسة. | The location is not available for this school. | same |
| school.fees.signInTitle / signInText | سجّل الدخول لعرض الرسوم والمقاعد المتاحة / الرسوم السنوية حسب الصف والمقاعد المتاحة الآن مجانية لأولياء الأمور — يكفي إنشاء حساب. | Sign in to see fees and available seats / Annual fees by grade and the seats available now are free for parents — creating an account is enough. | same |
| school.fees.gradeCount.* | {count} صف / صفان / صفوف / صفًا | {count} grade(s) | same |
| school.fees.from | ابتداءً من {amount} {currency} في السنة | starting from {amount} {currency} a year | same |
| school.fees.seatsTotal | {count} مقعد | {count} seats | same |
| school.fees.colGrade / colFees / colSeats | الصف / الرسوم في السنة / المقاعد المتاحة | Grade / Fees a year / Available seats | same |
| school.fees.open | {count} متاحة | | style |
| school.fees.full, compare.full, assist.full | ممتلئ | Full | same |
| school.fees.none | لم تُنشر رسوم أو مقاعد لهذه المدرسة بعد. | No fees or seats have been published for this school yet. | same |
| school.notify.note / action | الصف ممتلئ؟ افتح مرحلته واختر {action}. سنرسل لك بريدًا إلكترونيًا مرة واحدة عند توفر مقعد. / نبّهني | Grade full? Open its stage and choose {action}. We will send you an email once when a seat becomes available. / Notify me | same |
| school.reviews.count.* | {count} مراجعة / مراجعتان / مراجعات | {count} review(s) | same |
| school.reviews.parent | ولي أمر | Parent | same |
| school.reviews.none | لا توجد مراجعات بعد — كن أول من يراجع هذه المدرسة. | No reviews yet — be the first to review this school. | same |
| notify.stop / stopChild | إيقاف تنبيه المقاعد لـ {grade}(، {child}) | Stop the seat alert for {grade}(, {child}) | same |
| notify.start | أرسل لي بريدًا إلكترونيًا عند توفر مقعد في {grade} | Send me an email when a seat becomes available in {grade} | same |
| notify.startEstimate | … (الصف المحدد لطفلك تقدير) | … (the grade set for your child is an estimate) | same |
| notify.estimate, cost.estimate, family.estimate, child.estimate | تقدير | estimate | same |
| notify.on | التنبيه مفعّل | The alert is on | same |
| notify.button / confirm, buttonEstimate | نبّهني / نبّهني (تقدير) | Notify me / Notify me (estimate) | same |
| notify.for | نبّهني بشأن: | Notify me about: | same |
| notify.childGrade | {name} · {grade} | same | same |
| notify.justGrade / justGradeNoChild | فقط {grade} / فقط {grade}، وليس لطفل | Only {grade} / Only {grade}, and not for a child | same |
| notify.cancel, child.cancel | إلغاء | Cancel | same |
| cost.title | كم تكلّف فعليًا | What does it really cost | same |
| cost.lead | الرسوم الدراسية مع الرسوم الأخرى للمدرسة، لطفل واحد. | Tuition with the school's other fees, for one child. | same |
| cost.child / anotherGrade / gradeFromProfile / grade | الطفل / صف آخر / الصف من ملف {name} / الصف | Child / Another grade / The grade from {name}'s file / Grade | same |
| cost.addChild, cost.addChild.link | | | style |
| cost.noGrade / link | ليس لدى {name} صف بعد. {link}، أو اختر صفًا أدناه. / أضف شهر ميلاد أو اختر صفًا | {name} does not have a grade yet. {link}, or choose a grade below. / Add a birth month or choose a grade | same |
| cost.unpublished | لم تنشر هذه المدرسة رسوم {grade}. اختر صفًا آخر لعرض السعر. | This school has not published fees for {grade}. Choose another grade to show the price. | same |
| cost.tuition | الرسوم الدراسية · {grade} | Tuition · {grade} | same |
| cost.freq.oneTime / optional / yearly | لمرة واحدة، في السنة الأولى / اختياري · سنوي / سنوي | once, in the first year / optional · annual / annual | same |
| cost.noExtras | لم تدرج هذه المدرسة رسومها الأخرى بعد (الكتب والزي والحافلة والتسجيل)، لذا هذه الرسوم الدراسية فقط. | This school has not listed its other fees yet (books, uniform, bus, registration), so this is tuition only. | same |
| cost.totalTrue / totalTuition | التكلفة الفعلية في السنة / الرسوم الدراسية في السنة | The actual cost in the year / Tuition in the year | same |
| cost.firstYear, family.firstYear | السنة الأولى {amount} {currency}، شاملة الرسوم لمرة واحدة | First year {amount} {currency}, including one-time fees | same |
| cost.overTuition | +{pct}% فوق الرسوم الدراسية | +{pct}% above tuition | same |
| cost.perMonth, family.perMonth | ≈ {amount} {currency} في الشهر | ≈ {amount} {currency} in the month | same |
| cost.full | يضم حسابك أقصى عدد ممكن من الأطفال ({max}). أزل طفلًا في «عائلتي» لإضافة آخر. | Your account holds the maximum possible number of children ({max}). Remove a child in "My family" to add another. | same |
| cost.useFor | استخدم هذه المدرسة لـ {name} | Use this school for {name} | same |
| cost.addToPlan | أضف هذا الطفل إلى خطة عائلتي | Add this child to my family's plan | same |
| save.add | حفظ المدرسة | Save school | same |

### Compare
| Key | Arabic | Back-translation | Status |
|---|---|---|---|
| compare.familyLink.title / text / cta | أكثر من طفل؟ / قارن ما تدفعه عائلتك بأكملها في السنة، مع الرسوم الإضافية وخصومات الإخوة. / قارن تكلفة العائلة | More than one child? / Compare what your whole family pays in a year, with extra fees and sibling discounts. / Compare the family's cost | same |
| compare.gradeLabel / gradePlaceholder | الصف المراد مقارنته / اختر صفًا… | The grade to be compared / Choose a grade… | same |
| compare.failed | تعذّرت المقارنة | The comparison could not be done | same |
| compare.step1.title / text | أي صف تقارن؟ / اختر الصف الذي سيلتحق به طفلك — سنقارن الرسوم والمقاعد المتاحة لهذا الصف بالتحديد. | Which grade do you compare? / Choose the grade your child will join — we will compare fees and available seats for exactly this grade. | same |
| compare.step2.title / text | اختر الآن من 2 إلى 4 مدارس / المقارنة لـ *{grade}* — اختر المدارس أدناه. | Now choose from 2 to 4 schools / Comparison for *{grade}* — choose the schools below. | same |
| compare.pickFirst / pickAnother | اختر المدرسة الأولى… / اختر مدرسة أخرى… | Choose the first school… / Choose another school… | same |
| compare.oneSelected | | | style |
| compare.clearAll / clearConfirm | مسح الكل / إزالة كل المدارس من المقارنة؟ | Clear all / Remove all schools from the comparison? | same |
| compare.shownFor | الرسوم والمقاعد معروضة لـ *{grade}* | Fees and seats are shown for *{grade}* | same |
| compare.login.title / text | سجّل الدخول لمقارنة الرسوم / مقارنة الرسوم جنبًا إلى جنب ميزة مجانية للأعضاء. | Sign in to compare fees / Comparing fees side by side is a free feature for members. | same |
| compare.col.school, assist.col.school | المدرسة | School | same |
| compare.remove | إزالة {name} | Remove {name} | same |
| compare.row.fees / seats | الرسوم ({grade}) · في السنة / المقاعد ({grade}) | Fees ({grade}) · a year / Seats ({grade}) | same |
| compare.row.rating / classSize / curriculum / stages / reviews | التقييم / حجم الصف / المنهج / المراحل / المراجعات | Rating / Class size / Curriculum / Stages / Reviews | same |
| compare.legend | = الأفضل في الصف · — = غير منشور لـ {grade} | = best in the row · — = not published for {grade} | same |
| compare.addAnother | أضف مدرسة أخرى (حتى 4)… | Add another school (up to 4)… | same |

### Map and Saved
| Key | Arabic | Back-translation | Status |
|---|---|---|---|
| map.title | استكشف المدارس على *الخريطة* | Explore the schools on the *map* | same |
| map.subtitle | | | style |
| map.searchLabel | ابحث عن مدارس أو مناطق | Search for schools or areas | same |
| map.locate.unsupported | لا يستطيع متصفحك مشاركة موقعك في هذه الصفحة. | Your browser cannot share your location on this page. | same |
| map.locate.shown | يتم عرض موقعك | Your location is being shown | same |
| map.locate.failed | تعذّر تحديد موقعك. اسمح بالوصول إلى الموقع في متصفحك وحاول مرة أخرى. | Your location could not be determined. Allow access to location in your browser and try again. | same |
| map.locateAria / myLocation / locateMe | إظهار موقعي الحالي / موقعي / حدّد موقعي | Show my current location / My location / Locate my position | same |
| saved.title | قائمتك *المختصرة* | Your *short* list | same |
| saved.empty.title / text / cta | لا شيء محفوظ بعد / اضغط على القلب في أي مدرسة لبناء قائمتك المختصرة. / تصفّح المدارس | Nothing saved yet / Press the heart on any school to build your short list. / Browse schools | same |
| saved.count.* | {count} مدرسة محفوظة | {count} school(s) saved | same |
| saved.alerts.title / intro | تنبيهات المقاعد / نرسل لك بريدًا إلكترونيًا مرة واحدة عند توفر مقعد في صف تتابعه. | Seat alerts / We email you once when a seat becomes available in a grade you follow. | same |
| saved.alerts.none | | | style |
| saved.alert.openNow | {count} متاحة الآن | {count} available now | same |
| saved.alert.watching | قيد المتابعة. لا توجد مقاعد متاحة بعد. | Being followed. No seats available yet. | same |
| saved.alert.seatOpened (+Emailed, +Open, +EmailedOpen) | توفّر مقعد (، تم إرسال بريد إلكتروني في {date}) (· {count} متاحة الآن) | A seat became available (, an email was sent on {date}) (· {count} available now) | same |
| saved.alert.watchAgain / remove / removeAria | تابع مجددًا / إزالة / إزالة التنبيه الخاص بـ {school} {grade} | Follow again / Remove / Remove the alert for {school} {grade} | same |

### Login and sign-up
| Key | Arabic | Back-translation | Status |
|---|---|---|---|
| auth.login.subtitle | سجّل الدخول لعرض الرسوم والمقاعد المباشرة وحفظ قائمتك المختصرة. | Sign in to see fees, live seats and to save your short list. | same |
| auth.login.email, auth.signup.email | البريد الإلكتروني | Email | same |
| auth.*.emailPlaceholder | you@example.com | you@example.com | same |
| auth.login.password, auth.signup.password | كلمة المرور | Password | same |
| auth.login.passwordPlaceholder | كلمة المرور الخاصة بك… | Your password… | same |
| auth.*.hidePassword / showPassword | إخفاء / إظهار كلمة المرور | Hide / Show password | same |
| auth.login.submitting | جارٍ تسجيل الدخول… | Signing in… | same |
| auth.login.newHere | جديد هنا؟ <a>أنشئ حسابًا مجانيًا</a> | New here? <a>Create a free account</a> | same |
| auth.login.errFillAll / errLoginFailed | يُرجى ملء جميع الحقول / فشل تسجيل الدخول | Please fill in all fields / Login failed | same |
| auth.login.errFallback | فشل تسجيل الدخول. تحقق من بريدك الإلكتروني وكلمة المرور، ثم حاول مرة أخرى. | Login failed. Check your email and password, then try again. | same |
| auth.signup.title / subtitle | أنشئ <u>حسابك المجاني</u> / حساب مجاني: اطّلع على الرسوم والمقاعد المتاحة | Create your <u>free account</u> / Free account: look at fees and available seats | same |
| auth.signup.firstName / lastName | الاسم الأول / اسم العائلة | First name / Family name | same |
| auth.signup.*Placeholder (names) | نورة… / الأحمد… | Noura… / Al-Ahmad… | same |
| auth.signup.phone / phonePlaceholder | الهاتف / +965 5XXX XXXX… | Phone / same | same |
| auth.signup.gender / select / male / female | الجنس / اختر… / ذكر / أنثى | Gender / Select… / Male / Female | same |
| auth.signup.passwordHint | | | style |
| auth.signup.confirmPassword | تأكيد كلمة المرور | Confirm password | same |
| auth.signup.consent | أوافق على <terms>شروط الاستخدام</terms> وقد قرأت <privacy>سياسة الخصوصية</privacy>. | I agree to the <terms>Terms of use</terms> and have read the <privacy>Privacy Policy</privacy>. | same |
| auth.signup.submit / submitting | إنشاء حساب / جارٍ إنشاء الحساب… | Create account / Creating account… | same |
| auth.signup.haveAccount | لديك حساب بالفعل؟ <a>سجّل الدخول</a> | Already have an account? <a>Sign in</a> | same |
| auth.signup.errFillAll | يُرجى ملء كل حقل، ثم حاول مرة أخرى. | Please fill in every field, then try again. | same |
| auth.signup.errMismatch | كلمتا المرور غير متطابقتين. أعد إدخالهما. | The two passwords do not match. Enter them again. | same |
| auth.signup.errConsent | يُرجى وضع علامة في المربع للموافقة على الشروط وسياسة الخصوصية قبل إنشاء حسابك. | Please put a mark in the box to agree to the terms and the privacy policy before creating your account. | same |
| auth.signup.errRegisterFailed / errFallback | فشل التسجيل / فشل التسجيل. يُرجى المحاولة مرة أخرى. | Registration failed / Registration failed. Please try again. | same |

### My family
| Key | Arabic | Back-translation | Status |
|---|---|---|---|
| family.intro | مدرسة كل طفل وصفه، وما تدفعه العائلة بأكملها في السنة. | Each child's school and grade, and what the whole family pays in the year. | same |
| family.signInTitle / signInText | سجّل الدخول لحفظ أطفالك وعرض الرسوم / إنه مجاني. يبقى أطفالك وتكاليفهم في حسابك. | Sign in to save your children and view fees / It is free. Your children and their costs stay in your account. | same |
| family.tryingAgain / tryAgain / tryAgainAria | جارٍ المحاولة… / حاول مرة أخرى / حاول مرة أخرى تحميل رسوم {name} | Trying… / Try again / Try again to load the fees of {name} | same |
| family.empty / addChild | لا يوجد أطفال بعد. / إضافة طفل | There are no children yet. / Add a child | same |
| family.noGrade | | | style |
| family.yourChoice, child.yourChoice | اختيارك | Your choice | same |
| family.schoolFor / chooseSchool / chosenSchool | مدرسة {name} / اختر مدرسة… / المدرسة المختارة | School of {name} / Choose a school… / The chosen school | same |
| family.costPerYear | {currency} في السنة | {currency} in the year | same |
| family.notPublishedFor | غير منشور لـ {grade} | Not published for {grade} | same |
| family.feesUnavailable / loading | الرسوم غير متاحة / جارٍ التحميل… | Fees not available / Loading… | same |
| family.edit / editAria / editName | تعديل / تعديل {name} | Edit / Edit {name} | same |
| family.remove / removeAria / keep | إزالة / إزالة {name} / إبقاء | Remove / Remove {name} / Keep | same |
| family.removeConfirm | إزالة {name}؟ يؤدي هذا إلى إزالة الملف من حسابك. تبقى تنبيهات المقاعد التي ضبطتها في حسابك. | Remove {name}? This removes the profile from your account. Seat alerts you set stay in your account. | same |
| family.seeAlerts | اطّلع على تنبيهات المقاعد | Look at your seat alerts → "See the seat alerts" | same |
| family.needGradeNote | أضف شهر الميلاد أو اختر صفًا لعرض التكلفة. | Add the birth month or choose a grade to show the cost. | same |
| family.notPublishedNote | لم تنشر {school} رسوم {grade}، لذلك لا يُحتسب {name} في الإجمالي. | {school} has not published fees for {grade}, so {name} is not counted in the total. | same |
| family.feesFailedNote | تعذّر تحميل الرسوم لهذه المدرسة، أو أنها لم تنشرها. لا يُحتسب {name} في الإجمالي. | Fees could not be loaded for this school, or it has not published them. {name} is not counted in the total. | same |
| family.extraFor | {label} لـ {name} | {label} for {name} | same |
| family.siblingDiscount | خصم الإخوة −{pct}% على الرسوم الدراسية | Sibling discount −{pct}% on tuition | same |
| family.tuitionOnly | الرسوم الدراسية فقط. لم تدرج هذه المدرسة رسومها الأخرى بعد. | Tuition only. This school has not listed its other fees yet. | same |
| family.maxChildren | لديك {count} أطفال، وهذا أقصى ما يمكن أن يضمه الحساب. | You have {count} children, and this is the most an account can hold. | same |
| family.consent, child.consent | المخزّن في حسابك: الاسم المستعار وشهر الميلاد وسنته والصف. احذفها في أي وقت. | Stored in your account: the nickname, the birth month and its year, the grade. Delete them any time. | same |
| family.totalLabel | العائلة بأكملها · في السنة | The whole family · in the year | same |
| family.noSchool.* | {count} طفل لم تُختر له مدرسة | {count} child(ren) for whom no school was chosen | same |
| family.unpublished.* | … رسومه غير منشورة أو تعذّر تحميلها | … whose fees are not published or could not be loaded | same |
| family.loadingFees | جارٍ تحميل الرسوم… | Loading fees… | same |
| family.noGradeCount.* | {count} طفل بلا صف بعد | {count} child(ren) without a grade yet | same |
| family.totalPending | يظهر الإجمالي السنوي بعد أن يكون لكل طفل مدرسة وصف ورسوم منشورة. | The yearly total appears after each child has a school, a grade and published fees. | same |
| family.tuitionExtras / siblingsSave / compareCta | الرسوم الدراسية {tuition} + الإضافات {extras} / يوفّر الإخوة {amount} / قارن مع مدرسة أخرى | Tuition {tuition} + extras {extras} / Siblings save {amount} / Compare with another school | same |
| family.gradeNotSet / saved / savedGrade | غير محدد / تم الحفظ. / تم الحفظ. الصف الآن {grade}. | not set / Saved. / Saved. The grade is now {grade}. | same |
| family.savedAlerts.*, family.savedGradeAlerts.* | … تم إيقاف تنبيه مقاعد (واحد / تنبيهَي / {count} تنبيهات / {count} تنبيهًا) للصف القديم. لمتابعة الصف الجديد، اختر «نبّهني» في تبويب الرسوم للمدرسة. | … a seat alert (one / two / {count}) for the old grade was stopped. To follow the new grade, choose "Notify me" in the school's Fees tab. | same |
| family.childAdded / removed / addedToAccount / deletedDevice | تمت إضافة الطفل. / تمت الإزالة. / تمت الإضافة إلى حسابك. / تم الحذف من هذا الجهاز. | Child added. / Removed. / Added to your account. / Deleted from this device. | same |
| family.importLeftDoneRej.* | {done} في حسابك. ما زال {count} طفل محفوظًا على هذا الجهاز، وتعذّرت إضافة {rej}. | {done} in your account. {count} child is still saved on this device, and {rej} could not be added. | same |
| family.importLeftDone.* | … حسابك ممتلئ، لذا أزل طفلًا لإضافة الباقي. | … Your account is full, so remove a child to add the rest. | same |
| family.importLeftRej.* | ما زال {count} طفل محفوظًا على هذا الجهاز، وتعذّرت إضافة {rej}. | {count} child is still saved on this device, {rej} could not be added. | same |
| family.importLeft.* | ما زال {count} طفل محفوظًا على هذا الجهاز. حسابك ممتلئ، لذا أزل طفلًا لإضافة الباقي. | {count} child is still saved on this device. Your account is full, so remove a child to add the rest. | same |

### Family compare
| Key | Arabic | Back-translation | Status |
|---|---|---|---|
| familyCompare.title / intro | تكلفة العائلة، جنبًا إلى جنب / أطفالك في مدرستين: الرسوم الدراسية والإضافات والإجمالي السنوي. | Family cost, side by side / Your children at two schools: tuition, extras and the yearly total. | same |
| familyCompare.signInTitle / signInText | سجّل الدخول لمقارنة التكاليف / الرسوم مجانية لأولياء الأمور المسجّلين. | Sign in to compare costs / Fees are free for registered parents. | same |
| familyCompare.schoolPick / chooseSchool / openFamily | المدرسة {side} / اختر مدرسة… / افتح «عائلتي» | School {side} / Choose a school… / Open "My family" | same |
| familyCompare.addChildren / needGrade | أضف أطفالك في <a>عائلتي</a> أولًا. / امنح كل طفل شهر ميلاد أو صفًا في <a>عائلتي</a> أولًا. تحتاج التكلفة إلى صف. | Add your children in <a>My family</a> first. / Give each child a birth month or a grade in <a>My family</a> first. A cost needs a grade. | same |
| familyCompare.tableLine / tuitionRow | البند / {name} · الرسوم الدراسية {grade} | Item / {name} · tuition {grade} | same (English "Line" = table row; 'البند' = item) |
| familyCompare.siblingDiscount / extrasYear / oneTime / overTuition | خصم الإخوة / الإضافات في السنة / رسوم لمرة واحدة، السنة الأولى / التكلفة فوق الرسوم الدراسية | Sibling discount / Extras per year / One-time fees, first year / Cost over tuition | same |
| familyCompare.verdictPartial | لا يمكن مقارنة الإجماليات السنوية إلا بعد أن تدرج المدرستان صف كل طفل | Yearly totals cannot be compared until both schools list each child's grade | same |
| familyCompare.verdictCheaper / Same | {school} تكلّف أقل بمقدار {amount} {currency} في السنة / التكلفة السنوية نفسها | {school} costs less by {amount} {currency} a year / The same yearly cost | same |
| familyCompare.perYear / incomplete / notListed | في السنة، {currency} / غير مكتمل / غير مدرج | Per year, {currency} / Incomplete / Not listed | same |
| familyCompare.noGrade.* | طفل واحد بلا صف بعد وقد استُبعد. أضف شهر ميلاد أو صفًا في «عائلتي». | One child has no grade yet and has been left out. Add a birth month or a grade in "My family". | same |
| familyCompare.gapNote | لا تدرج {school} رسومًا لصف {names}، لذا فإجماليها السنوي غير مكتمل. | {school} does not list fees for the grade of {names}, so its yearly total is incomplete. | same |
| familyCompare.tuitionOnlyNote | لم تدرج {school} رسومها الإضافية بعد، لذا فإجماليها هو الرسوم الدراسية فقط. | {school} has not listed its extra fees yet, so its total is tuition only. | same |
| familyCompare.threeYears / Value | على مدى 3 سنوات برسوم اليوم / ≈ {amount} {currency} | Over 3 years at today's fees / ≈ … | same |
| familyCompare.chooseTwo | اختر مدرستين أعلاه لمقارنة التكلفة السنوية لعائلتك. | Choose two schools above to compare your family's yearly cost. | same |

### Child form and import
| Key | Arabic | Back-translation | Status |
|---|---|---|---|
| child.addTitle / editTitle | إضافة طفل / تعديل الطفل | Add a child / Edit the child | same |
| child.nickname, import.nickname | اسم مستعار <m>(اختياري)</m> | Nickname <m>(optional)</m> | same |
| child.nicknamePlaceholder / Hint | مثل سارة… / يكفي اسم أول أو اسم مستعار. بدون اسم العائلة. | such as Sara… / A first name or nickname is enough. Without the family name. | same |
| child.birthLegend / birthMonth / birthYear (+ import) | شهر الميلاد وسنته / شهر الميلاد / سنة الميلاد | Birth month and its year / Birth month / Birth year | same |
| child.monthOption / yearOption (+ import) | الشهر… / السنة… | The month… / The year… | same |
| child.birthHint | نحتفظ بالشهر والسنة فقط. | We keep only the month and the year. | same |
| child.nextYear | العام القادم | next year | same |
| child.yourChoiceFor / suggestedFor | اختيارك: <b>{grade}</b> لعام {year} / المقترح: <b>{grade}</b> لعام {year} | Your choice: … for the year {year} / The suggested: … for the year {year} | same |
| child.suggestLater / suggestPrompt | سنقترح صفًا عند الحفظ. / أضف شهر الميلاد وسنته للحصول على صف مقترح، أو اختر صفًا بنفسك. | We will suggest a grade when saving. / Add the birth month and its year to get a suggested grade, or choose one yourself. | same |
| child.change / useSuggestion | تغيير / استخدم المقترح | Change / Use the suggestion | same |
| child.basedOn / basedOnEstimate | بناءً على التاريخ الفاصل لدى الوزارة. أكّد ذلك مع المدرسة. (هذا الصف تقدير.) | Based on the cut-off date at the Ministry. Confirm that with the school. (This grade is an estimate.) | same |
| child.errMonthYear, import.errMonthYear | اختر الشهر والسنة معًا، أو اترك كليهما فارغًا. | Choose the month and the year together, or leave both empty. | same |
| child.saving / save | جارٍ الحفظ… / حفظ الطفل | Saving… / Save the child | same |
| import.intro.* | وجدنا {count} طفل محفوظًا على هذا الجهاز. هل تضيفه إلى حسابك؟ | We found {count} child saved on this device. Will you add him to your account? | same |
| import.limitPartial / limit | يمكن للحساب أن يضم حتى {max} أطفال، لذا يمكن إضافة {room} منهم فقط الآن. يبقى الباقون على هذا الجهاز. / … حتى {max} أطفال. | An account can hold up to {max} children, so only {room} of them can be added now. The rest remain on this device. / … | same |
| import.deleteConfirm.* | حذف {count} طفل محفوظ على هذا الجهاز؟ لا يمكن التراجع عن ذلك. لن يتغيّر شيء في حسابك. | Delete {count} child saved on this device? That cannot be undone. Nothing in your account will change. | same |
| import.delete / keep / deleteFromDevice | حذف / إبقاء / حذف من هذا الجهاز | Delete / Keep / Delete from this device | same |
| import.full.* | … يضم حسابك بالفعل أقصى عدد ممكن من الأطفال ({max})، لذا أزل طفلًا أولًا. | … Your account already holds the maximum possible number of children ({max}), so remove a child first. | same |
| import.notNow / addToAccount / adding | ليس الآن / إضافة إلى الحساب / جارٍ الإضافة… | Not now / Add to account / Adding… | same |
| import.oldNames | لا تُنسخ الأسماء القديمة. امنح كل طفل اسمًا مستعارًا إن شئت، وشهر ميلاد وسنة للحصول على صف مقترح. نحتفظ بالشهر والسنة فقط. | Old names are not copied. Give each child a nickname if you wish, and a birth month and year to get a suggested grade. We keep only the month and the year. | same |
| import.childLegend / noGrade | الطفل {index} · {grade} / بلا صف | Child {index} · {grade} / without a grade | same |
| import.nicknamePlaceholder | اسم أول أو اسم مستعار… | A first name or nickname… | same |

### Gate (text only)
| Key | Arabic | Back-translation | Status |
|---|---|---|---|
| gate.brand | (empty) | | left empty |
| gate.lead | دليل مجاني لأولياء الأمور في الكويت للعثور على المدارس الخاصة ودور الحضانة ومقارنتها | | style |
| gate.requestErrInvalid | يُرجى إدخال اسمك وعنوان بريد إلكتروني صحيح. | Please enter your name and a valid email address. | same |
| gate.requestErrDown | تعذّر إرسال طلبك. تحقق من اتصالك وحاول مرة أخرى. | Your request could not be sent. Check your connection and try again. | same |
| gate.codeErr | لم يُقبل هذا الرمز. تحقق منه وحاول مرة أخرى، أو اطلب رمزًا جديدًا | This code was not accepted. Check it and try again, or ask for a new code | same |
| gate.codeErrDown | تعذّر التحقق من رمزك. يُرجى المحاولة مرة أخرى بعد قليل. | Your code could not be checked. Please try again in a little while. | same |
| gate.comingSoon / requestAccess | قريبًا / اطلب الوصول | Coming soon / Request access | same |
| gate.nameLabel / emailLabel | الاسم (مطلوب) / البريد الإلكتروني (مطلوب) | Name (required) / Email (required) | same |
| gate.trapLabel | اترك هذا فارغًا | Leave this empty | same |
| gate.note | سنرسل لك رمزًا بالبريد الإلكتروني لدخول الموقع. إنه مجاني | We will send you a code by email to enter the site. It is free | same |
| gate.send / haveCode | أرسل طلبي / لدي رمز بالفعل | Send my request / I already have a code | same |
| gate.received | تم استلام الطلب | The request was received | same |
| gate.receivedText | سنرسل رمزًا بالبريد الإلكتروني إلى العنوان الذي قدّمته. إن لم يصل شيء، تحقق من مجلد الرسائل غير المرغوب فيها، ثم أرسل طلبك مرة أخرى بالعنوان نفسه | We will send a code by email to the address you provided. If nothing arrives, check the unwanted-messages folder, then send your request again with the same address | same (after fix) |
| gate.enterCode / codeLabel / codeHint | أدخل رمزك / رمز لمرة واحدة (مطلوب) / استخدم الرمز الوارد في بريدنا الإلكتروني | Enter your code / One-time code (required) / Use the code in our email | same |
| gate.requestNew / enterSite / back | اطلب رمزًا جديدًا / ادخل إلى الموقع / العودة إلى طلب الوصول | Ask for a new code / Enter the site / Back to request access | same |

### School assistant
| Key | Arabic | Back-translation | Status |
|---|---|---|---|
| assist.fab / title / subtitle | اسأل مساعد المدارس / مساعد المدارس / اسأل عن أي شيء يخص المدارس في الكويت | Ask the school assistant / School assistant / Ask about anything concerning schools in Kuwait | same |
| assist.locOn / locOff / shareLocation / close | تتم مشاركة الموقع — اضغط للإيقاف / شارك موقعي للحصول على إجابات «الأقرب» / مشاركة الموقع / إغلاق المساعد | Location is being shared — press to stop / Share my location to get "nearest" answers / Share location / Close the assistant | same |
| assist.intro | مرحبًا! اسألني عن أي شيء يخص المدارس في الكويت — المناطق والمناهج واللغات والرسوم وغيرها. | Hello! Ask me about anything concerning schools in Kuwait — areas, curricula, languages, fees and more. | same |
| assist.sugg1 / 2 / 3 | ما المدارس الأقرب إليّ؟ / ما المدارس البريطانية في Salwa؟ / ما أفضل المدارس لمرحلة الروضة في Hawally؟ | Which schools are nearest to me? / Which British schools are in Salwa? / What are the best schools for the KG stage in Hawally? | same |
| assist.typing / question / send | المساعد يكتب… / سؤالك / إرسال السؤال | The assistant is writing… / Your question / Send the question | same |
| assist.placeholder | اسأل عن المدارس، مثل المدارس البريطانية في Salwa… | Ask about schools, such as British schools in Salwa… | same |
| assist.errLocation | تعذّر تحديد موقعك — تحقق من إذن المتصفح وحاول مرة أخرى. | Your location could not be determined — check the browser permission and try again. | same |
| assist.errNoAnswer / errFailed | تعذّر على المساعد الإجابة. (يُرجى المحاولة مرة أخرى.) | The assistant could not answer. (Please try again.) | same |
| assist.errOffline | المساعد غير متصل الآن. يُرجى المحاولة لاحقًا. | The assistant is not connected now. Please try later. | same |
| assist.col.distance / fees / feesGrade / seats / seatsGrade | المسافة / الرسوم / الرسوم ({grade}) / المقاعد / المقاعد ({grade}) | Distance / Fees / Fees ({grade}) / Seats / Seats ({grade}) | same |
| assist.km | {km} كم | {km} km | same |
