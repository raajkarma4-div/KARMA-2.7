# KARMA 2.7 — Starter 0.1.0

A zero-cost-first, modular AI web application starter. This is a real deployable chat shell and secure server-side adapter for an OpenAI-compatible chat API. It is **not** a trained foundation model and does not pretend that image/video generation is active.

## What works now

- Responsive KARMA 2.7 web interface.
- Cloudflare Worker API (`/api/health`, `/api/chat`).
- Server-side API key storage; keys are never sent to the browser.
- Any provider exposing an OpenAI-compatible `/chat/completions` endpoint can be configured.
- Chat and Coding sections use the configured chat model.
- Image, video, voice and research modules are clearly marked as not yet connected.

## Requirements

- Git
- Node.js 20+ and npm
- A Cloudflare account for deployment
- An API provider account/key for actual AI responses (provider access may not be free)

## Run locally

```bash
npm install
cp .dev.vars.example .dev.vars
```

Edit `.dev.vars` with your provider's values. Example format:

```dotenv
AI_BASE_URL=https://provider.example/v1
AI_API_KEY=your_secret_key
AI_MODEL=provider/model-name
```

Then:

```bash
npm run dev
```

Open the local URL printed by Wrangler.

Without provider credentials, the UI and health endpoint still run, but chat returns a clear setup message.

## Deploy to Cloudflare Workers

```bash
npx wrangler login
npx wrangler secret put AI_API_KEY
```

When prompted, paste the API key. Then set non-secret values:

```bash
npx wrangler deploy
```

Set `AI_BASE_URL` and `AI_MODEL` in Cloudflare dashboard → Workers & Pages → karma-27 → Settings → Variables and Secrets. Do not put secrets in frontend JavaScript, GitHub, screenshots, or chat messages.

You can also set the values locally in `.dev.vars` for development. The `.dev.vars` file is ignored by Git.

## API contract

### `GET /api/health`

Returns service status and which modules are configured.

### `POST /api/chat`

Request:

```json
{
  "messages": [
    {"role": "user", "content": "नमस्ते KARMA"}
  ]
}
```

Response:

```json
{
  "answer": "नमस्ते! मैं KARMA 2.7 हूँ।",
  "model": "configured-model"
}
```

## Important zero-budget reality

- Cloudflare's free tier can host the static interface and lightweight Worker API within its current limits.
- Hosting the interface does not provide a GPU.
- Do not assume Hugging Face Inference Providers are free: check current account credits and provider pricing before enabling a model.
- Free model demos/queues can be rate-limited, sleep, change availability, or disallow production use.
- Reliable high-quality image/video generation, native 8K output, and high-volume coding inference cannot be promised at ₹0.
- The architecture deliberately separates the UI from the inference provider so providers can be replaced later.

## Security before public launch

This starter is a development baseline, not a production-ready public AI service. Before allowing public users, add authentication, per-user quotas, abuse protection, request logging with privacy controls, rate limiting, prompt/input limits, provider spend caps, and moderation. Do not add arbitrary code execution to the Worker. Coding-agent execution must run in a separate isolated sandbox.

## Suggested next phases

1. Add authentication and private conversation storage (D1 or another database).
2. Add provider adapters with model capability checks and graceful fallbacks.
3. Add image generation only after selecting a provider with known free quota.
4. Add video generation as an asynchronous job queue; never block a chat request.
5. Add voice and research tools with clear source citations.
6. Add secure coding sandbox and automated tests.
7. Add model evaluation before changing the default model.

## License

Choose and add a license before publishing this repository.
