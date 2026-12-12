/* =========================================================
   YORK ENGLISH — York Library (library.html)

   Short original stories and texts for every level, A1 to C2.
   - Tap an underlined word to see what it means.
   - "Listen" reads the text aloud with the browser's own voice.
   - A short quiz checks understanding. Scores are saved on this
     device only (localStorage "york-library-v1"). Nothing is sent anywhere.

   To add a story, add to STORIES below:
     { id: "short-id", title: "Title", level: 0–5 (A1, A2, B1, B2, C1, C2),
       type: "Story" | "Non-fiction" | "Opinion" | "Essay" | "Funny summary", blurb: "One line",
       from: "Author, year" (only for summaries of famous public-domain books),
       text: ["Paragraph one.", "Paragraph two."],
       words: { "word as it appears in the text": "simple meaning" },
       quiz: [{ q: "Question?", a: ["CORRECT ANSWER FIRST", "wrong", "wrong", "wrong"] }] }
   Answers are shuffled on screen, so always put the correct one first.
   Only use texts we wrote ourselves or have permission to use.
   ========================================================= */
(function () {
  const app = document.getElementById("lib-app");
  if (!app) return;

  const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
  const NAMES = ["Beginner", "Elementary", "Intermediate", "Upper intermediate", "Advanced", "Proficient"];
  const COLOURS = ["#0FA394", "#2F6FEB", "#7B5CFF", "#E59A00", "#E50920", "#071B3A"];

  const STORIES = [
    {
      id: "market-morning", title: "Market Morning", level: 0, type: "Story",
      blurb: "Thida and her grandmother go to a busy market on Saturday.",
      text: [
        "It is Saturday morning. Thida and her grandmother go to the market. The market is big and busy. There are many stalls. One stall sells fruit. Another stall sells fish.",
        "Grandmother wants mangoes. “How much are the mangoes?” she asks. “Two thousand kyat for one kilo,” says the man. Grandmother buys one kilo.",
        "Thida is hungry. She sees a stall with hot noodles. “Can I have some noodles, please?” she asks. Grandmother smiles and says yes.",
        "They sit on small blue chairs and eat. The noodles are hot and delicious. Thida is happy. She loves Saturday mornings."
      ],
      words: {
        busy: "full of people who are doing things",
        stalls: "small tables or shops in a market where people sell things",
        kilo: "a kilogram: 1,000 grams",
        hungry: "wanting to eat",
        delicious: "very good to eat"
      },
      quiz: [
        { q: "What day is it?", a: ["Saturday", "Sunday", "Monday", "Friday"] },
        { q: "What does Grandmother buy?", a: ["Mangoes", "Fish", "Noodles", "Bananas"] },
        { q: "How does Thida feel at the end?", a: ["Happy", "Sad", "Tired", "Angry"] }
      ]
    },
    {
      id: "umbrella-on-the-train", title: "The Umbrella on the Train", level: 1, type: "Story",
      blurb: "Daniel finds a green umbrella on the train and does the right thing.",
      text: [
        "Every morning, Daniel takes the train to work. It is usually crowded, so he stands near the door and listens to music.",
        "One rainy Tuesday, he noticed a green umbrella on an empty seat. Nobody was sitting near it. “Someone forgot it,” he thought. He picked it up and looked around, but everyone was busy with their phones.",
        "Daniel didn’t want to keep it. When he arrived at his station, he took the umbrella to the station office. A friendly officer wrote down the time and the train line. “People often lose umbrellas when it rains,” she laughed. “Thank you for bringing it.”",
        "That evening, it was raining hard again. Daniel walked out of his office and stopped. He had no umbrella! He was going to get very wet.",
        "Then his phone rang. It was the station office. “The owner of the green umbrella came to collect it,” said the officer. “She was so happy that she left a small gift for you.”",
        "The next morning, Daniel went to the office. The gift was a new umbrella. It was blue."
      ],
      words: {
        crowded: "full of people",
        noticed: "saw something for the first time",
        empty: "with nothing or nobody in it",
        officer: "a person who works for a company or the government, often in a uniform",
        owner: "the person something belongs to",
        collect: "to go and get something",
        gift: "a present"
      },
      quiz: [
        { q: "Where did Daniel find the umbrella?", a: ["On an empty seat on the train", "At the station office", "In his office", "In a shop"] },
        { q: "What did Daniel do with the umbrella?", a: ["He took it to the station office.", "He kept it.", "He gave it to a friend.", "He left it on the train."] },
        { q: "What was the gift?", a: ["A blue umbrella", "A green umbrella", "A new phone", "Some music"] }
      ]
    },
    {
      id: "learning-to-swim", title: "Learning to Swim at Thirty", level: 2, type: "Story",
      blurb: "A secret fear, a patient teacher, and a lesson for any learner.",
      text: [
        "For most of my life, I had a secret: I couldn’t swim. When my friends went to the beach, I always had an excuse. “I’ve just eaten,” I’d say, or “I’m not feeling well.” The truth was that deep water scared me.",
        "Last year, I turned thirty, and I decided that enough was enough. I found a swimming class for adults at a pool near my flat. On the first evening, I almost turned around and went home. But when I walked in, I saw seven other adults standing nervously in the shallow end. Some were older than me. I relaxed a little.",
        "Our teacher, Ms Lin, was patient and calm. For the first two lessons, we didn’t swim at all. We just practised breathing: putting our faces in the water and blowing bubbles. It felt silly, but it worked. Slowly, I stopped panicking when water got in my ears.",
        "By the fifth week, I could float on my back. By the eighth, I swam a whole length of the pool without stopping. When I reached the end, everyone clapped, and I was so proud that I nearly cried.",
        "I’m not a fast swimmer, and I probably never will be. But last month I went to the beach with my friends, and for the first time, I didn’t need an excuse. I went straight into the sea.",
        "If there’s something you’ve always been afraid to try, my advice is simple: find a good teacher, start small and be patient with yourself. It’s never too late."
      ],
      words: {
        excuse: "a reason you give for not doing something, often not the real one",
        nervously: "in a worried way",
        shallow: "not deep",
        patient: "able to wait calmly without getting angry",
        panicking: "suddenly feeling so afraid that you can’t think clearly",
        float: "to stay on top of water without sinking",
        length: "one trip from one end of a pool to the other",
        proud: "pleased about something you did"
      },
      quiz: [
        { q: "Why did the writer avoid going to the beach?", a: ["They were afraid of deep water.", "They didn’t have time.", "They didn’t like the sun.", "Their friends didn’t invite them."] },
        { q: "What did the class do in the first two lessons?", a: ["They practised breathing in the water.", "They swam lengths of the pool.", "They learned to float.", "They swam in the sea."] },
        { q: "What is the writer’s main advice?", a: ["Start small and be patient with yourself.", "Learn new things only when you are young.", "Practise every day for hours.", "Only try new things with friends."] }
      ]
    },
    {
      id: "cafe-with-no-wifi", title: "The Café With No Wi-Fi", level: 3, type: "Opinion",
      blurb: "Everyone said it would fail. Two years later, there’s a queue outside.",
      text: [
        "When a small café in the city centre put up a sign saying “No Wi-Fi: talk to each other”, many people assumed it would close within months. In a world where customers often choose a café because of its internet connection, the decision seemed almost reckless.",
        "Two years later, the café is still open, and at weekends there is often a queue outside. So what happened?",
        "According to the owner, the idea came from watching her customers. “I noticed that groups of friends would sit together for an hour without saying a word,” she explains. “Everyone was looking at a screen. It felt like a waiting room, not a café.”",
        "At first, some regulars complained and stopped coming. However, a different kind of customer gradually replaced them: people who wanted a break from their phones. Students began meeting there to study together, and a local book club now meets there every Thursday evening.",
        "Not everyone is convinced, of course. Critics argue that the policy is unfair to people who need to work remotely, and that a café should not tell adults how to spend their time. “It’s a nice idea for a weekend,” one office worker commented online, “but I can’t answer emails over a conversation.”",
        "The owner accepts this criticism. “We’re not trying to change the world,” she says. “There are plenty of places with Wi-Fi. We just wanted to offer an alternative.”",
        "Perhaps that is the real lesson. The café succeeded not by pleasing everyone, but by being clear about what it offered and who it was for. In a crowded market, being different can be more valuable than being popular."
      ],
      words: {
        assumed: "believed something was true without checking",
        reckless: "doing something risky without thinking about what might happen",
        regulars: "customers who come to the same place often",
        gradually: "slowly, over a period of time",
        convinced: "completely sure that something is true or right",
        critics: "people who say what they think is wrong with something",
        remotely: "from a place away from the office, using the internet",
        criticism: "comments about what is wrong with something",
        alternative: "a different choice"
      },
      quiz: [
        { q: "Why did the owner remove the Wi-Fi?", a: ["Customers were looking at screens instead of talking.", "The internet was too expensive.", "Students made too much noise.", "A book club asked her to."] },
        { q: "What do critics say about the policy?", a: ["It’s unfair to people who need to work remotely.", "The coffee is too expensive.", "The café is too small.", "The book club is too loud."] },
        { q: "What is the writer’s main point?", a: ["Being clearly different can be worth more than pleasing everyone.", "Every café should remove its Wi-Fi.", "Phones are bad for students.", "Cafés need book clubs to succeed."] }
      ]
    },
    {
      id: "why-we-forget", title: "Why We Forget (and How to Remember)", level: 4, type: "Non-fiction",
      blurb: "A 140-year-old experiment that can change the way you learn words.",
      text: [
        "In the 1880s, the German psychologist Hermann Ebbinghaus carried out an unusual experiment on himself. He memorised long lists of nonsense syllables, meaningless combinations such as “DAX” or “BOK”, and then tested how many he could recall after different periods of time. The results, which became known as the “forgetting curve”, were sobering: much of what he had learnt disappeared within the first day, and the decline continued, more slowly, over the following week.",
        "Ebbinghaus deliberately used meaningless material so that his existing knowledge would not interfere with the results. Real learning is rarely so bleak, because new information that connects to what we already know tends to stick far better. Nevertheless, the basic pattern he described has been confirmed many times: unless we revisit what we have learnt, much of it fades.",
        "The encouraging part of his research is what happened when he reviewed the lists. Each time he relearnt the material, it took less effort than before, and the memory lasted longer. This insight lies behind a technique now called spaced repetition: rather than studying something many times in one session, you review it at gradually increasing intervals, perhaps after a day, then three days, then a week, then a month.",
        "Spaced repetition works hand in hand with another well-researched principle, known as retrieval practice. Simply rereading notes creates a comforting sense of familiarity, but it is a poor guide to what you will actually remember. Trying to recall information from memory, by testing yourself, for example, is harder, yet that very difficulty appears to strengthen the memory.",
        "For language learners, the implications are clear. Cramming fifty new words the night before a test may get you through the test, but most of those words are likely to vanish within a fortnight. Reviewing ten words a day, and testing yourself on older words before they are completely forgotten, is slower at first but far more effective in the long run.",
        "Forgetting, in other words, is not a sign of failure. It is simply how memory works. The trick is to come back to what you have learnt just as it begins to slip away."
      ],
      words: {
        syllables: "parts of a word that each have one vowel sound, like “ba” and “na” in “banana”",
        recall: "to remember something",
        sobering: "making you feel serious, because the facts are not good",
        deliberately: "on purpose",
        interfere: "to affect something in a way that stops it working properly",
        bleak: "without much hope",
        intervals: "periods of time between two events",
        retrieval: "the act of getting information back, for example from your memory",
        familiarity: "the feeling that you know something well",
        cramming: "studying a lot in a very short time, usually just before an exam",
        fortnight: "two weeks"
      },
      quiz: [
        { q: "Why did Ebbinghaus use nonsense syllables?", a: ["So that his existing knowledge would not affect the results", "Because they were easier to remember", "To make the experiment more fun", "Because real words were too long"] },
        { q: "What does the text say about rereading notes?", a: ["It feels familiar but is a poor guide to what you’ll remember.", "It is the best way to learn.", "It works better than testing yourself.", "It should always be done at night."] },
        { q: "Which study plan does the writer recommend?", a: ["Ten words a day, and testing yourself on older words", "Fifty words the night before a test", "Rereading word lists once a month", "Learning only words that connect to each other"] }
      ]
    },
    {
      id: "lost-in-translation", title: "Lost in Translation?", level: 5, type: "Essay",
      blurb: "What really happens when words cross from one language to another.",
      text: [
        "Anyone who has tried to translate a joke knows the feeling: the words survive the journey, but the laughter does not. Translation is often imagined as a straightforward exchange, as if every word in one language had an exact twin in another, waiting patiently to be swapped in. In practice, translators spend much of their time negotiating between what a text says and what it means, and the two are rarely identical.",
        "Consider the humble problem of politeness. Burmese, like many languages, encodes respect through forms of address that reflect age, status and relationship. English largely does not. A translator rendering a conversation between a student and an elderly teacher must decide how to convey that deference without the grammatical tools that carried it in the original. Add too much and the English sounds stilted, even sarcastic; add too little and the relationship flattens into a casual familiarity that was never there.",
        "Idioms pose a subtler challenge. Translated word for word, they often become nonsense; replaced with a local equivalent, they may carry associations the author never intended. The translator is forced to choose between fidelity to the words and fidelity to the effect, knowing that something will be sacrificed either way.",
        "It is tempting to conclude that translation is therefore a kind of loss, an inevitably inferior copy of the original. Yet this view overlooks what translators add. A skilled translation does not merely transport meaning; it reconstructs it, finding new rhythms and images that allow a text to live in a different culture. Many readers first encountered the world’s great literature in translation, and for them, the translation was the work.",
        "Machine translation has made the mechanical side of this process remarkably fast, and for a menu or a train timetable, that is often all one needs. But where tone, humour or cultural nuance matter, the questions remain fundamentally human ones: Who is speaking? To whom? What do they want the listener to feel?",
        "For language learners, there is a lesson here too. Fluency is not the ability to swap words between languages, but the ability to think within each one. The moment you stop asking “How do I say this in English?” and start asking “What would an English speaker say here?”, you have taken a significant step: from translating to communicating."
      ],
      words: {
        negotiating: "finding a way between two different needs",
        encodes: "shows a meaning through a system of signs or forms",
        rendering: "changing something into another language or form",
        deference: "polite respect for someone older or more important",
        stilted: "too formal, so it doesn’t sound natural",
        idioms: "fixed phrases whose meaning is different from the meanings of the single words",
        fidelity: "being faithful and accurate",
        inevitably: "in a way that cannot be avoided",
        nuance: "a very small difference in meaning or feeling"
      },
      quiz: [
        { q: "Why is politeness hard to translate from Burmese into English?", a: ["Burmese shows respect through forms of address that English mostly lacks.", "English has many more polite words than Burmese.", "Burmese has no word for “teacher”.", "English speakers are less polite."] },
        { q: "What is the writer’s view of translation?", a: ["A good translation reconstructs meaning, not just loses it.", "It is always an inferior copy of the original.", "Machines will soon do it perfectly.", "Idioms should always be translated word for word."] },
        { q: "What advice does the writer give language learners?", a: ["Learn to think within English rather than translating.", "Use machine translation for everything.", "Learn as many idioms by heart as possible.", "Avoid telling jokes in a new language."] }
      ]
    },
    /* ---------- Funny summaries of world-famous classics (all public domain) ---------- */
    {
      id: "alice-in-wonderland", title: "Alice in Wonderland", level: 1, type: "Funny summary", from: "Lewis Carroll, 1865",
      blurb: "A girl, a rabbit with a watch, and the strangest tea party ever.",
      text: [
        "Alice is sitting by a river with her sister. She is very bored. Her sister is reading a book with no pictures and no conversations. Alice thinks this is a terrible kind of book. (We agree, Alice.)",
        "Then a white rabbit runs past. A rabbit is normal. But this rabbit is wearing a jacket, looking at a pocket watch and saying, “I’m late! I’m late!” That is not normal. Alice follows him down a very deep hole. She falls for so long that she has time to think about her cat.",
        "At the bottom, she finds a tiny door and a bottle that says DRINK ME. Alice drinks it (please don’t do this at home) and becomes very small. Then she eats a cake that says EAT ME and becomes very tall. Then she cries so much that she nearly swims in her own tears. It is a busy morning.",
        "Wonderland is full of strange characters. A rude caterpillar sits on a mushroom and asks, “Who are you?” A cat smiles and disappears, but its smile stays. At a crazy tea party, the Hatter and the March Hare ask riddles with no answers. For them, it is always six o’clock, so it is always time for tea. Honestly, this part sounds great.",
        "Last, Alice meets the Queen of Hearts. The Queen plays croquet with flamingos and hedgehogs, and she shouts “Off with their heads!” about once a minute. At a silly trial about some stolen tarts, Alice grows big again and stops being polite. “You’re nothing but a pack of cards!” she says. Then she wakes up by the river. It was all a dream. What a dream."
      ],
      words: {
        bored: "tired and unhappy because nothing interesting is happening",
        "pocket watch": "a small clock you carry in your pocket",
        tiny: "very, very small",
        rude: "not polite",
        disappears: "goes away so you can’t see it",
        riddles: "funny or difficult questions that are like puzzles",
        croquet: "a garden game where you hit balls through small hoops",
        trial: "a meeting in a court to decide if someone did something wrong",
        polite: "speaking and acting in a kind, respectful way"
      },
      quiz: [
        { q: "What does the white rabbit say?", a: ["“I’m late! I’m late!”", "“Follow me!”", "“Off with their heads!”", "“Who are you?”"] },
        { q: "What happens when Alice drinks from the bottle?", a: ["She becomes very small.", "She becomes very tall.", "She falls asleep.", "She starts to cry."] },
        { q: "How does the story end?", a: ["Alice wakes up. It was a dream.", "Alice becomes the Queen.", "The rabbit takes her home.", "Alice stays in Wonderland."] }
      ]
    },
    {
      id: "around-the-world", title: "Around the World in Eighty Days", level: 2, type: "Funny summary", from: "Jules Verne, 1872",
      blurb: "A very punctual gentleman, a huge bet, and an elephant. No planes allowed.",
      text: [
        "Phileas Fogg is the most organised man in London. He gets up at exactly the same time every day and eats at exactly the same time. He once sacked a servant because his shaving water was two degrees too cold. If Fogg were a phone, he would never need an update.",
        "One evening at his club, Fogg makes a bet: he can travel around the whole world in eighty days. The year is 1872, and there are no planes. His friends laugh. Fogg calmly bets £20,000, half of everything he owns, and leaves that same evening with his new French servant, Passepartout, who was really hoping for a quiet job.",
        "Things go wrong immediately. A detective called Fix decides that Fogg is a bank robber and follows him around the planet, trying to arrest him. In India, the railway line simply stops in the middle of the jungle, so Fogg buys an elephant. Of course he does. Along the way, he rescues a young woman named Aouda from great danger, and she joins the trip.",
        "They cross oceans on steamships, survive an attack on their train in America, and race across the snowy plains on a sledge with a sail. Fogg never panics. Passepartout panics enough for both of them.",
        "Finally they reach England, and Fix arrests Fogg. By the time the mistake is sorted out, Fogg arrives in London five minutes too late. He has lost the bet and almost all his money. Cue the sad music.",
        "But wait! Because they travelled east, towards the sunrise, they gained a whole day without noticing. It is actually one day earlier. Fogg rushes to his club and walks in just in time. He wins the bet, marries Aouda, and says the trip was worth it, not for the money, but because he found love. Passepartout, we hope, finally gets some sleep."
      ],
      words: {
        organised: "good at planning things and doing them in order",
        sacked: "told someone they can’t work for you any more",
        bet: "an agreement to win or lose money if something happens",
        immediately: "right now, at once",
        arrest: "when the police take someone because of a crime",
        rescues: "saves someone from danger",
        sledge: "a vehicle that slides over snow",
        panics: "suddenly feels so afraid that they can’t think clearly",
        "sorted out": "fixed; made right",
        gained: "got something extra"
      },
      quiz: [
        { q: "Why does Fogg travel around the world?", a: ["To win a bet with his friends at his club", "To escape from the police", "To find a wife", "To deliver an important letter"] },
        { q: "Why does Detective Fix follow Fogg?", a: ["He thinks Fogg is a bank robber.", "He wants to join the trip.", "Fogg owes him money.", "He is Fogg’s servant."] },
        { q: "How does Fogg win in the end?", a: ["Travelling east, they gained a day without noticing.", "The club clock was broken.", "His friends changed the rules.", "He took a plane for the last part."] }
      ]
    },
    {
      id: "romeo-and-juliet", title: "Romeo and Juliet", level: 2, type: "Funny summary", from: "William Shakespeare, about 1595",
      blurb: "Two teenagers, two angry families, and a message that never arrives.",
      text: [
        "In the Italian city of Verona, two rich families, the Montagues and the Capulets, hate each other. Nobody remembers why. They just do. Even their servants fight in the street. It is like a family group chat that has gone very, very wrong.",
        "Romeo, a Montague teenager, is heartbroken about a girl called Rosaline. To cheer himself up, he sneaks into a Capulet party. There he sees Juliet, a Capulet, and forgets Rosaline in about four seconds. Juliet falls for him too. Later that night, she stands on her balcony and wonders aloud why he has to be a Montague. Romeo is hiding in the garden below and hears everything. Classic Romeo.",
        "The next day (yes, the very next day), they get married in secret, with help from a kind friar called Friar Laurence. But that afternoon, Juliet’s hot-headed cousin Tybalt kills Romeo’s best friend, Mercutio, in a fight. Romeo is furious and kills Tybalt. As a punishment, he is banished from Verona.",
        "Meanwhile, Juliet’s parents, who have no idea she is already married, announce that she will marry a man called Paris on Thursday. Friar Laurence has a plan. He gives Juliet a potion that will make her look dead for a while, and he sends Romeo a message explaining everything.",
        "The message never arrives. Romeo only hears that Juliet is dead. He rushes to her tomb, drinks poison and dies beside her. Moments later, Juliet wakes up, sees him and ends her own life too. Their shocked families finally make peace.",
        "It is one of the most famous love stories ever written, and also a warning: hating people for no reason hurts everyone, and important messages should always be delivered. If only they had phones."
      ],
      words: {
        heartbroken: "very sad because of love",
        sneaks: "goes somewhere quietly so nobody sees",
        balcony: "a small area outside an upstairs window or door",
        friar: "a man who belongs to a religious group and helps people",
        furious: "extremely angry",
        banished: "sent away from a place and not allowed to come back",
        potion: "a drink with special or magic effects",
        tomb: "a stone room where dead people are put"
      },
      quiz: [
        { q: "Why can’t Romeo and Juliet be together openly?", a: ["Their families hate each other.", "Juliet is already married to Paris.", "Romeo lives in another country.", "Juliet’s father is the prince."] },
        { q: "What is Friar Laurence’s plan?", a: ["A potion to make Juliet look dead, and a message to Romeo", "To marry Juliet to Paris quickly", "To send Romeo to fight Tybalt", "To tell both families everything"] },
        { q: "What goes wrong?", a: ["The message never reaches Romeo.", "Paris finds the potion.", "Juliet forgets the plan.", "Romeo arrives at the party too late."] }
      ]
    },
    {
      id: "frankenstein", title: "Frankenstein", level: 3, type: "Funny summary", from: "Mary Shelley, 1818",
      blurb: "A scientist makes a creature, then runs away. Parenting fail of the century.",
      text: [
        "First, an important fact that will make you sound clever at parties: Frankenstein is not the monster. Frankenstein is the scientist. The monster doesn’t even get a name, which, honestly, is part of his problem.",
        "Victor Frankenstein is a brilliant young student who becomes obsessed with discovering the secret of life. After two years of working alone, skipping meals and ignoring his family’s letters (we’ve all been there), he builds a creature from parts of dead bodies and brings it to life. Success! Then he takes one look at it, panics and runs away. Not a great start as a parent.",
        "The creature, left completely alone, turns out to be surprisingly intelligent. Hiding in a shed next to a family’s cottage, he secretly watches them and teaches himself to speak and read, working his way through classic books. He is gentle and wants friends. But every human who sees him screams, attacks him or runs away. Rejection after rejection slowly turns his kindness into rage.",
        "Eventually he finds Victor and makes a fairly reasonable request: build me a companion, and I will disappear forever. Victor agrees, starts the work, then changes his mind and destroys it. Big mistake. The creature takes terrible revenge on the people Victor loves most, and the two of them end up chasing each other across Europe and into the frozen Arctic.",
        "The whole story is told to a ship’s captain who finds Victor, exhausted, on the ice. Victor dies on the ship, and the creature, full of sorrow, disappears into the darkness. Two hundred years later, the questions still feel modern: if you create something, are you responsible for it? And what happens to anyone who is treated like a monster for long enough?"
      ],
      words: {
        brilliant: "extremely clever",
        obsessed: "thinking about one thing all the time",
        ignoring: "not paying attention to something on purpose",
        intelligent: "able to learn and understand things quickly",
        rejection: "when people refuse to accept or love you",
        rage: "very strong anger",
        reasonable: "fair and sensible",
        companion: "someone who spends time with you; a friend or partner",
        revenge: "hurting someone because they hurt you",
        exhausted: "extremely tired",
        sorrow: "deep sadness"
      },
      quiz: [
        { q: "Who is Frankenstein?", a: ["The scientist who makes the creature", "The creature", "The ship’s captain", "Victor’s best friend"] },
        { q: "How does the creature learn to speak and read?", a: ["By secretly watching a family and teaching himself", "Victor teaches him.", "He goes to school.", "The ship’s captain teaches him."] },
        { q: "Why does the creature take revenge?", a: ["Victor destroys the companion he promised to build.", "Victor steals his books.", "The captain attacks him.", "He wants Victor’s money."] }
      ]
    },
    {
      id: "pride-and-prejudice", title: "Pride and Prejudice", level: 4, type: "Funny summary", from: "Jane Austen, 1813",
      blurb: "Five sisters, one very rude rich man, and the most famous change of heart in fiction.",
      text: [
        "Mrs Bennet has five daughters, no sons and one mission in life: marry the girls off, preferably to someone rich, preferably by Tuesday. Her urgency isn’t entirely silly. When Mr Bennet dies, the family home will pass to a male cousin, leaving the girls with very little. Mr Bennet, meanwhile, copes with the chaos by hiding in his library and making sarcastic remarks.",
        "Then two wealthy young men arrive in the neighbourhood. Charming Mr Bingley falls for the eldest daughter, the lovely Jane, almost at once. His friend Mr Darcy, who is even richer, spends the evening looking down his nose at everyone and announces, within earshot of the second daughter, Elizabeth, that she isn’t pretty enough to dance with. Elizabeth, who is clever and quick-witted, decides to dislike him forever. She makes excellent progress.",
        "Things get complicated. A charming soldier, Mr Wickham, tells Elizabeth a sad story about how Darcy cheated him, and she believes every word. The family’s pompous cousin, Mr Collins, proposes to Elizabeth in a speech so long and self-satisfied that saying no is almost a public service. Then Darcy himself proposes, while explaining in detail how much he is lowering himself by loving her. She turns him down, brilliantly.",
        "Stung, Darcy writes her a letter that changes everything. Wickham, it turns out, was the liar all along. Elizabeth realises, to her horror, that her famous judgement was built on prejudice and wounded pride. When she later visits Pemberley, Darcy’s magnificent estate, she meets a kinder, gentler version of the man, and starts to wonder.",
        "Disaster strikes when Elizabeth’s youngest sister, Lydia, runs off with Wickham, threatening to ruin the whole family’s reputation. Darcy quietly tracks them down, pays Wickham’s debts and makes him marry her, without wanting any credit. When Elizabeth discovers what he has done, her feelings are completely transformed.",
        "After one last attempt by Darcy’s terrifying aunt, Lady Catherine, to keep them apart, Darcy proposes again, far more humbly, and this time Elizabeth says yes. Jane marries Bingley, Mrs Bennet is ecstatic, and readers have been arguing about Mr Darcy ever since. The moral: first impressions can be badly wrong, and so can you."
      ],
      words: {
        urgency: "the feeling that something must be done quickly",
        sarcastic: "saying the opposite of what you mean, to be funny or unkind",
        wealthy: "rich",
        "within earshot": "close enough to hear",
        "quick-witted": "able to think and answer cleverly and quickly",
        pompous: "acting as if you are more important than you are",
        "self-satisfied": "too pleased with yourself",
        stung: "hurt and upset by what someone said",
        prejudice: "an unfair opinion formed before you know the facts",
        reputation: "what people generally think about someone",
        humbly: "without pride; modestly",
        ecstatic: "extremely happy"
      },
      quiz: [
        { q: "Why does Elizabeth dislike Darcy at first?", a: ["He says she isn’t pretty enough to dance with.", "He refuses to help Wickham.", "He wants to marry Jane.", "He is poor and rude."] },
        { q: "What changes Elizabeth’s mind about Darcy?", a: ["His letter, and later learning how he helped Lydia", "Mr Collins’s advice", "Lady Catherine’s visit", "Wickham’s sad story"] },
        { q: "What is the lesson, according to this summary?", a: ["First impressions can be badly wrong.", "Never marry for money.", "Rich people are always proud.", "Always do what your mother says."] }
      ]
    }
  ];

  const STORE = "york-library-v1";
  const load = () => { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; } };
  const data = load();
  data.done = data.done || {};
  data.size = Math.max(-1, Math.min(2, +data.size || 0));
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(data)); } catch (e) { /* private mode: progress just isn't kept */ } };

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const arrow = window.YORK_ARROW || "";
  const wordCount = (s) => s.text.join(" ").split(/\s+/).length;
  const mins = (s) => Math.max(1, Math.round(wordCount(s) / (s.level <= 1 ? 100 : 150)));
  const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const track = (name, params) => { if (typeof window.gtag === "function") window.gtag("event", name, params || {}); };
  let filter = "all";
  let closePop = () => {};
  document.addEventListener("click", (e) => { if (!e.target.closest(".lib-word") && !e.target.closest(".lib-pop")) closePop(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closePop(); });

  /* ---------- Read aloud (the browser's own voice) ---------- */
  const canSpeak = "speechSynthesis" in window && typeof window.SpeechSynthesisUtterance === "function";
  let speaking = false;
  function stopSpeech() {
    if (canSpeak) window.speechSynthesis.cancel();
    speaking = false;
    const b = app.querySelector("[data-listen]");
    if (b) { b.setAttribute("aria-pressed", "false"); b.textContent = "Listen"; }
  }
  function speak(s, btn) {
    if (!canSpeak) return;
    if (speaking) { stopSpeech(); return; }
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find((v) => /^en-GB/i.test(v.lang)) || voices.find((v) => /^en/i.test(v.lang));
    /* One sentence at a time: some browsers stop long texts part-way */
    const parts = [];
    s.text.forEach((p) => (p.match(/[^.!?]+[.!?]+[”’"')]*\s*|[^.!?]+$/g) || [p]).forEach((t) => { if (t.trim()) parts.push(t.trim()); }));
    window.speechSynthesis.cancel();
    parts.forEach((t, i) => {
      const u = new SpeechSynthesisUtterance(t);
      u.lang = "en-GB";
      u.rate = s.level <= 1 ? 0.85 : 0.95;
      if (voice) u.voice = voice;
      if (i === parts.length - 1) u.onend = () => { if (speaking) stopSpeech(); };
      window.speechSynthesis.speak(u);
    });
    speaking = true;
    btn.setAttribute("aria-pressed", "true");
    btn.textContent = "Stop";
    track("library_listen", { story: s.id });
  }
  window.addEventListener("pagehide", stopSpeech);

  /* ---------- The bookshelf ---------- */
  /* Each book gets its own warm, flat cover colour (no gradients). */
  const COVERS = ["#E07A3F", "#2E8B7A", "#3B6FB6", "#B8483E", "#7A5AA6", "#A8741A", "#D4577A", "#5E8C3A"];
  const HEIGHTS = [100, 91, 96, 88, 100, 93, 97, 90];
  const coverOf = (s) => COVERS[STORIES.indexOf(s) % COVERS.length];
  const callNo = (s) => String(STORIES.filter((x) => x.level === s.level).indexOf(s) + 1).padStart(2, "0");

  function book(s) {
    const d = data.done[s.id];
    const n = STORIES.indexOf(s);
    return `<div class="lib-slot">
        <a class="lib-book${d ? " is-read" : ""}" href="#${s.id}" style="--c:${coverOf(s)};--h:${HEIGHTS[n % HEIGHTS.length]}">
          <span class="lib-cover">
            <span class="lib-type">${esc(s.type)}</span>
            <span class="lib-name">${esc(s.title)}</span>
            <span class="lib-label" aria-hidden="true"><b>${LEVELS[s.level]}</b>${callNo(s)}</span>
            ${d ? '<span class="lib-ribbon" aria-hidden="true"></span>' : ""}
          </span>
          <span class="sr-only">. Level ${LEVELS[s.level]}, ${esc(s.type)}, ${mins(s)} minute read.${d ? ` Read, quiz ${d.score} of ${s.quiz.length}.` : ""}</span>
        </a>
        <span class="lib-cap" aria-hidden="true">${LEVELS[s.level]} · ${mins(s)} min${d ? " · ✓" : ""}</span>
      </div>`;
  }
  /* Fill the last shelf with empty space so every shelf is a full plank */
  function fillShelf() {
    const sh = app.querySelector(".lib-shelf");
    if (!sh) return;
    sh.querySelectorAll(".lib-slot.is-empty").forEach((x) => x.remove());
    const cols = getComputedStyle(sh).gridTemplateColumns.split(" ").filter(Boolean).length || 1;
    const n = sh.querySelectorAll(".lib-slot").length;
    const extra = (cols - (n % cols)) % cols;
    for (let k = 0; k < extra; k++) sh.insertAdjacentHTML("beforeend", '<div class="lib-slot is-empty" aria-hidden="true"></div>');
  }
  let resizeTimer;
  window.addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(fillShelf, 120); });

  function libraryCard() {
    const read = STORIES.filter((s) => data.done[s.id]);
    return `<section class="lib-card" aria-labelledby="lib-card-title">
        <div class="lib-card-head"><h3 id="lib-card-title">My library card</h3><span>${read.length} of ${STORIES.length} read</span></div>
        ${read.length
          ? `<ul class="lib-stamps">${read.map((s, k) => `<li style="--c:${coverOf(s)};--r:${[-8, 6, -3, 9, -6, 4][k % 6]}deg"><b>${LEVELS[s.level]}</b><span>${esc(s.title)}</span></li>`).join("")}</ul>`
          : `<p>Your card is empty. Read a book and answer its questions to get your first stamp.</p>`}
        <p class="lib-card-note">Kept on this device only.</p>
      </section>`;
  }

  function shelf() {
    stopSpeech();
    closePop = () => {};
    document.title = "York Library — YORK ENGLISH";
    const list = STORIES.filter((s) => filter === "all" || s.level === +filter).sort((a, b) => a.level - b.level);
    app.innerHTML = `
      <div class="lib-bar">
        <div class="lib-filter" role="group" aria-label="Show books for one level">
          <button type="button" data-f="all" aria-pressed="${filter === "all"}">All shelves</button>
          ${LEVELS.map((l, i) => `<button type="button" data-f="${i}" aria-pressed="${filter === String(i)}">${l}</button>`).join("")}
        </div>
        <p class="lib-count">Not sure of your level? <a href="level-test">Take the free level test</a>.</p>
      </div>
      <div class="lib-room">
        <div class="lib-case">
          <p class="lib-sign">${filter === "all" ? "All books · A1 to C2" : `${LEVELS[+filter]} · ${NAMES[+filter]}`}</p>
          <div class="lib-shelf">${list.map(book).join("")}</div>
        </div>
        ${libraryCard()}
      </div>`;
    app.querySelectorAll("[data-f]").forEach((b) => b.addEventListener("click", () => { filter = b.dataset.f; shelf(); }));
    fillShelf();
  }

  /* ---------- Reading a text ---------- */
  function reader(s) {
    stopSpeech();
    document.title = `${s.title} — York Library — YORK ENGLISH`;
    const keys = Object.keys(s.words);
    const used = new Set();
    const pattern = new RegExp("\\b(" + keys.slice().sort((a, b) => b.length - a.length).map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")\\b", "gi");
    const para = (t) => esc(t).replace(pattern, (m) => {
      const k = keys.find((x) => x.toLowerCase() === m.toLowerCase());
      if (!k || used.has(k)) return m;
      used.add(k);
      return `<button type="button" class="lib-word" data-w="${esc(k)}">${m}</button>`;
    });
    const i = STORIES.indexOf(s);
    const next = STORIES[(i + 1) % STORIES.length];
    app.innerHTML = `
      <article class="lib-reader" style="--c:${coverOf(s)};--lv:${COLOURS[s.level]}">
        <a class="lib-back" href="#">← Back to the shelves</a>
        <span class="lib-bookmark" aria-hidden="true"></span>
        <p class="lib-tag"><b>${LEVELS[s.level]}</b> ${NAMES[s.level]} · ${esc(s.type)} · ${mins(s)} min read</p>
        <h2 class="lib-title" tabindex="-1">${esc(s.title)}</h2>
        ${s.from ? `<p class="lib-from">Our own funny retelling of the classic by ${esc(s.from)}.</p>` : ""}
        <div class="lib-tools">
          ${canSpeak ? '<button type="button" class="lib-tool" data-listen aria-pressed="false">Listen</button>' : ""}
          <button type="button" class="lib-tool" data-size="-1" aria-label="Smaller text">A−</button>
          <button type="button" class="lib-tool" data-size="1" aria-label="Bigger text">A+</button>
          <span class="lib-hint">Tap an underlined word to see what it means.</span>
        </div>
        <div class="lib-text" data-size-now="${data.size}">${s.text.map((p) => `<p>${para(p)}</p>`).join("")}</div>
        <div class="lib-pop" role="status" aria-live="polite" hidden></div>

        <section class="lib-box" aria-labelledby="lib-words-title">
          <h3 id="lib-words-title">Words in this text</h3>
          <dl class="lib-gloss">${keys.map((k) => `<div><dt>${esc(k)}</dt><dd>${esc(s.words[k])}</dd></div>`).join("")}</dl>
        </section>

        <section class="lib-box lib-quiz" aria-labelledby="lib-quiz-title">
          <h3 id="lib-quiz-title">Check your understanding</h3>
          ${s.quiz.map((q, n) => `
            <fieldset class="lib-q" data-q="${n}">
              <legend>${n + 1}. ${esc(q.q)}</legend>
              <div class="lib-opts">${shuffle(q.a.map((a, j) => ({ a, ok: j === 0 }))).map((o) => `<button type="button" data-ok="${o.ok ? 1 : 0}">${esc(o.a)}</button>`).join("")}</div>
            </fieldset>`).join("")}
          <p class="lib-score" aria-live="polite"></p>
        </section>

        <div class="btn-row lib-next">
          <a class="btn btn--navy" href="#${next.id}">Next: ${esc(next.title)} ${arrow}</a>
          <a class="btn btn--ghost" href="#">Back to the shelves</a>
        </div>
      </article>`;

    const text = app.querySelector(".lib-text");
    const pop = app.querySelector(".lib-pop");
    const article = app.querySelector(".lib-reader");
    closePop = () => { pop.hidden = true; app.querySelectorAll(".lib-word.is-open").forEach((w) => w.classList.remove("is-open")); };
    text.addEventListener("click", (e) => {
      const w = e.target.closest(".lib-word");
      if (!w) return;
      const open = w.classList.contains("is-open");
      closePop();
      if (open) return;
      w.classList.add("is-open");
      pop.innerHTML = `<b>${esc(w.dataset.w)}</b> ${esc(s.words[w.dataset.w])}`;
      pop.hidden = false;
      const r = w.getBoundingClientRect(), a = article.getBoundingClientRect();
      const left = Math.max(0, Math.min(r.left - a.left, a.width - pop.offsetWidth));
      pop.style.left = left + "px";
      pop.style.top = (r.bottom - a.top + 8) + "px";
    });

    const listen = app.querySelector("[data-listen]");
    if (listen) listen.addEventListener("click", () => speak(s, listen));
    app.querySelectorAll("[data-size]").forEach((b) => b.addEventListener("click", () => {
      data.size = Math.max(-1, Math.min(2, data.size + +b.dataset.size));
      text.dataset.sizeNow = data.size;
      closePop();
      save();
    }));

    let answered = 0, right = 0;
    app.querySelectorAll(".lib-q").forEach((fs) => {
      fs.addEventListener("click", (e) => {
        const b = e.target.closest("button");
        if (!b || fs.classList.contains("is-done")) return;
        fs.classList.add("is-done");
        const ok = b.dataset.ok === "1";
        b.classList.add(ok ? "is-right" : "is-wrong");
        b.setAttribute("aria-label", `${b.textContent}: ${ok ? "correct" : "not quite"}`);
        if (!ok) { const c = fs.querySelector('[data-ok="1"]'); c.classList.add("is-right"); c.setAttribute("aria-label", `${c.textContent}: the right answer`); }
        fs.querySelectorAll("button").forEach((x) => { x.disabled = true; });
        answered++; if (ok) right++;
        if (answered === s.quiz.length) {
          const best = Math.max(right, (data.done[s.id] || {}).score || 0);
          data.done[s.id] = { score: best, at: Date.now() };
          save();
          track("library_quiz_complete", { story: s.id, level: LEVELS[s.level], score: right });
          app.querySelector(".lib-score").innerHTML = right === s.quiz.length
            ? `<b>${right} of ${s.quiz.length}. Excellent!</b> You understood the text well. Try the next one.`
            : `<b>${right} of ${s.quiz.length}.</b> Read the text again and look at the words you weren't sure about.`;
        }
      });
    });
  }

  /* ---------- Simple page router: library#story-id opens a text ---------- */
  function route(scroll) {
    const id = decodeURIComponent(location.hash.slice(1));
    const s = STORIES.find((x) => x.id === id);
    if (s) {
      reader(s);
      track("library_open", { story: s.id, level: LEVELS[s.level] });
      if (scroll) { app.scrollIntoView({ block: "start" }); const h = app.querySelector(".lib-title"); if (h) h.focus({ preventScroll: true }); }
      return true;
    }
    if (!id) { shelf(); if (scroll) app.scrollIntoView({ block: "start" }); return true; }
    return false; /* another link on the page (e.g. #main): leave the library as it is */
  }
  window.addEventListener("hashchange", () => route(true));
  if (!route(false)) shelf();
})();
