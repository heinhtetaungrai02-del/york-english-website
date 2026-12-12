# YORK ENGLISH — Website

Static website for YORK ENGLISH. Plain HTML, CSS and JavaScript with no build step, ready for GitHub Pages.

## Pages
| File | Page |
|---|---|
| `index.html` | Home |
| `about.html` | About Us: story, mission, vision, philosophy, values, the YORK promise |
| `programmes.html` | Programmes with level filters and CEFR guide |
| `learning.html` | Quiz arena (vocabulary, grammar, general knowledge, geography), the smart word trainer (`#words`) and learning games |
| `resources.html` | Materials, grammar guides, vocabulary cards, articles, videos and the Podcast tab (The York Lounge, `resources.html#podcast`; seven episodes listed as "Coming soon" until the audio is added) |
| `progress.html` | The personal learning path (`#path`, `js/path.js`), student progress and the York Salon avatar maker (`js/avatar.js`), all saved in the visitor's browser |
| `contact.html` | Contact details and enquiry form |
| `faq.html` | Frequently asked questions with search (linked in the footer and on Contact) |
| `help.html` | Help Centre: step-by-step guides for everything a visitor can do on the site, grouped by topic, with its own filter box. Linked in the footer, the phone menu and the FAQ |
| `instructors.html` | Our instructors: the formal "Instructor Selection and Quality Standards" policy document (printable) and the instructor profiles. Course cards link to the profiles here. Linked from Programmes, About and the footer |
| `level-test.html` | Free adaptive level test (A1–C2, 22 questions, 8-minute limit) with a results analysis, recommended programmes and an optional score report image (for YORK ENGLISH placement only). Linked from the footer, home, Programmes and FAQ |
| `announcements.html` | Announcements: the featured January 2027 intake (key dates, how to register) and a dated "Latest updates" list. In the main menu as "News" ("Announcements" in the phone menu and footer) |
| `library.html` | York Library: original graded texts A1–C2 with tap-a-word meanings, Listen (browser voice) and a quiz. Texts live in `STORIES` in `js/library.js`; scores stay on the device |
| `esg.html` | Our ESG commitments: environmental, social, governance and UN SDG 4 (linked in the footer and About). Only list what York English already does |
| `safety.html` | Student safety: commitments, class rules, online safety, reporting a concern (linked in the footer and FAQ) |
| `today.html` | Today: the app's daily screen (the installed app opens here). Word and phrase of the day with a Listen button, a 3-question daily lesson (100–250 XP once a day), flashcards, a day streak with the last 7 days, the lesson videos and a daily calendar reminder (Apple Calendar file or Google Calendar). Linked from the phone menu, the footer and the app page |
| `app.html` | Get the app: install steps for iPhone and Android, with an "Install the app" button where the browser supports it. Linked from the footer and the phone menu |
| `offline.html` | Shown by the app when there's no connection and the page hasn't been saved (not indexed) |
| `teachers.html` | Teacher portal and school system: sign-in for teachers and office staff, with class rosters, attendance, homework & marks, lesson plans, and for staff the dashboard, student records, admissions, timetable, fees, reports, announcements, roles and change log (`js/teachers.js`, `js/school.js`, `css/teachers.css`). Linked as "Teacher login" at the bottom of the footer; not indexed and not in `sitemap.xml`. See "Teacher portal" below |

## Where to edit things
- **Navigation, email, footer, enquiry band:** `js/components.js` (the `SITE` object at the top).
- **Newsletter sign-up box (footer, every page):** `newsletter` in the `SITE` object in `js/components.js`. Sign-ups go to Formspree and arrive in your inbox with the subject "Newsletter sign-up". Leave it empty to hide the box. The "Our email newsletter" section of `privacy.html` describes it; update that if you move to another service such as Mailchimp.
- **Programmes (names, levels, objectives, course details):** `js/programmes.js` (`PROGRAMMES` array).
- **Class timetable (`programmes#timetable`):** `TIMETABLE` in `js/programmes.js`: one line per class with its days (0 = Monday), Myanmar start and end times, weeks and first class date; the fee and details come from the matching course in `COURSES`. The page works out the last class date, the countdown to the first class, the course status ("Starts in 24 days", "Week 3 of 10") and Singapore times by itself. Styles are in `css/timetable.css` (plain, in the site's usual style). Keep the FAQ answer "When do classes start?" in `faq.html` in step.
- **Today page (word of the day, phrases, flashcards, videos):** `js/daily.js`. `WORDS` (120 words) is `[word, part of speech, level, meaning, example]` and `PHRASES` (60 phrases) is `[phrase, meaning]`; one of each is chosen per day, in order, and every word is also a flashcard. Add new lesson videos to `VIDEOS` there too. Streak days and points use My Progress (`york-progress-v1`); lesson results and known flashcards are in `york-daily-v1`, all on the student's device.
- **Smart word trainer (`learning.html#words`):** `js/words.js`. Words are in `WORDS` at the top: `{ w: "word", l: 0–5 (A1 … C2), t: "topic", m: "meaning", ex: "example sentence" }`. Use a topic from the level test (e.g. `phrasal verbs`, `idioms`) so the trainer and learning path can match words to what a student needs. Never change the spelling of a live word: saved progress is linked to it. It's spaced repetition (SM-2 style): new words repeat after 1 and 10 minutes, then 1 day, 3 days, about a week and longer; Forgot/Hard/Got it/Easy change the gap. New words per day (default 10) can be changed in the trainer's Settings. Saved in this browser only (`york-words-v1`). "Listen" appears only when the device has a built-in (offline) English voice.
- **Learning path (`progress.html#path`, plus a "Your plan today" card on the home and Learning pages):** `js/path.js`. Built on the device from the saved level test result, the word trainer and quiz scores: level and skills, a daily plan that ticks itself off (review words, learn new words, one round or article for the weakest skill) and "Work on next" cards for the test's weak topics. To point a grammar topic at a guide, edit `GUIDES` at the top. The small card only shows for returning learners (a saved test result or a started trainer). `learning.html?quiz=grammar#arena` (or `vocab`, `gk`, `geo`) opens the quiz arena on that topic.
- **Quiz questions:** `js/quiz.js` (`BANK`). Each question is `{ q, a: [4 options], c: correct index, x: explanation }`.
- **Sentence scramble / word match content:** `js/quiz.js` (`SENTENCES`, `PAIRS`).
- **FAQ questions and answers:** `faq.html`. Each question is one `acc-item` block; copy a block to add one. Answers with an `EDIT` comment (locations, fees, class times) need your real details.
- **Announcements:** add new items to the top of "Latest updates" in `announcements.html`. The "Registration opens 16 December" label and button there switch to "now open" by themselves on that date (small script at the bottom of the page).
- **Student safety rules:** `safety.html`. Only list commitments York English actually keeps; add new ones (e.g. teacher background checks) once they're in place.
- **Level test questions:** `js/level-test.js` (`BANK` at the top). Each question has a skill (`g` grammar, `v` vocabulary, `r` reading), a level (`l`: 0 = A1 … 5 = C2), a topic and 4 answers with the correct one first (they are shuffled on screen). Keep at least 3 questions per skill and level so the test can adapt. The rules and privacy notice students must agree to are in `intro()` in the same file; if you change what the test collects or sends, update that notice and the "Free level test" section of `privacy.html` too.
- **Help Centre topics:** `help.html`. Each topic is one `acc-item` block with a short, unique `id` (the site search links to `help.html#that-id` and opens it). When a page or feature changes, update its steps here too.
- **Site search (magnifying glass in the header, or press `/` or Ctrl/⌘ + K):** `js/search.js`. Pages and sections are listed in `PAGES` at the top (add extra words people might type to `k`); help topics, FAQ questions, resources and courses are read from `help.html`, `faq.html`, `resources.html` and `js/programmes.js` automatically. FAQ questions need an `id` to show up. Searches stay on the visitor's device.
- **FAQ helper ("Ask us" chat bubble):** `js/faq-helper.js`. It answers from `faq.html` automatically, so new FAQ questions work straight away. To teach it new words (e.g. "tuition" means fees), add them to `SYNONYMS` at the top. Questions never leave the visitor's device.
- **Colours, fonts, spacing:** CSS variables at the top of `css/style.css`.
- **Logo film (homepage "Watch" section):** `js/logo-film.js` draws the 8-second logo animation and its background tune live on a canvas when the visitor presses play. To export it as an MP4/WebM video (white, navy or transparent; 16:9, 1:1 or 9:16), open `logo-animation/york-logo-animation.html` in Chrome and click **Record video**.
- **Lesson videos:** `lesson-videos/` holds animated lesson-video makers in the York style (logo intro, music, quiz, end card). Open a lesson page (e.g. `lesson-videos/phrasal-verbs.html`) in Chrome, choose 16:9 or 9:16 and click **Record video**. To make a new lesson, copy `phrasal-verbs.html` and edit the `VERBS`/`QUIZ` lists and scenes at the top; the shared engine is `lesson-videos/york-video-kit.js`.
  - **How it feels: a laptop by Marina Bay** (`esplanade.html`): English for feelings (B1) at the Esplanade Outdoor Theatre, Singapore, with seven moments from 5:30 to 8:30 PM (the sky turns from afternoon to night), no quiz, and a Singapore-night city-pop tune (`sfx.citypop`, 116 bpm, with gamelan-style bells at section changes). Edit the `MOMENTS` list at the top. The kit also has `sfx.branyo`, a branyo-style folk tune, if you want a Kristang feel.
  - **A day in Oslo** (`oslo.html`): travel English with six stops around Oslo, no quiz, and a Nordic tune (`sfx.nordic`, 108 bpm). Edit the `STOPS` list at the top; scenes are timed in beats so the pop-up sounds stay on the beat.
  - **A day in Central Library, Singapore** (`central-library.html`): library English (A2–B1) with six stops at Central Library on Victoria Street (the street, help desk, bookshelves, quiet zone, reference library and self-checkout), no quiz, and a calm Singapore lo-fi tune (`sfx.sglofi`, 84 bpm: soft piano and a lo-fi beat with a guzheng melody, gamelan bells and light kompang; no drums in the Quiet Zone). About 2 minutes. Edit the `STOPS` list at the top; keep each `means` short (about 30 characters) so it fits on one line in the 9:16 format.
  - **A day in Sydney** (`sydney.html`): travel English (A2–B1) with six stops around Sydney (the airport, the Opera House, Harbour Bridge, a café in The Rocks, the bus and Bondi Beach), no quiz, a little Australian English (G'day, no worries, arvo, brekkie, cheers) and a sunny surf-pop tune (`sfx.harbour`, 112 bpm: ukulele-style strums, a shaker, claps and a whistled melody). About 1½ minutes. Edit the `STOPS` list at the top; keep each `means` short (about 30 characters) so it fits on one line in the 9:16 format, and `short` is the label on the 16:9 route map.
  - **A day in London** (`london.html`): travel English (A2–B1) with six stops around London (Heathrow Airport, the Tube, Big Ben, a tea room, Borough Market and Hyde Park), no quiz, a little British English (hiya, cheers, brilliant, a cuppa, the loo, queue) and a bright Britpop tune (`sfx.london`, 120 bpm: jangly guitar, piano, tambourine, a walking bass and a whistled hook, with the old Westminster chime at each new section). About 1½ minutes. Edit the `STOPS` list at the top; keep each `means` short (about 30 characters) so it fits on one line in the 9:16 format, and `short` is the label on the 16:9 route map.
  - **Voice-over** (`blooms-taxonomy.html`, currently switched off with `VOICE_OVER = false` at the top of the page; the scenes keep the voice's pacing, snapped to the beat of the upbeat `sfx.groove` tune (104 bpm) so every pop-up sound lands on the beat; `sfx.song` is a calmer tune for use under a voice): the narration is in `lesson-videos/blooms-taxonomy.voice.txt`, one line per clip, with the Mac voice (`# voice: Daniel`) and speed at the top. After changing a line or the voice, run `python3 tools/make-voice.py blooms-taxonomy.voice.txt` inside `lesson-videos/` (macOS) and reload the page; the scenes re-time themselves to the new clips. Write tricky words the way they sound (e.g. `eye-elts` for IELTS). Add `# pitch: +200` to make the voice sound younger.
- **School look and phone layout:** in `css/style.css`, the "School look" block sets the 15px base text size, the slightly smaller Bebas Neue headings and the wide one-per-row course and programme cards. The last block, "Phones look like a small desktop", gives screens under 640px a 13.5px base and the desktop's side-by-side layouts (title beside the laptop, two-column cards, four stats in a row). Course cards are split into `.course-main` (text) and `.course-side` (fees, teacher, button); programme cards into `.prog-main` and `.prog-side`, with their facts always shown.
- **Online-class drawings:** drawn in SVG straight inside the pages, so they use the site's float and twinkle animations: the laptop class on the home page (`hero-art` in `index.html`), and the header pictures on About, Programmes and Contact (`page-hero-art`). The small laptop on each course card is `LAPTOP` in `js/programmes.js`; its screen takes the course category colour.
- **Christmas theme:** set by `christmas` in `SITE` (`js/components.js`). `"auto"` turns it on from 1 December to 6 January, `true` keeps it on and `false` keeps it off. It adds snow, lights under the header, a Santa hat on the logo and Santa hats on the drawings. Anything in an SVG with `class="xmas-only"` only shows while the theme is on. To preview it on any day, add `?xmas=on` to a page address (`?xmas=off` hides it).
- **Student reviews, likes and comments:** the reviews are written into `index.html` (`#student-reviews`), each with a `data-review` id. Likes and comments are saved in Supabase and stay hidden until it is set up:
  1. Create a free project at supabase.com.
  2. Open **SQL Editor**, paste `supabase/review-comments-and-likes.sql` and click **Run**.
  3. In **Project Settings → API**, copy the **Project URL** and the **anon public** key into `reviewsDb` in `js/components.js`.
  To hide a comment, open **Table Editor → review_comments** and set `hidden` to true.
- **Review Proof IDs:** each review card shows a Proof ID, the first 12 characters of the SHA-256 fingerprint of the original screenshot. The originals and `proof-log.csv` live in `review-originals/`, which is in `.gitignore` so they are never published (they show real names). Keep those files exactly as they are: any change, even re-saving, changes the fingerprint. For a new review, save its screenshot as `review-originals/<review-id>.jpg`, run `shasum -a 256 review-originals/<review-id>.jpg`, add the line to `proof-log.csv` and put the first 12 characters on the card.
- **Public proof record:** `review-proofs.json` lists every review's full SHA-256 fingerprint (no names, no screenshots) and is timestamped on the Bitcoin blockchain with OpenTimestamps (`review-proofs.json.ots`). Never edit `review-proofs.json` by hand: any change breaks the timestamp. To add reviews, make a new record (for example `review-proofs-2027-01.json`) and stamp it with `ots stamp <file>` (install with `pip install opentimestamps-client`). A few hours after stamping, `ots upgrade review-proofs.json.ots` adds the final Bitcoin confirmation to the file (opentimestamps.org can also complete it when checking). Visitors can check a screenshot against the record at `help.html#check-proof`; the fingerprint is made in their browser and nothing is uploaded.
- **Logo and lion emblem:** `assets/img/` (`logo.svg`, `logo-white.svg`, `lion-*.svg`, `favicon.svg`). They were traced from the brand board. Replace them with the official vector files if you have them, keeping the same file names.

## Teacher portal and school system
`teachers.html` is where teachers manage their classes and their profile on the website. The person icon in the header (and "Teacher login" in the footer and phone menu) opens it. Each teacher signs in with email and password and sees only their own classes:
- **Roster:** students in the class (name, level, email, phone, notes), with each student's attendance rate and homework average. Students who leave can be marked "not in this class" so their records stay.
- **Attendance:** pick a lesson and tap P (present), L (late), A (absent) or E (excused) for each student, with an optional note. Each tap saves straight away. "Mark all present" fills in everyone not yet marked. Below it, a register shows the last 8 lessons.
- **Homework & marks:** set homework (title, instructions, due date, "marked out of"), then record "handed in", a score and a comment for each student and press **Save marks**.
- **Lesson plans:** one card per lesson (date, time, topic, objectives, plan, materials and links, planned / taught / cancelled), with Upcoming / Past / All filters. "Take attendance" on a card opens that lesson in the Attendance tab.
- **My website profile:** each teacher writes their own instructor profile for `instructors.html`, like a social-media profile: photo, name, job title, city, flag, colour, "About me", two numbers, qualifications and the courses they teach, with a live preview. "Show my profile on the website" puts it on the page straight away; untick to hide it. A teacher whose card is already written into `instructors.html` can start from it ("Already on the website?"). A profile whose link name matches an existing card (e.g. `stellar`) replaces that card; other profiles are added after the last card. Photos are cut to a square (600 × 600) and stored in the public `instructor-photos` bucket. Admins can hide or change any profile in **Table Editor → instructor_profiles** (`published`, `sort_order` for the order on the page).
- **Roles:** every account is a **Teacher** (only their own classes), **Office staff** (the whole school's students, admissions, timetable, fees, reports and announcements) or **School admin** (everything, plus **Staff** to change roles and the **Change log**). The menu under the top bar only shows what each role may use, and the database rules enforce the same thing.
- **Dashboard (admin, office):** active students, classes, 30-day attendance, open enquiries, fees this month and still to pay; lessons today and tomorrow; a to-do list of lessons without attendance and admissions follow-ups that are due.
- **Students (admin, office):** one school record per student (`school_students`): contact details, parent or guardian contact for under-18s, status (enquiry, applicant, active, paused, finished, left), level, where they heard about us, next step and office notes (never shown to teachers or the student). **Put in a class** adds them to a class roster linked to the record. **Make school records** links students already in classes. **Delete school record** is for privacy requests; class attendance, marks and payments stay with the class.
- **Admissions (admin, office):** two columns, Enquiries and Applicants, with next steps (overdue ones in red). Move an enquiry to applicant after the level test, then **Put in a class**, or mark **Not joining**.
- **Timetable (everyone):** lessons by week, with each lesson's length (`lessons.duration_min`, 90 minutes by default). Staff see every class and teacher; lessons that overlap for the same teacher are marked as a clash. **Add a term of lessons** makes a lesson on chosen weekdays between two dates (up to 120 at a time), skipping days that already have one.
- **Reports and certificates (everyone, for their classes):** per class and term, each student's attendance and homework percentages, the teacher's comment and level reached. **Share with the student** shows the report in the student portal. **Finished the course** allows a printable certificate numbered `YEC-` and the report id.
- **Announcements (everyone):** to the whole school, to staff only, or to one class. Teachers can post only to their own classes. Whole-school and class messages also show in the student portal; staff-only messages never do.
- **Change log (admins):** every added, changed or deleted student record, class place, class, fee, payment, report, announcement and staff role, with who and when (`audit_log`, written by the database itself; entries can't be changed).
- **Fees (admin, office):** a "Fees" item in the menu. Set each class's course fee (in kyat), give a student a discount, and record payments (cash, KBZPay, WavePay, AYA Pay, CB Pay, bank transfer or other, with the transaction number). Every payment gets a receipt number, `YE-` and its id (payment 123 → `YE-000123`), and **Receipt** opens a page to print or save as PDF. The screen shows expected, collected, still to pay and this month, a chart of the last 6 months, and each student's status (Paid / Part paid / Unpaid), and **Download payments (CSV)** exports the list. Payments are never deleted: a wrong one is **voided** with a reason and stays in the list, crossed out. The tables are `class_fees`, `student_fees` and `payments` (the "Fees and payments" part of `supabase/teacher-portal.sql`; it can be run on its own). A student who has payments can't be deleted; mark them as left instead.
- **Classes:** add, edit, archive (finished classes are hidden but kept) or delete. **Account** changes the teacher's name and password.

## Student portal
`student.html` (`js/student.js`) lets a student see their own classes, next lessons, attendance, homework marks and comments, shared reports and certificates, school and class announcements, and payment receipts. Everything comes from one database function, `student_portal()`, which returns only that student's records and leaves out teacher notes, office notes, attendance notes, the class room link and staff-only messages.

To give a student access: in **Students**, edit their record, add their email and tick **Student portal**. Then invite that email in Supabase (**Authentication → Users → Add user → Send invitation**). Because the record allows it, the new account is linked to the student and no teacher account is made. The invitation link opens the teacher page, which sends students on to `student.html` to choose a password. (The invitation email is worded for teachers; edit `supabase/email-invite.html` if you want a student version.)

### Setting up (once)
1. Use your Supabase project (the same one as review likes and comments is fine), or create a free one at supabase.com.
2. **SQL Editor:** paste `supabase/teacher-portal.sql` and click **Run**.
3. **Authentication → Sign In / Providers:** turn **off** "Allow new users to sign up", so only people you invite can get an account. Keep **Email** turned on.
4. **Authentication → URL Configuration:** set **Site URL** to `https://www.yorkedu.study/teachers` and add `https://www.yorkedu.study/teachers` (and the old `https://www.yorkedu.study/teachers.html`) under **Redirect URLs** (for password-reset emails). For testing on your computer, also add `http://localhost:8000/teachers`.
5. **Project Settings → API Keys:** copy the **Project URL** and the **publishable key** (`sb_publishable_…`, or the legacy **anon** key) into `teacherPortal` in `js/components.js`. If `teacherPortal` is empty the portal uses `reviewsDb`.

**Live setup (December 2026):** Supabase project `york-english` (Free plan, organization "York English"). The script has been run, new sign-ups are off, the Site URL is `https://www.yorkedu.study/teachers`. The teacher invitation email (Authentication → Emails → Invite user) is kept in `supabase/email-invite.html`, with step-by-step instructions for new teachers; paste it there again if you change it, and `teacherPortal` in `js/components.js` points at the project. The whole-school part of the script (roles, student records, reports, announcements, change log, fees and the student portal) was applied on 11 December 2026, after an undo-always test of 43 checks on the live database.

### Adding a teacher
**Authentication → Users → Add user → Send invitation**, and enter the teacher's email. They get an email, click the link, choose a password on `teachers.html`, and can start adding classes. (If an invitation or reset link opens another page of the site, it sends them on to `teachers.html` by itself.) The teacher can add their name under **Account**.

### School admins and office staff
An admin sees and can change every teacher's class, and changes other people's roles in **Staff**. To make the first admin, in **SQL Editor**, run (with the teacher's email):
```sql
update public.teachers set is_admin = true
where id = (select id from auth.users where email = 'teacher@example.com');
```

### Good to know
- **Who sees what:** the database rules in `supabase/teacher-portal.sql` stop anyone who isn't signed in from reading anything, and stop teachers from seeing other teachers' classes. The anon key in `js/components.js` is safe to publish because of these rules.
- **When a teacher leaves:** move their classes first (Table Editor → `classes` → change `teacher_id` to another teacher's id from the `teachers` table), then delete the user in Authentication → Users. A teacher who still has classes can't be deleted, so records aren't lost by mistake.
- **Fee records:** only school staff (admin or office) can read or change fees and payments; ordinary teachers never see Fees and the database refuses them. After saving, only a payment's note and its void mark can change.
- **Privacy:** the "Class records kept by your teacher" and "Student records and the student portal" sections of `privacy.html` describe what the portal stores. Update it if you add new kinds of records.
- **Backups:** the free Supabase plan has no backups you can download. Now and then, download the tables (Table Editor → each table → Export to CSV).

### New-device email code (teachers)
- The first time a teacher signs in on a new phone or computer, the portal emails a 6-digit code. After the code, that device needs only the password.
- `supabase/teacher-device-check.sql` makes the database agree: a teacher's password-only sign-in can't open school data from a device that never passed the code. Students and the public website are not affected.
- The email is Supabase's **Magic Link** email (Authentication → Emails → Magic Link). Its text is kept in `supabase/email-code.html`; it must show `{{ .Token }}` (the code).
- **Lost device:** run the `delete from public.trusted_devices …` line at the end of `supabase/teacher-device-check.sql` for that teacher's email, and ask them to change their password.
- Code: "new-device check" in `js/teachers.js`.

### York Games page and York Quiz Live (class game)
- **York Games** (`games.html`, styles `css/games.css`, script `js/pages/games.js`): all the games in one place, under **Games** in the main menu and the footer. It shows York Quiz Live first, then cards linking to the Learning page games (Quiz arena, Smart word trainer, Sentence scramble, Word match).
- **York Quiz Live** is the name of the live class quiz below.
- **Teacher "go to" links:** `teachers?go=quiz` (York Quiz Live), `teachers?go=board` (York Whiteboard section) and `teachers?go=whiteboard` (back to the whiteboard to start a board). After sign-in, or straight away if already signed in, the portal opens that place. Only these names are accepted. The portal also picks up a sign-in refreshed in another tab.
- **York Whiteboard** (`whiteboard.html`, `js/whiteboard.js`, `css/whiteboard.css`): a class whiteboard with pen, highlighter, eraser, line, rectangle, circle and text, seven colours, three sizes, undo/redo, plain/lined/grid paper, save as PNG and full screen. On your own, nothing is uploaded; the board is kept only in the browser (localStorage `york-whiteboard`).
  - **Draw together:** a signed-in teacher presses **Draw together → Start a shared board** on the whiteboard itself (it uses the portal sign-in in this browser), or opens **York Whiteboard** in the teacher portal (`js/whiteboard-host.js`) and presses **Start a shared board**. A teacher who isn't signed in gets a sign-in link (`teachers?go=whiteboard`) that comes straight back and starts the board (`whiteboard?start=1`). That gives a 6-digit code and opens `whiteboard?code=…`. Students press **Draw together** and type the code, or open the board's own link (`whiteboard?code=123456`, shown with a **Copy link** button on the board and in the portal; phones also get **Share the link…**), which joins straight away. Each finished mark goes to the database, and every screen asks for new marks about once a second. The teacher can lock the board (view only), clear it for everyone and end it. Students can undo only their own marks. Boards end after 12 hours and are deleted after 7 days. A shared board is a fixed 1600 × 900 area scaled to each screen. Database: `supabase/whiteboard.sql` (run once). Tokens are kept in localStorage `york-wb-rooms`. Keys: P, H, E, L, R, O, T for tools; Ctrl/Cmd+Z undo; Ctrl/Cmd+Y redo; Shift keeps rectangles and circles square/round.

- Teachers: **Live quiz** in the teacher portal. Start a game from the ready-made questions (the `BANK` in `js/quiz.js`) or from their own saved quizzes, then show the game on the class screen (there's a **Full screen** button).
- Students: **yorkedu.study/play**. They type the 6-digit game PIN and their name, pick an avatar (18 real animals drawn flat in `js/quiz-avatars.js`, with a background colour and an extra like glasses or a party hat) and answer on their phone. No account needed.
- Avatars show in the waiting room, on the leaderboard and on the podium. A question's points stay hidden on the phone until the answer is shown. Link on the Learning page and in search.
- Points: 500 for a right answer, plus up to 500 more for answering quickly. The answer shows when time is up or when everyone has answered.
- The teacher can remove a player by clicking their name in the waiting room.
- Database: `supabase/live-quiz.sql` (tables `quiz_sets`, `quiz_games`, `quiz_players`, `quiz_answers`, and the `quiz_*` functions). Players can only act through the functions, using a secret token they get when they join. Games end after 6 hours and are deleted after 30 days.
- Code: `js/live-quiz.js` (teacher), `js/play.js` and `play.html` (students), `js/quiz-avatars.js` (avatars), `css/live-quiz.css` (flat colours, no gradients).

## App (installable web app)
The site installs on phones as an app from the browser, with no app store.
- **`site.webmanifest`:** app name, colours, icons (`assets/img/icon-*.png`; the `icon-maskable-*` ones have extra space around the lion for Android's round icons) and the long-press shortcuts.
- **`sw.js`:** saves pages, scripts, fonts and images on the phone so the app opens fast and works offline. Pages, scripts and the stylesheet always try the network first, so updates show straight away. Videos are never saved. If you add a new script or page that should work offline from the first visit, add it to `PRECACHE` and raise `VERSION` (e.g. `york-v2`).
- **Install button and app detection:** the end of `js/components.js`. Any button with `data-install` opens the install prompt on Android/Chrome. `<html>` gets the class `is-app` when opened from the home screen.

## Watermarks & motion
- **Faint lion / YORK watermarks:** add `data-wm` to any section, e.g. `<section data-wm="lion:left york:bottom-right">`.
  Positions: `left`, `right`, `top-left`, `top-right`, `bottom-left`, `bottom-right`.
- **Motion** (`js/motion.js`): a scroll progress bar and a gentle parallax on the watermarks. The custom cursor, magnetic buttons, 3D card tilt and mouse-follow pictures were removed in December 2026 because they overlapped; the drawings still float and twinkle.
  Cursor/tilt/magnet run only on mouse or trackpad devices; everything switches off for visitors who prefer reduced motion.

## Security

- **Content Security Policy:** each of the main pages has a `<meta http-equiv="Content-Security-Policy">` near the top. It lets the browser run and connect to only this site, Supabase (`rtxpdgqqhhicylzfoisu.supabase.co`), Formspree (`formspree.io`) and Google Analytics. Anything else, and any code injected into a page, is blocked.
  - **No inline code.** Put page scripts in `js/pages/<page>.js` (not `<script>…</script>` in the page) and use `data-print` / `data-reload` instead of `onclick="…"` (handled in `js/components.js`). The only inline script allowed is the one-line `document.documentElement.classList.add("js")`, by its hash; if you change it, update the `sha256-…` in every page.
  - **Adding a new outside service** (a video host, a new form service, a font site): add its address to the right part of the policy in every page, or it won't load.
  - The policy is not on the standalone pages in `lesson-videos/` and `logo-animation/`, which have their own inline code.
- **Referrer policy:** `strict-origin-when-cross-origin` on every page, so other sites see only `www.yorkedu.study`, not which page a visitor came from.
- **New-tab links:** `js/components.js` adds `rel="noopener noreferrer"` to any link that opens a new tab, including ones added later by scripts.
- **security.txt:** `.well-known/security.txt` tells security researchers to report problems to nest@yorkedu.study. Update its `Expires` date before 11 December 2027.
- **Not possible here:** GitHub Pages can't send security headers, so a few protections (such as stopping other sites showing this site in a frame) need a host like Cloudflare in front.

## Google Analytics & cookie banner
Put the GA4 Measurement ID (e.g. `G-ABC123XYZ`) in `analyticsId` at the top of `js/components.js`.
When it is set, a consent banner appears for new visitors; analytics cookies are only set after **Accept**
(Google Consent Mode, advertising features always off). "Cookie settings" in the footer reopens the banner.
Tracked events: `generate_lead`, `quiz_start`, `quiz_complete`, `game_complete`, `view_programme_details`, `contact_click`, `word_trainer_level`, `word_trainer_start`, `word_trainer_complete` (counts and level only, never the words or answers).
Leave `analyticsId` empty to switch Analytics and the banner off.

## Search engines & sharing
`sitemap.xml` and `robots.txt` are at the site root. Add any new page to `sitemap.xml` and update its `<lastmod>` date when a page changes.
- **Share preview:** every page has Open Graph tags (`og:title`, `og:description`, `og:image`…), so links shared on Facebook, Telegram, Viber or WhatsApp show `assets/img/og-image.jpg` (1200×630). Copy the block from any page's `<head>` when you add a page.
- **Icons:** `favicon.svg`, plus `favicon-32.png`, `apple-touch-icon.png` (iPhone home screen) and `icon-192.png` / `icon-512.png` (Android, via `site.webmanifest`).
- **404 page:** `404.html` is shown by GitHub Pages for any address that doesn't exist. It uses `<base href="/">` so its links work at any depth.

## Enquiry form
The form in `contact.html` sends enquiries through **Formspree** (`data-endpoint="https://formspree.io/f/mqpqrnrn"`, free plan),
which emails them to the address on the Formspree account. Manage the form, spam settings and saved enquiries at formspree.io.
The hidden `_subject` field sets the email subject and `_gotcha` is a spam trap. If you remove the endpoint (`data-endpoint=""`),
the form falls back to opening the visitor's email app with the enquiry pre-filled to nest@yorkedu.study.
The privacy policy (`privacy.html`, "Enquiries you send us") mentions Formspree; update it if you change form service.

## Videos
The Videos tab in `resources.html` (link straight to it with `resources.html#videos`) shows the lesson videos as playable videos: A day in London (`assets/video/a-day-in-london.mp4`, 5 MB, from `lesson-videos/london.html`), A day in Sydney (`assets/video/a-day-in-sydney.mp4`, 5 MB, from `lesson-videos/sydney.html`), A day in Central Library, Singapore (`assets/video/a-day-in-central-library.mp4`, 15 MB, from `lesson-videos/central-library.html`), How it feels, a laptop by Marina Bay (`assets/video/a-laptop-by-marina-bay.mp4`, 14 MB, from `lesson-videos/esplanade.html`), A day in Oslo (`assets/video/a-day-in-oslo.mp4`, 10 MB, from `lesson-videos/oslo.html`), Bloom's taxonomy (`assets/video/blooms-taxonomy.mp4`, 15 MB, from `lesson-videos/blooms-taxonomy.html`) and phrasal verbs (`assets/video/phrasal-verbs.mp4`, 11 MB, from `lesson-videos/phrasal-verbs.html`), each with a `-poster.jpg`. They are 720p copies of the recordings. To add another lesson, copy the `video-feature` block, keep files around 10–15 MB so they load on mobile data, and remove that lesson's "Coming soon" card if it has one.

## Deploy to GitHub Pages
1. Push this folder to a GitHub repository.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.

## Preview locally
```bash
python3 serve.py
```
Then open http://localhost:8000. `serve.py` serves clean addresses (`/about` opens `about.html`), like GitHub Pages does.

## Clean addresses
Links use clean addresses: `yorkedu.study/about`, not `about.html` (the files keep their `.html` names). GitHub Pages serves `/about` from `about.html`. Old links ending in `.html` still work, and `js/components.js` tidies the address bar to the clean version. When you add a page or a link, write it without `.html` (and `/` for the home page). `review-proofs.json` keeps its original addresses because it is timestamped.

## Red and lion look and short cards (December 2026)

- Page tops and the home hero are text only (no laptop drawings): YORK red, a flat navy diagonal on the right, a big faded white lion over it and a smaller one on the left (CSS blocks "Red and lion look" and "Lions everywhere"). Sections with `section--red` are red too.
- Almost every section has `data-wm="lion:..."` for a faded lion; `york:...` also gives a lion now.
- Course and programme cards are short; "Course details" / "Programme details" opens a pop-up built in `js/programmes.js` (Esc closes it, the keyboard stays inside it). Links such as `programmes.html#ielts` open that card's details.
- Short plain notes (`.page-notice`) sit under the courses (fees in MMK may change, Myanmar time) and on the contact form (under 18). There are no separate legal terms pages.
- A last CSS block, "Consistency fixes", sets one label size and colour rule, one lion strength per background (red .1, navy .08, light .06) and one button size. Keep red sections away from the red page top and the red enquiry band so they don't run together.
- Long text is laid out in cards: the instructor standards (`.doc-grid`, two newspaper columns, one when printed), privacy (`.policy-card`), news (two-column `.updates`) and Help/FAQ questions (two columns from 1100px).
- Backgrounds use artwork from `assets/img/patterns/` (CSS block "Sports-style backgrounds"): `mix-red.svg` (YORK red sweeping into crimson, purple and royal blue, for page tops, red sections and the enquiry band) and `mix-navy.svg` (navy into royal blue with red blades, for navy sections and the footer), plus corner stripe bundles (`stripes-*.svg`) and halftone dots (`halftone-*.svg`). Keep the left side red or navy so white text stays readable. All are precached in `sw.js`.
- Supporters' touches: a knitted scarf (`.scarf`, `knit.svg`) with YORK / LION POWER / COME ON YORK! is added above every enquiry band ("Join the pride") by `js/components.js`; quizzes, the word trainer, the learning path and the level test cheer with "Roar!" and "Lion power!". (Chant banners were tried and removed.) On the home hero the big lion moves: it rises in, then breathes and turns its head slowly with a "roar" swell, and the small left lion sways (CSS block "Hero lion motion"; still when motion is reduced).
- League look on every page (CSS block "League look", rules start with `body` to win over older blocks): page tops and red / navy sections have slanted edges (the next section tucks under the slant), labels are slanted navy chips, the home stats are angled tiles in red / navy / purple-blue / light grey, "Why choose" is a standings-style table (slanted number boxes, white rows), and card grids (programme, course, resource, news, contact, policy, principle, trust and teacher stat cards) have cut corners with a top stripe rotating red, navy, royal blue and purple.
- Sports motion (CSS block "Sports motion", added by the last part of `js/components.js`): the home hero, every page top and the enquiry band get a giant slanted YORK scrolling behind the content (outline and faint fill alternating), light streaks sweeping across now and then, and three blinking chevrons. Still when motion is reduced, hidden when printed.
