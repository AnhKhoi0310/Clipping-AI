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

2. **Create .env file:**
   - Create a `.env` file in the root directory
   - Add your OpenAI API key:
```
OPENAI_API_KEY="your-api-key-here"
```
3. **Run the app:**
```bash
npm start
```

4. **Optional - Configure via Settings:**
   - Click the settings icon ⚙️
   - Enter your OpenAI API key (if not using .env)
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

