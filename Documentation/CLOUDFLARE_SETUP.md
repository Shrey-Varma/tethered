# Cloudflare Setup Guide

## Prerequisites

1. **Cloudflare Account** (free tier works fine)
   - Sign up at https://dash.cloudflare.com/sign-up
   - No payment required for development/testing

2. **Wrangler CLI** (already installed via npm)
   ```bash
   npx wrangler --version
   ```

## Step-by-Step Setup

### 1. Login to Cloudflare

```bash
npx wrangler login
```

This will:
- Open your browser
- Ask you to authorize Wrangler
- Save credentials to `~/.wrangler/config/default.toml`

### 2. Update wrangler.toml with Your Account Info

Open `wrangler.toml` and add your account details at the top:

```toml
name = "tethered-multiplayer"  # Change this to your preferred worker name
main = "worker/worker.ts"
compatibility_date = "2025-05-08"
compatibility_flags = ["nodejs_compat"]
upload_source_maps = true
preview_urls = true

# Add your account ID here
account_id = "YOUR_ACCOUNT_ID_HERE"  # Get this from step 3 below
```

### 3. Get Your Account ID

**Option A: Via Dashboard**
1. Go to https://dash.cloudflare.com
2. Click on "Workers & Pages" in the left sidebar
3. Your Account ID is shown in the right sidebar

**Option B: Via CLI**
```bash
npx wrangler whoami
```

Copy the Account ID and paste it into `wrangler.toml`

### 4. Create R2 Bucket

```bash
# Create the bucket for room storage
npx wrangler r2 bucket create tethered-multiplayer

# For preview/development environment
npx wrangler r2 bucket create tethered-multiplayer-preview
```

### 5. Set Supabase Secrets

You need to set two secrets from your `.env.local` file:

```bash
# Set SUPABASE_URL
npx wrangler secret put SUPABASE_URL
# When prompted, paste: https://your-project.supabase.co

# Set SUPABASE_ANON_KEY
npx wrangler secret put SUPABASE_ANON_KEY
# When prompted, paste: your-anon-key-from-env-file
```

**Where to find these values:**
- Open your `.env.local` file
- Copy `NEXT_PUBLIC_SUPABASE_URL` → paste as SUPABASE_URL
- Copy `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` → paste as SUPABASE_ANON_KEY

### 6. Deploy the Worker

```bash
npx wrangler deploy
```

You should see:
```
✨ Deployment complete!
🌎 https://tethered-multiplayer.your-subdomain.workers.dev
```

## Complete wrangler.toml Example

```toml
name = "tethered-multiplayer"
main = "worker/worker.ts"
compatibility_date = "2025-05-08"
compatibility_flags = ["nodejs_compat"]
upload_source_maps = true
preview_urls = true

# Replace with your account ID
account_id = "a1b2c3d4e5f6g7h8i9j0"

# Routes (optional - only if using custom domain)
# [[routes]]
# pattern = "multiplayer.yourdomain.com"
# custom_domain = true

[observability]
enabled = true

[assets]
not_found_handling = "single-page-application"
directory = "./dist/client"

# Durable Object configuration
[durable_objects]
bindings = [
    { name = "TLDRAW_DURABLE_OBJECT", class_name = "TldrawDurableObject" },
]

[[migrations]]
tag = "v1"
new_classes = ["TldrawDurableObject"]

# R2 Bucket configuration
[[r2_buckets]]
binding = 'TLDRAW_BUCKET'
bucket_name = 'tethered-multiplayer'
preview_bucket_name = 'tethered-multiplayer-preview'
```

## Verification Checklist

After setup, verify everything works:

- [ ] `npx wrangler whoami` shows your account
- [ ] `wrangler.toml` has your `account_id`
- [ ] R2 buckets created (check with `npx wrangler r2 bucket list`)
- [ ] Secrets set (check with `npx wrangler secret list`)
- [ ] Worker deployed (check dashboard: https://dash.cloudflare.com → Workers & Pages)

## Local Development

For local testing, create a `.dev.vars` file:

```bash
# .dev.vars (DO NOT COMMIT THIS FILE)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key-here
```

Add to `.gitignore`:
```
.dev.vars
```

Then run:
```bash
npx wrangler dev
```

## Environment Variables Summary

| Variable | Where to Set | Purpose |
|----------|-------------|---------|
| `SUPABASE_URL` | Cloudflare Secret | Supabase project URL |
| `SUPABASE_ANON_KEY` | Cloudflare Secret | Supabase public anon key |
| `account_id` | wrangler.toml | Your Cloudflare account ID |

## Troubleshooting

### "No account_id found"
- Add `account_id = "..."` to wrangler.toml
- Get it from `npx wrangler whoami`

### "Bucket not found"
- Create with `npx wrangler r2 bucket create tethered-multiplayer`

### "Secret not set"
- Set with `npx wrangler secret put SUPABASE_URL`

### "Worker subdomain already taken"
- Change `name = "..."` in wrangler.toml to something unique

### "Unauthorized"
- Run `npx wrangler login` again
- Check `~/.wrangler/config/default.toml` exists

## Cost Estimate

**Free Tier Limits:**
- Workers: 100,000 requests/day
- Durable Objects: First 1 million requests/month free
- R2 Storage: 10 GB free storage
- Bandwidth: First 10 GB/month free

**Typical Usage (small team):**
- ~$0-5/month for development/testing
- Scale as needed for production

## Next Steps

1. ✅ Complete this setup
2. Deploy worker: `npx wrangler deploy`
3. Test locally: `npx wrangler dev`
4. Update your Next.js app to point to worker URL
5. Deploy Next.js to Vercel/hosting

## Support

- Cloudflare Docs: https://developers.cloudflare.com/workers/
- Wrangler Docs: https://developers.cloudflare.com/workers/wrangler/
- Discord: https://discord.gg/cloudflaredev
