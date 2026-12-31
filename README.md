# PatchFlow marketing site

Plain HTML, CSS and JavaScript on Cloudflare Pages at patchflow.io. No build step.

- `/` index.html. site.js draws the live stage plot (patch-engine.js reads the sentence, all in the browser).
- `/help` help.html
- `/beta-terms` beta-terms.html. Sign-up links to it.
- `/waitlist` sends people to sign-up, because older emails and the app's login page still link there.

Log in and sign up are in account.js. They go straight to Supabase and hand the session to
app.patchflow.io/auth. The key in that file is the public one, the same as in the app.
