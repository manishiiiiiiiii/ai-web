# Comet AI Browser

A modern AI-powered browser alternative inspired by Comet Browser, built with Electron, React, and Google Gemini AI.

## Features

### Core Browser Features
- **Workspaces**: Organize tabs into project-based workspaces
- **Ad & Tracker Blocking**: Built-in privacy protection
- **Cross-Platform**: Windows, macOS, and Linux support
- **Modern UI**: Clean, dark theme inspired by Comet Browser

### AI-Powered Features
- **AI Assistant Sidebar**: Always-on AI chat with context awareness
- **Smart Summarization**: Extract and summarize article content
- **Workspace Memory**: AI remembers context within each workspace
- **Voice Input**: Speech recognition for hands-free interaction
- **Smart Navigation**: AI-assisted search and URL suggestions

### Privacy & Security
- **Local-First**: All data stored locally by default
- **Encrypted Sync**: Optional cloud sync with encryption
- **No Tracking**: Built-in ad and tracker blocking
- **User Control**: Complete control over AI memory and data

## Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. **Clone and install dependencies:**
```bash
git clone <repository-url>
cd comet-ai-browser
npm install --legacy-peer-deps
```

2. **Set up environment:**
```bash
cp .env.example .env
# Edit .env and add your Gemini API key
```

3. **Get Gemini API Key:**
   - Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Create a new API key
   - Add it to your `.env` file

4. **Start development:**
```bash
npm start
```

This will start:
- Electron main process
- React development server (Vite)
- Express API server

## Configuration

### Environment Variables

Create a `.env` file with:

```env
# Required for AI features
GEMINI_API_KEY=your_gemini_api_key_here

# Optional settings
PORT=8787
LOCAL_ONLY=false
NODE_ENV=development
```

### Privacy Settings

- **LOCAL_ONLY=true**: Disables all cloud API calls
- **Ad Blocking**: Enabled by default, blocks common trackers
- **Data Storage**: All data stored in local SQLite database

## Architecture

### Frontend (React + Vite)
- **Components**: Sidebar, workspace manager, AI chat
- **State Management**: React hooks for local state
- **Styling**: CSS-in-JS with dark theme

### Backend (Express + SQLite)
- **API Server**: Handles AI requests and data management
- **Database**: SQLite for workspaces, history, memory
- **AI Integration**: Google Gemini for chat and summarization

### Electron Main Process
- **Browser Views**: Multiple workspaces as BrowserView instances
- **IPC Communication**: Secure communication between processes
- **Ad Blocking**: Network request filtering

## Development

### Project Structure
```
comet-ai-browser/
├── electron/           # Electron main process
│   ├── main.js        # Main window and workspace management
│   └── preload.js     # Secure IPC bridge
├── server/            # Express API server
│   ├── index.js       # API routes and AI integration
│   └── storage.js     # SQLite database layer
├── src/               # React frontend
│   ├── components/    # React components
│   └── styles/        # Global styles
└── data/              # SQLite database (auto-created)
```

### Available Scripts

- `npm start`: Start all development servers
- `npm run dev:main`: Electron main process only
- `npm run dev:renderer`: React frontend only  
- `npm run dev:server`: Express API server only
- `npm run build`: Build for production
- `npm run pack`: Package as executable

### Building for Production

```bash
npm run build
```

This creates:
- `dist/`: Built React app
- `release/`: Packaged Electron app

## API Endpoints

### AI Features
- `POST /api/chat`: AI chat with context
- `POST /api/summarize`: Summarize web content

### Data Management
- `GET /api/workspaces`: List all workspaces
- `POST /api/workspaces`: Create new workspace
- `GET /api/history/:workspaceId`: Get browsing history
- `POST /api/history`: Add to history
- `GET /api/memory/:workspaceId`: Get workspace memory

## Privacy & Security

### Data Storage
- **Local Database**: SQLite stores all data locally
- **No Cloud by Default**: All processing happens locally
- **Encrypted Sync**: Optional cloud sync with end-to-end encryption

### Network Protection
- **Ad Blocking**: Blocks common advertising domains
- **Tracker Prevention**: Prevents tracking scripts
- **Secure Requests**: All API calls use HTTPS

### AI Privacy
- **Context Awareness**: AI only sees current workspace context
- **Memory Control**: Users control what AI remembers
- **Local Processing**: Option to run AI models locally

## Troubleshooting

### Common Issues

1. **Electron won't start:**
   - Ensure Node.js 18+ is installed
   - Try `npm install --legacy-peer-deps`

2. **AI features not working:**
   - Check your `.env` file has `GEMINI_API_KEY`
   - Verify API key is valid at Google AI Studio

3. **Database errors:**
   - Delete `data/comet.db` to reset database
   - Ensure write permissions in project directory

### Development Issues

- **Port conflicts**: Change `PORT` in `.env` if 8787 is in use
- **Build errors**: Clear `node_modules` and reinstall
- **Electron crashes**: Check console for error messages

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Roadmap

### Phase 1 (Current)
- ✅ Basic browser with workspaces
- ✅ AI chat and summarization
- ✅ Local storage and memory
- ✅ Ad blocking

### Phase 2 (Next)
- 🔄 Email integration (Gmail/Outlook)
- 🔄 Advanced AI agents
- 🔄 Voice input/output
- 🔄 Cloud sync

### Phase 3 (Future)
- 📋 Mobile app (React Native)
- 📋 Plugin system
- 📋 Enterprise features
- 📋 Self-hosted AI models

