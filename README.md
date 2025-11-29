# Clippy AI - Floating Desktop Assistant

A modern, floating desktop assistant built with Electron.js and powered by LLM APIs (OpenAI). Ask questions, execute commands, and get intelligent responses right from your desktop.

## Features

✨ **Floating Widget** - Always-on-top, draggable, and resizable window
🤖 **LLM Integration** - Connect to OpenAI API for intelligent conversations
💬 **Chat History** - Persistent conversation history stored locally
📋 **Clipboard Summary** - Instantly summarize clipboard content
🌐 **Website Launcher** - Open websites with voice commands
🧮 **Math Calculator** - Perform quick calculations
🎨 **Customizable** - Multiple assistant styles and themes
⌨️ **Keyboard Shortcuts** - `Ctrl+Shift+A` to toggle visibility

## Quick Start

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- OpenAI API key

### Installation

1. **Install dependencies:**
```bash
npm install
```

2. **Run the app:**
```bash
npm start
```

3. **Configure API Key:**
   - Click the settings icon ⚙️
   - Enter your OpenAI API key
   - Choose your preferred model and assistant style
   - Save settings

## Development

### Project Structure

```
clippy-ai/
├── main.js           # Electron main process
├── renderer.js       # Renderer process (UI logic)
├── index.html        # Main HTML structure
├── styles.css        # Styling
├── package.json      # Dependencies & scripts
└── README.md         # This file
```

### Available Scripts

- `npm start` - Run the app in development mode
- `npm run dev` - Run with DevTools open
- `npm run build` - Build for all platforms
- `npm run build:win` - Build for Windows
- `npm run build:mac` - Build for macOS
- `npm run build:linux` - Build for Linux

## Usage Guide

### Basic Chat
Simply type your question and press Enter or click the send button.

### Commands

**Open Website:**
- "open google.com"
- "open website github.com"

**Math Calculations:**
- "calculate 25 * 4 + 10"
- "2500 / 12.5"

**Summarize Clipboard:**
- Click the clipboard icon 📋
- Or ask "summarize my clipboard"

### Settings

**API Provider:** OpenAI, Anthropic (Claude), or Custom
**Model:** GPT-3.5 Turbo, GPT-4, GPT-4 Turbo
**Assistant Style:**
- Helpful & Professional
- Friendly & Casual
- Concise & Direct
- Creative & Fun
- Technical Expert

**Theme:** Dark or Light mode

### Keyboard Shortcuts

- `Ctrl+Shift+A` (Windows/Linux) or `Cmd+Shift+A` (Mac) - Toggle visibility
- `Enter` - Send message
- `Shift+Enter` - New line in input

## Building for Production

### Windows
```bash
npm run build:win
```
Output: `dist/Clippy AI Setup.exe`

### macOS
```bash
npm run build:mac
```
Output: `dist/Clippy AI.dmg`

### Linux
```bash
npm run build:linux
```
Output: `dist/Clippy AI.AppImage`

## Configuration

### API Keys
Your API key is stored locally using `electron-store` and never shared. The storage location:
- **Windows:** `%APPDATA%\clippy-ai\config.json`
- **macOS:** `~/Library/Application Support/clippy-ai/config.json`
- **Linux:** `~/.config/clippy-ai/config.json`

### Chat History
Conversations are saved locally and persist between sessions.

## Customization

### Adding Custom Commands

Edit `renderer.js` and modify the `handleCommands()` function:

```javascript
async function handleCommands(message) {
    // Add your custom command logic here
    if (message.includes('my custom command')) {
        return { handled: true, response: 'Custom response' };
    }
    
    return { handled: false };
}
```

### Styling

Modify `styles.css` to change colors, fonts, and layout. CSS variables are defined in `:root`:

```css
:root {
    --bg-primary: #1e1e2e;
    --accent: #6366f1;
    /* ... more variables */
}
```

## Troubleshooting

### API Key Not Working
- Ensure you're using the correct API key format
- Check your OpenAI account has available credits
- Verify the model name is correct

### Window Not Draggable
- Make sure you're dragging from the title bar
- The settings button area is not draggable

### App Not Building
- Delete `node_modules` and reinstall: `npm install`
- Clear cache: `npm cache clean --force`
- Check Node.js version: `node --version` (should be v16+)

## Security Notes

- API keys are stored locally and encrypted by the OS
- No data is sent to third parties except your chosen LLM provider
- Chat history is stored locally only

## Tech Stack

- **Electron.js** - Desktop app framework
- **Node.js** - Runtime environment
- **OpenAI API** - Language model integration
- **Axios** - HTTP client
- **electron-store** - Local data persistence

## License

MIT License - Feel free to use and modify!

## Contributing

Contributions welcome! Please feel free to submit a Pull Request.

## Roadmap

- [ ] Support for more LLM providers (Anthropic, Local models)
- [ ] Voice input/output
- [ ] Plugin system for custom commands
- [ ] Multi-language support
- [ ] Screen capture and analysis
- [ ] Integration with productivity tools
- [ ] Custom hotkeys configuration

## Support

For issues, questions, or suggestions, please open an issue on GitHub.

---

Made with ❤️ using Electron.js and AI
