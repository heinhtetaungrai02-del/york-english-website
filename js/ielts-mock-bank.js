/* =========================================================
   YORK ENGLISH — IELTS-style mock test: content (ielts-mock.html)

   Original practice material written for YORK ENGLISH in the IELTS format.
   It is not official IELTS material. The engine is js/ielts-mock.js.

   Question groups
   - gap:   completion (form, note, sentence, summary). items: [n, before, after, [accepted answers]]
   - mcq:   items: { n, q, opts: [...], ans: index of the correct option }
   - tfng / ynng: items: [n, statement, "TRUE" | "FALSE" | "NOT GIVEN"] (or YES / NO / NOT GIVEN)
   - match: options: [[key, text]], items: [n, prompt, key]  (headings, endings, people, places)
   Listening scripts: lines starting "A:" / "B:" / "C:" are different speakers.
   Write numbers in scripts the way they should be spoken.
   ========================================================= */
window.YORK_IELTS = {
  /* ======================= LISTENING (both modules) ======================= */
  listening: [
    {
      title: "Part 1",
      intro: "You will hear a woman phoning a sports centre to ask about membership.",
      script: [
        "A: Good morning, Riverside Community Sports Centre. How can I help?",
        "B: Hello. I'd like some information about joining the centre, please.",
        "A: Of course. I'll just take a few details first. Could I have your surname?",
        "B: Yes, it's Harding. That's H, A, R, D, I, N, G.",
        "A: Thank you, Ms Harding. And your address?",
        "B: Forty-two Elmfield Road. Elmfield is E, L, M, F, I, E, L, D.",
        "A: Lovely. And the best phone number to reach you on?",
        "B: It's oh seven seven four five, two one nine, eight three oh.",
        "A: Great. Now, what kind of membership were you thinking about? We have individual, couple and family memberships.",
        "B: Well, I've got two children, so I think the family one would be best.",
        "A: That's a good choice. Family membership is forty-eight pounds a month. That used to be fifty-two, but we've just reduced it.",
        "B: Oh, that's not bad at all. And does that include the swimming pool?",
        "A: It does, and all the courts. Is there a particular activity you're interested in?",
        "B: My son plays a lot of tennis, but I was really hoping to take up badminton myself.",
        "A: We have a very good badminton club. Before you use the equipment, though, everyone has a short induction session. They run on Tuesdays and Thursdays.",
        "B: Tuesdays are difficult for me. Thursday would be better.",
        "A: No problem. There's one at six thirty in the evening, or one at eight.",
        "B: The earlier one, please. Six thirty.",
        "A: I'll book that for you. When you come, please bring some identification and a passport photo, so we can make your membership card.",
        "B: I'll remember the photo. Oh, and just out of interest, how did most people hear about you? I saw your advert in the local newspaper.",
        "A: That's where most people find us, actually. Right, I'll send you a confirmation now."
      ],
      groups: [
        {
          type: "gap", limit: "ONE WORD AND/OR A NUMBER",
          title: "Riverside Community Sports Centre: membership enquiry",
          items: [
            [1, "Surname:", "", ["harding"]],
            [2, "Address: 42", "Road", ["elmfield"]],
            [3, "Phone number:", "", ["07745219830", "07745 219 830", "07745 219830"]],
            [4, "Type of membership:", "", ["family"]],
            [5, "Cost per month: £", "", ["48", "forty-eight", "forty eight"]],
            [6, "Activity she wants to start:", "", ["badminton"]],
            [7, "Induction session day:", "", ["thursday", "thursdays"]],
            [8, "Induction session time:", "pm", ["6.30", "6:30", "630", "six thirty", "half past six", "6.30pm", "6:30pm"]],
            [9, "Bring identification and a passport", "", ["photo", "photograph"]],
            [10, "Heard about the centre from: a local", "", ["newspaper", "paper"]]
          ]
        }
      ]
    },
    {
      title: "Part 2",
      intro: "You will hear a guide talking to visitors at the start of a tour of a maritime museum.",
      script: [
        "Good morning, everyone, and welcome to Harbour Point Maritime Museum. My name's Daniel and I'll be looking after you this morning.",
        "Before we start, a little background. The museum opened in nineteen ninety-eight in what used to be the old customs house. Many people assume it was a warehouse, but in fact ships' cargo was checked and taxed here for over a century.",
        "The tour today will last about ninety minutes. We had to shorten it from two hours this season, because part of the upper floor is closed while the roof is repaired.",
        "Our most popular exhibit is the lifeboat gallery. Visitors often expect the big sailing ship to be the main attraction, and it is impressive, but it's the stories of the lifeboat crews that people tell us they remember.",
        "Photography is allowed everywhere except in the map room, where the light can damage the old documents. You don't need to switch off your phones, but please keep them on silent.",
        "For school groups, we offer worksheets at the information desk. These are free for groups who book in advance; otherwise there's a small charge.",
        "Now let me tell you where to find things. When you come through the main entrance, the shop is immediately on your left, next to the cloakroom. The café is on the ground floor too, at the back of the building, overlooking the harbour.",
        "The lifeboat gallery is on the first floor, directly above the café. The map room is also on the first floor, but at the front of the building.",
        "If you'd like to see the sailing ship, it isn't inside the museum at all: it's moored on the quay, just outside the café, and you can reach it through the café's terrace.",
        "Toilets are on every floor, next to the lifts. And finally, the children's activity room, which a lot of families ask about, is in the basement, so you'll need to take the lift down from the entrance hall."
      ],
      groups: [
        {
          type: "mcq", title: "Choose the correct letter, A, B or C.",
          items: [
            { n: 11, q: "What was the museum building originally used for?", opts: ["a warehouse", "a customs house", "a shipyard office"], ans: 1 },
            { n: 12, q: "Why is the tour shorter this season?", opts: ["Some staff are on holiday.", "The museum has fewer visitors.", "Part of the building is being repaired."], ans: 2 },
            { n: 13, q: "According to the guide, what do visitors remember most?", opts: ["the stories of lifeboat crews", "the large sailing ship", "the old maps"], ans: 0 },
            { n: 14, q: "Where are visitors not allowed to take photographs?", opts: ["in the lifeboat gallery", "in the map room", "on the sailing ship"], ans: 1 },
            { n: 15, q: "Worksheets for school groups are", opts: ["free for all groups.", "only available online.", "free if the group books in advance."], ans: 2 }
          ]
        },
        {
          type: "match", title: "Where can each of the following be found?", note: "Choose the correct letter, A–F, for each place.",
          options: [["A", "ground floor, front, left of the entrance"], ["B", "ground floor, back of the building"], ["C", "first floor, back of the building"], ["D", "first floor, front of the building"], ["E", "outside, on the quay"], ["F", "basement"]],
          items: [[16, "the shop", "A"], [17, "the lifeboat gallery", "C"], [18, "the map room", "D"], [19, "the sailing ship", "E"], [20, "the children's activity room", "F"]]
        }
      ]
    },
    {
      title: "Part 3",
      intro: "You will hear two students, Maya and Tom, talking about a research project on bees in cities.",
      script: [
        "A: So, Tom, we need to decide how we're going to approach this project on urban beekeeping. Have you had any thoughts?",
        "B: I've been reading about it. What surprised me is that bees in cities often produce more honey than bees in the countryside.",
        "A: Really? I'd have expected the opposite, with all the pollution.",
        "B: So would I. But apparently cities have a much wider variety of flowers, in parks and gardens, and they flower for longer, because cities are warmer. On farms, there's often just one crop.",
        "A: That's interesting. But I don't think our project should only be about honey. The tutor said she wanted us to look at the effect on wild bees too.",
        "B: Yes, that's the controversial part. Some researchers argue that if a city has too many beehives, the honeybees compete with wild bees for food.",
        "A: Then I think that should be our main question: whether city beekeeping actually helps or harms wild bees.",
        "B: Agreed. Now, for data, I was thinking we could do a survey of beekeepers.",
        "A: A survey is fine, but I'm not sure beekeepers would be objective about it. I'd rather we counted wild bees ourselves, in places with and without hives.",
        "B: That would take a lot of time, though. We've only got six weeks.",
        "A: True. Maybe we do both, but keep the counting small: say, four sites.",
        "B: Fine. So who does what? I'm happy to design the survey questions; I've done that before.",
        "A: Great. I'll contact the city council about which parks have hives. I know someone in the parks department.",
        "B: And the counting? It's a lot of walking around in the early morning.",
        "A: Let's both do that; it'll be quicker with two of us.",
        "B: OK. What about the literature review?",
        "A: You've already done most of the reading, so it makes sense for you to write that.",
        "B: Fair enough. And the presentation at the end, we'll do that together, obviously.",
        "A: Yes. But I'll make the slides; I enjoy that part. You can check them.",
        "B: Deal."
      ],
      groups: [
        {
          type: "mcq", title: "Choose the correct letter, A, B or C.",
          items: [
            { n: 21, q: "What surprised Tom about bees in cities?", opts: ["They are healthier than country bees.", "They often make more honey than country bees.", "They are not affected by pollution."], ans: 1 },
            { n: 22, q: "According to Tom, one reason city bees do well is that", opts: ["cities have a greater variety of flowers.", "there are fewer farms nearby.", "beekeepers in cities are more experienced."], ans: 0 },
            { n: 23, q: "What do the students decide will be the main question of their project?", opts: ["how much honey city bees produce", "how pollution affects bees", "whether city beekeeping helps or harms wild bees"], ans: 2 },
            { n: 24, q: "Why is Maya unsure about using only a survey of beekeepers?", opts: ["Beekeepers might not give objective answers.", "There are too few beekeepers in the city.", "It would take too long to collect replies."], ans: 0 },
            { n: 25, q: "How do the students solve the problem of limited time?", opts: ["They will only do a survey.", "They will count bees at a small number of sites.", "They will ask the tutor for more time."], ans: 1 }
          ]
        },
        {
          type: "match", title: "Who will do each task?", note: "Write M for Maya, T for Tom, or B for both of them.",
          options: [["M", "Maya"], ["T", "Tom"], ["B", "both Maya and Tom"]],
          items: [[26, "design the survey questions", "T"], [27, "contact the city council", "M"], [28, "count the wild bees", "B"], [29, "write the literature review", "T"], [30, "make the presentation slides", "M"]]
        }
      ]
    },
    {
      title: "Part 4",
      intro: "You will hear part of a lecture about the history of the paperback book.",
      script: [
        "Today I'd like to look at a format we now take for granted: the paperback book.",
        "Cheap books with paper covers existed in the nineteenth century, but they had a poor reputation. They were associated with sensational stories, and the paper was so thin that the books quickly fell apart.",
        "The real turning point came in nineteen thirty-five, when a British publisher, Allen Lane, launched a series called Penguin. The story goes that he was waiting at a railway station and could find nothing good to read for the journey.",
        "Lane's idea was simple: high-quality books, by serious authors, sold for the same price as a packet of cigarettes. That price was sixpence.",
        "Traditional publishers were extremely sceptical. Booksellers worried that cheap books would reduce their profits, and authors feared that readers would no longer buy the expensive hardback editions.",
        "Lane's breakthrough came when the chain store Woolworths placed a large order. Suddenly books were being sold in places where they had never been sold before.",
        "The design was also important. Each cover used a colour to show the type of book: orange for fiction, green for crime, and blue for biography. This made the books instantly recognisable on a shelf.",
        "During the Second World War, paperbacks became even more popular. They were light enough to fit in a soldier's pocket, and special editions were sent to troops overseas.",
        "In the decades that followed, paperbacks changed reading habits in a fundamental way. Reading became something people did on the move, on trains and buses, rather than only at home.",
        "Some critics today argue that the same thing is happening again with digital books. However, sales figures suggest that the printed paperback remains remarkably resilient, particularly among young readers."
      ],
      groups: [
        {
          type: "gap", limit: "ONE WORD ONLY", title: "The history of the paperback",
          items: [
            [31, "In the 19th century, cheap paper-covered books were linked to", "stories.", ["sensational"]],
            [32, "The", "used in early cheap books was very thin.", ["paper"]],
            [33, "Allen Lane had the idea while waiting at a railway", ".", ["station"]],
            [34, "Penguin books cost the same as a packet of", ".", ["cigarettes"]],
            [35, "Booksellers were worried about their", ".", ["profits", "profit"]],
            [36, "An order from the store", "was a turning point.", ["woolworths", "woolworth's", "woolworth"]],
            [37, "Covers used", "to show the type of book.", ["colour", "color", "colours", "colors"]],
            [38, "Crime novels had", "covers.", ["green"]],
            [39, "In the war, books were small enough to fit in a soldier's", ".", ["pocket"]],
            [40, "Paperbacks remain popular, especially among", "readers.", ["young"]]
          ]
        }
      ]
    }
  ],

  /* ======================= ACADEMIC READING ======================= */
  readingAcademic: [
    {
      title: "Passage 1",
      heading: "Farming upwards",
      text: [
        "As the world's population moves towards ten billion and cities continue to expand, the question of how to feed urban populations has become increasingly urgent. One proposed answer is vertical farming: growing crops in stacked layers inside buildings, often in the heart of a city. Supporters argue that it could transform the way food is produced; critics see it as an expensive solution to a problem that conventional agriculture already handles well.",
        "The idea is not entirely new. Architects sketched plans for multi-storey greenhouses as early as the 1950s, but the technology to make them practical did not exist. What has changed is the falling cost of LED lighting, which allows growers to provide plants with exactly the wavelengths of light they need for photosynthesis, and nothing more. Combined with sensors that monitor temperature, humidity and nutrients, LEDs make it possible to control almost every aspect of a plant's environment.",
        "The advantages are considerable. Because crops are grown indoors, they are protected from storms, droughts and pests, so farmers rarely need pesticides. Most vertical farms use hydroponics, in which plant roots sit in water enriched with nutrients rather than in soil, and the water is recycled. As a result, some facilities report using up to 95 per cent less water than field farming. Crops can also be harvested all year round, and because the farms are located close to consumers, produce can reach supermarket shelves within hours rather than days.",
        "However, the economics remain difficult. Lighting and climate control consume large amounts of electricity, and in many countries this energy still comes from fossil fuels, which reduces the environmental benefit. Buildings in city centres are expensive to rent, and the equipment requires substantial investment. Several high-profile vertical farming companies have closed in recent years, having failed to make a profit despite raising large sums from investors.",
        "There are also limits to what can be grown. Leafy greens such as lettuce, basil and spinach are ideal: they grow quickly, are light, and are sold at relatively high prices. Staple crops such as wheat and rice, on the other hand, need a great deal of space and light for a relatively low-value harvest. For the foreseeable future, therefore, vertical farms are unlikely to replace fields of grain.",
        "Some researchers believe the future lies in hybrid approaches. One example is placing greenhouses on the roofs of supermarkets, where they can use natural sunlight and capture waste heat from the building below. Others suggest that vertical farms will be most valuable in places where conventional agriculture is particularly difficult, such as desert regions or remote northern communities that currently rely on expensive imported vegetables.",
        "Whether vertical farming becomes a significant part of the food system will depend largely on the price of renewable energy. If clean electricity becomes cheap and abundant, many of the current objections would disappear. Until then, it seems likely to remain a valuable but relatively small contributor, supplying fresh herbs and salads to city restaurants and shops rather than feeding the world."
      ],
      groups: [
        {
          type: "tfng", title: "Do the following statements agree with the information in the passage?", note: "Choose TRUE if the statement agrees with the information, FALSE if it contradicts the information, or NOT GIVEN if there is no information on this.",
          items: [
            [1, "Architects drew plans for multi-storey greenhouses in the 1950s.", "TRUE"],
            [2, "LED lights allow growers to give plants only the light they need.", "TRUE"],
            [3, "Vertical farms always use soil from nearby farms.", "FALSE"],
            [4, "Vertical farms usually need more pesticides than ordinary farms.", "FALSE"],
            [5, "Most of the electricity used by vertical farms comes from solar panels on their roofs.", "NOT GIVEN"],
            [6, "Some well-known vertical farming companies have gone out of business.", "TRUE"]
          ]
        },
        {
          type: "gap", limit: "NO MORE THAN TWO WORDS", title: "Complete the notes below.", note: "Choose NO MORE THAN TWO WORDS from the passage for each answer.",
          items: [
            [7, "In hydroponics, roots are placed in water containing", ".", ["nutrients"]],
            [8, "Produce can reach shops within", "of being harvested.", ["hours"]],
            [9, "Leafy greens are suitable because they grow quickly, are light and have high", ".", ["prices"]],
            [10, "Crops such as wheat need a lot of space and light but produce a", "harvest.", ["low-value", "low value", "relatively low-value"]],
            [11, "Rooftop greenhouses on supermarkets can use", "from the building.", ["waste heat"]],
            [12, "Vertical farms may help communities that depend on", "vegetables.", ["imported", "expensive imported"]],
            [13, "The future of vertical farming depends mainly on the price of", ".", ["renewable energy"]]
          ]
        }
      ]
    },
    {
      title: "Passage 2",
      heading: "Why we forget",
      text: [
        "A. Forgetting is usually treated as a failure: a name that will not come, a password lost, an appointment missed. Yet many psychologists now argue that forgetting is not simply a weakness of memory but an essential part of how it works. A mind that retained every detail of every experience would, they suggest, struggle to function at all.",
        "B. The scientific study of forgetting began in the 1880s with the German psychologist Hermann Ebbinghaus. Using himself as the only subject, he memorised lists of nonsense syllables and tested how many he could recall after different intervals. He found that memory declines rapidly at first and then more slowly, a pattern now known as the forgetting curve. Within a day, he had lost more than half of what he had learnt.",
        "C. For much of the twentieth century, researchers debated why this decline occurs. One explanation, decay theory, holds that memory traces simply fade with time if they are not used. A competing explanation, interference theory, proposes that memories are not lost but become harder to retrieve because other, similar memories get in the way. Experiments in which people learned two similar lists one after the other gave strong support to interference: the second list made the first harder to recall, and vice versa.",
        "D. More recent work has shifted attention to the role of sleep. Studies show that people who sleep after learning remember more than those who stay awake for the same period. During deep sleep, the brain appears to replay recent experiences, strengthening some connections and weakening others. Sleep, in this view, is not merely rest but an active process that decides what is worth keeping.",
        "E. Some forgetting also appears to be deliberate. In so-called directed forgetting experiments, participants are told to forget certain words they have just studied. Later, they recall those words less well than words they were told to remember, suggesting that people have some control over what they keep. Brain scans indicate that this involves the prefrontal cortex actively suppressing activity in areas associated with memory.",
        "F. Understanding forgetting has practical consequences. Teachers have long known that cramming before an exam produces knowledge that disappears quickly. Spacing study sessions over days or weeks, and testing oneself rather than simply rereading notes, leads to far more durable learning. These techniques work, researchers believe, precisely because they make use of the brain's natural tendency to strengthen information that is retrieved repeatedly.",
        "G. Perhaps the most striking evidence for the value of forgetting comes from the rare individuals who cannot forget. People with an extremely detailed autobiographical memory can recall what they did on almost any day of their lives. Far from finding this a gift, many describe it as exhausting, saying that painful memories remain as vivid as when they happened. For most of us, it seems, a degree of forgetting is the price of a mind that can move on."
      ],
      groups: [
        {
          type: "match", title: "The passage has seven paragraphs, A–G. Choose the correct heading for paragraphs B–G from the list of headings below.",
          options: [["i", "A debate between two explanations"], ["ii", "How the brain chooses during the night"], ["iii", "The burden of a perfect memory"], ["iv", "Why forgetting is seen as a weakness"], ["v", "The first experiments on forgetting"], ["vi", "Choosing what to forget"], ["vii", "Using forgetting to learn better"], ["viii", "The effect of age on memory"]],
          items: [[14, "Paragraph B", "v"], [15, "Paragraph C", "i"], [16, "Paragraph D", "ii"], [17, "Paragraph E", "vi"], [18, "Paragraph F", "vii"], [19, "Paragraph G", "iii"]]
        },
        {
          type: "mcq", title: "Choose the correct letter, A, B, C or D.",
          items: [
            { n: 20, q: "What did Ebbinghaus discover?", opts: ["Memory declines at a steady rate over time.", "Most forgetting happens soon after learning.", "Nonsense syllables are easier to remember than words.", "People forget less when they are tested regularly."], ans: 1 },
            { n: 21, q: "The experiments with two similar lists supported the idea that", opts: ["memories fade if they are not used.", "people can only learn one list at a time.", "similar memories make each other harder to recall.", "the second list is always remembered better."], ans: 2 },
            { n: 22, q: "According to paragraph D, sleep", opts: ["helps the brain decide which memories to strengthen.", "causes people to forget most of what they learned.", "only affects memories of physical skills.", "is less important than rest during the day."], ans: 0 },
            { n: 23, q: "In directed forgetting experiments, participants", opts: ["could not forget words even when asked to.", "remembered words they were told to forget better.", "recalled less of the words they were told to forget.", "had no activity in the prefrontal cortex."], ans: 2 }
          ]
        },
        {
          type: "gap", limit: "ONE WORD ONLY", title: "Complete the summary below.", note: "Choose ONE WORD ONLY from the passage for each answer.",
          items: [
            [24, "Students who study everything just before an exam, a practice known as", ", soon lose what they learned.", ["cramming"]],
            [25, "It is more effective to space out study sessions and to", "oneself instead of rereading notes.", ["test"]],
            [26, "This works because the brain strengthens information that is", "many times.", ["retrieved"]]
          ]
        }
      ]
    },
    {
      title: "Passage 3",
      heading: "The economics of attention",
      text: [
        "In 1971, the economist and psychologist Herbert Simon observed that 'a wealth of information creates a poverty of attention'. At the time, his remark was a minor point in an essay about organisations. Half a century later, it reads as a prophecy. Information has become almost costless to produce and distribute, while the human capacity to absorb it has not changed at all. Attention, rather than information, is now the scarce resource, and scarce resources attract markets.",
        "The business model of much of the internet rests on this insight. Services that appear to be free are, in practice, paid for with the time and attention of their users, which is sold to advertisers. The more time a user spends on a platform, the more advertising can be shown, and the more valuable the platform becomes. It is hardly surprising, therefore, that enormous effort is devoted to making digital products difficult to put down.",
        "Critics argue that this arrangement creates a conflict of interest between companies and the people who use their products. A feature that maximises the time people spend scrolling is not necessarily one that makes their lives better. Some designers who helped to build such features have publicly expressed regret, describing techniques such as endless feeds and variable rewards as deliberately habit-forming. I find these confessions persuasive, though it is worth remembering that newspapers and television were accused of similar manipulation long before the smartphone existed.",
        "Defenders of the attention economy make two main arguments. The first is that users are not passive victims: people choose how to spend their time, and many value the entertainment and connection that digital platforms provide. The second is economic. Advertising, they point out, has made a vast range of services available to people who could never afford to pay for them directly, including billions of users in lower-income countries.",
        "Neither argument seems to me entirely convincing. The claim that users freely choose overlooks the imbalance between an individual and a company employing thousands of engineers to capture that individual's interest. And while advertising does fund free services, it does not follow that the current model is the only way to do so. Subscription services, public funding and advertising that does not depend on detailed personal data are all possible alternatives, although each has its own drawbacks.",
        "What, then, should be done? Some governments have begun to regulate particular features, for example by restricting the collection of data about children. Others favour greater transparency, requiring companies to explain how their recommendation systems work. Such measures are welcome, but they treat the symptoms rather than the cause. As long as revenue depends on the quantity of attention captured, rather than on the value delivered to users, the incentive to capture more of it will remain.",
        "Ultimately, the most significant change may come not from regulation but from a shift in how we think about attention itself. We are used to thinking of time as money; we are less used to thinking of attention as something that can be spent wisely or wasted. If individuals, schools and employers began to treat attention as a resource worth protecting, the market for it might begin to look very different."
      ],
      groups: [
        {
          type: "ynng", title: "Do the following statements agree with the claims of the writer?", note: "Choose YES if the statement agrees with the claims of the writer, NO if it contradicts the claims of the writer, or NOT GIVEN if it is impossible to say what the writer thinks about this.",
          items: [
            [27, "Simon's comment was originally the main argument of his essay.", "NO"],
            [28, "The writer finds the regret expressed by some designers convincing.", "YES"],
            [29, "Television was more manipulative than digital platforms are today.", "NOT GIVEN"],
            [30, "The argument that users freely choose how to spend their time is completely persuasive.", "NO"],
            [31, "Advertising that does not rely on personal data has no disadvantages.", "NO"]
          ]
        },
        {
          type: "match", title: "Complete each sentence with the correct ending, A–G.",
          options: [["A", "is now limited compared with the amount of information."], ["B", "depends on the amount of time users spend on it."], ["C", "has made many services available to poorer users."], ["D", "would solve the problem completely."], ["E", "address the effects rather than the underlying cause."], ["F", "was first used in the 1971 essay."], ["G", "could change if attention were seen as worth protecting."]],
          items: [[32, "Human attention", "A"], [33, "The value of a free platform", "B"], [34, "According to its defenders, advertising", "C"], [35, "Rules on data and transparency", "E"], [36, "The market for attention", "G"]]
        },
        {
          type: "mcq", title: "Choose the correct letter, A, B, C or D.",
          items: [
            { n: 37, q: "Why does the writer mention newspapers and television?", opts: ["to show that the criticism of digital platforms is not new", "to argue that they are better than smartphones", "to explain how advertising began", "to suggest that designers should work for them"], ans: 0 },
            { n: 38, q: "What does the writer say about alternatives to the current advertising model?", opts: ["They have all failed in the past.", "They exist but are not perfect.", "They are more profitable for companies.", "They are only suitable for rich countries."], ans: 1 },
            { n: 39, q: "In the writer's view, the incentive to capture attention will continue as long as", opts: ["governments do not regulate companies.", "users enjoy digital platforms.", "income depends on how much attention is captured.", "companies employ large numbers of engineers."], ans: 2 },
            { n: 40, q: "Which of the following best describes the writer's overall position?", opts: ["The attention economy should be banned.", "The attention economy is mostly harmless.", "Regulation alone is unlikely to change the attention economy.", "Users are entirely responsible for how they spend their attention."], ans: 2 }
          ]
        }
      ]
    }
  ],

  /* ======================= GENERAL TRAINING READING ======================= */
  readingGeneral: [
    {
      title: "Section 1",
      heading: "Greenvale Community Centre: summer courses",
      text: [
        "A. Beginners' Photography. Learn to get the best from any camera, including your phone. Six Tuesday evenings, 7–9 pm. No equipment provided, so please bring your own camera. £60.",
        "B. Family Cooking Club. Parents and children aged 8 and over cook simple, healthy meals together. Saturday mornings, 10 am–12 noon. All ingredients included in the price. £15 per family per session; book each session separately.",
        "C. Spanish for Travellers. A practical course for anyone planning a holiday in a Spanish-speaking country. Focus on speaking and listening. Eight Monday evenings. Not suitable for complete beginners: you should know some basic phrases. £85.",
        "D. Garden Design. Plan a garden that looks good all year round. Includes a visit to the Botanical Gardens on the final Sunday (transport not included). Four Thursday afternoons. £55.",
        "E. First Aid Certificate. A one-day course led by a qualified paramedic. Participants who pass the short practical test receive a certificate valid for three years. Sunday 14 July, 9 am–5 pm. Lunch provided. £70.",
        "Lost property at Metro Rail",
        "Items found on our trains and stations are taken to the Lost Property Office at Central Station. Items are kept for 30 days; after this, they may be donated to charity or recycled. Food and drink are thrown away at the end of each day.",
        "To find out whether an item has been handed in, complete the online form on our website. Please do not visit the office without first receiving an email confirming that we have your item. When collecting it, bring photo identification. If someone else is collecting the item for you, they must bring a letter signed by you as well as their own identification.",
        "A small fee is charged for returning items, which depends on the item's value. There is no charge for returning travel passes, bank cards or children's items. If you cannot come to Central Station, we can post most items to you for an additional charge, but we are unable to post keys or mobile phones."
      ],
      groups: [
        {
          type: "match", title: "Look at the five courses, A–E. For which course are the following statements true?", note: "You may use any letter more than once.",
          options: [["A", "Beginners' Photography"], ["B", "Family Cooking Club"], ["C", "Spanish for Travellers"], ["D", "Garden Design"], ["E", "First Aid Certificate"]],
          items: [[1, "Participants need to bring their own equipment.", "A"], [2, "It includes a trip to another location.", "D"], [3, "Some previous knowledge is required.", "C"], [4, "Lunch is provided.", "E"], [5, "Participants must pay for each session separately.", "B"], [6, "Successful participants receive a document.", "E"], [7, "It is for adults and children together.", "B"]]
        },
        {
          type: "tfng", title: "Do the following statements agree with the information about lost property?", note: "Choose TRUE, FALSE or NOT GIVEN.",
          items: [
            [8, "Lost items are kept for one month before they may be given away.", "TRUE"],
            [9, "Food found on trains is kept for 30 days.", "FALSE"],
            [10, "You should wait for an email before going to the Lost Property Office.", "TRUE"],
            [11, "The Lost Property Office is open on Sundays.", "NOT GIVEN"],
            [12, "A friend can collect your item if they have your signed letter and their own identification.", "TRUE"],
            [13, "There is a fee for returning a lost bank card.", "FALSE"],
            [14, "Lost mobile phones can be sent by post.", "FALSE"]
          ]
        }
      ]
    },
    {
      title: "Section 2",
      heading: "Welcome to Harlow & Price: a guide for new staff",
      text: [
        "Working hours. Our standard working week is 37.5 hours, Monday to Friday. Core hours are 10 am to 4 pm: outside these hours, you may start and finish at times that suit you, as long as you agree them with your line manager. Lunch breaks of up to one hour are unpaid.",
        "Annual leave. Full-time employees receive 25 days of annual leave a year, in addition to public holidays. Part-time staff receive a proportional amount. Leave should be requested through the online staff portal at least two weeks in advance. Up to five unused days may be carried over into the following year, but they must be taken by the end of March.",
        "Sickness absence. If you are unable to work because of illness, telephone your line manager before 9.30 am on your first day of absence; a text message or email is not sufficient. For absences of more than seven calendar days, you will need a note from a doctor. When you return, you will have a short meeting with your manager to complete a return-to-work form.",
        "Training. All new employees complete an induction programme during their first two weeks, which includes sessions on health and safety, data protection and our computer systems. After your probation period of six months, you may apply for funding for external courses related to your role. Applications are considered by the training committee, which meets every quarter.",
        "Health and safety at your desk. Many health problems at work are caused by poorly arranged workstations. Your screen should be at arm's length, with the top of the screen roughly at eye level. Adjust your chair so that your feet rest flat on the floor and your thighs are horizontal; if your feet do not reach the floor, ask for a footrest. Keep frequently used items, such as your phone, within easy reach to avoid stretching.",
        "Take regular short breaks from your screen: we recommend five minutes every hour, which is more effective than a longer break every few hours. If you experience pain in your back, wrists or eyes, report it to the health and safety officer, who can arrange a workstation assessment. Staff who use a computer for most of the day are also entitled to a free eye test, paid for by the company."
      ],
      groups: [
        {
          type: "gap", limit: "NO MORE THAN TWO WORDS AND/OR A NUMBER", title: "Complete the sentences below.", note: "Choose NO MORE THAN TWO WORDS AND/OR A NUMBER from the text for each answer.",
          items: [
            [15, "Staff must be at work during the core hours of 10 am to", ".", ["4 pm", "4pm", "4"]],
            [16, "Lunch breaks are", ".", ["unpaid"]],
            [17, "Leave requests should be made through the", ".", ["staff portal", "online staff portal"]],
            [18, "Unused leave that is carried over must be taken by the end of", ".", ["march"]],
            [19, "Staff who are ill must phone their manager before", "on the first day.", ["9.30 am", "9.30am", "9.30", "9:30", "9:30 am"]],
            [20, "A doctor's note is needed for absences of more than", "calendar days.", ["seven", "7"]],
            [21, "Funding for external courses is available after the", "period.", ["probation"]]
          ]
        },
        {
          type: "mcq", title: "Choose the correct letter, A, B, C or D.",
          items: [
            { n: 22, q: "Where should the top of a computer screen be?", opts: ["at arm's length", "roughly at eye level", "below eye level", "level with the keyboard"], ans: 1 },
            { n: 23, q: "What should staff do if their feet do not reach the floor?", opts: ["lower their chair", "ask for a footrest", "stand while working", "report it to their manager"], ans: 1 },
            { n: 24, q: "Why should frequently used items be kept nearby?", opts: ["to save time", "to keep the desk tidy", "to avoid stretching", "to protect the items"], ans: 2 },
            { n: 25, q: "What does the guide say about breaks?", opts: ["One long break is better than several short ones.", "Short, frequent breaks are more effective.", "Breaks should be taken away from the office.", "Breaks are only needed every few hours."], ans: 1 },
            { n: 26, q: "Who can arrange a workstation assessment?", opts: ["the line manager", "the training committee", "the health and safety officer", "a doctor"], ans: 2 },
            { n: 27, q: "Which staff are entitled to a free eye test?", opts: ["all new employees", "staff who use a computer for most of the day", "staff with back pain", "part-time staff only"], ans: 1 }
          ]
        }
      ]
    },
    {
      title: "Section 3",
      heading: "The return of the cargo bike",
      text: [
        "A. For most of the twentieth century, the bicycle was a working vehicle. Bakers, butchers and postal workers used heavy bicycles with large baskets to deliver goods door to door. As cars and vans became affordable after the 1950s, these bikes gradually disappeared from city streets in most of Europe and North America, surviving mainly as museum pieces and in the memories of older residents.",
        "B. In the last fifteen years, however, the cargo bike has made a remarkable comeback. Modern designs carry loads of up to 250 kilograms, and many are fitted with electric motors that make hills and heavy loads manageable for riders of ordinary fitness. Delivery companies in cities such as Amsterdam, London and Paris now use them for parcels, groceries and restaurant meals.",
        "C. The attraction for businesses is partly financial. A cargo bike costs a fraction of the price of a van, needs no fuel and is cheap to insure. In congested city centres, bikes can also be quicker: they can use cycle lanes, avoid traffic jams and stop directly outside a customer's door instead of searching for a parking space. One study in London found that cargo bikes delivered parcels around 60 per cent faster than vans in the city centre.",
        "D. City authorities have their own reasons to welcome the change. Delivery vans are a growing source of traffic and air pollution, particularly since the rapid increase in online shopping. Replacing even a proportion of them with bikes can reduce emissions and noise. Some cities now offer grants to businesses that buy cargo bikes, and a few have created special loading areas reserved for them.",
        "E. Nevertheless, cargo bikes are not a universal solution. They work best over short distances, typically within five kilometres of a depot, and they are less practical for very large or heavy items such as furniture. Riders are exposed to the weather, and in cities without good cycle lanes they may feel unsafe sharing the road with heavy traffic. Theft is also a concern, as the bikes are valuable and can be difficult to lock securely.",
        "F. To overcome the distance problem, many companies now use small depots, sometimes called micro-hubs, located within the city centre. Large lorries deliver goods to these hubs at night, when roads are quiet, and cargo bikes take them on to their final destinations during the day. This combination allows each vehicle to do what it does best.",
        "G. Interest is no longer limited to businesses. Increasing numbers of families use cargo bikes to take children to school and carry the weekly shopping, sometimes as a replacement for a second car. Whether this trend spreads beyond a few cycling-friendly cities will depend largely on investment in safe infrastructure. Where cycle lanes are wide, continuous and separated from traffic, the cargo bike has shown that a century-old idea can still solve modern problems."
      ],
      groups: [
        {
          type: "match", title: "The text has seven paragraphs, A–G. Choose the correct heading for paragraphs B–F from the list of headings below.",
          options: [["i", "Why companies find cargo bikes attractive"], ["ii", "A partnership between large and small vehicles"], ["iii", "A modern revival"], ["iv", "The limitations of cargo bikes"], ["v", "Benefits for cities"], ["vi", "The history of the postal service"], ["vii", "The cost of electric motors"]],
          items: [[28, "Paragraph B", "iii"], [29, "Paragraph C", "i"], [30, "Paragraph D", "v"], [31, "Paragraph E", "iv"], [32, "Paragraph F", "ii"]]
        },
        {
          type: "mcq", title: "Choose the correct letter, A, B, C or D.",
          items: [
            { n: 33, q: "According to paragraph A, cargo bikes disappeared because", opts: ["they were too slow.", "cars and vans became cheaper.", "cities banned them.", "they were too expensive to repair."], ans: 1 },
            { n: 34, q: "What makes modern cargo bikes easier to ride?", opts: ["lighter frames", "electric motors", "smaller loads", "special cycle lanes"], ans: 1 },
            { n: 35, q: "The study in London found that cargo bikes", opts: ["were cheaper to insure than vans.", "delivered parcels faster than vans in the centre.", "carried more parcels than vans.", "caused less damage to parcels."], ans: 1 },
            { n: 36, q: "Which problem with cargo bikes is NOT mentioned?", opts: ["theft", "bad weather", "high fuel costs", "unsafe roads"], ans: 2 }
          ]
        },
        {
          type: "gap", limit: "ONE WORD ONLY", title: "Complete the summary below.", note: "Choose ONE WORD ONLY from the text for each answer.",
          items: [
            [37, "Companies use small depots known as", "in the city centre.", ["micro-hubs", "microhubs", "micro hubs"]],
            [38, "Lorries bring goods to these depots at", ", when the roads are quiet.", ["night"]],
            [39, "Some families use cargo bikes instead of a second", ".", ["car"]],
            [40, "The spread of cargo bikes will depend on investment in safe", ".", ["infrastructure"]]
          ]
        }
      ]
    }
  ],

  /* ======================= WRITING ======================= */
  writingAcademic: [
    {
      task: 1, min: 150, mins: 20,
      prompt: "The chart below shows the percentage of households with home internet access in four countries in 2005, 2010, 2015, 2020 and 2025. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
      chart: {
        title: "Households with home internet access (%)",
        years: ["2005", "2010", "2015", "2020", "2025"],
        series: [["Korea", [92, 96, 99, 99, 100]], ["Germany", [62, 82, 90, 95, 97]], ["Brazil", [13, 27, 51, 71, 84]], ["India", [2, 6, 15, 38, 61]]]
      },
      keys: ["percentage", "households", "internet", "access", "korea", "germany", "brazil", "india", "increase", "rose", "overall"]
    },
    {
      task: 2, min: 250, mins: 40,
      prompt: "Some people believe that the main purpose of university is to prepare students for employment. Others think universities have broader aims. Discuss both views and give your own opinion.",
      keys: ["university", "universities", "students", "employment", "job", "jobs", "career", "skills", "education", "knowledge"]
    }
  ],
  writingGeneral: [
    {
      task: 1, min: 150, mins: 20,
      prompt: "You recently stayed at a hotel and left something valuable in your room. Write a letter to the hotel manager. In your letter: describe the item you left behind; explain where you think you left it; say what you would like the hotel to do. Begin your letter: Dear Sir or Madam,",
      letter: true,
      keys: ["hotel", "room", "left", "stayed", "item", "return", "send", "manager", "lost"]
    },
    {
      task: 2, min: 250, mins: 40,
      prompt: "In many countries, more and more people are choosing to live alone. What are the reasons for this? Is it a positive or negative development?",
      keys: ["alone", "live", "living", "people", "independence", "family", "reasons", "positive", "negative", "lonely"]
    }
  ],

  /* ======================= SPEAKING ======================= */
  speaking: {
    part1: [
      "Let's talk about where you live. Do you live in a house or an apartment?",
      "What do you like most about the area where you live?",
      "Is there anything you would like to change about your neighbourhood?",
      "Now let's talk about weather. What kind of weather do you enjoy most?",
      "Does the weather affect how you feel?"
    ],
    part2: {
      topic: "Describe a skill that took you a long time to learn.",
      points: ["what the skill is", "when and why you started learning it", "how you learned it", "and explain how you feel about this skill now."]
    },
    part3: [
      "Why do you think some people give up when they are learning a new skill?",
      "Do you think it is better to learn skills from a teacher or by yourself? Why?",
      "Which skills do you think will be most important for young people in the future?",
      "Some people say schools should teach more practical skills. Do you agree?"
    ],
    keys: ["skill", "learn", "learned", "learnt", "practice", "practise", "teacher", "time", "because", "think"]
  }
};
