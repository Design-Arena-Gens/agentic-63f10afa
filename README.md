# OmniCast Studio

OmniCast Studio centralizes inspirational broadcasts across WhatsApp, Telegram, Arattai, and Twitter. Craft short quotes, affirmations, or wellness nudges, select the channels you want, and deliver them in one click.

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Duplicate the environment template and provide your credentials:

   ```bash
   cp .env.local.example .env.local
   ```

   Populate:

   - `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_ID`, `WHATSAPP_GROUP_IDS`
   - `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_IDS`
   - `ARATTAI_WEBHOOK_URLS`, optional `ARATTAI_API_KEY`
   - `TWITTER_BEARER_TOKEN`, `TWITTER_USER_ID`

3. Run the development server:

   ```bash
   npm run dev
   ```

   The app is available at [http://localhost:3000](http://localhost:3000).

4. Lint and build before deployment:

   ```bash
   npm run lint
   npm run build
   ```

## Deployment

The project is optimized for deployment on Vercel.

- `VERCEL_TOKEN` must be available in your environment for CI/CD flows.
- Deploy manually with:

  ```bash
  vercel deploy --prod --yes --token "$VERCEL_TOKEN" --name agentic-63f10afa
  ```

- Verify production after deployment:

  ```bash
  curl https://agentic-63f10afa.vercel.app
  ```

## Channel Notes

- **WhatsApp**: Requires Meta WhatsApp Business API access and pre-approved message templates.
- **Telegram**: Add the bot to each group/channel and grant admin rights.
- **Arattai**: Supply webhook URLs or middleware endpoints that relay payloads to your target groups.
- **Twitter (X)**: Needs a user-context OAuth token with write permissions; rate limits apply.

## License

MIT
