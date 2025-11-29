const { ipcRenderer } = require('electron');
const axios = require('axios');

// DOM Elements
const titleBar = document.getElementById('titleBar');
const minimizeBtn = document.getElementById('minimizeBtn');
const closeBtn = document.getElementById('closeBtn');
const settingsBtn = document.getElementById('settingsBtn');
const chatContainer = document.getElementById('chatContainer');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const clipboardBtn = document.getElementById('clipboardBtn');
const clearBtn = document.getElementById('clearBtn');
const settingsPanel = document.getElementById('settingsPanel');
const closeSettings = document.getElementById('closeSettings');
const saveSettings = document.getElementById('saveSettings');
const resizeHandle = document.getElementById('resizeHandle');

// Settings DOM Elements
const apiKeyInput = document.getElementById('apiKey');
const apiProviderSelect = document.getElementById('apiProvider');
const modelSelect = document.getElementById('model');
const assistantStyleSelect = document.getElementById('assistantStyle');
const themeSelect = document.getElementById('theme');

// State
let chatHistory = [];
let settings = {};
let isProcessing = false;

// Initialize
init();

async function init() {
    // Load settings
    settings = await ipcRenderer.invoke('get-settings');
    applySettings();
    
    // Load chat history
    chatHistory = await ipcRenderer.invoke('get-chat-history');
    renderChatHistory();
    
    setupEventListeners();
}

function setupEventListeners() {
    // Window controls
    minimizeBtn.addEventListener('click', () => {
        ipcRenderer.send('minimize-window');
    });
    
    closeBtn.addEventListener('click', () => {
        ipcRenderer.send('close-window');
    });
    
    // Settings
    settingsBtn.addEventListener('click', toggleSettings);
    closeSettings.addEventListener('click', toggleSettings);
    saveSettings.addEventListener('click', saveSettingsHandler);
    
    // Chat
    sendBtn.addEventListener('click', sendMessage);
    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });
    
    clipboardBtn.addEventListener('click', summarizeClipboard);
    clearBtn.addEventListener('click', clearChat);
    
    // Drag window
    setupDragging();
    
    // Resize window
    setupResizing();
}

// Dragging functionality
function setupDragging() {
    let isDragging = false;
    let currentX;
    let currentY;
    let initialX;
    let initialY;
    
    titleBar.addEventListener('mousedown', (e) => {
        if (e.target === titleBar || e.target.closest('.title')) {
            isDragging = true;
            initialX = e.clientX;
            initialY = e.clientY;
        }
    });
    
    document.addEventListener('mousemove', (e) => {
        if (isDragging) {
            e.preventDefault();
            currentX = e.screenX - initialX;
            currentY = e.screenY - initialY;
            
            const { remote } = require('electron');
            const win = remote.getCurrentWindow();
            win.setPosition(currentX, currentY);
        }
    });
    
    document.addEventListener('mouseup', () => {
        isDragging = false;
    });
}

// Resizing functionality
function setupResizing() {
    let isResizing = false;
    
    resizeHandle.addEventListener('mousedown', (e) => {
        isResizing = true;
        e.preventDefault();
    });
    
    document.addEventListener('mousemove', (e) => {
        if (isResizing) {
            const { remote } = require('electron');
            const win = remote.getCurrentWindow();
            const bounds = win.getBounds();
            
            const newWidth = Math.max(300, e.clientX);
            const newHeight = Math.max(400, e.clientY);
            
            win.setSize(newWidth, newHeight);
        }
    });
    
    document.addEventListener('mouseup', () => {
        isResizing = false;
    });
}

// Settings
function toggleSettings() {
    settingsPanel.classList.toggle('active');
    
    if (settingsPanel.classList.contains('active')) {
        // Load current settings into form
        apiKeyInput.value = settings.apiKey || '';
        apiProviderSelect.value = settings.apiProvider || 'openai';
        modelSelect.value = settings.model || 'gpt-3.5-turbo';
        assistantStyleSelect.value = settings.assistantStyle || 'helpful';
        themeSelect.value = settings.theme || 'dark';
    }
}

async function saveSettingsHandler() {
    settings = {
        apiKey: apiKeyInput.value,
        apiProvider: apiProviderSelect.value,
        model: modelSelect.value,
        assistantStyle: assistantStyleSelect.value,
        theme: themeSelect.value
    };
    
    await ipcRenderer.invoke('save-settings', settings);
    applySettings();
    toggleSettings();
    
    showNotification('Settings saved successfully!');
}

function applySettings() {
    // Apply theme
    if (settings.theme === 'light') {
        document.body.classList.add('light');
    } else {
        document.body.classList.remove('light');
    }
}

// Chat functionality
async function sendMessage() {
    const message = userInput.value.trim();
    if (!message || isProcessing) return;
    
    // Check if API key is set
    if (!settings.apiKey) {
        showError('Please set your API key in settings first.');
        return;
    }
    
    // Add user message
    addMessage(message, 'user');
    userInput.value = '';
    
    // Process message
    await processMessage(message);
}

function addMessage(content, role) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${role}`;
    
    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = role === 'user' ? '👤' : '🤖';
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    contentDiv.textContent = content;
    
    messageDiv.appendChild(avatar);
    messageDiv.appendChild(contentDiv);
    
    // Remove welcome message if present
    const welcomeMessage = chatContainer.querySelector('.welcome-message');
    if (welcomeMessage) {
        welcomeMessage.remove();
    }
    
    chatContainer.appendChild(messageDiv);
    chatContainer.scrollTop = chatContainer.scrollHeight;
    
    // Add to history
    chatHistory.push({ role, content, timestamp: Date.now() });
    saveChatHistory();
}

function showTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message assistant';
    typingDiv.id = 'typingIndicator';
    
    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = '🤖';
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    
    const indicator = document.createElement('div');
    indicator.className = 'typing-indicator';
    indicator.innerHTML = '<div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div>';
    
    contentDiv.appendChild(indicator);
    typingDiv.appendChild(avatar);
    typingDiv.appendChild(contentDiv);
    
    chatContainer.appendChild(typingDiv);
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

function removeTypingIndicator() {
    const typingIndicator = document.getElementById('typingIndicator');
    if (typingIndicator) {
        typingIndicator.remove();
    }
}

async function processMessage(message) {
    isProcessing = true;
    sendBtn.disabled = true;
    
    try {
        // First, use AI to classify the task
        showTypingIndicator();
        const taskInfo = await classifyTask(message);
        removeTypingIndicator();
        
        // Execute the appropriate command based on classification
        const result = await executeTask(taskInfo, message);
        
        if (result) {
            addMessage(result, 'assistant');
        }
    } catch (error) {
        removeTypingIndicator();
        showError('Failed to get response: ' + error.message);
    } finally {
        isProcessing = false;
        sendBtn.disabled = false;
    }
}

async function classifyTask(message) {
    // Use AI to determine what type of task this is
    const classificationPrompt = `You are a task classifier. Analyze the user's message and determine which category it belongs to.

Categories:
1. "open_website" - User wants to open/visit a website (e.g., "open youtube", "go to facebook", "visit google")
2. "calculate" - User wants to do math calculations (e.g., "what is 5+3", "calculate 100/4", "25 times 4")
3. "summarize" - User wants to summarize text or clipboard content (e.g., "summarize this", "tldr", "summarize my clipboard")
4. "ask_anything" - General questions, conversations, or anything else

Respond with ONLY a JSON object in this format:
{
  "task": "task_name",
  "data": "extracted relevant data if any"
}

User message: "${message}"

JSON response:`;

    const response = await axios.post('https://api.openai.com/v1/chat/completions', {
        model: settings.model || 'gpt-3.5-turbo',
        messages: [
            { role: 'system', content: 'You are a task classifier. Return only valid JSON.' },
            { role: 'user', content: classificationPrompt }
        ],
        max_tokens: 150,
        temperature: 0.3
    }, {
        headers: {
            'Authorization': `Bearer ${settings.apiKey}`,
            'Content-Type': 'application/json'
        }
    });
    
    try {
        const result = response.data.choices[0].message.content.trim();
        // Extract JSON if wrapped in markdown code blocks
        const jsonMatch = result.match(/\{[^}]+\}/);
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0]);
        }
        return JSON.parse(result);
    } catch (error) {
        // Default to ask_anything if parsing fails
        return { task: 'ask_anything', data: message };
    }
}

async function executeTask(taskInfo, originalMessage) {
    const { task, data } = taskInfo;
    
    switch(task) {
        case 'open_website':
            return await handleOpenWebsite(originalMessage);
        
        case 'calculate':
            return await handleCalculation(originalMessage);
        
        case 'summarize':
            return await handleSummarize(originalMessage);
        
        case 'ask_anything':
        default:
            showTypingIndicator();
            const response = await callLLM(originalMessage);
            removeTypingIndicator();
            return response;
    }
}

async function handleOpenWebsite(message) {
    // Use AI to extract and format the website URL
    const urlPrompt = `Extract the website name from this message and return the full URL.

Examples:
- "open youtube" → "https://www.youtube.com"
- "go to facebook" → "https://www.facebook.com"
- "visit google.com" → "https://www.google.com"
- "open github" → "https://www.github.com"

User message: "${message}"

Respond with ONLY the URL, nothing else:`;

    showTypingIndicator();
    const response = await axios.post('https://api.openai.com/v1/chat/completions', {
        model: settings.model || 'gpt-3.5-turbo',
        messages: [
            { role: 'system', content: 'You extract website URLs. Return only the URL.' },
            { role: 'user', content: urlPrompt }
        ],
        max_tokens: 50,
        temperature: 0.3
    }, {
        headers: {
            'Authorization': `Bearer ${settings.apiKey}`,
            'Content-Type': 'application/json'
        }
    });
    removeTypingIndicator();
    
    const url = response.data.choices[0].message.content.trim();
    const result = await ipcRenderer.invoke('open-url', url);
    
    if (result.success) {
        return `Opening ${url} in your browser... 🌐`;
    } else {
        return `Failed to open URL: ${result.error}`;
    }
}

async function handleCalculation(message) {
    // Use AI to parse and correct the math expression
    const mathPrompt = `Extract the mathematical expression from this message and fix any typos or errors.

Examples:
- "what is 5 plus 3" → "5 + 3"
- "calculate 100 divded by 4" → "100 / 4"
- "25 tmes 4" → "25 * 4"
- "(10+5)*2" → "(10+5)*2"

User message: "${message}"

Respond with ONLY the corrected mathematical expression using +, -, *, /, and parentheses:`;

    showTypingIndicator();
    const response = await axios.post('https://api.openai.com/v1/chat/completions', {
        model: settings.model || 'gpt-3.5-turbo',
        messages: [
            { role: 'system', content: 'You extract and correct math expressions. Return only the expression.' },
            { role: 'user', content: mathPrompt }
        ],
        max_tokens: 100,
        temperature: 0.3
    }, {
        headers: {
            'Authorization': `Bearer ${settings.apiKey}`,
            'Content-Type': 'application/json'
        }
    });
    removeTypingIndicator();
    
    const expression = response.data.choices[0].message.content.trim();
    
    try {
        const result = evaluateMath(expression);
        if (result !== null) {
            return `${expression} = ${result} 🧮`;
        }
    } catch (error) {
        // Fall back to asking AI to solve it
        showTypingIndicator();
        const aiResponse = await callLLM(`Calculate: ${message}`);
        removeTypingIndicator();
        return aiResponse;
    }
}

async function handleSummarize(message) {
    // Check if user wants to summarize clipboard or provided text
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('clipboard')) {
        const clipboardText = await ipcRenderer.invoke('get-clipboard');
        
        if (!clipboardText || clipboardText.trim() === '') {
            return 'Your clipboard is empty! 📋';
        }
        
        showTypingIndicator();
        const response = await callLLM(`Provide a concise summary of this text:\n\n${clipboardText}`);
        removeTypingIndicator();
        return `📋 Clipboard Summary:\n\n${response}`;
    } else {
        // Summarize the message itself or ask for clarification
        showTypingIndicator();
        const response = await callLLM(message);
        removeTypingIndicator();
        return response;
    }
}

function evaluateMath(expression) {
    // Extract math expression
    const mathMatch = expression.match(/([\d\+\-\*\/\(\)\.\s]+)/);
    if (!mathMatch) return null;
    
    try {
        // Simple math evaluation (safe)
        const sanitized = mathMatch[1].replace(/[^0-9+\-*/().\s]/g, '');
        const result = Function('"use strict"; return (' + sanitized + ')')();
        return result;
    } catch {
        return null;
    }
}

async function callLLM(message) {
    const systemPrompt = getSystemPrompt();
    
    // Build conversation context (last 10 messages)
    const context = chatHistory.slice(-10).map(msg => ({
        role: msg.role === 'user' ? 'user' : 'assistant',
        content: msg.content
    }));
    
    const messages = [
        { role: 'system', content: systemPrompt },
        ...context,
        { role: 'user', content: message }
    ];
    
    const response = await axios.post('https://api.openai.com/v1/chat/completions', {
        model: settings.model || 'gpt-3.5-turbo',
        messages: messages,
        max_tokens: 500,
        temperature: 0.7
    }, {
        headers: {
            'Authorization': `Bearer ${settings.apiKey}`,
            'Content-Type': 'application/json'
        }
    });
    
    return response.data.choices[0].message.content;
}

function getSystemPrompt() {
    const style = settings.assistantStyle || 'helpful';
    const prompts = {
        helpful: 'You are Clippy AI, a helpful and professional desktop assistant. Provide clear, accurate, and concise answers.',
        friendly: 'You are Clippy AI, a friendly and casual desktop assistant. Be warm, conversational, and approachable in your responses.',
        concise: 'You are Clippy AI, a concise desktop assistant. Provide brief, direct answers without unnecessary elaboration.',
        creative: 'You are Clippy AI, a creative and fun desktop assistant. Be imaginative, use emojis, and make interactions enjoyable.',
        technical: 'You are Clippy AI, a technical expert assistant. Provide detailed, accurate technical information with precision.'
    };
    
    return prompts[style] || prompts.helpful;
}

async function summarizeClipboard() {
    if (isProcessing) return;
    
    try {
        const clipboardText = await ipcRenderer.invoke('get-clipboard');
        
        if (!clipboardText || clipboardText.trim() === '') {
            showError('Clipboard is empty!');
            return;
        }
        
        const message = `Summarize this text:\n\n${clipboardText}`;
        addMessage('Summarize clipboard content', 'user');
        
        isProcessing = true;
        sendBtn.disabled = true;
        
        showTypingIndicator();
        const response = await callLLM(message);
        removeTypingIndicator();
        
        addMessage(response, 'assistant');
    } catch (error) {
        removeTypingIndicator();
        showError('Failed to summarize clipboard: ' + error.message);
    } finally {
        isProcessing = false;
        sendBtn.disabled = false;
    }
}

async function clearChat() {
    chatHistory = [];
    await ipcRenderer.invoke('clear-chat-history');
    
    chatContainer.innerHTML = `
        <div class="welcome-message">
            <h2>👋 Hello! I'm Clippy AI</h2>
            <p>Your intelligent desktop assistant</p>
            <div class="quick-commands">
                <div class="command-chip">💬 I can help with anything - ask questions, open websites, do calculations, or summarize text!</div>
            </div>
        </div>
    `;
}

function renderChatHistory() {
    if (chatHistory.length === 0) return;
    
    // Remove welcome message
    const welcomeMessage = chatContainer.querySelector('.welcome-message');
    if (welcomeMessage) {
        welcomeMessage.remove();
    }
    
    chatHistory.forEach(msg => {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${msg.role}`;
        
        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        avatar.textContent = msg.role === 'user' ? '👤' : '🤖';
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        contentDiv.textContent = msg.content;
        
        messageDiv.appendChild(avatar);
        messageDiv.appendChild(contentDiv);
        chatContainer.appendChild(messageDiv);
    });
    
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

async function saveChatHistory() {
    await ipcRenderer.invoke('save-chat-history', chatHistory);
}

function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    chatContainer.appendChild(errorDiv);
    chatContainer.scrollTop = chatContainer.scrollHeight;
    
    setTimeout(() => {
        errorDiv.remove();
    }, 5000);
}

function showNotification(message) {
    // Simple notification - can be enhanced
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 60px;
        left: 50%;
        transform: translateX(-50%);
        background: var(--success);
        color: white;
        padding: 12px 24px;
        border-radius: 8px;
        z-index: 2000;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}
