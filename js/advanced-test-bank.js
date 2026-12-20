/* =========================================================
   YORK ENGLISH — Advanced English test: questions (advanced-test.html)

   The test itself is in js/advanced-test.js. Everything students read,
   hear, write about or say is here, so teachers can add to it.

   Levels (l): 1 = A2, 2 = B1, 3 = B2, 4 = C1, 5 = C2.
   The test picks items close to the student's level as it goes, so keep
   at least one item per level in every list.

   - selectWords: real English words (with a level) and made-up words.
     Made-up words must NOT be real words (check them in a dictionary).
   - complete: short texts. The first sentence stays whole; in the rest,
     the test hides the second half of every second word (up to 10 gaps).
     Avoid numbers, names and hyphenated words in the part with gaps.
   - reading: a text with two gaps {1} {2} (first option is correct) and
     three questions (first answer is correct). Options are shuffled.
   - listenType: sentences read aloud by the browser's voice. Write
     numbers as words.
   - listening: talks and conversations. Lines starting "A:" / "B:" are
     read by two different voices when the device has them.
   - writeShort / writeEssay: writing prompts. k = words that show the
     answer is on topic.
   - readAloud / speak: speaking tasks.
   ========================================================= */
window.YORK_ADV_BANK = {
  selectWords: {
    real: [
      ["kitchen", 1], ["borrow", 1], ["weather", 1], ["journey", 1], ["honest", 1], ["careful", 1], ["invite", 1], ["empty", 1],
      ["advice", 2], ["attempt", 2], ["convince", 2], ["frequent", 2], ["gradually", 2], ["reliable", 2], ["temperature", 2], ["opinion", 2],
      ["reluctant", 3], ["consequence", 3], ["emerge", 3], ["fragile", 3], ["hesitate", 3], ["notion", 3], ["persuade", 3], ["thorough", 3], ["sustain", 3],
      ["meticulous", 4], ["ambiguous", 4], ["scrutiny", 4], ["inevitable", 4], ["resilient", 4], ["undermine", 4], ["plausible", 4], ["tentative", 4],
      ["ubiquitous", 5], ["obfuscate", 5], ["perfunctory", 5], ["recalcitrant", 5], ["ephemeral", 5], ["equivocal", 5], ["quixotic", 5], ["sanguine", 5], ["pernicious", 5]
    ],
    /* Made-up words. The level is how "real" they look: higher = easier to be fooled. */
    fake: [
      ["quorfle", 1], ["mabrick", 1], ["frundle", 1], ["hapstin", 1], ["wontary", 1], ["gleamish", 1],
      ["stellow", 2], ["plensive", 2], ["durtify", 2], ["brasting", 2], ["hendrous", 2], ["fravour", 2],
      ["conveshment", 3], ["sarrowful", 3], ["reluctive", 3], ["deliberize", 3], ["sombrify", 3], ["malcontrive", 3],
      ["credulate", 4], ["equivocant", 4], ["fallacitude", 4], ["vexacious", 4], ["ambivolent", 4], ["indispensive", 4], ["ostentive", 4],
      ["obstrepulous", 5], ["perspicatious", 5], ["intransigible", 5], ["sublimitous", 5], ["profligacious", 5], ["circumvolent", 5], ["languorate", 5]
    ]
  },

  complete: [
    { l: 1, t: "My grandmother lives in a small house near the sea. Every morning she walks to the market to buy fresh fish and vegetables. She always talks to the people there because she knows everyone in the town. In the afternoon she likes to sit in her garden and read a book with a cup of tea." },
    { l: 1, t: "Last weekend I went to the cinema with my best friend. We wanted to see a funny film, but all the tickets were sold. So we decided to go to a café instead. We ordered two big cakes and talked for hours about school, music and our plans for the summer." },
    { l: 2, t: "Many people find it difficult to wake up early. One simple way to change this habit is to go to bed at the same time every night. Your body slowly learns the new routine, and after a few weeks getting up becomes much easier. It also helps to keep your phone away from your bed, because the bright screen makes it harder to fall asleep." },
    { l: 2, t: "Our town opened a new public library last month. It is much bigger than the old one and has a quiet area for students. There is also a room where children can listen to stories every weekend. Many visitors say that the building is beautiful, but some people are unhappy because the car park is small and often full." },
    { l: 3, t: "Working from home has become common in many countries. Supporters argue that it saves time and money, since employees no longer need to travel to the office every day. However, critics point out that it can be lonely and that younger workers may miss the chance to learn from experienced colleagues. As a result, many companies now prefer a mixed arrangement." },
    { l: 3, t: "Scientists have long been interested in why some memories last for decades. Recent studies suggest that emotion plays an important role in this process. When we feel strongly about an event, the brain releases chemicals that help to store the experience more firmly. This may explain why people often remember exactly where they were during major news events." },
    { l: 4, t: "Urban planners increasingly recognise that green spaces are not merely decorative. Parks and leafy streets reduce air temperatures, absorb rainwater and provide valuable habitats for wildlife. Moreover, there is growing evidence that regular access to nature improves mental wellbeing. Nevertheless, in rapidly expanding cities, land is expensive, and developers frequently argue that housing must take priority over open space." },
    { l: 4, t: "The rise of online reviews has transformed the way consumers make decisions. Rather than relying on advertising, shoppers now compare the experiences of thousands of strangers before purchasing even inexpensive items. Yet this apparent transparency conceals a serious problem: a significant proportion of reviews are fabricated, either by businesses promoting themselves or by competitors attempting to damage their reputation." },
    { l: 5, t: "Few assumptions in economics have proved as durable, or as contested, as the notion that individuals behave rationally. Classical models presuppose that people weigh costs and benefits with considerable precision. Behavioural research, however, has repeatedly demonstrated that our judgements are distorted by framing, habit and an almost instinctive aversion to loss, which casts doubt on predictions derived from idealised theory." },
    { l: 5, t: "Translation is often imagined as a straightforward transfer of meaning from one language into another. In practice, it resembles a continuous series of delicate negotiations. Idioms rarely possess exact equivalents, cultural references may be entirely unfamiliar to the new audience, and even punctuation can alter the rhythm of a sentence. Consequently, every translator must decide which losses are acceptable and which would betray the original." }
  ],

  reading: [
    {
      l: 1, title: "A new hobby",
      t: "When Lin moved to a new city, she did not know anyone. She felt {1} in the evenings, so she joined a cooking class at the community centre. Every Thursday, ten people met to cook a different dish from around the world. At first Lin was shy, but cooking together made it easy to talk. After a month she had made three good friends, and now they {2} each other's homes to cook dinner every weekend.",
      gaps: [["lonely", "lovely", "lucky", "lazy"], ["visit", "leave", "build", "clean"]],
      qs: [
        ["Why did Lin join the cooking class?", "She wanted to meet people.", "She wanted to become a chef.", "Her friends were already in it.", "She had to cook for her job."],
        ["How often did the class meet?", "Once a week", "Every evening", "Once a month", "Twice a week"],
        ["What is the best title for this text?", "Making friends through food", "How to cook dishes from around the world", "Why Lin left her old city", "The problems of living alone"]
      ]
    },
    {
      l: 2, title: "Second-hand clothes",
      t: "Buying second-hand clothes used to be something people did only when they had no other {1}. Today, however, it has become popular with young shoppers in many countries. One reason is price: a good jacket can cost a quarter of what it costs new. Another reason is the environment. Making new clothes uses huge amounts of water and energy, and millions of items are thrown away every year. By buying used clothes, shoppers can {2} this waste. Some people also enjoy finding unusual pieces that nobody else is wearing.",
      gaps: [["choice", "chance", "change", "charge"], ["reduce", "remove", "repair", "replace"]],
      qs: [
        ["According to the text, what has changed?", "Second-hand clothes are now popular with young people.", "Second-hand shops have become more expensive.", "New clothes now use less water and energy.", "Fewer clothes are thrown away every year."],
        ["Which reason for buying second-hand clothes is NOT mentioned?", "They are better quality than new clothes.", "They are cheaper.", "They are better for the environment.", "They can be unusual."],
        ["What is the main purpose of the text?", "To explain why buying second-hand clothes has become popular", "To persuade people to stop buying clothes", "To describe how clothes are made", "To compare prices in different shops"]
      ]
    },
    {
      l: 3, title: "The four-day week",
      t: "Several companies have recently experimented with a four-day working week, in which staff work fewer hours for the same pay. The results have been surprisingly {1}. Many firms reported that productivity stayed the same or even rose, while employees said they felt less stressed and took fewer days off sick. Critics, however, warn that the trials were mostly run in office-based businesses, where output is hard to measure. In hospitals, schools or factories, they argue, a shorter week would simply mean hiring more staff. Supporters {2} that the model will not suit every sector, but believe it deserves wider testing.",
      gaps: [["positive", "possible", "painful", "patient"], ["accept", "deny", "forget", "prevent"]],
      qs: [
        ["What did many companies find during the trials?", "Staff produced as much work as before, or more.", "Staff wanted to return to a five-day week.", "Productivity fell but staff were happier.", "The trials cost too much money."],
        ["What is the critics' main concern?", "The results may not apply to every kind of workplace.", "Workers will be paid less money.", "Employees will take more days off sick.", "Companies will stop measuring output."],
        ["How would you describe the writer's attitude?", "Balanced: it presents both sides of the debate.", "Strongly against the four-day week.", "Completely in favour of the four-day week.", "Uninterested in the results."]
      ]
    },
    {
      l: 4, title: "The value of boredom",
      t: "Boredom is usually treated as a problem to be solved, and smartphones have made it remarkably easy to {1}. Yet a growing body of research suggests that occasional boredom may serve a purpose. In one well-known study, participants who first completed a deliberately dull task went on to produce more creative ideas than those who had not. Psychologists speculate that when the mind lacks external stimulation, it begins to wander, making unexpected connections between ideas. If this is true, the habit of filling every spare moment with a screen may carry a hidden cost: we may be {2} ourselves of the mental space in which original thinking develops.",
      gaps: [["avoid", "admit", "afford", "arrange"], ["depriving", "providing", "reminding", "accusing"]],
      qs: [
        ["What did the study mentioned in the text suggest?", "A boring task can lead to more creative thinking afterwards.", "Bored people are less creative than others.", "Smartphones make people more creative.", "Creative people are rarely bored."],
        ["Why does the writer use the word \"speculate\"?", "To show that the explanation has not been fully proved", "To show that psychologists disagree strongly", "To suggest the research was badly designed", "To show the idea is widely accepted"],
        ["What does the writer imply about smartphones?", "Using them constantly may reduce our creativity.", "They are the main cause of boredom.", "They should be banned in schools.", "They help us make connections between ideas."]
      ]
    },
    {
      l: 5, title: "The myth of the lone genius",
      t: "Popular histories of science tend to celebrate solitary figures whose brilliance, we are told, single-handedly overturned the thinking of their age. Such narratives are {1}, but they distort how discovery actually happens. Breakthroughs typically emerge from dense networks of correspondence, rivalry and borrowed technique; the individual who is ultimately credited is often simply the one who synthesised existing work most persuasively, or published first. This is not to diminish genuine originality, but to recognise that originality is rarely as self-contained as legend suggests. The persistence of the myth may owe less to evidence than to our appetite for heroes, and to institutions that find it {2} to reward individuals rather than communities.",
      gaps: [["seductive", "redundant", "tedious", "fragile"], ["convenient", "reluctant", "obsolete", "arbitrary"]],
      qs: [
        ["What is the writer's main argument?", "Scientific discovery is usually more collaborative than popular stories suggest.", "Famous scientists did not deserve the credit they received.", "Originality in science no longer exists.", "Scientists should stop competing with each other."],
        ["According to the writer, who is often credited with a discovery?", "The person who presented or published existing ideas most effectively", "The person who did the most experiments", "The oldest member of a research group", "The person with the most original idea"],
        ["Why, in the writer's view, does the myth persist?", "People like heroes, and institutions find individuals easier to reward.", "Historians have found new evidence for it.", "Scientists prefer to work alone.", "Communities refuse to share credit."]
      ]
    }
  ],

  listenType: [
    ["The bus to the city centre leaves every twenty minutes.", 1],
    ["Could you close the window, please? It's getting cold.", 1],
    ["We usually have dinner at about seven o'clock.", 1],
    ["My brother is looking for a new job.", 1],
    ["I've already finished the report, so I can help you this afternoon.", 2],
    ["If the weather is nice tomorrow, we'll have a picnic in the park.", 2],
    ["She was surprised that so many people came to the meeting.", 2],
    ["The museum is closed on Mondays for cleaning and repairs.", 2],
    ["Although the tickets were expensive, the concert was definitely worth it.", 3],
    ["The company announced that it would open three new offices next year.", 3],
    ["Hardly anyone noticed when the speaker changed the subject.", 3],
    ["You'd better book a table in advance, as the restaurant gets very busy.", 3],
    ["Had we known about the delay, we would have taken an earlier train.", 4],
    ["The committee's decision was met with considerable criticism from local residents.", 4],
    ["Despite repeated warnings, the authorities failed to address the problem.", 4],
    ["Researchers are increasingly concerned about the long-term effects of the policy.", 4],
    ["Notwithstanding its obvious flaws, the proposal was adopted almost unanimously.", 5],
    ["The novelist's prose is deceptively simple, concealing remarkable emotional depth.", 5],
    ["Were the government to intervene now, the consequences could be far-reaching.", 5],
    ["Her argument rests on the questionable assumption that markets regulate themselves.", 5]
  ],

  listening: [
    {
      l: 1, title: "At the train station", intro: "You will hear an announcement at a train station.",
      script: [
        "Good morning, passengers. This is an announcement for the nine fifteen train to Brighton.",
        "This train is now leaving from platform four, not platform two.",
        "The train will be about ten minutes late this morning because of a problem with the doors.",
        "There is no café on this train today, so please buy food and drinks at the station before you get on.",
        "We are sorry for any problems this may cause."
      ],
      qs: [
        ["Which platform does the train leave from?", "Platform four", "Platform two", "Platform nine", "Platform ten"],
        ["Why is the train late?", "There is a problem with the doors.", "The weather is bad.", "The driver is late.", "There are too many passengers."],
        ["What should passengers do before they get on?", "Buy food and drinks", "Buy a new ticket", "Go to platform two", "Speak to a member of staff"]
      ]
    },
    {
      l: 2, title: "A voice message", intro: "You will hear a voice message from Sam to his friend Jo.",
      script: [
        "Hi Jo, it's Sam. I'm calling about Saturday.",
        "I know we said we'd go cycling by the river, but the forecast says it's going to rain all day.",
        "So I was thinking, how about the science museum instead? There's a new exhibition about space that's supposed to be brilliant.",
        "It opens at ten, but it gets really crowded, so it might be better to meet at the entrance at quarter to ten.",
        "Oh, and my sister wants to come too, if that's OK with you. Call me back when you get this. Bye!"
      ],
      qs: [
        ["Why does Sam want to change their plans?", "The weather will be bad.", "He is too tired to go cycling.", "The museum is closing soon.", "His bike is broken."],
        ["What time does Sam suggest meeting?", "At quarter to ten", "At ten o'clock", "At quarter past ten", "At nine o'clock"],
        ["What does Sam ask Jo to do?", "Phone him back", "Buy tickets online", "Bring his sister", "Check the forecast"]
      ]
    },
    {
      l: 3, title: "Choosing a course", intro: "You will hear a student, Maya, talking to a university adviser.",
      script: [
        "A: So, Maya, you've been thinking about changing your course. What's on your mind?",
        "B: Well, I chose economics because my parents thought it would lead to a good job. But to be honest, I'm finding it quite dry. The modules I really enjoy are the ones on psychology and behaviour.",
        "A: That's actually quite common. Have you looked at the joint degree in economics and psychology? You wouldn't lose the credits you've already earned.",
        "B: I didn't know that existed! Would I have to start again from the first year?",
        "A: No. As long as you apply before the end of this month, you could transfer straight into the second year.",
        "B: That sounds perfect. I'll talk it over with my parents this weekend, but I think I'll go for it."
      ],
      qs: [
        ["Why did Maya originally choose economics?", "Her parents believed it would help her career.", "She was very interested in it.", "Her friends were studying it.", "It was the only course available."],
        ["What is the main advantage of the joint degree for Maya?", "She can keep the credits she has already earned.", "It is shorter than other degrees.", "It has no economics modules.", "She can start it next year."],
        ["What does Maya decide to do?", "Discuss it with her parents before applying", "Leave university immediately", "Stay on her current course", "Start the first year again"]
      ]
    },
    {
      l: 4, title: "A talk about city heat", intro: "You will hear part of a talk about cities and temperature.",
      script: [
        "If you've ever walked from a park into a busy shopping street on a summer afternoon, you'll have felt what scientists call the urban heat island effect.",
        "Cities are often several degrees warmer than the surrounding countryside, and the difference is greatest at night.",
        "The reason is fairly straightforward. Concrete, brick and asphalt absorb heat during the day and release it slowly after dark, while traffic and air conditioning add even more warmth.",
        "This isn't merely uncomfortable. During heatwaves, it is a serious health risk, particularly for elderly people living alone.",
        "Some solutions are surprisingly cheap. Painting roofs white, for example, reflects sunlight back into the atmosphere. But the most effective long-term strategy is planting trees, which provide shade and cool the air as water evaporates from their leaves."
      ],
      qs: [
        ["When is the temperature difference between cities and the countryside greatest?", "At night", "In the early morning", "In the afternoon", "In winter"],
        ["According to the speaker, who is most at risk during heatwaves?", "Elderly people who live alone", "People who work outdoors", "Young children", "People who drive"],
        ["What does the speaker consider the best long-term solution?", "Planting trees", "Painting roofs white", "Using more air conditioning", "Reducing traffic"]
      ]
    },
    {
      l: 5, title: "Too much choice", intro: "You will hear part of a radio discussion about choice.",
      script: [
        "A: There's an assumption, particularly in consumer societies, that more choice is always better. Your research rather complicates that picture, doesn't it?",
        "B: It does. What we consistently find is that beyond a certain point, additional options don't make people more satisfied. If anything, they make them less so.",
        "A: Why would that be? Surely having more options increases the chance of finding exactly what you want.",
        "B: In principle, yes. But every option you reject becomes a small what-if. The more alternatives there were, the easier it is to imagine that one of them would have been better. So people end up second-guessing decisions that were perfectly good.",
        "A: So the problem isn't the quality of the choice, but how we feel about it afterwards.",
        "B: Precisely. And I'd add that it falls hardest on what we call maximisers, people who feel they must find the very best option, rather than one that's simply good enough."
      ],
      qs: [
        ["What does the researcher's work suggest?", "After a certain point, more options can reduce satisfaction.", "People always prefer having more options.", "Consumers rarely make good decisions.", "Having fewer options makes products more expensive."],
        ["According to the researcher, why does more choice cause problems?", "People keep imagining that a rejected option might have been better.", "People do not have enough time to compare products.", "The quality of products becomes worse.", "Shops hide the best options."],
        ["Who, according to the researcher, is most affected?", "People who feel they must find the very best option", "People who are happy with a good enough option", "People who rarely go shopping", "People who make decisions quickly"]
      ]
    }
  ],

  writeShort: [
    { q: "Describe a skill you would like to learn. Why is it important to you, and how will you learn it?", k: ["skill", "learn", "learning", "practise", "practice", "course", "teach", "improve"] },
    { q: "Tell us about a place in your town or city that visitors should see. What makes it special?", k: ["place", "visit", "visitors", "city", "town", "special", "see", "park", "museum", "beautiful"] },
    { q: "Describe a time when you had to change your plans at the last minute. What happened?", k: ["plan", "plans", "change", "changed", "decided", "happened", "instead", "cancel", "cancelled"] },
    { q: "Some people like to study alone; others prefer to study in a group. Which do you prefer, and why?", k: ["study", "alone", "group", "prefer", "friends", "focus", "learn", "together"] }
  ],
  writeEssay: [
    { q: "Many cities are banning cars from their centres. Do the advantages of this outweigh the disadvantages? Give reasons and examples.", k: ["car", "cars", "city", "centre", "center", "traffic", "pollution", "transport", "ban", "banning", "public"] },
    { q: "Should university education be free for everyone? Explain your opinion with reasons and examples.", k: ["university", "education", "free", "students", "pay", "fees", "government", "tax", "cost"] },
    { q: "Some people believe that technology has made us less patient. To what extent do you agree?", k: ["technology", "patient", "patience", "phone", "phones", "internet", "wait", "quickly", "fast", "instant"] },
    { q: "Is it better to stay in one career for life or to change jobs several times? Discuss both views and give your opinion.", k: ["career", "job", "jobs", "change", "work", "experience", "company", "skills", "stay"] }
  ],

  readAloud: [
    ["I usually walk to work when the weather is good.", 1],
    ["Can you tell me where the nearest bank is, please?", 1],
    ["I've been learning English for about three years now.", 2],
    ["We were going to travel by train, but the tickets were too expensive.", 2],
    ["Most experts agree that regular exercise improves both physical and mental health.", 3],
    ["The new policy has been criticised for being unclear and difficult to apply.", 3],
    ["Had the negotiations collapsed, the consequences would have been severe.", 4],
    ["Environmental regulations are often perceived as an obstacle to economic growth.", 4],
    ["The inquiry's conclusions were, unsurprisingly, contested by several stakeholders.", 5],
    ["His reluctance to acknowledge the problem only exacerbated an already volatile situation.", 5]
  ],

  speak: [
    { q: "Talk about a person who has influenced you. Who are they, and how have they changed the way you think or act?", k: ["person", "influenced", "influence", "taught", "learned", "learnt", "changed", "always", "because"] },
    { q: "Describe a change you would like to see in your town or city. Why is it needed, and how could it happen?", k: ["change", "town", "city", "people", "need", "needed", "government", "better", "could"] },
    { q: "Talk about a book, film or series you enjoyed. What was it about, and why would you recommend it?", k: ["book", "film", "movie", "series", "story", "character", "recommend", "enjoyed", "about"] },
    { q: "Do you think people spend too much time on their phones? Give reasons and examples.", k: ["phone", "phones", "time", "social", "media", "people", "think", "because", "use"] }
  ]
};
