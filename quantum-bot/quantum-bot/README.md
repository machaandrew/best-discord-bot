# Quantum Bot

A Discord bot with a ticket system and welcomer for any server.

## Features
- Ticket system with dropdown (Support, Ban Appeal, Donation, Creator Program)
- Auto-pings Owner, Dev, Support roles on new tickets
- Close ticket button inside each channel
- Welcome message + member count embed for new members
- Auto-assigns "Member" role on join
- `/set-welcome` to pick your welcome channel
- Works across multiple servers

## Setup

### 1. Install dependencies
```
npm install
```

### 2. Set environment variables
Copy `.env.example` to `.env` and fill in your values:
```
DISCORD_BOT_TOKEN=your_bot_token
DISCORD_CLIENT_ID=your_client_id
```

### 3. Run the bot
```
npm run dev
```

---

## Deploy to Railway (free, always online)

1. Go to [railway.app](https://railway.app) and sign up
2. Click **New Project → Deploy from GitHub repo**
   - Or use **Deploy from local** and upload this folder
3. Add environment variables in Railway's dashboard:
   - `DISCORD_BOT_TOKEN`
   - `DISCORD_CLIENT_ID`
4. Set the start command to: `npm run dev`
5. Deploy — your bot will be online 24/7

## Deploy to Render (free, always online)

1. Go to [render.com](https://render.com) and sign up
2. Click **New → Web Service** (or Background Worker)
3. Connect your GitHub repo or upload the files
4. Set:
   - **Build command**: `npm install`
   - **Start command**: `npm run dev`
5. Add environment variables:
   - `DISCORD_BOT_TOKEN`
   - `DISCORD_CLIENT_ID`
6. Deploy

---

## Discord Setup

After the bot is running:
1. Invite it to your server using the OAuth2 URL from the Developer Portal
   - Scopes: `bot` + `applications.commands`
   - Permissions: `Manage Channels`, `Manage Roles`, `Send Messages`, `View Channel`, `Read Message History`, `Embed Links`
2. Move the bot's role **above** the Member role in Server Settings → Roles
3. Run `/set-welcome` in your welcome channel
4. Run `/ticket-panel` in your support channel

Slash commands may take up to 1 hour to appear globally after first run.
