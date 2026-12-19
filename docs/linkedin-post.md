# LinkedIn draft: WelcomeClass

> Draft for David to publish later. Live demo and code links are filled in below.

---

Two new students joined our school this term. They speak Russian. The class speaks Spanish.

On day one, they could follow almost nothing: not the teacher, not the board, not the worksheet. That is the whole problem, and it is a problem a small tool can actually help with.

So I built **WelcomeClass**: a simple web app with a home page that presents the project and a one-tap demo, and the app itself at `/app`, which opens straight into the class, with three big screens. It is visual first: almost no text to read, one clear action per screen, and a one-tap demo that shows the value in under a minute — no setup, no camera, no microphone.

**Class** shows live translated captions from the teacher, through a Whisperr broadcast room. The teacher speaks Spanish; the students read in Russian.

**Speak** is for short spoken exchanges: a big microphone button, speech recognition, text-to-speech, and a classroom phrasebook. Russian to Spanish, and Spanish to Russian.

**Read** points the camera at a book page, a worksheet, or the board, reads it with on-device OCR, and translates it.

What is real, what is limited, and what is mocked: the Whisperr rooms are real, and so are the microphone, the speech output, the phrasebook, and the OCR. What is limited is honest: free Whisperr sessions can stop after about 2 minutes, so the app has a visible session timer and a restart checklist instead of promising a full free lesson. Phrases outside the built-in phrasebook need an optional translation provider; without one, the app says so plainly instead of inventing a translation.

The stack: Solid 2 (start mode via @solidjs/vite-plugin), Vite, Hono as Vercel Functions, Vercel, Node 26, and i18n in English and Spanish. No accounts, no analytics by default, and the app stores no audio or photos.

Teachers get their own area at /teach, separate from the student app: room and class management, a large student QR with a board view for projecting, the session timer and restart checklist, and quick fixes. Teacher setup comes in two flavors. Phone: open Whisperr, set Spanish to Russian, turn on Share Link, paste the room link, show the student QR code. Or PC plus microphone: same flow in the Whisperr Web App, with a stable room link and a proper microphone. The full guide lives in the repo (docs/teacher-guide.md); the portal itself keeps only three visual steps, so teachers are not reading a manual in the middle of a lesson.

Students join by scanning the teacher's QR code from the Class screen, or by opening the app link. A student can save several named teachers on their own device and switch between them with one tap — no accounts, everything stays in the browser.

Home and live demo: https://welcomeclass.vercel.app — the app itself lives at https://welcomeclass.vercel.app/app
Code: https://github.com/datoga/welcomeclass

I would love feedback from teachers who have newly arrived students in class, and from developers who have built classroom tools: what is missing, what would break on day one, and what would you add first?
