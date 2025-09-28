import { app, BrowserWindow, BrowserView, ipcMain, session } from 'electron';
import path from 'path';
import url from 'url';

const isDev = process.env.NODE_ENV === 'development';
let mainWindow = null;
let activeWorkspaceId = null;
const workspaces = new Map();

function createMainWindow() {
	mainWindow = new BrowserWindow({
		width: 1300,
		height: 900,
		backgroundColor: '#0b0f14',
		titleBarStyle: 'hiddenInset',
		webPreferences: {
			preload: path.join(__dirname, 'preload.js'),
			nodeIntegration: false,
			contextIsolation: true,
			webviewTag: false
		}
	});

	setupNetworkProtections();

	if (isDev) {
		mainWindow.loadURL('http://localhost:5173');
		mainWindow.webContents.openDevTools({ mode: 'detach' });
	} else {
		mainWindow.loadURL(
			url.format({
				pathname: path.join(__dirname, '..', 'dist', 'index.html'),
				protocol: 'file:',
				slashes: true
			})
		);
	}

	mainWindow.on('closed', () => {
		for (const view of workspaces.values()) {
			view.webContents.destroy();
		}
		workspaces.clear();
		mainWindow = null;
	});

	// Create default workspace
	createWorkspace('Home', 'https://perplexity.ai');
}

function setupNetworkProtections() {
	const ses = session.defaultSession;
	// Basic tracker blocking (simple list)
	const blockHosts = [
		'adservice.google.com',
		'googlesyndication.com',
		'doubleclick.net',
		'facebook.net',
		'ads.twitter.com',
		'adnxs.com'
	];

\tses.webRequest.onBeforeRequest((details, callback) => {
		try {
			const requestUrl = new URL(details.url);
			if (blockHosts.some(h => requestUrl.hostname.endsWith(h))) {
				return callback({ cancel: true });
			}
		} catch (_) {}
		callback({});
	});
}

function createWorkspace(name, targetUrl) {
	if (!mainWindow) return null;
	const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
	const view = new BrowserView({
		webPreferences: {
			preload: path.join(__dirname, 'preload.js'),
			contextIsolation: true,
			nodeIntegration: false
		}
	});
	workspaces.set(id, view);
	mainWindow.addBrowserView(view);
	resizeActiveView(view);
	view.webContents.loadURL(targetUrl || 'https://www.google.com');
	activeWorkspaceId = id;
	return { id, name, url: targetUrl };
}

function resizeActiveView(view) {
	if (!mainWindow || !view) return;
	const bounds = mainWindow.getBounds();
	// Reserve 64px for custom top bar
	view.setBounds({ x: 0, y: 64, width: bounds.width, height: bounds.height - 64 });
	view.setAutoResize({ width: true, height: true });
}

function switchWorkspace(id) {
	if (!mainWindow || !workspaces.has(id)) return false;
	const view = workspaces.get(id);
	for (const [wid, v] of workspaces.entries()) {
		mainWindow.removeBrowserView(v);
	}
	mainWindow.addBrowserView(view);
	resizeActiveView(view);
	activeWorkspaceId = id;
	return true;
}

function navigateActive(urlString) {
	if (!activeWorkspaceId) return false;
	const view = workspaces.get(activeWorkspaceId);
	if (!view) return false;
	try {
		const safeUrl = new URL(urlString);
		view.webContents.loadURL(safeUrl.toString());
		return true;
	} catch (_) {
		return false;
	}
}

app.whenReady().then(() => {
	createMainWindow();

	app.on('activate', () => {
		if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
	});

	// IPC handlers
	ipcMain.handle('workspaces:list', () => {
		return Array.from(workspaces.keys()).map(id => ({ id, active: id === activeWorkspaceId }));
	});

	ipcMain.handle('workspaces:create', (_e, { name, targetUrl }) => {
		return createWorkspace(name || 'Workspace', targetUrl || 'https://www.google.com');
	});

	ipcMain.handle('workspaces:switch', (_e, id) => {
		return switchWorkspace(id);
	});

	ipcMain.handle('nav:go', (_e, targetUrl) => {
		return navigateActive(targetUrl);
	});

	ipcMain.handle('active:url', () => {
		if (!activeWorkspaceId) return null;
		const view = workspaces.get(activeWorkspaceId);
		return view?.webContents.getURL() || null;
	});

	// Resize views on window resize
	mainWindow.on('resize', () => {
		if (activeWorkspaceId) resizeActiveView(workspaces.get(activeWorkspaceId));
	});
});

app.on('window-all-closed', () => {
	if (process.platform !== 'darwin') app.quit();
});



