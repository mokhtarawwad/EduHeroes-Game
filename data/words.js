/**
 * English words of the two grades, by the units of their school books, with a few more of the same theme.
 * One line: English | Arabic | picture | a small clue in English. A word appears once in each grade.
 * Listen and Find, the crossword and tools/build_english_voice.py all read this file.
 */
(function () {
  const S = (id, name, en, back, text) => ({ id, name, en, back, words: text.trim().split('\n').map((l) => { const [w, ar, pic, clue] = l.trim().split('|'); return { id: w.toLowerCase().replace(/[^a-z]+/g, '_'), en: w, ar, pic, clue }; }) });
  const G1 = [
    S('school', 'شنطة المدرسة', 'My school bag', 'room', `bag|حقيبة|🎒|I carry your books.
      pen|قلم حبر|🖊️|You write with me.
      pencil|قلم رصاص|✏️|I write and you can rub me out.
      ruler|مسطرة|📏|I am long and straight.
      notebook|دفتر|📓|You write inside me.
      crayon|قلم تلوين|🖍️|I colour your picture.
      scissors|مقص|✂️|We cut paper.
      school|مدرسة|🏫|Children learn here.
      teacher|معلمة|👩‍🏫|I help you learn.
      paper|ورقة|📄|I am thin and white.
      desk|مكتب|🗄️|I have drawers.`),
    S('body', 'جسمي', 'This is me', 'grass', `nose|أنف|👃|You smell with me.
      mouth|فم|👄|You eat with me.
      eye|عين|👁️|You see with me.
      ear|أذن|👂|You hear with me.
      hand|يد|✋|I have five fingers.
      foot|قدم|🦶|I go in a shoe.
      leg|ساق|🦵|You run with me.
      tooth|سن|🦷|Brush me every day.
      arm|ذراع|💪|I am strong.
      hair|شعر|💇|I grow on your head.`),
    S('family', 'عيلتي', 'With my family', 'room', `mother|أم|👩|I am your mum.
      father|أب|👨|I am your dad.
      sister|أخت|👧|I am a girl in your family.
      brother|أخ|👦|I am a boy in your family.
      grandmother|جدة|👵|I am your mum's mum.
      grandfather|جد|👴|I am your dad's dad.
      baby|رضيع|👶|I am very small and I cry.
      friends|أصدقاء|👭|We play with you.
      king|ملك|🤴|I wear a crown.
      queen|ملكة|👸|I am next to the king.`),
    S('party', 'عيد ميلادي', "It's my birthday", 'room', `cake|كعكة|🎂|I am sweet. Happy birthday!
      candle|شمعة|🕯️|Blow me out!
      balloon|بالون|🎈|I am round and full of air.
      present|هدية|🎁|Open me!
      crown|تاج|👑|I sit on a king's head.
      juice|عصير|🧃|You drink me. I am from fruit.
      sweets|حلوى|🍬|We are full of sugar.
      ice cream|=الآيس كريم|🍦|I am cold and sweet.
      photo|صورة|🖼️|I am a picture of you.
      doll|دمية|🪆|I am a toy.`),
    S('music', 'المزيكا واللعب', "Let's play music", 'grass', `guitar|جيتار|🎸|I have strings.
      piano|بيانو|🎹|I have black and white keys.
      drum|طبلة|🥁|Hit me. Boom!
      trumpet|بوق|🎺|Blow me to make music.
      violin|كمان|🎻|You hold me under your chin.
      bell|جرس|🔔|I go ding dong.
      teddy bear|=الدبدوب|🧸|I am soft. Hug me!
      robot|روبوت|🤖|I am a machine.
      puzzle|أحجية|🧩|I have many small pieces.
      kite|طائرة ورقية|🪁|I fly on a string.`),
    S('home1', 'في البيت', 'At home', 'room', `bed|سرير|🛏️|You sleep on me.
      door|باب|🚪|Open me to come in.
      lamp|مصباح|💡|I give you light.
      sofa|أريكة|🛋️|Sit on me.
      bath|حوض|🛁|Wash in me.
      clock|ساعة|🕐|I tell the time.
      key|مفتاح|🔑|I open the door.
      cup|كوب|☕|Drink from me.
      house|بيت|🏠|You live in me.
      spoon|ملعقة|🥄|Eat your soup with me.`),
    S('farm', 'المزرعة', 'Animals near us', 'grass', `camel|جمل|🐪|I live in the desert.
      cat|قطة|🐈|I say meow.
      dog|كلب|🐕|I say woof.
      fish|سمكة|🐟|I swim in water.
      bird|عصفور|🐦|I have wings and I sing.
      duck|بطة|🦆|I say quack.
      cow|بقرة|🐄|I give you milk.
      horse|حصان|🐎|I run fast. Ride me!
      sheep|خروف|🐑|I have warm wool.
      chicken|دجاجة|🐔|I give you eggs.`),
    S('zoo', 'حديقة الحيوان', 'Animals at the zoo', 'grass', `elephant|فيل|🐘|I am big with a long nose.
      lion|أسد|🦁|I say roar.
      monkey|قرد|🐒|I like bananas.
      snake|ثعبان|🐍|I have no legs.
      giraffe|زرافة|🦒|I have a long neck.
      bear|دب|🐻|I am big and brown.
      octopus|أخطبوط|🐙|I have eight arms.
      ant|نملة|🐜|I am very, very small.
      bee|نحلة|🐝|I make honey.
      frog|ضفدع|🐸|I am green and I jump.`),
    S('beach', 'على البحر', 'At the beach', 'sea', `sun|شمس|☀️|I am yellow and hot.
      sea|بحر|🌊|I am blue and full of water.
      boat|قارب|⛵|I sail on the sea.
      ball|كرة|⚽|Kick me!
      umbrella|مظلة|☂️|I keep you dry.
      shell|صدفة|🐚|Find me in the sand.
      crab|سلطعون|🦀|I walk sideways.
      whale|حوت|🐳|I am the biggest in the sea.
      hat|قبعة|👒|Wear me on your head.
      glasses|نظارة|🕶️|Wear us in the sun.`),
    S('jobs1', 'الشغلانات', "She's an engineer", 'city', `doctor|طبيبة|👩‍⚕️|I help sick people.
      firefighter|رجل إطفاء|👨‍🚒|I stop fires.
      police officer|شرطي|👮|I keep you safe.
      engineer|مهندس|👷|I build houses.
      dentist|=طبيب الأسنان|👨‍⚕️|I look after your teeth.
      pilot|طيار|👨‍✈️|I fly a plane.
      farmer|فلاح|👨‍🌾|I grow food.
      cook|طباخ|👨‍🍳|I make food.
      artist|فنانة|👩‍🎨|I paint pictures.
      singer|مغن|👨‍🎤|I sing songs.
      student|تلميذ|👨‍🎓|I learn at school.`),
    S('weather1', 'الجو', "It's rainy", 'sky', `rain|مطر|🌧️|I make you wet.
      cloud|سحابة|☁️|I am white in the sky.
      snow|ثلج|❄️|I am cold and white.
      wind|رياح|🌬️|I blow your hat away.
      rainbow|قوس قزح|🌈|I have many colours.
      moon|قمر|🌙|You see me at night.
      insect|حشرة|🐞|I am small with six legs.
      star|نجمة|⭐|I am small and bright at night.
      fire|نار|🔥|I am very hot. Do not touch!
      tree|شجرة|🌳|I am tall with green leaves.
      flower|زهرة|🌸|I smell nice.`),
    S('clothes', 'الهدوم', "Let's go shopping", 'room', `shirt|قميص|👕|Wear me on top.
      shoes|حذاء|👟|Wear us on your feet.
      socks|جورب|🧦|Wear us under your shoes.
      jacket|سترة|🧥|Wear me when it is cold.
      dress|فستان|👗|Girls can wear me.
      trousers|بنطال|👖|Wear us on your legs.
      scarf|وشاح|🧣|Wear me on your neck.
      gloves|قفازات|🧤|Wear us on your hands.
      cap|طاقية|🧢|Wear me in the sun.
      ring|خاتم|💍|Wear me on your finger.`),
    S('move1', 'المواصلات', 'I can see a rocket', 'city', `bus|حافلة|🚌|Many people ride in me.
      car|سيارة|🚗|I have four wheels.
      train|قطار|🚂|I go on a track.
      bicycle|دراجة|🚲|I have two wheels.
      rocket|صاروخ|🚀|I go to the moon.
      plane|طائرة|✈️|I fly in the sky.
      ship|سفينة|🚢|I am a very big boat.
      taxi|=التاكسي|🚕|Pay me to take you home.
      tractor|جرار|🚜|I work on a farm.
      truck|شاحنة|🚚|I carry big boxes.`),
    S('market', 'في السوق', 'At the market', 'city', `apple|تفاحة|🍎|I am red and round.
      banana|موزة|🍌|I am long and yellow.
      orange|برتقالة|🍊|I am a fruit and a colour.
      mango|=المانجو|🥭|I am a sweet summer fruit.
      carrot|جزرة|🥕|Rabbits like me.
      tomato|=الطماطم|🍅|I am red in your salad.
      grapes|عنب|🍇|We are small and sweet.
      potato|=البطاطس|🥔|I make good chips.
      lemon|ليمونة|🍋|I am yellow and sour.
      bread|خبز|🍞|I come from wheat.`),
    S('story', 'حكاية قبل النوم', "Let's read a story", 'sky', `book|كتاب|📖|Read me!
      soup|حساء|🍲|I am hot in a bowl.
      chair|كرسي|🪑|Sit on me at the table.
      bowl|وعاء|🥣|I hold your breakfast.
      forest|غابة|🌲|I have many trees.
      wolf|ذئب|🐺|I look like a dog. Aooo!
      rabbit|أرنب|🐇|I have long ears.
      mouse|فأر|🐁|I like cheese.
      castle|قلعة|🏰|A king lives in me.
      owl|بومة|🦉|I wake up at night.`)
  ];
  const G4 = [
    S('health', 'صحتي', 'I feel good', 'grass', `vegetables|خضروات|🥦|We are healthy and many of us are green.
      fruit|فاكهة|🍓|Apples and oranges are examples of me.
      water|ماء|🚰|Drink me every day to stay healthy.
      exercise|رياضة|🏃|Running and swimming are examples of me.
      sleep|نوم|😴|Your body rests when you do me.
      mango|=المانجو|🥭|I am a sweet fruit from Ismailia.
      rice|أرز|🍚|I am small white grains on your plate.
      egg|بيضة|🥚|A chicken lays me.
      honey|عسل|🍯|Bees make me and I am sweet.
      milk|لبن|🥛|I am white and good for your bones.
      candy|حلوى|🍭|Too much of me is bad for your teeth.
      cheese|جبن|🧀|I am made from milk.`),
    S('desert', 'حيوانات الصحرا', 'Desert animals', 'sand', `camel|جمل|🐫|I carry people across the desert.
      fox|ثعلب|🦊|I have big ears and a thick tail.
      scorpion|عقرب|🦂|Be careful! I sting with my tail.
      lizard|سحلية|🦎|I am a small reptile on warm rocks.
      eagle|نسر|🦅|I am a big bird with sharp eyes.
      cactus|صبار|🌵|I keep water inside me and I have spines.
      crocodile|تمساح|🐊|I am dangerous and I live in the river.
      feather|ريشة|🪶|I cover a bird's body.
      snake|ثعبان|🐍|I move on the ground with no legs.
      paw|=كف الحيوان|🐾|I am an animal's foot.
      bat|خفاش|🦇|I fly at night and sleep upside down.
      spider|عنكبوت|🕷️|I have eight legs and I make a web.`),
    S('plants', 'النباتات', 'Why do we grow plants?', 'grass', `seed|بذرة|🌰|Plant me and I will grow.
      plant|نبات|🌱|I need light, water and air to grow.
      leaf|ورقة شجر|🍃|I make food for the plant.
      sunflower|دوار الشمس|🌻|I am tall and yellow, and I turn to the sun.
      rose|وردة|🌹|I smell lovely but I have thorns.
      corn|ذرة|🌽|I am yellow and I grow in tall rows.
      wheat|قمح|🌾|People make bread from me.
      palm|نخلة|🌴|Dates grow on me.
      pepper|فلفل|🌶️|I can be red and very hot.
      tomato|=الطماطم|🍅|I am red and good in a salad.
      onion|بصل|🧅|I make you cry when you cut me.
      watermelon|بطيخة|🍉|I am green outside and red inside.`),
    S('town', 'المدينة', 'Where do you live?', 'city', `hospital|مستشفى|🏥|Doctors and nurses work in me.
      bank|بنك|🏦|People keep their money in me.
      hotel|فندق|🏨|Tourists sleep in me.
      museum|متحف|🏛️|You see very old things in me.
      factory|مصنع|🏭|People make things in me.
      mosque|مسجد|🕌|Muslims pray in me.
      bridge|جسر|🌉|I help you cross the river.
      shop|متجر|🏪|You buy things in me.
      tower|برج|🗼|I am very tall and thin.
      stadium|=الاستاد|🏟️|People watch football in me.
      fountain|نافورة|⛲|Water jumps up from me in the park.`),
    S('jobs4', 'الشغل والأدوات', 'Where do you work?', 'room', `mechanic|ميكانيكي|👨‍🔧|I fix cars.
      scientist|عالمة|👩‍🔬|I do experiments in a lab.
      astronaut|رائدة فضاء|👩‍🚀|I travel into space.
      judge|قاض|👨‍⚖️|I work in a court.
      hammer|مطرقة|🔨|I hit nails.
      letter|رسالة|✉️|Write me and send me to a friend.
      parcel|طرد|📦|The mail carrier brings me to your door.
      tap|صنبور|🚿|Close me to save water.
      plug|قابس|🔌|I go into a socket.
      ladder|سلم|🪜|Climb me to reach high places.
      toolbox|صندوق العدة|🧰|I keep all the tools together.`),
    S('energy', 'الطاقة والفضا', 'Clues in a story', 'sky', `battery|بطارية|🔋|I give energy to your toy.
      torch|كشاف|🔦|Use me when it is dark.
      telescope|=التليسكوب|🔭|Look at the stars with me.
      planet|كوكب|🪐|I go around the sun.
      earth|أرض|🌍|I am the planet you live on.
      satellite|قمر صناعي|🛰️|I go around the Earth and send signals.
      lightning|برق|⚡|I am a bright flash in a storm.
      magnet|مغناطيس|🧲|I pull iron things to me.
      compass|بوصلة|🧭|I show you where north is.
      radio|=الراديو|📻|You listen to me, but you cannot see pictures.
      microscope|مجهر|🔬|I make very small things look big.`),
    S('river', 'المية والبحر', 'This is where I live', 'sea', `river|نهر|🏞️|The Nile is an example of me.
      island|جزيرة|🏝️|I have water all around me.
      mountain|جبل|⛰️|I am very high land.
      volcano|بركان|🌋|Hot lava comes out of me.
      shark|قرش|🦈|I am a big fish with sharp teeth.
      dolphin|دولفين|🐬|I am clever and I jump out of the sea.
      turtle|سلحفاة|🐢|I carry my house on my back.
      shrimp|جمبري|🦐|I am small and pink, and I live in the sea.
      wave|موجة|🌊|I move on top of the sea.
      anchor|مرساة|⚓|I stop a ship from moving.
      penguin|بطريق|🐧|I am a bird that swims but cannot fly.`),
    S('fun', 'وقت المرح', 'We had fun', 'grass', `football|كرة قدم|⚽|Two teams kick me.
      camera|=الكاميرا|📷|Take photos with me.
      ticket|تذكرة|🎫|Show me before you go in.
      chess|شطرنج|♟️|I am a game with a king and a queen.
      basketball|كرة سلة|🏀|Throw me into a high net.
      tennis|=التنس|🎾|Hit a small yellow ball to play me.
      medal|ميدالية|🏅|You win me and wear me on your neck.
      party|حفلة|🎉|Friends meet, eat cake and dance at me.
      tent|خيمة|⛺|Sleep in me when you go camping.
      swing|=المراجيح|🎡|Turn round and round on me at the fair.
      popcorn|فشار|🍿|Eat me when you watch a film.
      story|قصة|📚|I have a beginning, a middle and an end.`),
    S('move4', 'المواصلات', 'I enjoy my life', 'city', `train|قطار|🚆|I carry people from city to city on rails.
      tram|=الترام|🚊|I move on rails in the street.
      metro|مترو|🚇|I am a fast train under the ground.
      helicopter|مروحية|🚁|I fly and I can stop in the air.
      ambulance|=الإسعاف|🚑|I take sick people to hospital quickly.
      motorbike|دراجة نارية|🏍️|I have two wheels and an engine.
      van|=الفان|🚐|I am bigger than a car and smaller than a bus.
      bike|دراجة|🚲|Ride me and do not pollute the air.
      scooter|=السكوتر|🛴|Stand on me and push with one foot.
      traffic light|=إشارة المرور|🚦|Stop when I am red.
      road|طريق|🛣️|Cars drive on me.
      map|خريطة|🗺️|I show you where places are.
      suitcase|حقيبة سفر|🧳|Pack your clothes in me when you travel.`),
    S('safe', 'الأمان', 'What can we do?', 'room', `password|=كلمة السر|🔐|Never tell me to strangers online.
      phone|هاتف|📱|Turn me off at night before you sleep.
      computer|حاسوب|💻|I have a screen and a keyboard.
      lock|قفل|🔒|I keep a door closed.
      helmet|خوذة|⛑️|Wear me on your head when you ride a bike.
      medicine|دواء|💊|Take me only when the doctor says so.
      bandage|ضمادة|🩹|Put me on a small cut.
      soap|صابون|🧼|Wash your hands with me.
      toothbrush|فرشاة أسنان|🪥|Clean your teeth with me twice a day.
      heart|قلب|❤️|I beat all day and all night inside you.
      bone|عظمة|🦴|I am hard and I hold your body up.`),
    S('green', 'كوكبنا', 'We can fix it', 'grass', `bin|سلة مهملات|🗑️|Put your rubbish in me.
      box|صندوق|📥|Put things inside me to keep them tidy.
      newspaper|جريدة|📰|Read me for the news, then recycle me.
      bottle|زجاجة|🍾|Use me again instead of throwing me away.
      basket|سلة|🧺|Carry me to the market instead of a plastic bag.
      butterfly|فراشة|🦋|I was a caterpillar before.
      bird|طائر|🐦|I build a nest in a tree.
      worm|دودة|🪱|I make the soil healthy.
      snail|حلزون|🐌|I am very slow and I carry my shell.
      flood|فيضان|🌊|I happen when there is too much water.
      drop|قطرة|💧|I am a very small bit of water.
      bucket|دلو|🪣|I hold water when you clean.`),
    S('special', 'إحنا مميزين', 'What makes us special?', 'sand', `pyramid|هرم|🔺|Ancient Egyptians built me from stone.
      coin|عملة|🪙|I am round money.
      pot|إناء فخار|🏺|I am made of clay.
      necklace|قلادة|📿|Wear me around your neck.
      statue|تمثال|🗿|I am a person made of stone.
      paint|ألوان|🎨|Artists use me to make pictures.
      thread|خيط|🧵|I go through a needle.
      wool|صوف|🧶|I come from sheep and I keep you warm.
      flag|علم|🎌|Every country has its own one of me.
      crown|تاج|👑|Kings and queens wear me.
      diamond|ماسة|💎|I am a hard and shiny stone.`)
  ];
  // Two pictures that would fool a child are left out of the hunt and the crossword.
  const drop = { G1: [], G4: ['flag', 'swing', 'flood', 'tap'] }; for (const g of ['G1', 'G4']) for (const s of { G1, G4 }[g]) s.words = s.words.filter((w) => !drop[g].includes(w.id));
  const MANY = /^(scissors|friends|sweets|glasses|shoes|socks|trousers|gloves|grapes|vegetables)$/;
  const the = (w) => `the ${w.en === 'earth' ? 'Earth' : w.en}`; const are = (w) => MANY.test(w.en);
  window.WordBank = { G1, G4, ask: [(w) => `Where ${are(w) ? 'are' : 'is'} ${the(w)}?`, (w) => `Can you find ${the(w)}?`, (w) => `Touch ${the(w)}.`], ar: (w) => (w.ar[0] === '=' ? w.ar.slice(1) : / /.test(w.ar) ? w.ar : `ال${w.ar}`), cheers: ['Well done!', 'Great!', 'Good job!', 'Brilliant!', 'That is right!'], lines: ['Try again.', 'Listen again.', 'You found them all!', 'You finished the crossword!'] };
})();
