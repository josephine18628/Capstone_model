# Kowari setup and what changed

## Run it
1. `npm install --legacy-peer-deps`
2. `npx convex dev` (creates the deployment and regenerates `convex/_generated`)
3. Set these in the Convex dashboard (Settings, Environment Variables):
   - `SITE_URL` – the app address, e.g. `http://localhost:3000`
   - `OPENROUTER_API_KEY` – required for ideas and gaps
   - `OPENROUTER_MODEL` – optional (default is a free DeepSeek model; free models change, so check it still exists)
   - `CONTACT_EMAIL` – your email, sent to OpenAlex and Crossref (they give faster service to polite users)
   - `SEMANTIC_API_KEY` – optional, avoids Semantic Scholar rate limits
   - `RESEARCHER_EMAILS` – comma-separated emails allowed to export usage records
   - `TAVILY_API_KEY` – only for the older project-document features
   - Better Auth: run `npx convex env set BETTER_AUTH_SECRET $(openssl rand -hex 32)`
4. Put `NEXT_PUBLIC_CONVEX_URL` and `NEXT_PUBLIC_CONVEX_SITE_URL` in `.env.local`.
5. `npm run dev`

## What each study function uses
- (a) Idea support: `/generate` -> `api.ideas.generate`
- (b) Gap finding: same call; for a well-studied field the answer is rejected unless it names gaps and every idea addresses one
- (c) Literature: `/literature` -> `api.literature.search`; only papers whose DOI Crossref confirms are shown
- (d) Records of use: `components/session-support.tsx` + `convex/usage.ts`; students see theirs at `/usage`; researchers export with `api.usage.exportAll`

## Tests
`npm test` (literature, ideas and usage logic, all with fake network/clock).
They do NOT prove the live services work. Before the study, do the four acceptance checks by hand with the real services.

## Security
The old code contained a committed private key (`better-auth-config.ts`, `convex/jwtKey.ts`). Both files are deleted here, but the key is still in your git history. Treat it as leaked: do not reuse it, and remove it from history (git filter-repo) or create a fresh repository.

## Host with Docker
The Docker image runs only the Next.js website. The backend (database, ideas, literature, usage records) stays on Convex, so deploy that first.

1. `npx convex deploy` (production deployment). In the Convex dashboard for it, set the environment variables listed above, with `SITE_URL` = your public site address (for example `https://kowari.yourdomain.com`).
2. Create `.env` next to `docker-compose.yml`:
   ```
   NEXT_PUBLIC_CONVEX_URL=https://<your-deployment>.convex.cloud
   NEXT_PUBLIC_CONVEX_SITE_URL=https://<your-deployment>.convex.site
   ```
3. `docker compose up -d --build` -> the site is on port 3000.
4. Put HTTPS in front of it (Caddy, nginx or your host's load balancer). Sign-in will not work reliably over plain http on a public address.

The two NEXT_PUBLIC values are baked in at build time, so rebuild after changing them. Never put API keys in this `.env`; they belong in Convex.
