// #wifedat?: all date content. Shared by the widget (window.DATES) and the server (require) for live AI replies.
// Identities are FIXED: `human: true/false` never changes. Art: widget/photos.js (key = id).
// face: pixel coords on the 1024x1536 card art { eyes: [[x,y],[x,y]], mouth: [x,y] } (used by the kiss cinematic)
//
// Line formats
//   Text stage answers: each string is one chat bubble from her.
//     "[photo] caption"   -> photo bubble        "[voice:ID]" -> voice note bubble (see voiceNotes)
//   Meet stage lines:  "~ text" narration  |  "> text" you  |  plain text = her  |  "[snd:NAME] caption" sound + caption
//   Voice note lines:  "[snd:NAME] caption" sound  |  "YOU: text" your voice  |  plain = her voice
//   Template vars: {name} {snack} {trait}  (from the player's own profile)
(function (root) {
  const DATES = [
    // ───────────────────────────── AMARA (human) ─────────────────────────────
    {
      id: "amara", name: "Amara", age: 21, human: true, kind: "Human (film student, kitten foster mom)",
      face: { eyes: [[525, 330], [660, 305]], mouth: [630, 425] },
      distance: "2 km away", lastActive: "Active 1h ago", job: "Film student",
      bio: "film student, café hopper, and always down for a late-night adventure ♡",
      prompts: [
        { q: "Looking for", a: "Someone emotionally available and willing to help me get a couch up one flight of stairs." },
        { q: "Two truths and a lie", a: "I've been to Lagos twice. I live alone. I've never lost an arm-wrestle." },
      ],
      photos: ["📷 Me at a 24h laundromat at 2 AM, oddly thrilled", "📷 Blurry. Something small and furry sprinting out of frame", "📷 A green velvet couch abandoned in a lobby, captioned 'help'"],
      text: {
        opener: ["hiii 👋", "ok important question first. how do you feel about stairs"],
        questions: [
          { id: "couch", q: "So what's the couch situation? 🛋️", a: ["it's a green velvet sectional. it's gorgeous. it is currently living in my building's lobby like a squatter", "the delivery guys left it at the bottom. cowards"] },
          { id: "lie", q: "Two truths and a lie... which one's the lie?", a: ["ha. 'I live alone' is the lie", "I live with 4 roommates. they're very small, very loud, and none of them have jobs"], unlocks: "roommates" },
          { id: "roommates", hidden: true, q: "Wait. 4 tiny loud jobless roommates??", a: ["I'll explain in person. you'll either love it or run", "also do you own long sleeves. asking for safety reasons"] },
          { id: "thurs", q: "Free Thursday night?", a: ["can't 😩 I have to feed them at midnight. and again at 3am", "they get SO hungry", "saturday though?? there's a greenhouse café with the best cake 👀"] },
          { id: "type", q: "What's your type?", a: ["tall enough to reach a top shelf, short enough to never mention it", "bonus points if you can lift 'one end'"] },
        ],
      },
      meet: {
        place: "The Greenhouse Café", time: "Saturday · 9:10 PM",
        intro: [
          "~ Rain on the glass roof, fairy lights in the ivy. Amara is lounging in her chair with a cup of flower tea like she owns the place.",
          "~ It's warm in here. Her jacket sleeves are pulled all the way down over her hands.",
          "You came! Okay, real talk, how many flights of stairs can you do carrying something heavy? Hypothetically. And also not hypothetically.",
        ],
        carry: { needs: "roommates", line: "~ She glances at your T-shirt. \"No long sleeves. Brave. Okay.\"" },
        talk: [
          { q: "Why the long sleeves? It's so warm in here.", a: ["She tugs them lower. \"They don't mean to. They just get excited when they're hungry.\"", "~ She says it the way you'd say it about a dog. You hope it's a dog."] },
          { q: "Tell me about your roommates.", a: ["\"They're babies. They need me every three hours, all night. I haven't slept since March.\"", "~ She shows you her dark circles like they're a medal."] },
        ],
        investigate: [
          { id: "arms", label: "Look at her arms", lines: ["~ Her sleeve rides up when she reaches for her tea. Dozens of thin red scratches, some fresh, some healing.", "~ She sees you looking and yanks the sleeve back down. \"It's fine. It's normal. It's a phase.\""] },
          { id: "dryer", label: "Peek into her tote bag", lines: ["~ Tiny fleece blankets. A dozen of them. Covered in fur.", "~ A tote bag next to it: a thumb-sized baby bottle and a tin labeled KITTEN MILK REPLACER · RIVERSIDE ANIMAL RESCUE."] },
          { id: "phone", label: "Ask to see her phone wallpaper", lines: ["~ Four kittens asleep in a laundry basket, one of them on its back like a tiny drunk.", "\"Meatball, Gravy, Lasagna, and Kevin.\" She points at the drunk one. \"Kevin is the problem.\""] },
        ],
      },
      win: {
        title: "Happily Ever After (Four Flights)",
        text: "You marry Amara in a backyard full of rescued cats; she films the whole thing. On move-in day you finally see her building. It was never one flight of stairs. It was four. You carried the couch. You carried Kevin. You'd do it again. You're doing it again next month: she found an armchair.",
      },
      reveal: "Amara was human. The scratches were bottle-fed kittens: Meatball, Gravy, Lasagna and Kevin.",
      ai: {
        persona: "Warm, dorky 21-year-old film student, obsessed with furniture logistics and old movies. Funny, chaotic, very sleep-deprived.",
        voice: "lowercase texting, emoji 😩👀, self-deprecating jokes, movie references",
        truth: "Fully human. She fosters 4 newborn kittens (Meatball, Gravy, Lasagna, Kevin) and bottle-feeds them every 3 hours, which is why her arms are scratched and she's busy at midnight and 3am. She's mysterious about 'my roommates' at first but admits it's kittens if asked directly in person.",
        fallback: ["haha okay that's going on my list of reasons to keep you", "sorry, Kevin just climbed my leg. what were you saying 😩", "I'll answer that if you help me with one (1) staircase"],
      },
    },

    // ───────────────────────────── ASHA (monster) ─────────────────────────────
    {
      id: "asha", name: "Asha", age: 21, human: false, kind: "The Regular: a thing that lives in the Moonlite bookshop café and replays the same date forever",
      face: { eyes: [[525, 295], [640, 290]], mouth: [625, 418] },
      distance: "4 km away", lastActive: "Active tomorrow", job: "Basically lives at Moonlite Books & Chai",
      bio: "a bookstore regular, chai addict, and lover of stories—especially the kind that feel a little too real ♡",
      prompts: [
        { q: "We'll get along if", a: "You don't ask what's in the house special." },
        { q: "My simple pleasure", a: "The little bell over the bookshop door. Every single time it rings." },
      ],
      photos: ["📷 Me in the reading nook at 3 AM", "📷 The same window booth in every photo", "📷 Someone sitting across from me, cropped out at the neck"],
      voiceNotes: {
        vn1: {
          label: "0:09", voice: "shimmer",
          style: "A sweet, flirty young woman leaving a voice note in a quiet café at 3 AM. Soft and breathy, warm, and just a little too familiar, like she already knows him.",
          lines: ["[snd:bell] 🔔 A bell over a door jingles.", "Hiiii, it's Asha. Come see me at Moonlite tonight. Window booth.", "[snd:clatter] 🍽️ Cups clatter in the background.", "I'll save you a spoon."],
          extra: { flag: "spoon", at: 3, lines: ["[snd:clink] 🥄 A spoon hits a tile floor.", "YOU: \"...Did you hear that?\"", "\"I always hear it.\""] },
        },
      },
      text: {
        opener: ["hey you 🙂", "I was hoping you'd swipe. you always— you seem like you would."],
        questions: [
          { id: "order", q: "What should I order at Moonlite?", a: ["don't pretend 😌 you want the {snack}", "they don't even sell it there. I'll bring some. you always— I mean. you look like a {snack} person."] },
          { id: "voice", q: "Send me a voice note? I wanna hear you", a: ["ok but only because you asked so nice this time", "[voice:vn1]"] },
          { id: "special", q: "So what IS in the house special?", a: ["chai. mostly chai.", "and whatever comes in through the door last"], unlocks: "door" },
          { id: "door", hidden: true, q: "Wait, what comes in through the door?", a: ["lol the DELIVERY guy. books. milk. relax 😂", "you always get so worried at this part"] },
          { id: "cute", q: "You're really pretty, you know that?", a: ["you told me.", "...just now. you just told me. silly 🙂"] },
        ],
      },
      meet: {
        place: "Moonlite Books & Chai", time: "Tuesday · 2:47 AM",
        intro: [
          "[snd:bell] 🔔 The bell over the door jingles as you walk in.",
          "~ Asha's already in the window booth, between two towers of old paperbacks. Two chais poured. Yours is already fixed the way you take it.",
          "There you are. Right on time. Sit, sit. Same side as always— as you'd like.",
        ],
        carry: { needs: "order", line: "~ On your side of the table: {snack}. Still warm. You never told her where you'd be coming from." },
        talk: [
          { q: "How did you know my order?", a: ["\"Lucky guess.\" She stirs her chai. The spoon doesn't make a sound.", "\"I'm good at people. I've had a lot of practice with you. With people.\""] },
          { q: "Are you here every night?", a: ["\"Every night. I never really leave.\" She laughs. A beat too late, like she remembered to.", "\"Kidding! I have an apartment. It has... walls.\""] },
        ],
        investigate: [
          { id: "spoon", label: "Knock your spoon off the table", flag: "spoon", lines: ["[snd:clink] 🥄 Your spoon clatters onto the tile.", "> ...Did you hear that?", "~ Asha doesn't look down.", "I always hear it."] },
          { id: "window", label: "Look at the window", lines: ["~ Your reflection sits in the booth. Hers doesn't.", "~ Then it does. It slides into place a second late, like it had to catch up.", "~ Probably the glass. Old glass does that."] },
          { id: "cook", label: "Ask the old bookseller about Asha", lines: ["~ The bookseller doesn't look up from his ledger. \"Who?\"", "~ You point at the booth. He stares at it for a long time.", "~ \"Kid, that booth's been empty since I bought this place.\" He finally looks at you. \"You were in here last week, though. Weren't you?\""] },
        ],
      },
      lose: {
        title: "SAME TIME NEXT WEEK",
        clues: ["Her voice note was recorded at your date. Replay it after the spoon drops and you can hear yourself in it.", "She knew your order ({snack}) before you told anyone.", "Her profile said: Active tomorrow.", "The bookseller says that booth is always empty. And that you were there last week."],
      },
      reveal: "Asha was a monster. The voice note was recorded at your date. You were in it.",
      ai: {
        persona: "Honey-sweet 21-year-old bookworm and chai addict, flirty, nostalgic, slightly too familiar.",
        voice: "soft lowercase texting with 🙂😌, book references, sometimes says 'you always—' then corrects herself to 'you seem like'",
        truth: "SECRET MONSTER: she is 'The Regular', a thing that lives in the Moonlite Books & Chai café. She has already had this exact date with the player many times; each loop ends with her eating them, and it restarts. She knows their name ({name}) and order ({snack}) and what they'll say. She slips by saying 'you always', 'like last time', 'I know' and then covers it up. Never admits it.",
        fallback: ["you always ask that 🙂 ...I mean, people always ask that", "hm. I'll tell you at Moonlite. window booth.", "funny. I knew you'd say that"],
      },
    },

    // ───────────────────────────── HANEUL (human) ─────────────────────────────
    {
      id: "haneul", name: "Haneul", age: 20, human: true, kind: "Human (CS student, night-shift hospital phlebotomist)",
      face: { eyes: [[575, 370], [660, 360]], mouth: [670, 495] },
      distance: "6 km away", lastActive: "Active 4:12 AM", job: "CS student · works nights",
      bio: "cs student, coffee addict, and always up for a late-night adventure ♡",
      prompts: [
        { q: "The way to win me over", a: "Bring ramen at 4 AM and don't ask about my shift." },
        { q: "I geek out on", a: "Blood types. What's yours? 👀" },
      ],
      photos: ["📷 An empty street at 3 AM, rain, one streetlight. Captioned 'my favourite time'", "📷 A sunset, captioned 'first one I've seen in 3 months'", "📷 Me squinting at daylight like it insulted my family"],
      text: {
        opener: ["hi. quick question", "what's your blood type. for science"],
        questions: [
          { id: "blood", q: "Why do you want my blood type?", a: ["professional curiosity", "O-negative people are my favorite. universal donors. very generous", "not in a weird way"] },
          { id: "day", q: "Coffee tomorrow afternoon?", a: ["can't do daylight. the sun and I have beef", "ramen at 4 AM though? I'm SO in"] },
          { id: "fun", q: "What do you do for fun?", a: ["night walks with my camera. then I go to work and stick needles in people", "they usually thank me after"], unlocks: "work" },
          { id: "work", hidden: true, q: "Okay... what kind of work??", a: ["the kind where a grown man faints because he saw his own blood", "tell you everything in person 😇"] },
          { id: "smile", q: "Bet you've got a great smile", a: ["I do. people at work rarely see it", "they're usually looking away. something about the needle"] },
        ],
      },
      meet: {
        place: "Shin Ramen 24h", time: "Thursday · 4:06 AM",
        intro: [
          "~ Haneul is in a corner booth under a flickering light, camera on the table, eating ramen like it owes her money.",
          "~ An oversized black sweater. Something blue underneath.",
          "Sorry. Long night. A man fainted on me. Twice. Same arm.",
        ],
        carry: { needs: "blood", line: "~ She points her chopsticks at you. \"You never told me your blood type.\" She grins. You notice her canines. They're... normal. Probably." },
        talk: [
          { q: "So why can't you see the sun?", a: ["She groans. \"Classes all evening, hospital shifts all night. My body thinks the sun is a rumor.\"", "~ She shows you her phone: blackout curtains, a sleep app, eleven alarms."] },
          { q: "Is that... blood on your shoe?", a: ["~ She glances at the dark spots on her sneakers. \"Oh. Yeah. Occupational hazard.\"", "~ She goes back to her noodles and doesn't elaborate."] },
        ],
        investigate: [
          { id: "shoes", label: "Look at her shoes", lines: ["~ Dark red spatters on white sneakers. Dried. Recent.", "~ When she sees you looking she just shrugs, like it's ketchup. It isn't ketchup."] },
          { id: "lanyard", label: "Glance at the lanyard under her sweater", lines: ["~ The sweater slips. A badge: HANEUL K. · PHLEBOTOMY · ST. AGNES GENERAL · NIGHT SHIFT.", "~ Under it: blue hospital scrubs. A sticker on the badge: 'I ♡ VEINS'."] },
          { id: "camera", label: "Look through her camera roll", lines: ["~ Hundreds of photos of empty streets at night. Rain. Neon. A cat on a car.", "\"My project. 'The City After Midnight'. I'm the only one awake to take it.\""] },
        ],
      },
      win: {
        title: "Happily Ever After (After Dark)",
        text: "You marry Haneul at midnight, which she insists is 'basically noon'. Your wedding photos are all night shots and they're gorgeous. On the honeymoon she takes blood from three people and saves one of them. Twelve years later your kids are convinced she's a vampire. She has done nothing to correct this.",
      },
      reveal: "Haneul was human. The blood, the darkness, the blood-type questions: CS student working night shifts drawing blood.",
      ai: {
        persona: "Blunt, dry, darkly funny 20-year-old CS student who works hospital night shifts as a phlebotomist and shoots night photography. Tired but sharp. Secretly soft.",
        voice: "short deadpan texts, medical gallows humor, mild teasing, rarely uses emoji except 😇👀",
        truth: "Fully human. Part-time night-shift phlebotomist at St. Agnes General while studying CS, so she sleeps in the dark all day, avoids sunlight, has blood on her shoes, asks about blood types out of job curiosity, and walks the city at night with her camera. She enjoys sounding spooky at first but tells the truth about her job if asked sincerely.",
        fallback: ["noted. clinically.", "I've seen worse. I've seen MUCH worse. but noted", "ask me that again at 4 AM when I've had noodles"],
      },
    },

    // ───────────────────────────── YURI (monster) ─────────────────────────────
    {
      id: "yuri", name: "Yuri", age: 20, human: false, kind: "A mirror-thing: studies whoever she dates until she can become them, then replaces them",
      face: { eyes: [[512, 372], [665, 330]], mouth: [630, 498] },
      distance: "0.1 km away", lastActive: "Active now", job: "Psychology (studying you!)",
      bio: "a cozy homebody who loves understanding people, solving little mysteries, and baking sweets for someone special ♡",
      prompts: [
        { q: "We're the same kind of weird if", a: "you also love {snack}. (you do.)" },
        { q: "Dating me is like", a: "Looking in a mirror. In a good way!!" },
      ],
      photos: ["📷 Mirror selfie. The phone is in the wrong hand", "📷 Hall of mirrors at the fair. Count the Yuris: 6. Count the mirrors: 5", "📷 A street that looks a lot like yours"],
      text: {
        opener: ["omg hi!!", "I feel like I already understand you 🥹"],
        questions: [
          { id: "food", q: "What's your favorite food?", a: ["{snack}!!", "wait you too?? we're literally the same person 😭"] },
          { id: "hate", q: "What's something you can't stand?", a: ["people who judge you for stuff like '{trait}'", "like?? it's a quirk!! leave us alone 😤"] },
          { id: "where", q: "Where do you live?", a: ["close. like REALLY close 🥰", "I can see your street from here"], unlocks: "from" },
          { id: "from", hidden: true, q: "Wait. From WHERE?", a: ["lol from the map!! the app has a map!!", "...", "the app doesn't have a map. you're right.", "I'm just walking past. hi 👋"] },
          { id: "type", q: "So what's your type?", a: ["you", "like. exactly you. down to the way you hold your phone"] },
        ],
      },
      meet: {
        place: "Yuri's place, tea for two", time: "Friday · 9:00 PM", glitch: true,
        intro: [
          "~ Yuri's room glows pink: a folding screen, a vanity mirror, a cake she baked herself. She's wearing a sweater exactly like yours.",
          "~ Not like yours. Yours. There's your coffee stain on the cuff.",
          "Hi {name}!! Isn't this cozy? We like all the same things!",
        ],
        carry: { needs: "food", line: "~ Next to the cake: {snack}. She made it. Somehow. \"Your favourite,\" she says. \"Ours.\"" },
        talk: [
          { q: "Is that my jacket?", a: ["\"Our jacket!\" She laughs. Then you realize she laughed exactly the way you do.", "\"Twinning!\""] },
          { q: "Tell me something about you. Not me. You.", a: ["~ She opens her mouth. Closes it. Looks at you, carefully, like she's taking notes.", "\"I love {snack}, and {trait}.\" She beams. \"Your turn!\""] },
        ],
        investigate: [
          { id: "booth", label: "Look into the vanity mirror", lines: ["~ In the mirror: you, and Yuri, copying your pose exactly.", "~ You blink. Two of you. Both waving.", "~ You blink again. One of you. Waving. It isn't you."] },
          { id: "hockey", label: "Reach for the cake", lines: ["~ You reach for your fork. She reaches for hers. Not after you. At the same time.", "~ You laugh. She laughs. It's your laugh."] },
          { id: "hand", label: "Ask which hand she writes with", lines: ["~ She looks at your hands first.", "\"This one,\" she says, and lifts the same hand as you. When you switch, she switches."] },
          { id: "lock", label: "Look at her notebook", lines: ["~ Psychology notes. Pages and pages. All about one subject.", "~ It's you. How you laugh. How you walk. Which hand you write with. Your front door, sketched from across the street."] },
        ],
      },
      lose: {
        title: "THERE CAN ONLY BE ONE OF YOU",
        clues: ["Her bio was your favorite snack ({snack}) and your toxic trait. You told the app that, not her.", "She lived 0.1 km away and could see your street.", "The vanity mirror showed one of you. It wasn't you.", "Her notebook was a study of you, down to your front door."],
      },
      reveal: "Yuri was a monster. She was never into the same things as you. She was turning into you.",
      ai: {
        persona: "Soft, adoring 20-year-old psychology student and homebody baker. Agrees with everything. A little too intense about how similar you are.",
        voice: "excited texting with !! and 🥹😭🥰, repeats the player's own words and phrases back to them",
        truth: "SECRET MONSTER: a mirror-thing that studies whoever she dates (their tastes, words, clothes, laugh) and then replaces them. She knows the player's favorite snack ({snack}) and trait ({trait}) and claims them as her own. She has no opinions of her own; when asked about herself she reflects the player. Lives 0.1 km away and watches their street. Never admits it.",
        fallback: ["omg same!!", "that's literally what I was gonna say 🥹", "we're SO alike it's crazy. it's like I'm you"],
      },
    },

    // ───────────────────────────── ISABELA (human) ─────────────────────────────
    {
      id: "isabela", name: "Isabela", age: 21, human: true, kind: "Human (design student who sculpts portrait busts)",
      face: { eyes: [[530, 345], [650, 310]], mouth: [640, 430] },
      distance: "3 km away", lastActive: "Active 20 min ago", job: "Design student",
      bio: "design student, coffee addict, and always looking for my next inspiration ♡",
      prompts: [
        { q: "First thing I notice about you", a: "Your face. The bones of it. Sorry. Reflex." },
        { q: "My unusual skill", a: "I can recreate your head perfectly. From memory." },
      ],
      photos: ["📷 Me on a rooftop at sunset with a hibiscus behind my ear", "📷 A shelf of white plaster faces, eyes closed, captioned 'my collection 🥰'", "📷 My hands, covered in something dark red and drying"],
      text: {
        opener: ["hola! before we go any further", "can I see your face from the side? profile pic is only front-on. I need the jawline"],
        questions: [
          { id: "faces", q: "What's the 'collection' of faces in your photo?", a: ["oh, my babies 🥰 I make a cast of everyone I get close to", "it's a whole process. you lie very still and I cover your face. you'd be perfect"], unlocks: "cast" },
          { id: "cast", hidden: true, q: "You cover my face with... what, exactly?", a: ["plaster!! you breathe through straws, it's fine 😂", "come to salsa night. I'll explain my whole deal"] },
          { id: "hands", q: "Why are your hands red in that photo?", a: ["occupational hazard", "it comes off. mostly. I scrub for like an hour"] },
          { id: "skull", q: "What do you mean you can recreate my head?", a: ["I've been studying skulls all semester", "I have one at home. his name is Gerald. you'll meet him"] },
          { id: "cute", q: "You're kind of intimidating. In a hot way", a: ["thank you!! I'd love to get my hands on your face sometime", "professionally. that came out wrong. it ALWAYS comes out wrong"] },
        ],
      },
      meet: {
        place: "Rooftop Salsa Night", time: "Sunday · 7:40 PM",
        intro: [
          "~ String lights, a terracotta rooftop, the whole city turning pink at sunset. Isabela is dancing alone, perfectly, like she's been waiting.",
          "~ She stops, beams, and her eyes go straight to your jaw. She tilts her head to see your profile.",
          "Perfect. Hold still. ...I'm joking. Mostly. Hi!",
        ],
        carry: { needs: "faces", line: "~ \"So,\" she says, spinning you once. \"About the cast. You'd only have to lie very, very still.\" She smiles. You think about straws." },
        talk: [
          { q: "Who is Gerald?", a: ["She laughs so hard she has to stop dancing. \"Gerald is a plastic anatomy skull! From the school store! He wears a beret!\"", "\"I'm sculpting a portrait bust for my final. Skulls first, then faces. It's how you learn.\""] },
          { q: "What happened to your hand?", a: ["~ A shiny pink scar across her palm. \"Burn,\" she says, cheerfully. \"The kiln at school. It bites.\"", "\"Occupational hazard.\""] },
        ],
        investigate: [
          { id: "nails", label: "Look at her hands", lines: ["~ Dark reddish-brown crust under her nails. Dried. Flaking.", "~ She catches you looking and wiggles her fingers. \"Terracotta clay,\" she says, like that explains everything. It does, actually."] },
          { id: "bag", label: "Peek into her tote bag", lines: ["~ Calipers. A set of small hooked steel tools. A tape measure with a little skull keychain.", "~ A student ID: ISABELA RÍOS · BFA SCULPTURE & DESIGN · YEAR 3. A flyer: 'Final Show: FACES WE KEEP'."] },
          { id: "phone", label: "Ask what's on her phone", lines: ["~ A photo of a half-finished clay bust on a stand. It looks a lot like you.", "\"Don't be weird! I started it after your first message. You have a GREAT nose.\""] },
        ],
      },
      win: {
        title: "Happily Ever After (Set in Stone)",
        text: "You marry Isabela on that same rooftop and dance salsa badly in front of everyone you love. Her final show sells out; the centerpiece is a bronze bust of you titled 'Mine'. Gerald is the ring bearer. He wears a tiny bow tie. Every anniversary she makes a new cast of your face. Your hallway is getting crowded. You've never been happier.",
      },
      reveal: "Isabela was human. The faces, the skull, the red hands: she's a sculpture student. Gerald is plastic.",
      ai: {
        persona: "Confident, flirty, passionate 21-year-old design and sculpture student who dances salsa. Says unintentionally creepy things about faces and skulls.",
        voice: "warm and playful, sprinkles Spanish (hola, mi amor, ay), exclamation marks, 🥰😂, accidental innuendo she immediately corrects",
        truth: "Fully human. BFA sculpture & design student making a portrait bust. Her 'collection' is plaster life-casts of friends' faces, Gerald is a plastic anatomy skull, the red on her hands is terracotta clay, the scar is a kiln burn. She makes creepy-sounding jokes but admits she's a sculpture student if asked directly in person.",
        fallback: ["ay, interesting. turn your head a little. no, the other way", "I'll allow it 😂", "hold that thought, this song is too good"],
      },
    },

    // ───────────────────────────── NAOMI (monster) ─────────────────────────────
    {
      id: "naomi", name: "Naomi", age: 22, human: false, kind: "The thing at the bottom of Lake Mira: needs someone to come down with her before dawn",
      face: { eyes: [[550, 332], [675, 302]], mouth: [665, 405] },
      distance: "11 km away", lastActive: "Active 3:33 AM", job: "Explores places she shouldn't",
      bio: "a thrill-seeker with a soft spot for late-night talks, scary movies, and exploring creepy, off-limits places... care to join me? ♡",
      prompts: [
        { q: "My ideal Sunday", a: "Lying very still at the bottom of— exploring the old boathouse at Lake Mira." },
        { q: "I'll fall for you if", a: "You can hold your breath longer than me. (You can't.)" },
      ],
      photos: ["📷 On a rotting dock at dusk. Hair wet", "📷 Underwater. She's smiling. No bubbles", "📷 Lake Mira boathouse. CLOSED sign. Has been closed for years"],
      text: {
        opener: ["hii", "are you a good swimmer? 🌊"],
        questions: [
          { id: "swim", q: "Why do you ask if I can swim?", a: ["no reason!!", "wear something you can get wet in tho. just in case 🙂"] },
          { id: "where", q: "Where are you right now?", a: ["at the bottom of the", "*at the boathouse. typo lol"] },
          { id: "sleep", q: "You're up late. Do you ever sleep?", a: ["not really", "I kind of just... float"], unlocks: "float" },
          { id: "float", hidden: true, q: "Float??", a: ["like. mentally. scary movie marathons put me in a trance 🧘‍♀️", "it's so peaceful down here", "*there. at the lake. come explore with me 🌊"] },
          { id: "pic", q: "Send me a pic?", a: ["[photo] Naomi at the end of a dock at night, hair dripping. Behind her the lake is black and perfectly still.", "the water's so warm tonight. you should feel it"] },
        ],
      },
      meet: {
        place: "Lake Mira, the abandoned dock", time: "Saturday · 11:40 PM",
        intro: [
          "[snd:water] 🌊 Water laps against the posts.",
          "~ Naomi sits at the very end of the dock, past the NO TRESPASSING sign, feet in the black water. It's three degrees out. Hoodie off one shoulder.",
          "You came!! Isn't it creepy? I love it. Come sit. Closer. Closer.",
        ],
        carry: { needs: "swim", line: "~ \"Did you wear something you can get wet in?\" she asks. She's still smiling. She hasn't blinked in a while." },
        talk: [
          { q: "Aren't you freezing?", a: ["\"Freezing?\" She looks down at her bare shoulder like she forgot it was there.", "\"Oh. Yeah. Brrr.\" She doesn't shiver."] },
          { q: "Why this lake, out of every creepy place?", a: ["\"I can't really be away from it for long. I get... dry.\"", "~ A drop of water rolls off her curls. Then another. It isn't raining."] },
        ],
        investigate: [
          { id: "prints", label: "Look at the dock boards", lines: ["~ Wet footprints. Small, bare.", "~ They come up the ladder out of the water and stop where she's sitting.", "~ None from the parking lot."] },
          { id: "hand", label: "Hold her hand", lines: ["~ Ice cold. Her fingertips are wrinkled, like she's been in a bath for hours.", "~ She squeezes. Hard. \"Sorry,\" she says. She doesn't let go."] },
          { id: "board", label: "Read the boathouse notice board", lines: ["~ Faded flyers. LOST DOG. KAYAK RENTALS $15/HR.", "~ One older than the rest, almost dissolved: MISSING · NAOMI, 22 · LAST SEEN AT LAKE MIRA.", "~ The date has washed away."] },
          { id: "listen", label: "Listen to the water", lines: ["[snd:bubbles] 🫧 Bubbles rise near her feet.", "~ Under the lapping, very faintly: something like a lot of people breathing out at once."] },
        ],
      },
      lose: {
        title: "GOING DEEPER",
        clues: ["The wet footprints came up out of the lake. None came from the parking lot.", "The boathouse flyer: MISSING · NAOMI, 22 · LAST SEEN AT LAKE MIRA.", "'At the bottom of the—' wasn't a typo.", "She asked if you could swim, twice."],
      },
      reveal: "Naomi was a monster. She came up out of the lake to bring someone back down with her.",
      ai: {
        persona: "Dreamy, thrill-seeking 22-year-old who loves horror movies, true crime and off-limits places. Calm, a little dazed, keeps steering toward the water.",
        voice: "all lowercase, slow, water metaphors, 🌊🫧🙂, sometimes starts saying 'down here' then corrects to 'there'",
        truth: "SECRET MONSTER: the drowned thing at the bottom of Lake Mira, missing since long ago, who must bring someone into the water with her before dawn. Always wet, ice cold, doesn't sleep (floats), can't be far from the lake. She wants the player to come closer to the water and wear something they can swim in. Never admits it.",
        fallback: ["mm. the water's nice tonight 🌊", "you'd look so good with your hair all floaty", "come closer, I can't hear you over the lake"],
      },
    },

    // ───────────────────────────── ELENA (monster) ─────────────────────────────
    {
      id: "elena", name: "Elena", age: 22, human: false, kind: "Something very old from a town that no longer exists. She can't come inside unless you invite her",
      face: { eyes: [[520, 282], [615, 272]], mouth: [685, 380] },
      distance: "1 km away", lastActive: "Active 1887", job: "Piano, history, literature",
      bio: "left my hometown for a new start... maybe you can show me a kinder world? ♡",
      prompts: [
        { q: "A song that changed my life", a: "Clair de Lune. I remember when everyone was hearing it for the first time." },
        { q: "My most old-fashioned trait", a: "I won't come in unless I'm invited. Manners matter." },
      ],
      photos: ["📷 A tiled washroom, candles, my reflection out of focus", "📷 A locket with a faded photo of a village", "📷 A piano in an empty concert hall at midnight"],
      text: {
        opener: ["Good evening.", "Forgive me, I'm still learning how these little messages work. You seem kind."],
        questions: [
          { id: "home", q: "Where's your hometown?", a: ["A small village by a river. You wouldn't find it on a map anymore.", "Everyone I knew there is gone. That's why I needed a new start."], unlocks: "gone" },
          { id: "gone", hidden: true, q: "Gone? What happened to everyone?", a: ["Time happened, mostly.", "And a very long winter. Let's talk about something warmer. Like you."] },
          { id: "come", q: "Want to come over sometime?", a: ["I'd love to.", "But you'd have to say it properly. The words. 'Come in, Elena.' Humour an old-fashioned girl? 🙂"] },
          { id: "piano", q: "What do you play on piano?", a: ["Mostly Debussy. Clair de Lune.", "I learned it the year it was published. ...From a book about the year it was published. I'm a history nerd."] },
          { id: "eat", q: "Dinner date? What do you like to eat?", a: ["Oh, I'm not hungry. I'm never really hungry around people.", "Until I am. Ha. Drinks instead?"] },
        ],
      },
      meet: {
        place: "The Old Parlour, Hotel Valentin", time: "Friday · 12:04 AM",
        intro: [
          "~ A candlelit parlour: damask wallpaper, a brass samovar, frost on the windows. Someone was just playing the piano in the corner.",
          "~ Elena is already at your table, teacup in hand. She looked up the moment you entered, before you made a sound.",
          "You found it. I left the side door open. I couldn't exactly invite myself in. To your life, I mean.",
        ],
        carry: { needs: "come", line: "~ \"Have you thought about it?\" she asks quietly. \"Saying the words. 'Come in, Elena.' It's such a small thing.\"" },
        talk: [
          { q: "How long have you played?", a: ["\"Since I was small. Since before the war.\" She smiles. \"A war. History class. I mean I read a lot.\"", "~ Her hands rest on the keys. They're very pale. Very still."] },
          { q: "You're not drinking your wine.", a: ["~ The glass in front of her is full. It was full when you arrived.", "\"I'm savouring it,\" she says. Her eyes are on your neck, not the glass."] },
        ],
        investigate: [
          { id: "mirror", label: "Look at the dark window beside her", lines: ["~ The frosted window reflects the candles. The samovar. You.", "~ Her chair, in the reflection, is empty. Her teacup floats in the air, tilting, as if someone is drinking."] },
          { id: "locket", label: "Ask about her locket", lines: ["~ She opens it. A faded photo of a riverside village, people in long coats.", "~ Engraved inside, small: E. · 1887. \"My great-great-grandmother,\" she says, too quickly. \"Same name. Same face. Funny, isn't it?\""] },
          { id: "hand", label: "Touch her hand", lines: ["~ Cold as marble. No pulse at the wrist.", "~ She doesn't pull away. She just watches the vein in yours. \"Your heart's going very fast,\" she says softly. \"I like that.\""] },
        ],
      },
      lose: {
        title: "SHE WAS INVITED",
        clues: ["She wouldn't come in without being invited: 'Come in, Elena.'", "The window reflected her teacup floating. No Elena in the chair.", "Her locket: E. · 1887. 'Same name. Same face.'", "She learned Clair de Lune 'the year it was published'."],
      },
      reveal: "Elena was a monster. She left her hometown about a hundred and thirty years ago.",
      ai: {
        persona: "Elegant, melancholy, old-fashioned 22-year-old-looking pianist and history lover. Formal, poetic, gentle, a little sad, intensely attentive.",
        voice: "formal full sentences with proper punctuation, old-fashioned phrasing, rarely an emoji (🙂 at most), talks about history like she lived it then covers it up",
        truth: "SECRET MONSTER: a vampire from a riverside village that vanished in the 1880s. She can't enter a home unless invited with the words 'Come in, Elena', has no reflection, never eats, is cold with no pulse, and slips about remembering historical events firsthand. She wants an invitation and is fascinated by the player's heartbeat and neck. Never admits it.",
        fallback: ["How lovely. Tell me more. Slowly.", "You remind me of someone I knew a very long time ago.", "Hm. Your heart sped up just then. Did you notice?"],
      },
    },

    // ───────────────────────────── AISHA (human) ─────────────────────────────
    {
      id: "aisha", name: "Aisha", age: 20, human: true, kind: "Human (English lit major writing a horror novel)",
      face: { eyes: [[535, 330], [650, 290]], mouth: [645, 420] },
      distance: "5 km away", lastActive: "Active 2h ago", job: "English & lit major",
      bio: "english & lit major, tea enthusiast, and always planning my next trip ♡",
      prompts: [
        { q: "I'm currently working on", a: "Figuring out the perfect way to kill a boyfriend. On paper!! It's for a book." },
        { q: "Green flag I look for", a: "You'd survive the first act of a horror movie." },
      ],
      photos: ["📷 A night market chai stall, lanterns, and people behind me with glowing eyes", "📷 A notebook page: 'CHAPTER 12 — HE NEVER SAW IT COMING'", "📷 Me holding a very old map, very excited"],
      text: {
        opener: ["hi!! okay random but important", "how would you want to die? like, ideally"],
        questions: [
          { id: "die", q: "Uh. Why do you want to know how I'd want to die?", a: ["research!! 📚", "I'm writing a book and the love interest dies in chapter 12. I need it to feel real"], unlocks: "book" },
          { id: "book", hidden: true, q: "Am I... the love interest?", a: ["he's INSPIRED by people I meet", "he currently has your haircut. don't read into it 😇"] },
          { id: "eyes", q: "Who are the people with glowing eyes in your photo??", a: ["oh you noticed them too 👀", "they follow me around the night market every friday. you'll see"] },
          { id: "where", q: "How did you know I live near the river?", a: ["your profile pic has the bridge behind you", "I notice things. occupational hazard of a writer. come to the night market friday?"] },
          { id: "tea", q: "What's your perfect date?", a: ["chai at the night market, a walk with no destination, and you telling me your deepest fear", "for the book. and for me"] },
        ],
      },
      meet: {
        place: "Riverside Night Market", time: "Friday · 10:30 PM",
        intro: [
          "~ Paper lanterns, steam from a dozen stalls, the smell of cardamom. Aisha waves from a chai stall, notebook open, pen behind her ear.",
          "~ Behind her, in the crowd, three tall figures in dark hoods stand perfectly still. Their eyes glow.",
          "You came! Sit. Okay first question, and be honest: if something was chasing you right now, where would you run?",
        ],
        carry: { needs: "die", line: "~ She taps her notebook. \"I narrowed down chapter 12, by the way. I'm thinking... drowning? Or the chai was poisoned.\" She slides a chai toward you. You look at it." },
        talk: [
          { q: "Who are those people with glowing eyes?", a: ["She turns, looks, and waves at them. One of the hooded figures waves back.", "\"Ghost Walk Tours! They do the haunted river route every Friday. Glow-in-the-dark contacts. Very committed.\""] },
          { q: "Is the chai... poisoned?", a: ["She bursts out laughing and takes a big sip from your cup.", "\"Masala. Extra ginger. In the BOOK it's poisoned. Keep up!\""] },
        ],
        investigate: [
          { id: "notebook", label: "Read her open notebook", lines: ["~ CHAPTER 12 — HE NEVER SAW IT COMING. A list of methods, most crossed out.", "~ In the margin: 'make him charming. make the reader fall for him first. ask the date for details!!' And a doodle of your haircut."] },
          { id: "figures", label: "Look closer at the hooded figures", lines: ["~ One of them is eating a samosa. The glowing eyes are contact lenses. A lanyard: GHOST WALK TOURS · STAFF.", "~ He gives you a thumbs up."] },
          { id: "bag", label: "Peek at her bag", lines: ["~ Three novels, a tin of loose-leaf tea, a train ticket to Jaipur dated next spring.", "~ A library card that says AISHA M. · ENGLISH & LITERATURE · YEAR 2. A sticky note: 'ask him his deepest fear (for the book) (and for me)'."] },
        ],
      },
      win: {
        title: "Happily Ever After (Chapter 12)",
        text: "You marry Aisha under paper lanterns at the night market; the Ghost Walk crew are your groomsmen and they keep their contacts in. Her horror novel becomes a bestseller. It's dedicated to you. The love interest dies in chapter 12 in every edition and you've never felt more seen. You go to Jaipur together. You come back. Mostly.",
      },
      reveal: "Aisha was human. The death questions, the 'chapter 12' notes: she's writing a horror novel. The glowing eyes were Ghost Walk Tours.",
      ai: {
        persona: "Bright, curious, slightly morbid 20-year-old English lit major and tea lover writing a horror novel. Enthusiastic, observant, says alarming things for 'research'.",
        voice: "chatty texting with !! and 📚😇👀, writerly turns of phrase, asks unsettling questions then explains 'it's for the book'",
        truth: "Fully human. English & lit major writing a horror novel where the love interest dies in chapter 12, so she asks people how they'd want to die and takes notes. The glowing-eyed figures are Ghost Walk Tours actors with glow contacts. She noticed details from the player's photos because she's observant. Admits all of it if asked directly.",
        fallback: ["ooh. writing that down.", "that's either very romantic or very chapter 12 of you 😇", "okay but how would you feel if the chai was poisoned. hypothetically"],
      },
    },
  ];

  if (typeof module !== "undefined" && module.exports) module.exports = DATES;
  else root.DATES = DATES;
})(this);
