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
## Tech Stack

- **Electron.js** - Desktop app framework
- **Node.js** - Runtime environment
- **OpenAI API** - Language model integration
- **Axios** - HTTP client
- **electron-store** - Local data persistence

**Theme:** Dark or Light mode

### API Keys
Your API key is stored locally using `electron-store` and never shared. The storage location:
- **Windows:** `%APPDATA%\clippy-ai\config.json`
- **macOS:** `~/Library/Application Support/clippy-ai/config.json`
- **Linux:** `~/.config/clippy-ai/config.json`

