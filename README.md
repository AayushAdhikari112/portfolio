# Portfolio

A portfolio website with a password-protected admin panel, built with Node.js and Express.

## Run it

```powershell
npm install
npm start
```

- Site: http://localhost:3000
- Admin: http://localhost:3000/admin

On the first start a `.env` file is created with a random admin password. Open it to see the password, or change it and restart.

## What the admin panel controls

Profile (including photo and résumé), projects, services, skills, experience, education, and messages from the contact form.

The **Overview** tab shows page views for the last 14 days and the most opened projects. Only daily totals are stored (in `data/visits.json`), with no cookies or IP addresses.

Each project also has its own page at `/projects/<title>`.

To get contact messages by email, fill in the `SMTP_*` settings shown in `.env.example` in your `.env` file, then restart.

## Deploying

- Set `SITE_URL` to your public address to get link previews, a canonical URL and a sitemap.

This needs a Node.js host; GitHub Pages cannot run it.

- Set `ADMIN_PASSWORD` and `NODE_ENV=production`, and serve over HTTPS.
- Set `TRUST_PROXY=1` if the host puts a proxy in front of the app.
- Content lives in `data/` and uploads in `uploads/`. Both are kept out of git, so the host needs persistent storage for them, and you should back them up.
