# Teacher guide — WelcomeClass

Full setup guide for teachers. The web app itself stays visual and short;
this document is the long version. Live demo: https://welcomeclass.vercel.app

## What WelcomeClass does

- **Class:** live translated captions from the teacher through a Whisperr
  broadcast room. The teacher speaks Spanish; students read in Russian.
- **Speak:** short spoken exchanges, speech recognition, text-to-speech,
  and a classroom phrasebook (Russian ↔ Spanish).
- **Read:** point the camera at a book page, worksheet, or board note.
  On-device OCR reads the page and translates it.

No student account is needed. Students open a link or scan a QR code.

## The teacher portal (/teach)

Teacher setup now has its own area at https://welcomeclass.vercel.app/teach,
separate from the student app at /app: room and class management, a large
student QR with a "Show on board" view for projecting, the session timer
and restart checklist, and quick fixes. The old Teacher setup links
(/teacher, /app/teacher) redirect there. It shares the same browser-only
teacher/room data as the student app, so a room saved in one shows in
the other.

## Students: scan the teacher QR, save named teachers

Each teacher shows their own student QR code (Teacher area → Student QR,
or the Class screen once a room is connected). The code opens this app
with that teacher's room link in it.

On the Class screen, tap **Scan QR** and point the rear camera at the
code. The app reads it, checks that it really is a class link, and asks
for a name for that teacher (for example "Ana — Maths"). The teacher is
then saved on that device, and tapping their name joins their class.
A student with several teachers saves each one once and switches between
them with one tap; the active teacher is the one whose room is connected.

If the camera is unavailable, a photo of the QR code can be uploaded
instead, or the room link can be pasted by hand. Saved teachers are
stored only in the browser's localStorage on that device: no accounts,
no database, nothing sent to a server. A teacher can be renamed from
their row, and deleted with the two-tap delete button (deleting the
active teacher also disconnects that class).

## Quick start (3 steps)

1. **Room link** — paste the Whisperr room link in the Teacher area (/teach).
2. **Student QR** — show the QR code on the board or print it.
3. **Restart** — free Whisperr sessions can stop after about 2 minutes;
   restart the broadcast and, if the link changed, paste the new link.

## Flavor A: teacher phone

The fastest way to start, with the phone close to you.

1. Open Whisperr on the phone and sign in.
2. Set the source language to Spanish and the target language to Russian.
3. Turn on Share Link / Broadcast.
4. Copy the room link.
5. Paste the room link into WelcomeClass Teacher setup.
6. Generate the student QR code and show it on the board or print it.
7. Place the phone close to the teacher. Prefer a lapel microphone or
   Bluetooth headset if available.
8. Turn on Do Not Disturb, check the battery, and test one sentence
   before class.

## Flavor B: teacher PC plus microphone

The most stable setup for a full lesson.

1. Open the Whisperr Web App on the PC and sign in.
2. Select the correct microphone input. Prefer a USB, wired, or lapel
   microphone.
3. Set the source language to Spanish and the target language to Russian.
4. Turn on Share Link.
5. Copy the stable room link (on the web app the link stays the same
   between broadcasts).
6. Paste the room link into WelcomeClass Teacher setup.
7. Project the student QR code.
8. Test microphone gain, echo, and distance from students before the
   lesson.

## Whisperr free limit and restart flow

Whisperr free web sessions can stop after about 2 minutes. This is a
limit of the free plan, not of this app, and WelcomeClass does not promise
a full free lesson.

Restart checklist (also in the app, on Teacher setup):

1. Start the session timer on the Class screen when you begin speaking.
2. When captions stop, stop the recording in Whisperr and start a new
   broadcast.
3. Copy the new room link if it changed (on the web app the link usually
   stays the same) and paste it into Teacher setup.
4. Tell students to refresh the Class screen if their captions freeze.

On phones, each broadcast can get a new room link, so re-paste it every
time. Students can choose their own reading language inside the Whisperr
room when available; in this setup the default target is Russian.

## Troubleshooting

- **Wrong microphone:** check the microphone selected in Whisperr and in
  the browser. Unplug other microphones and test again.
- **Browser permission blocked:** open the browser site settings, allow
  the microphone, and reload the page.
- **Room link changed:** on phones each broadcast can get a new link.
  Copy the new link and paste it into Teacher setup again.
- **Students cannot hear speech mode:** in the Whisperr room, students
  can turn on Speech mode at the bottom of the room page.
- **Captions lagging:** move closer to the microphone, reduce background
  noise, and restart the session.
- **Noisy classroom:** use a lapel microphone, keep the phone or
  microphone close to the teacher, and close windows if possible.
- **Camera denied (Read):** allow the camera in the browser site
  settings, or use the demo page. Camera access needs HTTPS or localhost.

## The demo (for showing the app, no setup)

The app opens straight into Class and the demo runs without a Whisperr
room, a camera, or a microphone:

- **Class:** a realistic lesson caption stream in Spanish with the Russian
  translation underneath, advancing automatically. Clearly labelled Demo.
- **Speak:** tap any of the three demo phrases to hear and see the
  translation instantly, or tap any phrasebook phrase.
- **Read:** tap “Demo page” — a sample Spanish page is recognised by OCR
  and translated in one tap.

The demo never pretends to be a live class: demo content is labelled
Demo, and a live class is labelled Live.

## Privacy notes for minors

- No accounts. Students open a link or scan a QR code.
- No analytics by default.
- This app does not store audio or photos. Speech recognition and OCR
  run in the browser; captured photos stay on the device and are never
  uploaded by this app.
- The Whisperr room itself is run by the teacher's Whisperr account and
  is subject to Whisperr's own terms and privacy policy. The school
  should review them.
- Any optional translation provider must be reviewed by the school
  before it is enabled, because it would receive text sent for
  translation.
