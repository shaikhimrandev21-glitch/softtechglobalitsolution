# SoftTech Global

TanStack Start website with a unified `/admin` route. It uses local JSON and files for development, and MongoDB Atlas + ImageKit when deployed with cloud environment variables.

## Run locally

```sh
npm install
npm run dev
```

Open the localhost URL printed by Vite. The admin sign-in is at `/auth`, then use `/admin`. Local articles and uploaded files remain in the ignored `data/` directory.

## Deploy to Vercel

1. Push this project to GitHub and import it into Vercel. Use Node.js 22, the default `npm run build` build command, and the generated Nitro/Vercel output.
2. Create a MongoDB Atlas database and a dedicated database user with a strong password. Atlas Network Access must allow the machine running the migration and the deployed Vercel functions. Allowlist your current IP for migration; for production, use the outbound IPs configured for the Vercel project (Static IP availability depends on the Vercel plan). Avoid leaving `0.0.0.0/0` open on a production database.
3. In Vercel Project → Settings → Environment Variables, add the values listed in `.env.example`: `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `MONGODB_URI`, `MONGODB_DB`, `IMAGEKIT_PUBLIC_KEY`, `IMAGEKIT_PRIVATE_KEY`, `IMAGEKIT_URL_ENDPOINT`, and `VITE_SITE_URL`.
4. Apply the variables to Production (and Preview if desired), redeploy, and check the deployed home page and `/admin` sign-in.
5. After deployment works, connect `drkapilkhandelwal.com` to the Vercel project in Vercel Domains. Set the DNS records Vercel shows at Hostinger. Do not change DNS before Vercel verifies the domain.

The ImageKit private key and MongoDB connection string are server-only. Never prefix either with `VITE_`, put them in browser code, or commit them. Keep the existing admin password private and use a long unique password for production.

## Migrate current local articles and uploads

Before the first deployment, configure MongoDB and ImageKit values in a private, ignored `.env.local` file alongside `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Keep the local `data/` folder intact and run:

```sh
npm run migrate:cloud
```

The script uploads local blog/gallery files to ImageKit and inserts article, media, and YouTube gallery metadata into MongoDB, keeping existing IDs so article media links continue to work. It stops if the target collections already contain records. Only after backing up the target database, use `npm run migrate:cloud -- --replace` to replace those three collections.

After migration, enter the same values in Vercel Environment Variables and redeploy. Admin uploads then go directly from the browser to ImageKit using a short-lived signed upload authorization; MongoDB stores the ImageKit URL/file ID and article/gallery records. YouTube gallery entries remain YouTube embeds, with their URLs and metadata stored in MongoDB.

Static site photos remain in the repository and are served as ordinary Vercel assets. Local development still uses the local JSON/files unless MongoDB/ImageKit are configured.
