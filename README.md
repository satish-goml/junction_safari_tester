# WebKit Testing with Playwright

Automated WebKit browser testing for Junction using Playwright with session persistence and mobile device emulation.

## Features

- 🔄 **New Instance Button**: Small circular button in top-right corner to restart the browser session with a fresh context
- 📱 **iPhone 16 Pro Emulation**: Accurate viewport and device settings
- 🍪 **Session Persistence**: Automatically sets session cookies to maintain login state
- ⌨️ **Interactive Mode**: Browser stays open for manual interaction
- 📸 **Screenshot Capture**: Automatically saves screenshots on page load

## Prerequisites

- Node.js (v18 or higher)
- pnpm (or npm/yarn)

## Setup

1. **Install dependencies**:
   ```bash
   pnpm install
   ```

2. **Configure environment variables**:
   - Copy `.env.example` to `.env`:
     ```bash
     cp .env.example .env
     ```
   - Edit `.env` and fill in your values:
     - `BASE_DOMAIN`: Your application domain (e.g., `junction-sandbox.sgcf.in`)
     - `SESSION_VALUE`: Your session cookie value (see below for how to get this)

3. **Get your session cookie**:
   - Open your browser and log into your application
   - Open Developer Tools (F12)
   - Go to **Application** tab → **Cookies**
   - Find the `session` cookie and copy its value
   - Paste this value into `SESSION_VALUE` in your `.env` file

## Usage

Run the test script:

```bash
pnpm test
```

The browser will:
1. Launch in non-headless mode (visible)
2. Navigate to your configured URL with session cookie
3. Display a 🔄 button in the top-right corner
4. Stay open for manual interaction

### New Instance Button

Click the **🔄** button in the top-right corner to:
- Close the current browser context
- Create a fresh new context (clears cache)
- Reload the page with your session cookie

This is useful for testing with a clean slate without restarting the entire script.

## Project Structure

```
.
├── test.webkit.ts      # Main test script
├── .env                # Your environment variables (not committed)
├── .env.example        # Example environment file
├── package.json        # Dependencies and scripts
└── screenshot.png      # Auto-generated screenshot
```

## Configuration

### Device Emulation

Currently configured for **iPhone 16 Pro**:
- Viewport: 402 x 874 px
- Device Scale Factor: 3x
- Touch events enabled
- Mobile user agent

To change the device, modify the `iphone16Pro` object in `test.webkit.ts`.

### Session Cookie Domain

The script automatically uses `BASE_DOMAIN` from your `.env` file for the cookie domain. Make sure this matches your application's domain.

## Troubleshooting

### "SESSION_VALUE, BASE_DOMAIN must be set in .env file"
- Ensure you've created a `.env` file from `.env.example`
- Check that all required values are filled in

### Session expires / logged out
- Your session cookie may have expired
- Get a fresh session cookie from your browser and update `.env`

### Browser doesn't open
- Check that Playwright browsers are installed: `pnpm exec playwright install webkit`

## Scripts

- `pnpm test` - Run the test script once
- `pnpm dev` - Run with watch mode (restarts on file changes)

## License

MIT
