// התוכן: מילים, משפטים ושיחות. זה הקובץ שעורכים כדי להוסיף חומר.
// שורה = רמה | תמונה | אנגלית | עברית
//   רמה: 1 קל, 2 משפטים שימושיים, 3 משפטים ארוכים. כוכבית (1*) = התמונה ברורה מספיק כדי לשמש תשובה לבדה.
//   [נכון/טעות/טעות] באנגלית = המילה שחסרה בתרגיל השלמה.
//   {זכר|נקבה} בעברית = הפנייה לפי הילד או הילדה.
// שיחה = מה שהחייזר אומר | עברית, ואחריה שלוש תשובות: תמונה | אנגלית | עברית. התשובה הראשונה היא הנכונה.
// אחרי כל שינוי באנגלית מריצים tools/voice_en.py כדי לייצר את ההקלטות.
const cut = l => l.split(/\|(?![^{]*\})/).map(x => x.trim());        // לא חותכים בתוך {זכר|נקבה}
const items = s => s.trim().split('\n').map(l => {
  const [lv, em, raw, he] = cut(l), m = raw.match(/^(.*)\[(.+?)\](.*)$/), w = m && m[2].split('/');
  return { lv: parseInt(lv), pic: lv.endsWith('*'), em, he, en: m ? m[1] + w[0] + m[3] : raw, gap: m ? { pre: m[1], post: m[3], words: w } : null };
});
const talk = s => s.trim().split(/\n\s*\n/).map(b => {
  const [q, ...a] = b.split('\n').map(cut);
  return { en: q[0], he: q[1], opts: a.map(([em, en, he]) => ({ em, en, he })) };
});

export const TOPICS = [
  { id: 'hello', n: 'כוכב ההיכרות', d: 'שלום, שמות והיכרות', em: '👋', items: items(`
1*|👋|Hello!|שלום!
1*|👍|Yes|כן
1*|👎|No|לא
1*|👫|friends|חברים
1*|👩‍🏫|teacher|מורה
1*|🏫|school|בית ספר
1*|🌞|Good morning!|בוקר טוב!
1*|🌙|Good night!|לילה טוב!
1*|👨‍👩‍👧|family|משפחה
1|📛|What's your name?|איך קוראים לך?
1|😊|Nice to meet you!|נעים להכיר!
1|🚶|Goodbye!|להתראות!
2|🎂|How [old/many/name] are you?|{בן|בת} כמה {אתה|את}?
2|🌍|Where are you [from/to/at]?|מאיפה {אתה|את}?
2|🇮🇱|I'm from [Israel/English/school].|אני מישראל.
2|🆕|I'm [new/now/no] here.|אני {חדש|חדשה} כאן.
2|🗓️|See you [tomorrow/yesterday/morning]!|נתראה מחר!
3|🗣️|I [speak/say/tell] Hebrew and a little English.|אני {מדבר|מדברת} עברית וקצת אנגלית.
3|👯|This is my friend. He's [in/on/of] my class.|זה חבר שלי. הוא בכיתה שלי.
3|🔢|Which [class/clock/glass] are you in?|באיזו כיתה {אתה|את}?
3|❤️|What do you [like/look/live] to do?|מה {אתה אוהב|את אוהבת} לעשות?`), talk: talk(`
Hi! What's your name?|היי! איך קוראים לך?
🧑‍🚀|I'm the captain of this ship!|אני {הקפטן|הקפטנית} של החללית!
🔵|It's blue.|זה כחול.
🌧️|It's raining.|יורד גשם.

How old are you?|{בן|בת} כמה {אתה|את}?
8️⃣|I'm eight years old.|אני {בן|בת} שמונה.
👩‍🏫|I'm a teacher.|אני {מורה|מורה}.
🏫|At school.|בבית הספר.

Where are you from?|מאיפה {אתה|את}?
🇮🇱|I'm from Israel.|אני מישראל.
📅|On Monday.|ביום שני.
🍕|I like pizza.|אני {אוהב|אוהבת} פיצה.

Is this your first day?|זה היום הראשון שלך?
🆕|Yes, I'm new here.|כן, אני {חדש|חדשה} כאן.
🐶|No, it's a dog.|לא, זה כלב.
🕙|It's ten o'clock.|השעה עשר.

How are you today?|מה שלומך היום?
😄|I'm great, thank you!|מצוין, תודה!
🗓️|It's Tuesday.|היום יום שלישי.
🎒|It's my bag.|זה התיק שלי.

Bye! See you tomorrow!|ביי! נתראה מחר!
👋|See you!|להתראות!
🌞|Good morning!|בוקר טוב!
💙|You're welcome.|על לא דבר.`) },

  { id: 'help', n: 'כוכב העזרה', d: 'לבקש עזרה ולהגיד שלא הבנתי', em: '🙋', items: items(`
1*|🚽|bathroom|שירותים
1*|💧|water|מים
1*|👩‍⚕️|nurse|אחות
1*|🤒|I feel sick.|אני לא {מרגיש|מרגישה} טוב.
1*|❓|question|שאלה
1*|🩹|bandage|פלסטר
1*|🔔|bell|פעמון
1|🙏|Please|בבקשה
1|💙|Thank you!|תודה!
1|🤷|I don't know.|אני לא {יודע|יודעת}.
1|😕|I don't understand.|אני לא {מבין|מבינה}.
1|🤕|It hurts here.|כואב לי כאן.
2|🚽|Can I [go/get/give] to the bathroom, please?|אפשר ללכת לשירותים, בבקשה?
2|🆘|Can you [help/hear/hold] me, please?|אפשר לעזור לי, בבקשה?
2|🔁|Can you say that [again/after/always], please?|אפשר להגיד את זה שוב, בבקשה?
2|🐢|Please speak [slowly/quickly/loudly].|בבקשה לדבר לאט.
2|🧭|[Where/Who/When] is the classroom?|איפה הכיתה?
2|🔎|I can't [find/close/read] my bag.|אני לא {מוצא|מוצאת} את התיק שלי.
3|💬|What does this word [mean/meet/make]?|מה המשמעות של המילה הזאת?
3|🔤|How do you [say/speak/tell] it in English?|איך אומרים את זה באנגלית?
3|🗺️|I'm [lost/late/last]. Can you show me the way?|הלכתי לאיבוד. אפשר להראות לי את הדרך?
3|✍️|How do you [spell/speak/smell] that?|איך מאייתים את זה?`), talk: talk(`
Are you okay?|הכול בסדר?
🦵|No, my leg hurts.|לא, כואבת לי הרגל.
✏️|It's a pencil.|זה עיפרון.
🇮🇱|I'm from Israel.|אני מישראל.

Do you want some water?|רוצה קצת מים?
💧|Yes, please.|כן, בבקשה.
🔟|Yes, I'm ten.|כן, אני {בן|בת} עשר.
🌙|Good night!|לילה טוב!

Do you understand?|הכול מובן?
🔁|No. Can you say that again?|לא. אפשר להגיד את זה שוב?
🪑|No, it's under the table.|לא, זה מתחת לשולחן.
🎂|Happy birthday!|יום הולדת שמח!

What are you looking for?|מה {אתה מחפש|את מחפשת}?
🎒|I can't find my bag.|אני לא {מוצא|מוצאת} את התיק שלי.
🌧️|It's raining.|יורד גשם.
🍕|I like pizza.|אני {אוהב|אוהבת} פיצה.

Do you know where the classroom is?|{אתה יודע|את יודעת} איפה הכיתה?
🧭|No. Can you show me?|לא. אפשר להראות לי?
😋|Yes, it's delicious.|כן, זה טעים מאוד.
🍽️|No, I'm not hungry.|לא, אני לא {רעב|רעבה}.

Here is your bag!|הנה התיק שלך!
💙|Thank you so much!|תודה רבה!
⏰|Sorry, I'm late.|סליחה על האיחור.
8️⃣|I'm eight years old.|אני {בן|בת} שמונה.`) },

  { id: 'class', n: 'כוכב הכיתה', d: 'ציוד והוראות של המורה', em: '✏️', items: items(`
1*|✏️|pencil|עיפרון
1*|📕|book|ספר
1*|🎒|backpack|תיק גב
1*|✂️|scissors|מספריים
1*|📏|ruler|סרגל
1*|🖍️|crayon|צבע שעווה
1*|🪑|chair|כיסא
1*|🚪|door|דלת
1*|💻|computer|מחשב
1*|✋|Raise your hand.|להרים יד.
1*|🤫|Quiet, please!|שקט, בבקשה!
1|📓|notebook|מחברת
1|👂|Listen!|להקשיב!
1|🧘|Sit down.|לשבת.
1|🧍|Stand up.|לקום.
2|📖|[Open/Eat/Wear] your book.|לפתוח את הספר.
2|🚶|Line [up/of/at] at the door.|להסתדר בטור ליד הדלת.
2|✏️|Can I [borrow/bring/break] a pencil?|אפשר לשאול עיפרון?
2|🧹|Time to [clean/climb/cry] up.|הגיע הזמן לסדר.
2|👭|Work with a [partner/pencil/party].|לעבוד בזוגות.
2|✅|I'm [finished/first/fast]!|סיימתי!
3|📄|[Turn/Talk/Tell] to page ten.|לעבור לעמוד עשר.
3|📝|[Write/Read/Sing] your name at the top.|לכתוב את השם למעלה.
3|🏠|When do we [hand/head/hold] in the homework?|מתי מגישים את שיעורי הבית?
3|👀|I can't [see/say/sit] the board.|אני לא רואה את הלוח.`), talk: talk(`
Good morning, class!|בוקר טוב, כיתה!
🌞|Good morning!|בוקר טוב!
🌙|Good night!|לילה טוב!
🚶|Goodbye!|להתראות!

Please open your book.|לפתוח את הספר, בבקשה.
📖|Which page?|באיזה עמוד?
🐱|It's a cat.|זה חתול.
🍽️|I'm not hungry.|אני לא {רעב|רעבה}.

Where is your pencil?|איפה העיפרון שלך?
✏️|I forgot it. Can I borrow one?|שכחתי אותו. אפשר לשאול אחד?
📅|On Monday.|ביום שני.
👧|She is my sister.|היא אחותי.

Who wants to read?|מי רוצה לקרוא?
✋|Me! Can I try?|אני! אפשר לנסות?
🕗|At eight o'clock.|בשעה שמונה.
🍳|In the kitchen.|במטבח.

Have you finished?|סיימת?
⏳|Not yet. I need one more minute.|עוד לא. אני {צריך|צריכה} עוד דקה.
❄️|Yes, it's snowing.|כן, יורד שלג.
🟢|No, it's green.|לא, זה ירוק.

Great work today!|עבודה מצוינת היום!
💙|Thank you!|תודה!
😔|I'm sorry.|אני {מצטער|מצטערת}.
🧭|I'm lost.|הלכתי לאיבוד.`) },

  { id: 'play', n: 'כוכב ההפסקה', d: 'משחקים וספורט עם חברים', em: '⚽', items: items(`
1*|⚽|ball|כדור
1*|🏃|Run!|לרוץ!
1*|🪀|yo-yo|יו־יו
1*|🏆|We won!|ניצחנו!
1*|🧩|puzzle|פאזל
1*|🎲|dice|קוביות משחק
1*|🥅|goal|שער
1*|🪁|kite|עפיפון
1*|🛴|scooter|קורקינט
1*|🛑|Stop!|לעצור!
1|🙌|Let's play!|בואו נשחק!
1|👉|Your turn!|תורך!
2|🙋|Can I [play/pay/put] too?|אפשר לשחק גם?
2|⏳|[Wait/Want/Win] for me!|חכו לי!
2|⚽|[Pass/Paint/Park] me the ball!|תמסרו לי את הכדור!
2|☝️|It's [my/me/I] turn.|עכשיו תורי.
2|🤾|You're [on/of/to] my team.|{אתה|את} בקבוצה שלי.
2|👀|Do you want to [watch/wash/wear] the game?|רוצים לראות את המשחק?
3|📜|What are the [rules/rulers/roads]?|מה החוקים?
3|⚖️|That's not [fair/far/four]!|זה לא הוגן!
3|👏|Good game! Do you want to play [again/against/ago]?|משחק יפה! רוצים לשחק שוב?
3|👑|Who wants to be the [captain/kitchen/curtain]?|מי רוצה להיות קפטן?`), talk: talk(`
Do you want to play with us?|רוצה לשחק איתנו?
🙌|Yes, let's go!|כן, יאללה!
✏️|It's a pencil.|זה עיפרון.
🔟|I'm ten.|אני {בן|בת} עשר.

Do you know the rules?|{אתה מכיר|את מכירה} את החוקים?
📜|No. Can you explain?|לא. אפשר להסביר?
💧|Yes, I'm thirsty.|כן, אני {צמא|צמאה}.
📅|No, it's Sunday.|לא, היום יום ראשון.

Whose turn is it?|של מי התור?
🙋|It's my turn!|תורי!
👧|She is my sister.|היא אחותי.
🌧️|It's raining.|יורד גשם.

Pass me the ball!|תמסרו לי את הכדור!
⚽|Here, catch!|הנה, לתפוס!
🌙|Good night!|לילה טוב!
🍎|I like apples.|אני {אוהב|אוהבת} תפוחים.

Oh no, I fell down!|אוי לא, נפלתי!
🤝|Are you okay?|הכול בסדר?
🎂|Happy birthday!|יום הולדת שמח!
💙|You're welcome.|על לא דבר.

We won! Good game!|ניצחנו! משחק יפה!
🏆|Good game! Let's play again!|משחק יפה! בואו נשחק שוב!
🧭|I'm lost.|הלכתי לאיבוד.
🚽|Where is the bathroom?|איפה השירותים?`) },

  { id: 'food', n: 'כוכב הקפיטריה', d: 'אוכל, שתייה וארוחת צהריים', em: '🥪', items: items(`
1*|🍎|apple|תפוח
1*|🥪|sandwich|כריך
1*|🍕|pizza|פיצה
1*|🥛|milk|חלב
1*|🍌|banana|בננה
1*|🍪|cookie|עוגייה
1*|🥕|carrot|גזר
1*|🍚|rice|אורז
1*|🥄|spoon|כף
1*|🍓|strawberry|תות
1*|🧀|cheese|גבינה
1|😋|Yummy!|טעים!
1|🍽️|I'm hungry.|אני {רעב|רעבה}.
1|🥤|I'm thirsty.|אני {צמא|צמאה}.
2|💧|Can I [have/hat/hear] some water, please?|אפשר לקבל מים, בבקשה?
2|🪑|Can I [sit/sing/six] here?|אפשר לשבת כאן?
2|🍟|Do you want to [share/shout/shop]?|רוצים להתחלק?
2|🍅|I don't [like/look/live] tomatoes.|אני לא {אוהב|אוהבת} עגבניות.
2|😌|No, thank you. I'm [full/fall/five].|לא, תודה. אני {שבע|שבעה}.
2|🍴|It's [time/table/tired] for lunch.|הגיע הזמן לארוחת צהריים.
3|🥜|I'm [allergic/angry/awake] to nuts.|אני {אלרגי|אלרגית} לאגוזים.
3|🍖|Is there [meat/meet/mouse] in this?|יש בזה בשר?
3|➕|Can I have a little [more/most/move], please?|אפשר לקבל עוד קצת, בבקשה?
3|🍱|Where do I [put/pull/play] my tray?|איפה שמים את המגש?`), talk: talk(`
Hi! Can I sit here?|היי! אפשר לשבת כאן?
🪑|Sure! Sit down.|בטח! אפשר לשבת.
🍌|No, it's a banana.|לא, זאת בננה.
🇮🇱|I'm from Israel.|אני מישראל.

What do you have for lunch?|מה יש לך לארוחת צהריים?
🥪|I have a sandwich.|יש לי כריך.
👦|I have a brother.|יש לי אח.
🚲|I have a bike.|יש לי אופניים.

Do you want a cookie?|רוצה עוגייה?
🍪|Yes, please!|כן, בבקשה!
😴|Yes, I'm sleeping.|כן, אני {ישן|ישנה}.
🏫|At school.|בבית הספר.

Do you like carrots?|{אתה אוהב|את אוהבת} גזר?
🙅|No, I don't like them.|לא, אני לא {אוהב|אוהבת}.
🥕|No, I'm not a carrot.|לא, אני לא גזר.
📅|No, it's Sunday.|לא, היום יום ראשון.

Can I have some juice, please?|אפשר לקבל קצת מיץ, בבקשה?
🧃|Of course. Here you are.|בטח. הנה, בבקשה.
🌞|Good morning!|בוקר טוב!
8️⃣|I'm eight years old.|אני {בן|בת} שמונה.

Are you still hungry?|{אתה עדיין רעב|את עדיין רעבה}?
😌|No, thanks. I'm full.|לא, תודה. אני {שבע|שבעה}.
🐶|No, it's a dog.|לא, זה כלב.
❄️|Yes, it's snowing.|כן, יורד שלג.`) },

  { id: 'subj', n: 'כוכב המקצועות', d: 'חשבון, מדעים, אמנות ועוד', em: '🔬', items: items(`
1*|🔢|math|חשבון
1*|🔬|science|מדעים
1*|🎨|art|אמנות
1*|🎵|music|מוזיקה
1*|🤸|gym class|שיעור ספורט
1*|📚|library|ספרייה
1*|➕|plus|פלוס
1*|➖|minus|מינוס
1*|🔺|triangle|משולש
1*|🔵|circle|עיגול
1*|🟥|square|ריבוע
2*|🌍|geography|גאוגרפיה
2*|🧪|experiment|ניסוי
2|🧮|equals|שווה
2|💡|What's the [answer/animal/apple]?|מה התשובה?
2|⭐|What's your [favorite/first/funny] subject?|מה המקצוע {שאתה הכי אוהב|שאת הכי אוהבת}?
2|⏭️|What do we have [next/neck/nice]?|איזה שיעור יש לנו אחר כך?
2|🖌️|Can I [use/sleep/wear] the paint?|אפשר להשתמש בצבעים?
3|✖️|[Multiply/Minus/Music] four by three.|לכפול ארבע בשלוש.
3|📐|[Measure/Multiply/Mix] the line with a ruler.|למדוד את הקו עם סרגל.
3|🌱|What do plants [need/read/knee] to grow?|מה צמחים צריכים כדי לגדול?
3|🔍|Let's [test/taste/text] our idea.|בואו נבדוק את הרעיון שלנו.
3|📊|Can you [explain/expect/explode] how you got that?|אפשר להסביר איך הגעתם לזה?
3|🎤|I have a [presentation/present/president] today.|אני {מציג|מציגה} היום מול הכיתה.`), talk: talk(`
What's your favorite subject?|מה המקצוע {שאתה הכי אוהב|שאת הכי אוהבת}?
🔬|I like science.|אני {אוהב|אוהבת} מדעים.
🍕|I like pizza.|אני {אוהב|אוהבת} פיצה.
🕗|At eight o'clock.|בשעה שמונה.

What is five plus five?|כמה זה חמש ועוד חמש?
🔟|It's ten.|זה עשר.
🗓️|It's Tuesday.|היום יום שלישי.
🐱|It's a cat.|זה חתול.

Do you need help with math?|{אתה צריך|את צריכה} עזרה בחשבון?
🤔|Yes, this one is hard.|כן, התרגיל הזה קשה.
☀️|Yes, it's sunny.|כן, יש שמש.
🐶|No, it's a dog.|לא, זה כלב.

It has three sides. What shape is it?|יש לה שלוש צלעות. איזו צורה זאת?
🔺|It's a triangle.|זה משולש.
🔵|It's a circle.|זה עיגול.
🟥|It's a square.|זה ריבוע.

What do we need for art class?|מה צריך לשיעור אמנות?
🎨|Paper and paint.|דף וצבעים.
🍪|Milk and cookies.|חלב ועוגיות.
🧦|Shoes and socks.|נעליים וגרביים.

Do you want to work together?|רוצה שנעבוד ביחד?
🤝|Sure, let's be partners!|בטח, בואו נהיה צוות!
🟢|No, it's green.|לא, זה ירוק.
🌧️|It's raining.|יורד גשם.`) },

  { id: 'feel', n: 'כוכב הרגשות', d: 'איך מרגישים ואיך מעודדים', em: '😊', items: items(`
1*|😄|happy|{שמח|שמחה}
1*|😢|sad|{עצוב|עצובה}
1*|😠|angry|{כועס|כועסת}
1*|😴|tired|{עייף|עייפה}
1*|😨|scared|{מפחד|מפחדת}
1*|🤗|hug|חיבוק
1*|❤️|love|אהבה
1*|🎁|present|מתנה
1*|🥶|cold|קר
1*|🥵|hot|חם
1|😂|That's funny!|זה מצחיק!
1|😔|I'm sorry.|אני {מצטער|מצטערת}.
1|👏|Good job!|כל הכבוד!
1|🤝|Are you okay?|הכול בסדר?
2|👌|Don't [worry/work/wash].|לא לדאוג.
2|🙅|Stop it. I don't [like/look/live] that.|די, אני לא {אוהב|אוהבת} את זה.
2|💛|You're a good [friend/fruit/front].|{אתה חבר טוב|את חברה טובה}.
2|💭|I [miss/mix/milk] my friends.|אני {מתגעגע|מתגעגעת} לחברים שלי.
2|😃|That [sounds/sings/sits] fun!|נשמע כיף!
3|🙈|It was an [accident/animal/address].|זה קרה בטעות.
3|😟|I'm [nervous/never/noisy] about the test.|אני {לחוץ|לחוצה} לקראת המבחן.
3|🗨️|Can we [talk/tall/take] about it?|אפשר לדבר על זה?
3|💪|I [believe/become/begin] in you!|אני {מאמין|מאמינה} בך!`), talk: talk(`
How do you feel today?|איך {אתה מרגיש|את מרגישה} היום?
😴|I'm a little tired.|אני קצת {עייף|עייפה}.
📏|I'm a ruler.|אני סרגל.
📕|It's my book.|זה הספר שלי.

I'm sad. I miss my old school.|אני עצוב. אני מתגעגע לבית הספר הישן שלי.
🤗|I'm sorry. Do you want to play?|אוי, מבאס. רוצה לשחק?
👏|Good job!|כל הכבוד!
🕙|It's ten o'clock.|השעה עשר.

Sorry! I broke your pencil.|סליחה! שברתי לך את העיפרון.
👌|That's okay. Don't worry.|זה בסדר. לא לדאוג.
🎂|Happy birthday!|יום הולדת שמח!
🌙|Good night!|לילה טוב!

I like your drawing!|הציור שלך יפה!
💛|Thank you! You're so nice.|תודה! איזה נחמד.
🍽️|I'm not hungry.|אני לא {רעב|רעבה}.
📅|No, it's Sunday.|לא, היום יום ראשון.

I'm scared of the dark.|אני מפחד מהחושך.
🤝|Don't worry. I'm here.|לא לדאוג. אני כאן.
🥪|I have a sandwich.|יש לי כריך.
🇮🇱|I'm from Israel.|אני מישראל.

Do you want to be my friend?|רוצה להיות חבר שלי?
❤️|Yes! I'd love to!|כן! בשמחה!
❄️|Yes, it's snowing.|כן, יורד שלג.
🍌|No, it's a banana.|לא, זאת בננה.`) },

  { id: 'after', n: 'כוכב אחר הצהריים', d: 'להזמין חברים ולתכנן', em: '🏠', items: items(`
1*|🏠|home|בית
1*|🚌|bus|אוטובוס
1*|🎂|birthday|יום הולדת
1*|🌳|park|פארק
1*|🐶|dog|כלב
1*|🚲|bike|אופניים
1*|📱|phone|טלפון
1*|🎬|movie|סרט
1*|🏊|swimming|שחייה
1*|🌧️|rain|גשם
1*|☀️|sun|שמש
1|👩|My mom is here.|אמא שלי כאן.
1|🤩|Cool!|מגניב!
2|🏡|Do you want to [come/comb/cook] over?|רוצים לבוא אליי הביתה?
2|❓|I need to [ask/ant/arm] my mom.|אני {צריך|צריכה} לשאול את אמא.
2|📅|What are you doing [after/under/afraid] school?|מה עושים אחרי בית הספר?
2|🎮|Do you want to play a [video/window/visit] game?|רוצים לשחק במשחק מחשב?
2|🕓|See you at [four/for/floor] o'clock.|נתראה בשעה ארבע.
2|🎉|[Thanks/Think/Things] for inviting me!|תודה על ההזמנה!
3|📞|What's your phone [number/name/letter]?|מה מספר הטלפון שלך?
3|🤷|I [can't/cat/am] today. Maybe tomorrow?|היום אני לא {יכול|יכולה}. אולי מחר?
3|🚗|My dad will [pick/pink/park] me up at three.|אבא שלי יאסוף אותי בשלוש.
3|🕰️|Can I [stay/stand/star] a bit longer?|אפשר להישאר עוד קצת?`), talk: talk(`
What are you doing after school?|מה {אתה עושה|את עושה} אחרי בית הספר?
🌳|I'm going to the park.|אני {הולך|הולכת} לפארק.
📏|I'm a ruler.|אני סרגל.
🔵|It's blue.|זה כחול.

Do you want to come over?|רוצה לבוא אליי הביתה?
🏠|I'd love to! I need to ask my mom.|בשמחה! אני {צריך|צריכה} לשאול את אמא.
🐱|It's a cat.|זה חתול.
🔟|Yes, I'm ten.|כן, אני {בן|בת} עשר.

What time can you come?|באיזו שעה אפשר לבוא?
🕓|At four o'clock.|בשעה ארבע.
🍳|In the kitchen.|במטבח.
👧|She is my sister.|היא אחותי.

What do you want to play?|מה רוצים לשחק?
🙈|Let's play hide-and-seek!|בואו נשחק מחבואים!
🌙|Good night!|לילה טוב!
👩‍🏫|I'm a teacher.|אני {מורה|מורה}.

It's my birthday on Friday!|יש לי יום הולדת ביום שישי!
🎉|Cool! Is there a party?|מגניב! יש מסיבה?
🪑|No, it's under the table.|לא, זה מתחת לשולחן.
🧭|I'm lost.|הלכתי לאיבוד.

I have to go home now.|אני צריך ללכת הביתה עכשיו.
👋|Okay, see you tomorrow!|בסדר, נתראה מחר!
🌞|Good morning!|בוקר טוב!
✏️|It's a pencil.|זה עיפרון.`) },
];
