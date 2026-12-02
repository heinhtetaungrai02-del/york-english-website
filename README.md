# YORK ENGLISH — Website

Static website for YORK ENGLISH. Plain HTML, CSS and JavaScript with no build step, ready for GitHub Pages.

## Pages
| File | Page |
|---|---|
| `index.html` | Home |
| `about.html` | About Us: story, mission, vision, philosophy, values, the YORK promise |
| `programmes.html` | Programmes with level filters and CEFR guide |
| `learning.html` | Quiz arena (vocabulary, grammar, general knowledge, geography) and learning games |
| `resources.html` | Materials, grammar guides, vocabulary cards, articles, videos |
| `progress.html` | Student progress (saved in the visitor's browser) |
| `contact.html` | Contact details and enquiry form |
| `faq.html` | Frequently asked questions with search (linked in the footer and on Contact) |
| `login.html` | Student login and account (only active once Firebase is set up) |
| `teacher.html` | Teacher dashboard: every student's progress (teachers only) |

## Where to edit things
- **Navigation, email, phone numbers, footer, enquiry band:** `js/components.js` (the `SITE` object at the top).
- **Programmes (names, levels, objectives, course details):** `js/programmes.js` (`PROGRAMMES` array).
- **Quiz questions:** `js/quiz.js` (`BANK`). Each question is `{ q, a: [4 options], c: correct index, x: explanation }`.
- **Sentence scramble / word match content:** `js/quiz.js` (`SENTENCES`, `PAIRS`).
- **FAQ questions and answers:** `faq.html`. Each question is one `acc-item` block; copy a block to add one. Answers with an `EDIT` comment (locations, fees, class times) need your real details.
- **Colours, fonts, spacing:** CSS variables at the top of `css/style.css`.
- **Logo film (homepage "Watch" section):** `js/logo-film.js` draws the 8-second logo animation and its background tune live on a canvas when the visitor presses play. To export it as an MP4/WebM video (white, navy or transparent; 16:9, 1:1 or 9:16), open `logo-animation/york-logo-animation.html` in Chrome and click **Record video**.
- **Logo and lion emblem:** `assets/img/` (`logo.svg`, `logo-white.svg`, `lion-*.svg`, `favicon.svg`). They were traced from the brand board. Replace them with the official vector files if you have them, keeping the same file names.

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

## Student login (Firebase)
Students log in with an email and password that **you** create. Their quiz progress is then saved to their
account (so it follows them to any device), and teachers see everyone's progress on `teacher.html`.
It is switched off until the `firebase` values in `js/components.js` are filled in. The free Firebase plan (Spark) is enough.

Code: `js/account.js` (login state and progress sync), `js/account-firebase.js` (Firebase connection),
`firestore.rules` (security rules). Firebase is only downloaded on the login, progress and teacher pages,
or after a student has logged in, so normal visitors don't load it.

**One-time setup** (about 15 minutes, at https://console.firebase.google.com with the school's Google account):
1. **Add project** named e.g. `york-english`. Google Analytics for the project is not needed.
2. **Build > Authentication > Get started > Sign-in method > Email/Password**: turn on the first switch only, then Save.
3. **Authentication > Settings > Authorized domains**: add `www.yorkedu.study` and `yorkedu.study`.
4. **Authentication > Settings > User actions**: untick **Enable create (sign-up)** so only you can create accounts.
5. **Build > Firestore Database > Create database**: location `asia-southeast1 (Singapore)`, start in **production mode**.
6. **Firestore Database > Rules**: replace everything with the contents of `firestore.rules`, then **Publish**.
7. **Project settings (gear icon) > General > Your apps > Web (`</>`)**: nickname `York website`, leave Hosting unticked, Register.
   Copy `apiKey`, `authDomain`, `projectId` and `appId` into `firebase` in `js/components.js` and publish the site.
   (These values are meant to be public; the security rules protect the data.)

**Add a student:** Authentication > Users > **Add user** > their email and a starting password. Send both to the student.
They can reset the password themselves with "Forgot your password?" on the login page.
For students under 18, get a parent's or guardian's agreement first (the privacy policy says so).

**Make someone a teacher:** add them as a user, copy their **User UID** from the Users list, then in
Firestore Database > **Start collection** `teachers` (or open it) > **Add document** with Document ID = that UID,
any field (e.g. `role` = `teacher`) > Save. They'll see "Teacher dashboard" after logging in.

**Remove a student:** delete them in Authentication > Users, and delete their document in Firestore > `students`.

## Search engines
`sitemap.xml` and `robots.txt` are at the site root. Add any new page to `sitemap.xml`.

## Enquiry form
By default the form opens the visitor's email app with the enquiry pre-filled to nest@yorkedu.study.
To receive submissions directly instead, create a form endpoint (for example with Formspree) and paste its URL into
`data-endpoint=""` on the `<form>` in `contact.html`.

## Videos
The video cards in `resources.html` are marked "Coming soon". When the videos are ready, link each card to its video.

## Deploy to GitHub Pages
1. Push this folder to a GitHub repository.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.

## Preview locally
```bash
python3 -m http.server 8000
```
Then open http://localhost:8000.
