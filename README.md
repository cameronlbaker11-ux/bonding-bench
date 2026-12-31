# Bonding Sandbox

A free chemistry lab where you can see the atoms. Build any molecule, watch it take its real shape, and set reactions going in 3D: every element, bonds that form and break by the physics, experiments, games and practice questions. It is a single HTML file with no build step.

**Live:** https://bondingsandbox.com · **About, teachers and privacy:** https://bondingsandbox.com/about.html

## Use it on another site

```html
<iframe src="https://bondingsandbox.com/"
        style="width:100%;height:90vh;border:0" allow="fullscreen"></iframe>
```

## Files

- `index.html`: the whole app
- `about.html`: about, for teachers, privacy policy
- `teachers.html`, `teachers.mp4`, `teachers.jpg`: the page and film for teachers
- `manifest.webmanifest`, `sw.js`, `icon-*.png`: installing as an app and working offline
- `og-image.png`: the picture shown when the link is shared
- `tests/`: Node checks (`node tests/realism.js` and the others)

### The three ways in

Explore, Experiment and Learn are the last block of the style sheet and of the script in `index.html` (`#v2Tabs`, `window.__v2`). `/v2` and `/v3` were trials of this layout and forward to the main page.

## Classes (optional accounts)

Everything works without an account. Classes (a teacher makes a class, students join with a
six-letter code, the teacher assigns experiments and watches progress live) need a small
database. They stay hidden until one is connected.

1. Make a free project at [supabase.com](https://supabase.com).
2. In the project, open **SQL Editor → New query**, paste all of [`supabase/schema.sql`](supabase/schema.sql), and press **Run**.
   Then do the same with [`supabase/feedback.sql`](supabase/feedback.sql), which lets teachers comment on work.
3. In **Authentication → URL Configuration**, set the Site URL to `https://bondingsandbox.com`.
4. In **Authentication → Sign In / Providers → Email**, decide on email confirmation. With it on,
   new accounts must click a link first, and Supabase's built-in mailer only sends a few emails an
   hour, so for a whole class at once either turn confirmation off or add your own SMTP sender
   (Authentication → Emails → SMTP).
5. In **Project Settings → API**, copy the Project URL and the public `anon` / publishable key
   (never the `service_role` / secret key), and put them in `CLASS_CFG` near the
   "Classes: optional accounts" comment in `index.html`.

The public key is meant to be in the page: what each person can read or change is enforced by the
row-level security policies in `schema.sql`.

### Lessons written by AI (optional)

Teachers can describe a lesson and have Claude write it. Without this set up, the same button gives
them a request to paste into any AI chat instead. To switch it on (it needs the classes above):

1. In **SQL Editor**, run [`supabase/lessons.sql`](supabase/lessons.sql). It limits each teacher to 10
   lessons a day, and everyone together to 100. Change the two numbers in it if you like.
2. Make an API key in the [Claude Console](https://platform.claude.com) and set a monthly spend limit there.
   Every lesson is paid for by that account.
3. In Supabase, open **Edge Functions → Secrets** and add it as `ANTHROPIC_API_KEY`. Never put it in
   `index.html` or in this repository.
4. Deploy the function: `npx supabase login`, then
   `npx supabase functions deploy lesson --no-verify-jwt --project-ref YOUR_PROJECT_REF`.
   (The function checks the sign-in itself, through the database.)

The page notices by itself. The instructions the AI gets are made from the page: after changing what
lessons can do, run `node tests/ailesson.js --write` and deploy again.
