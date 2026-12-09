# YORK ENGLISH — Website

Static website for YORK ENGLISH. Plain HTML, CSS and JavaScript with no build step, ready for GitHub Pages.

## Pages
| File | Page |
|---|---|
| `index.html` | Home |
| `about.html` | About Us: story, mission, vision, philosophy, values, the YORK promise |
| `programmes.html` | Programmes with level filters and CEFR guide |
| `learning.html` | Quiz arena (vocabulary, grammar, general knowledge, geography) and learning games |
| `resources.html` | Materials, grammar guides, vocabulary cards, articles, videos and the Podcast tab (The York Lounge, `resources.html#podcast`; seven episodes listed as "Coming soon" until the audio is added) |
| `progress.html` | Student progress and the York Salon avatar maker (`js/avatar.js`), all saved in the visitor's browser |
| `contact.html` | Contact details and enquiry form |
| `faq.html` | Frequently asked questions with search (linked in the footer and on Contact) |
| `help.html` | Help Centre: step-by-step guides for everything a visitor can do on the site, grouped by topic, with its own filter box. Linked in the footer, the phone menu and the FAQ |
| `instructors.html` | Our instructors: the formal "Instructor Selection and Quality Standards" policy document (printable) and the instructor profiles. Course cards link to the profiles here. Linked from Programmes, About and the footer |
| `level-test.html` | Free adaptive level test (A1–C2, 22 questions, 8-minute limit) with a results analysis, recommended programmes and an optional score report image (for YORK ENGLISH placement only). Linked from the footer, home, Programmes and FAQ |
| `announcements.html` | Announcements: the featured January 2027 intake (key dates, how to register) and a dated "Latest updates" list. In the main menu as "News" ("Announcements" in the phone menu and footer) |
| `safety.html` | Student safety: commitments, class rules, online safety, reporting a concern (linked in the footer and FAQ) |
| `app.html` | Get the app: install steps for iPhone and Android, with an "Install the app" button where the browser supports it. Linked from the footer and the phone menu |
| `offline.html` | Shown by the app when there's no connection and the page hasn't been saved (not indexed) |

## Where to edit things
- **Navigation, email, footer, enquiry band:** `js/components.js` (the `SITE` object at the top).
- **Newsletter sign-up box (footer, every page):** `newsletter` in the `SITE` object in `js/components.js`. Sign-ups go to Formspree and arrive in your inbox with the subject "Newsletter sign-up". Leave it empty to hide the box. The "Our email newsletter" section of `privacy.html` describes it; update that if you move to another service such as Mailchimp.
- **Programmes (names, levels, objectives, course details):** `js/programmes.js` (`PROGRAMMES` array).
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
  - **Voice-over** (`blooms-taxonomy.html`, currently switched off with `VOICE_OVER = false` at the top of the page; the scenes keep the voice's pacing, snapped to the beat of the upbeat `sfx.groove` tune (104 bpm) so every pop-up sound lands on the beat; `sfx.song` is a calmer tune for use under a voice): the narration is in `lesson-videos/blooms-taxonomy.voice.txt`, one line per clip, with the Mac voice (`# voice: Daniel`) and speed at the top. After changing a line or the voice, run `python3 tools/make-voice.py blooms-taxonomy.voice.txt` inside `lesson-videos/` (macOS) and reload the page; the scenes re-time themselves to the new clips. Write tricky words the way they sound (e.g. `eye-elts` for IELTS). Add `# pitch: +200` to make the voice sound younger.
- **Online-class drawings:** drawn in SVG straight inside the pages, so they use the site's float and twinkle animations: the laptop class on the home page (`hero-art` in `index.html`), and the header pictures on About, Programmes and Contact (`page-hero-art`). The small laptop on each course card is `LAPTOP` in `js/programmes.js`; its screen takes the course category colour.
- **Colourful laptops in page headers:** pages without their own drawing get a laptop from `js/components.js`. Put `<div class="page-hero-art" data-laptop="faq"></div>` in the header and the laptop for that key is drawn. Each key in `LAPTOPS` sets the lid colours and what is on the screen (resources, announcements, progress, faq, help, safety, privacy, instructors, level-test, app, 404, offline).
- **Christmas theme:** set by `christmas` in `SITE` (`js/components.js`). `"auto"` turns it on from 1 December to 6 January, `true` keeps it on and `false` keeps it off. It adds snow, lights under the header, a Santa hat on the logo and Santa hats on the drawings. Anything in an SVG with `class="xmas-only"` only shows while the theme is on. To preview it on any day, add `?xmas=on` to a page address (`?xmas=off` hides it).
- **Student reviews, likes and comments:** the reviews are written into `index.html` (`#student-reviews`), each with a `data-review` id. Likes and comments are saved in Supabase and stay hidden until it is set up:
  1. Create a free project at supabase.com.
  2. Open **SQL Editor**, paste `supabase/review-comments-and-likes.sql` and click **Run**.
  3. In **Project Settings → API**, copy the **Project URL** and the **anon public** key into `reviewsDb` in `js/components.js`.
  To hide a comment, open **Table Editor → review_comments** and set `hidden` to true.
- **Review Proof IDs:** each review card shows a Proof ID, the first 12 characters of the SHA-256 fingerprint of the original screenshot. The originals and `proof-log.csv` live in `review-originals/`, which is in `.gitignore` so they are never published (they show real names). Keep those files exactly as they are: any change, even re-saving, changes the fingerprint. For a new review, save its screenshot as `review-originals/<review-id>.jpg`, run `shasum -a 256 review-originals/<review-id>.jpg`, add the line to `proof-log.csv` and put the first 12 characters on the card.
- **Public proof record:** `review-proofs.json` lists every review's full SHA-256 fingerprint (no names, no screenshots) and is timestamped on the Bitcoin blockchain with OpenTimestamps (`review-proofs.json.ots`). Never edit `review-proofs.json` by hand: any change breaks the timestamp. To add reviews, make a new record (for example `review-proofs-2027-01.json`) and stamp it with `ots stamp <file>` (install with `pip install opentimestamps-client`). A few hours after stamping, `ots upgrade review-proofs.json.ots` adds the final Bitcoin confirmation to the file (opentimestamps.org can also complete it when checking). Visitors can check a screenshot against the record at `help.html#check-proof`; the fingerprint is made in their browser and nothing is uploaded.
- **Logo and lion emblem:** `assets/img/` (`logo.svg`, `logo-white.svg`, `lion-*.svg`, `favicon.svg`). They were traced from the brand board. Replace them with the official vector files if you have them, keeping the same file names.

## App (installable web app)
The site installs on phones as an app from the browser, with no app store.
- **`site.webmanifest`:** app name, colours, icons (`assets/img/icon-*.png`; the `icon-maskable-*` ones have extra space around the lion for Android's round icons) and the long-press shortcuts.
- **`sw.js`:** saves pages, scripts, fonts and images on the phone so the app opens fast and works offline. Pages, scripts and the stylesheet always try the network first, so updates show straight away. Videos are never saved. If you add a new script or page that should work offline from the first visit, add it to `PRECACHE` and raise `VERSION` (e.g. `york-v2`).
- **Install button and app detection:** the end of `js/components.js`. Any button with `data-install` opens the install prompt on Android/Chrome. `<html>` gets the class `is-app` when opened from the home screen.

## Watermarks & motion
- **Faint lion / YORK watermarks:** add `data-wm` to any section, e.g. `<section data-wm="lion:left york:bottom-right">`.
  Positions: `left`, `right`, `top-left`, `top-right`, `bottom-left`, `bottom-right`.
- **Motion** (`js/motion.js`): custom cursor, magnetic buttons, 3D card tilt, scroll progress bar and parallax.
  Cursor/tilt/magnet run only on mouse or trackpad devices; everything switches off for visitors who prefer reduced motion.

## Google Analytics & cookie banner
Put the GA4 Measurement ID (e.g. `G-ABC123XYZ`) in `analyticsId` at the top of `js/components.js`.
When it is set, a consent banner appears for new visitors; analytics cookies are only set after **Accept**
(Google Consent Mode, advertising features always off). "Cookie settings" in the footer reopens the banner.
Tracked events: `generate_lead`, `quiz_start`, `quiz_complete`, `game_complete`, `view_programme_details`, `contact_click`.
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
The Videos tab in `resources.html` (link straight to it with `resources.html#videos`) shows the lesson videos as playable videos: A day in Central Library, Singapore (`assets/video/a-day-in-central-library.mp4`, 15 MB, from `lesson-videos/central-library.html`), How it feels, a laptop by Marina Bay (`assets/video/a-laptop-by-marina-bay.mp4`, 14 MB, from `lesson-videos/esplanade.html`), A day in Oslo (`assets/video/a-day-in-oslo.mp4`, 10 MB, from `lesson-videos/oslo.html`), Bloom's taxonomy (`assets/video/blooms-taxonomy.mp4`, 15 MB, from `lesson-videos/blooms-taxonomy.html`) and phrasal verbs (`assets/video/phrasal-verbs.mp4`, 11 MB, from `lesson-videos/phrasal-verbs.html`), each with a `-poster.jpg`. They are 720p copies of the recordings. To add another lesson, copy the `video-feature` block, keep files around 10–15 MB so they load on mobile data, and remove that lesson's "Coming soon" card if it has one.

## Deploy to GitHub Pages
1. Push this folder to a GitHub repository.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.

## Preview locally
```bash
python3 -m http.server 8000
```
Then open http://localhost:8000.
