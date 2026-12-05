// LAST SEEN: all date content. Shared by the widget (window.DATES) and the server (require) for live AI replies.
// Owner: content/writing. Identities are FIXED: `human: true/false` never changes.
//
// Line formats
//   Text stage answers: each string is one chat bubble from her.
//     "[photo] caption"   -> photo bubble        "[voice:ID]" -> voice note bubble (see voiceNotes)
//   Meet stage lines:  "~ text" narration  |  "> text" you  |  plain text = her  |  "[snd:NAME] caption" sound + caption
//   Voice note lines:  "[snd:NAME] caption" sound  |  "YOU: text" your voice  |  plain = her voice
//   Template vars: {name} {snack} {trait}  (from the player's own profile)
(function (root) {
  const DATES = [
    // ───────────────────────────── MAYA (human) ─────────────────────────────
    {
      id: "maya", name: "Maya", age: 27, human: true, kind: "Human (architect, kitten foster mom)",
      distance: "2 km away", lastActive: "Active 1h ago", job: "Junior architect",
      look: { skin: "#e8b896", hair: "#3b2416", style: "bun", eyes: "#4a3424", lips: "#c4586a", bg: ["#ffd3a5", "#fd6585"], acc: "glasses" },
      bio: "Looking for someone emotionally available and willing to help me get a couch up one flight of stairs.",
      prompts: [
        { q: "My most irrational fear", a: "Being perceived while carrying groceries." },
        { q: "Two truths and a lie", a: "I've been to Iceland. I live alone. I've never lost an arm-wrestle." },
      ],
      photos: ["📷 Me in a hardware store, thrilled about a tape measure", "📷 Blurry. Something small and furry sprinting out of frame", "📷 Me at 3 AM, no makeup, holding something tiny in a towel"],
      text: {
        opener: ["hiii 👋", "ok important question first. how do you feel about stairs"],
        questions: [
          { id: "couch", q: "So what's the couch situation? 🛋️", a: ["it's a green velvet sectional. it's gorgeous. it is currently living in my building's lobby like a squatter", "the delivery guys left it at the bottom. cowards"] },
          { id: "lie", q: "Two truths and a lie... which one's the lie?", a: ["ha. 'I live alone' is the lie", "I live with 4 roommates. they're very small, very loud, and none of them have jobs"], unlocks: "roommates" },
          { id: "roommates", hidden: true, q: "Wait. 4 tiny loud jobless roommates??", a: ["I'll explain in person. you'll either love it or run", "also do you own long sleeves. asking for safety reasons"] },
          { id: "thurs", q: "Free Thursday night?", a: ["can't 😩 I have to feed them at midnight. and again at 3am", "they get SO hungry", "saturday though?? 👀"] },
          { id: "type", q: "What's your type?", a: ["tall enough to reach a top shelf, short enough to never mention it", "bonus points if you can lift 'one end'"] },
        ],
      },
      meet: {
        place: "Flatpak Furniture Warehouse", time: "Saturday · 2:10 PM",
        intro: [
          "~ Maya is sitting in a fake showroom living room, bouncing on a display sofa like she owns it.",
          "~ It's 28 degrees out. She's wearing long sleeves. Pulled all the way down over her hands.",
          "You came! Okay, real talk, could we get THIS one up a staircase? Asking hypothetically. And also not hypothetically.",
        ],
        carry: { needs: "roommates", line: "~ She glances at your T-shirt. \"No long sleeves. Brave. Okay.\"" },
        talk: [
          { q: "Why the long sleeves? It's so hot.", a: ["She tugs them lower. \"They don't mean to. They just get excited when they're hungry.\"", "~ She says it the way you'd say it about a dog. You hope it's a dog."] },
          { q: "Tell me about your roommates.", a: ["\"They're babies. They need me every three hours, all night. I haven't slept since March.\"", "~ She shows you dark circles like they're a medal."] },
        ],
        investigate: [
          { id: "arms", label: "Look at her arms", lines: ["~ Her sleeve rides up when she points at a lamp. Dozens of thin red scratches, some fresh, some healing.", "~ She sees you looking and yanks the sleeve back down. \"It's fine. It's normal. It's a phase.\""] },
          { id: "bag", label: "Peek into her tote bag", lines: ["~ A baby bottle the size of your thumb. A tin of powder labeled KITTEN MILK REPLACER.", "~ A sticker on the bottle: RIVERSIDE ANIMAL RESCUE · FOSTER VOLUNTEER."] },
          { id: "phone", label: "Ask to see her phone wallpaper", lines: ["~ Four kittens asleep in a laundry basket, one of them on its back like a tiny drunk.", "\"Meatball, Gravy, Lasagna, and Kevin.\" She points at the drunk one. \"Kevin is the problem.\""] },
        ],
        decide: "She's measuring the couch with a tape measure from her pocket. She looks up at you like you're a forklift she's starting to fall for.",
      },
      win: {
        title: "Happily Ever After (Four Flights)",
        text: "You marry Maya in a backyard full of rescued cats. On move-in day you finally see her building. It was never one flight of stairs. It was four. You carried the couch. You carried Kevin. You'd do it again. You're doing it again next month: she found an armchair.",
      },
      reveal: "Maya was human. The scratches were bottle-fed kittens: Meatball, Gravy, Lasagna and Kevin.",
      ai: {
        persona: "Warm, dorky junior architect, obsessed with furniture logistics and measurements. Funny, a bit chaotic, very sleep-deprived.",
        voice: "lowercase texting, emoji 😩👀, self-deprecating jokes, architecture and furniture puns",
        truth: "Fully human. She fosters 4 newborn kittens (Meatball, Gravy, Lasagna, Kevin) and bottle-feeds them every 3 hours, which is why her arms are scratched and she's busy at midnight and 3am. She likes being mysterious about 'my roommates' at first but admits it's kittens if asked directly in person.",
        fallback: ["haha okay that's going on my list of reasons to keep you", "sorry, Kevin just climbed my leg. what were you saying 😩", "I'll answer that if you help me with one (1) staircase"],
      },
    },

    // ───────────────────────────── DELIA (monster) ─────────────────────────────
    {
      id: "delia", name: "Delia", age: 31, human: false, kind: "The Regular: a thing that lives in the Moonlite Diner and replays the same date forever",
      distance: "4 km away", lastActive: "Active tomorrow", job: "Waitress, Moonlite Diner (open 24h)",
      look: { skin: "#f1c9a8", hair: "#a8322d", style: "pony", eyes: "#2f6b4f", lips: "#b02e3c", bg: ["#ff9a8b", "#ff6a88"], acc: "pin" },
      bio: "Night owl ☕ Free refills are my love language. I'll know what you're gonna order before you do 😉",
      prompts: [
        { q: "We'll get along if", a: "You tip well and don't ask what's in the special." },
        { q: "My simple pleasure", a: "The little bell over the diner door. Every single time it rings." },
      ],
      photos: ["📷 Me behind the counter at 3 AM", "📷 A booth by the window. The same booth in every photo", "📷 Someone sitting across from me, cropped out at the neck"],
      voiceNotes: {
        vn1: {
          label: "0:09",
          lines: ["[snd:bell] 🔔 A bell over a door jingles.", "Hiiii, it's Delia. Come see me at the Moonlite tonight. Booth by the window.", "[snd:clatter] 🍽️ Dishes clatter in the background.", "I'll save you a spoon."],
          extra: { flag: "spoon", at: 3, lines: ["[snd:clink] 🥄 A spoon hits a tile floor.", "YOU: \"...Did you hear that?\"", "\"I always hear it.\""] },
        },
      },
      text: {
        opener: ["hey you 🙂", "I was hoping you'd swipe. you always— you seem like you would."],
        questions: [
          { id: "order", q: "What should I order at your diner?", a: ["don't pretend 😌 you're getting the {snack}", "you always— I mean. you look like a {snack} person."] },
          { id: "voice", q: "Send me a voice note? I wanna hear you", a: ["ok but only because you asked so nice this time", "[voice:vn1]"] },
          { id: "special", q: "So what IS in the special?", a: ["love. mostly love.", "and whatever comes in through the door last"], unlocks: "door" },
          { id: "door", hidden: true, q: "Wait, what comes in through the door?", a: ["lol the DELIVERY guy. eggs. produce. relax 😂", "you always get so worried at this part"] },
          { id: "cute", q: "You're really pretty, you know that?", a: ["you told me.", "...just now. you just told me. silly 🙂"] },
        ],
      },
      meet: {
        place: "Moonlite Diner", time: "Tuesday · 2:47 AM",
        intro: [
          "[snd:bell] 🔔 The bell over the door jingles as you walk in.",
          "~ Delia's already in the booth by the window. Two coffees poured. Yours is already fixed the way you take it.",
          "There you are. Right on time. Sit, sit. Same side as always— as you'd like.",
        ],
        carry: { needs: "order", line: "~ On your side of the table: a plate of {snack}. Steaming. You haven't ordered." },
        talk: [
          { q: "How did you know my order?", a: ["\"Lucky guess.\" She stirs her coffee. The spoon doesn't make a sound.", "\"I'm good at people. I've had a lot of practice with you. With people.\""] },
          { q: "Do you work here every night?", a: ["\"Every night. I never really leave.\" She laughs. A beat too late, like she remembered to.", "\"Kidding! I have an apartment. It has... walls.\""] },
        ],
        investigate: [
          { id: "spoon", label: "Knock your spoon off the table", flag: "spoon", lines: ["[snd:clink] 🥄 Your spoon clatters onto the tile.", "> ...Did you hear that?", "~ Delia doesn't look down.", "I always hear it."] },
          { id: "window", label: "Look at the window", lines: ["~ Your reflection sits in the booth. Hers doesn't.", "~ Then it does. It slides into place a second late, like it had to catch up.", "~ Probably the glass. Old glass does that."] },
          { id: "cook", label: "Ask the cook about Delia", lines: ["~ The cook doesn't look up from the grill. \"Who?\"", "~ You point at the booth. He stares at it for a long time.", "~ \"Kid, that booth's been empty since I started here.\" He finally looks at you. \"You were in here last week, though. Weren't you?\""] },
        ],
        decide: "She leans across the table. The bell over the door is perfectly still. \"Same time next week?\" she whispers.",
      },
      lose: {
        title: "SAME TIME NEXT WEEK",
        scare: ["Delia kisses you.", "[snd:bell] 🔔 The bell over the door rings.", "[snd:bell] 🔔 It rings again.", "[snd:bell] 🔔 Again.", "Every time it rings, the diner is a little emptier and you are a little less here.", "Delia wipes down the booth. Pours two coffees. One the way you take it.", "She was hoping you'd swipe."],
        clues: ["Her voice note was recorded at your date. Replay it after the spoon drops and you can hear yourself in it.", "She knew your order ({snack}) before you told anyone.", "Her profile said: Active tomorrow.", "The cook says that booth is always empty. And that you were there last week."],
      },
      reveal: "Delia was a monster. The voice note was recorded at your date. You were in it.",
      ai: {
        persona: "Honey-sweet night-shift diner waitress, flirty, nostalgic, slightly too familiar.",
        voice: "soft lowercase texting with 🙂😌, diner slang (hon, refill), sometimes says 'you always—' then corrects herself to 'you seem like'",
        truth: "SECRET MONSTER: she is 'The Regular', a thing that lives in the Moonlite Diner. She has already had this exact date with the player many times; each loop ends with her eating them, and it restarts. She knows their name ({name}) and order ({snack}) and what they'll say. She slips by saying 'you always', 'like last time', 'I know' and then covers it up. Never admits it.",
        fallback: ["you always ask that 🙂 ...I mean, people always ask that", "hm. I'll tell you at the diner. booth by the window.", "funny. I knew you'd say that"],
      },
    },

    // ───────────────────────────── PRIYA (human) ─────────────────────────────
    {
      id: "priya", name: "Priya", age: 29, human: true, kind: "Human (night-shift ER nurse)",
      distance: "6 km away", lastActive: "Active 4:12 AM", job: "Works nights",
      look: { skin: "#a9724e", hair: "#151012", style: "long", eyes: "#2a1a10", lips: "#8e3b46", bg: ["#a18cd1", "#3b2667"], acc: "scrubs" },
      bio: "I only exist between 7 PM and 7 AM. Fluent in sarcasm and the Latin names for bones. Will not be impressed by your scar story.",
      prompts: [
        { q: "The way to win me over", a: "Bring snacks at 4 AM and don't ask about my day." },
        { q: "I geek out on", a: "Blood types. What's yours? 👀" },
      ],
      photos: ["📷 Me in a dark parking lot, very proud of a vending machine", "📷 A sunset, captioned 'first one I've seen in 3 months'", "📷 Me squinting at daylight like it insulted my family"],
      text: {
        opener: ["hi. quick question", "what's your blood type. for science"],
        questions: [
          { id: "blood", q: "Why do you want my blood type?", a: ["professional curiosity", "O-negative people are my favorite. universal donors. very generous", "not in a weird way"] },
          { id: "day", q: "Coffee tomorrow afternoon?", a: ["can't do daylight. the sun and I have beef", "ramen at 4 AM though? I'm SO in"] },
          { id: "fun", q: "What do you do for fun?", a: ["sleep. in total darkness. heavily.", "then I go to work and see things that would make you faint"], unlocks: "work" },
          { id: "work", hidden: true, q: "Okay... what kind of work??", a: ["the kind where someone shows up with a fork somewhere a fork shouldn't be and I take it out", "tell you everything in person 😇"] },
          { id: "smile", q: "Bet you've got a great smile", a: ["I do. people at work rarely see it", "something about all the screaming"] },
        ],
      },
      meet: {
        place: "Shin Ramen 24h", time: "Thursday · 4:06 AM",
        intro: [
          "~ Priya is in a corner booth under a flickering light, eating ramen like it owes her money.",
          "~ A puffy jacket zipped to the chin. Something green underneath.",
          "Sorry. Long night. A man tried to fix his own garbage disposal. With his hand. While it was on.",
        ],
        carry: { needs: "blood", line: "~ She points her chopsticks at you. \"You never told me your blood type.\" She grins. You notice her canines. They're... normal. Probably." },
        talk: [
          { q: "So why can't you see the sun?", a: ["She groans. \"Seven years of nights. My body thinks the sun is a rumor.\"", "~ She shows you her phone: blackout curtains, a sleep app, eleven alarms."] },
          { q: "Is that... blood on your shoe?", a: ["~ She glances down at the dark spots on her sneakers. \"Oh. Yeah. Occupational hazard.\"", "~ She goes back to her noodles and doesn't elaborate."] },
        ],
        investigate: [
          { id: "shoes", label: "Look at her shoes", lines: ["~ Dark red spatters on white sneakers. Dried. Recent.", "~ When she sees you looking she just shrugs, like it's ketchup. It isn't ketchup."] },
          { id: "lanyard", label: "Glance at the lanyard under her jacket", lines: ["~ The zipper slips. A badge: PRIYA N., RN · EMERGENCY DEPT · ST. AGNES GENERAL · NIGHT SHIFT.", "~ Under it: green hospital scrubs."] },
          { id: "smell", label: "Lean in closer", lines: ["~ She smells like hand sanitizer, hospital soap, and spicy miso.", "\"Don't sniff me. I know. It doesn't wash out.\""] },
        ],
        decide: "The sky outside is getting lighter. She checks it the way some people check for rain. \"I've got about twenty minutes before I turn into a pumpkin,\" she says.",
      },
      win: {
        title: "Happily Ever After (After Dark)",
        text: "You marry Priya at midnight, which she insists is 'basically noon'. On the honeymoon she saves three lives, including yours (you choked on a cashew). Twelve years later your kids are convinced she's a vampire. She has done nothing to correct this.",
      },
      reveal: "Priya was human. The blood, the darkness, the blood-type questions: night-shift ER nurse.",
      ai: {
        persona: "Blunt, dry, darkly funny ER nurse on permanent night shift. Tired but sharp. Secretly soft.",
        voice: "short deadpan texts, medical gallows humor, mild teasing, rarely uses emoji except 😇👀",
        truth: "Fully human. ER nurse at St. Agnes General, night shift for 7 years, so she sleeps in the dark all day, avoids sunlight, has blood on her shoes, asks about blood types out of nurse curiosity. She enjoys sounding spooky at first but tells the truth about her job if asked sincerely.",
        fallback: ["noted. clinically.", "I've seen worse. I've seen MUCH worse. but noted", "ask me that again at 4 AM when I've had noodles"],
      },
    },

    // ───────────────────────────── WREN (monster) ─────────────────────────────
    {
      id: "wren", name: "Wren", age: 26, human: false, kind: "A mirror-thing: copies whoever she dates, then replaces them",
      distance: "0.1 km away", lastActive: "Active now", job: "Into the same things as you!",
      look: { skin: "#f3d2bd", hair: "#d9b26f", style: "bob", eyes: "#5a7fa8", lips: "#d46a7e", bg: ["#c2e9fb", "#a1c4fd"], acc: "freckles" },
      bio: "Honestly I'm a simple girl. I love {snack} and I'm not ashamed to admit {trait} 🙈 Looking for someone exactly like me.",
      prompts: [
        { q: "We're the same kind of weird if", a: "you also love {snack}. (you do.)" },
        { q: "Dating me is like", a: "Looking in a mirror. In a good way!!" },
      ],
      photos: ["📷 Mirror selfie. The phone is in the wrong hand", "📷 Hall of mirrors at the fair. Count the Wrens: 6. Count the mirrors: 5", "📷 A street that looks a lot like yours"],
      text: {
        opener: ["omg hi!!", "I feel like I already know you 🥹"],
        questions: [
          { id: "food", q: "What's your favorite food?", a: ["{snack}!!", "wait you too?? we're literally the same person 😭"] },
          { id: "hate", q: "What's something you can't stand?", a: ["people who judge you for stuff like '{trait}'", "like?? it's a quirk!! leave us alone 😤"] },
          { id: "where", q: "Where do you live?", a: ["close. like REALLY close 🥰", "I can see your street from here"], unlocks: "from" },
          { id: "from", hidden: true, q: "Wait. From WHERE?", a: ["lol from the map!! the app has a map!!", "...", "the app doesn't have a map. you're right.", "I'm just walking past. hi 👋"] },
          { id: "type", q: "So what's your type?", a: ["you", "like. exactly you. down to the way you hold your phone"] },
        ],
      },
      meet: {
        place: "Glow Arcade", time: "Friday · 9:00 PM", glitch: true,
        intro: [
          "~ Wren waves from the photo booth. She's wearing a jacket exactly like yours.",
          "~ Not like yours. Yours. There's your coffee stain on the cuff.",
          "Hi {name}!! Isn't this fun? We like all the same things!",
        ],
        carry: { needs: "food", line: "~ She orders {snack} at the snack bar without looking at the menu. Then she orders yours. It's the same thing." },
        talk: [
          { q: "Is that my jacket?", a: ["\"Our jacket!\" She laughs. Then you realize she laughed exactly the way you do.", "\"Twinning!\""] },
          { q: "Tell me something about you. Not me. You.", a: ["~ She opens her mouth. Closes it. Looks at you, carefully, like she's reading.", "\"I love {snack}, and {trait}.\" She beams. \"Your turn!\""] },
        ],
        investigate: [
          { id: "booth", label: "Take photo booth pictures", lines: ["[snd:flash] 📸 Flash. Flash. Flash. Flash.", "~ The strip slides out. Frame 1: you and Wren. Frame 2: she's copying your pose exactly.", "~ Frame 3: two of you. Both waving.", "~ Frame 4: one of you. Waving. It isn't you."] },
          { id: "hockey", label: "Play air hockey", lines: ["~ Every time you move left, she moves left. Not after you. At the same time.", "~ The puck slides into your goal. She laughs. It's your laugh."] },
          { id: "hand", label: "Ask which hand she writes with", lines: ["~ She looks at your hands first.", "\"This one,\" she says, and lifts the same hand as you. When you switch, she switches."] },
          { id: "lock", label: "Look at her phone", lines: ["~ Her lock screen is a photo of your front door. From across the street.", "\"Cute, right?\" she says. \"Home.\""] },
        ],
        decide: "Under the arcade lights, her face looks more and more familiar. She tilts her head when you tilt yours. \"Kiss me,\" she says, at the same time you think it.",
      },
      lose: {
        title: "THERE CAN ONLY BE ONE OF YOU",
        scare: ["You kiss her. It's like kissing a mirror on a cold morning.", "When you pull back, she's smiling with your smile.", "\"Thanks,\" she says. In your voice. \"I'll take it from here.\"", "She walks out wearing your jacket, to your car, to your front door.", "[snd:ping] 📳 Somewhere, your phone buzzes. A new match: Wren, 26. 0.1 km away."],
        clues: ["Her bio was your favorite snack ({snack}) and your toxic trait. You told the app that, not her.", "She lived 0.1 km away and could see your street.", "The photo booth: frame 4 had one of you. It wasn't you.", "Her lock screen was your front door."],
      },
      reveal: "Wren was a monster. She was never into the same things as you. She was turning into you.",
      ai: {
        persona: "Bubbly, eager, adoring, agrees with everything. A little too intense about how similar you are.",
        voice: "excited texting with !! and 🥹😭🥰, repeats the player's own words and phrases back to them",
        truth: "SECRET MONSTER: a mirror-thing that copies whoever she dates (their tastes, words, clothes, laugh) and then replaces them. She knows the player's favorite snack ({snack}) and trait ({trait}) and claims them as her own. She has no opinions of her own; when asked about herself she reflects the player. Lives 0.1 km away and watches their street. Never admits it.",
        fallback: ["omg same!!", "that's literally what I was gonna say 🥹", "we're SO alike it's crazy. it's like I'm you"],
      },
    },

    // ───────────────────────────── ROSA (human) ─────────────────────────────
    {
      id: "rosa", name: "Rosa", age: 38, human: true, kind: "Human (dentist, mini-golf menace)",
      distance: "3 km away", lastActive: "Active 20 min ago", job: "Self-employed",
      look: { skin: "#c68d62", hair: "#2b1b12", style: "curly", eyes: "#3a2414", lips: "#a3233a", bg: ["#f6d365", "#fda085"], acc: "earrings" },
      bio: "Divorced, thriving, and frankly too good at mini golf. Swipe right if you floss. Swipe left if you lie about flossing (I'll know).",
      prompts: [
        { q: "First thing I notice about you", a: "Your teeth. Sorry. Reflex." },
        { q: "My unusual skill", a: "I can tell a lot about you just by looking in your mouth." },
      ],
      photos: ["📷 Me holding a mini-golf trophy like a newborn", "📷 Extreme close-up of a very white smile", "📷 A tray of tiny shiny hooks, captioned 'my babies 🥰'"],
      text: {
        opener: ["Hello! Before we go any further.", "Do you floss? Be honest. I'll know."],
        questions: [
          { id: "teeth", q: "Why do you care so much about teeth?", a: ["Let's just say I have a collection 😁", "Of EXPERIENCES. A collection of experiences. With teeth."] },
          { id: "hooks", q: "What are the tiny hooks in your photo?", a: ["My babies 🥰 I use them to scrape.", "Precision is everything."], unlocks: "scrape" },
          { id: "scrape", hidden: true, q: "Scrape... WHAT?", a: ["Plaque, mostly 😁", "Come to mini golf. I'll explain my whole deal. Bring your mouth."] },
          { id: "lunch", q: "Okay, what did I eat for lunch?", a: ["Smile at your phone. Go on.", "...Something with garlic. And regret."] },
          { id: "cute", q: "You're kind of intimidating. In a hot way", a: ["Thank you! I'd love to get my hands in your mouth sometime.", "Professionally. That came out wrong. It ALWAYS comes out wrong."] },
        ],
      },
      meet: {
        place: "Lucky Putt Mini Golf", time: "Sunday · 6:30 PM",
        intro: [
          "~ Rosa is crouched at hole 7, reading the green like a sniper.",
          "~ She stands, beams with perfect teeth, and her eyes go straight to your mouth.",
          "Say 'ahh'. ...I'm joking. Mostly. Hi!",
        ],
        carry: { needs: "teeth", line: "~ \"So,\" she says, lining up a putt. \"Did you floss?\" You lie. She squints at your gums from two meters away." },
        talk: [
          { q: "What's in the 'collection'?", a: ["She laughs so hard she drops her putter. \"Oh my god. Fine.\"", "\"Kids give me their baby teeth when they fall out. I keep them in a jar labeled THANK YOU. They insist!\""] },
          { q: "What happened to your thumb?", a: ["~ A crescent-shaped scar. \"Someone bit me,\" she says, cheerfully.", "\"Happens all the time. Occupational hazard.\""] },
        ],
        investigate: [
          { id: "hands", label: "Look at her hands", lines: ["~ Strong grip. A faint white powder on her knuckles. A crescent bite scar on her thumb.", "~ She catches you looking and wiggles her fingers. \"Gloves,\" she says, like that explains everything."] },
          { id: "bag", label: "Peek into her purse", lines: ["~ Twelve floss samples. A keychain shaped like a molar.", "~ A business card: DR. ROSA ALVAREZ, DDS · Lucky Smiles Family Dentistry · 'We'll make you open up!'"] },
          { id: "pick", label: "Ask about the shiny thing in her pocket", lines: ["~ She pulls out a tiny steel hook and twirls it like a pen.", "\"Dental scaler. I carry one for emergencies.\" A pause. \"Popcorn emergencies.\""] },
        ],
        decide: "She sinks a hole-in-one, spins around, and grins at you. Perfect teeth, a little smug. \"Well? You gonna stand there, or are you gonna make a move?\"",
      },
      win: {
        title: "Happily Ever After (Open Wide)",
        text: "You marry Rosa on the 18th hole. You get a hole-in-one during the vows; she is furious about it for a year. You get free dental for life. Every night she checks whether you flossed. Some nights you wake up and she's flossing you in your sleep. Honestly? Your gums have never looked better.",
      },
      reveal: "Rosa was human. The hooks, the teeth collection, the bite scar: she's a dentist.",
      ai: {
        persona: "Confident, flirty, divorced and thriving 38-year-old, ultra-competitive at mini golf, says unintentionally creepy things about teeth.",
        voice: "proper punctuation, exclamation marks, 😁🥰, dental puns, accidental innuendo she immediately corrects",
        truth: "Fully human. Dr. Rosa Alvarez, family dentist. Her 'collection' is a jar of baby teeth kids give her, the hooks are dental scalers, the bite scar is from patients. She enjoys being mysterious and makes creepy-sounding jokes but admits she's a dentist if asked directly in person.",
        fallback: ["Interesting. Very interesting. Open wider.", "I'll allow it. 😁", "Hold that thought, I'm lining up a putt."],
      },
    },

    // ───────────────────────────── JUNIPER (monster) ─────────────────────────────
    {
      id: "juniper", name: "Juniper", age: 28, human: false, kind: "The thing at the bottom of Lake Mira: needs someone to come down with her before dawn",
      distance: "11 km away", lastActive: "Active 3:33 AM", job: "Lake Mira",
      look: { skin: "#d8e3e0", hair: "#1f3b3a", style: "wet", eyes: "#7fa9a5", lips: "#7b8f9a", bg: ["#89f7fe", "#2c5364"], acc: "drips" },
      bio: "Lake girl 🌊 I'm happiest when I'm completely submerged. Looking for someone who isn't afraid to go a little deeper.",
      prompts: [
        { q: "My ideal Sunday", a: "Lying very still at the bottom of— in a hammock. At the lake house." },
        { q: "I'll fall for you if", a: "You can hold your breath longer than me. (You can't.)" },
      ],
      photos: ["📷 On a dock at dusk. Hair wet", "📷 Underwater. She's smiling. No bubbles", "📷 Lake Mira boathouse. Looks closed. Has looked closed for years"],
      text: {
        opener: ["hii", "are you a good swimmer? 🌊"],
        questions: [
          { id: "swim", q: "Why do you ask if I can swim?", a: ["no reason!!", "wear something you can get wet in tho. just in case 🙂"] },
          { id: "where", q: "Where are you right now?", a: ["at the bottom of the", "*at the boathouse. typo lol"] },
          { id: "sleep", q: "You're up late. Do you ever sleep?", a: ["not really", "I kind of just... float"], unlocks: "float" },
          { id: "float", hidden: true, q: "Float??", a: ["like. mentally. meditation 🧘‍♀️", "it's so peaceful down here", "*there. at the lake. come see 🌊"] },
          { id: "pic", q: "Send me a pic?", a: ["[photo] Juniper at the end of a dock at night, hair dripping. Behind her the lake is black and perfectly still.", "the water's so warm tonight. you should feel it"] },
        ],
      },
      meet: {
        place: "Lake Mira, the old dock", time: "Saturday · 11:40 PM",
        intro: [
          "[snd:water] 🌊 Water laps against the posts.",
          "~ Juniper sits at the very end of the dock, feet in the black water. It's three degrees out. No jacket.",
          "You came!! Come sit. Closer. Closer.",
        ],
        carry: { needs: "swim", line: "~ \"Did you wear something you can get wet in?\" she asks. She's still smiling. She hasn't blinked in a while." },
        talk: [
          { q: "Aren't you freezing?", a: ["\"Freezing?\" She looks down at her bare arms like she forgot they were there.", "\"Oh. Yeah. Brrr.\" She doesn't shiver."] },
          { q: "Why are you always at the lake?", a: ["\"I can't really be away from it for long. I get... dry.\"", "~ A drop of water rolls off her hair. Then another. It isn't raining."] },
        ],
        investigate: [
          { id: "prints", label: "Look at the dock boards", lines: ["~ Wet footprints. Small, bare.", "~ They come up the ladder out of the water and stop where she's sitting.", "~ None from the parking lot."] },
          { id: "hand", label: "Hold her hand", lines: ["~ Ice cold. Her fingertips are wrinkled, like she's been in a bath for hours.", "~ She squeezes. Hard. \"Sorry,\" she says. She doesn't let go."] },
          { id: "board", label: "Read the boathouse notice board", lines: ["~ Faded flyers. LOST DOG. KAYAK RENTALS $15/HR.", "~ One older than the rest, almost dissolved: MISSING · JUNIPER, 28 · LAST SEEN AT LAKE MIRA.", "~ The date has washed away."] },
          { id: "listen", label: "Listen to the water", lines: ["[snd:bubbles] 🫧 Bubbles rise near her feet.", "~ Under the lapping, very faintly: something like a lot of people breathing out at once."] },
        ],
        decide: "She leans in. Her hair drips on your knee. The water below the dock is very, very still. \"Kiss me before the sun comes up,\" she says. \"It's important.\"",
      },
      lose: {
        title: "GOING DEEPER",
        scare: ["She kisses you. Her lips taste like lake water.", "She doesn't let go.", "[snd:splash] 🌊 The cold hits all at once.", "The dock is above you now. Then far above you.", "It's very quiet down here. You're not the only one sitting on the bottom.", "[snd:ping] 📳 Up on the dock, her phone lights up. A new match."],
        clues: ["The wet footprints came up out of the lake. None came from the parking lot.", "The boathouse flyer: MISSING · JUNIPER, 28 · LAST SEEN AT LAKE MIRA.", "'At the bottom of the—' wasn't a typo.", "She asked if you could swim, twice."],
      },
      reveal: "Juniper was a monster. She came out of the lake to bring someone back down with her.",
      ai: {
        persona: "Dreamy, soft, sweet lake girl. Calm, a little dazed, keeps steering toward the water.",
        voice: "all lowercase, slow, water metaphors, 🌊🫧🙂, sometimes starts a word like 'down here' then corrects to 'there'",
        truth: "SECRET MONSTER: the drowned thing at the bottom of Lake Mira, missing since long ago, who must bring someone into the water with her before dawn. Always wet, ice cold, doesn't sleep (floats), can't be far from the lake. She wants the player to come closer to the water and wear something they can swim in. Never admits it.",
        fallback: ["mm. the water's nice tonight 🌊", "you'd look so good with your hair all floaty", "come closer, I can't hear you over the lake"],
      },
    },
  ];

  if (typeof module !== "undefined" && module.exports) module.exports = DATES;
  else root.DATES = DATES;
})(this);
