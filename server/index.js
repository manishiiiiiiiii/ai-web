import express from 'express';
import cors from 'cors';
import { GoogleGenerativeAI } from '@google/generative-ai';
import sanitizeHtml from 'sanitize-html';

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

const PORT = process.env.PORT || 8787;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;
let genAI = null;
if (GEMINI_API_KEY) {
	genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
}

// In-memory storage for demo purposes
const storage = {
  workspaces: [],
  history: [],
  memory: [],
  summaries: new Map()
};

function extractTextFromHtml(html) {
	const clean = sanitizeHtml(html, { 
		allowedTags: ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'article', 'section', 'div'],
		allowedAttributes: {}
	});
	return clean.replace(/<[^>]*>/g, '').trim();
}

function createContentHash(content) {
  return Buffer.from(content).toString('base64').slice(0, 16);
}

app.post('/api/chat', async (req, res) => {
	try {
		if (!genAI) return res.status(400).json({ error: 'Missing GEMINI_API_KEY' });
		const { messages } = req.body || {};
		const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
		const prompt = (messages || []).map(m => `${m.role || 'user'}: ${m.content}`).join('\n');
		const result = await model.generateContent(prompt);
		const text = result.response.text();
		res.json({ text });
	} catch (err) {
		res.status(500).json({ error: 'chat_failed', details: String(err) });
	}
});

app.post('/api/summarize', async (req, res) => {
	try {
		if (!genAI) return res.status(400).json({ error: 'Missing GEMINI_API_KEY' });
		const { html, text, url, maxBullets = 6, workspaceId } = req.body || {};
		const content = text || extractTextFromHtml(html || '');
		
		// Check cache first
		const contentHash = createContentHash(content);
		if (url && storage.summaries.has(`${url}-${contentHash}`)) {
			const cached = storage.summaries.get(`${url}-${contentHash}`);
			return res.json({ bullets: cached.split(/\n+/).filter(Boolean), cached: true });
		}
		
		const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
		const prompt = `Summarize the content into ${maxBullets} concise bullets focusing on key facts.\n\nContent:\n${content.slice(0, 12000)}`;
		const result = await model.generateContent(prompt);
		const output = result.response.text();
		
		// Cache the summary
		if (url) {
			storage.summaries.set(`${url}-${contentHash}`, output);
		}
		
		// Store in workspace memory
		if (workspaceId) {
			storage.memory.push({
				workspaceId,
				content: `Summary of ${url || 'content'}: ${output}`,
				createdAt: new Date().toISOString()
			});
		}
		
		res.json({ bullets: output.split(/\n+/).filter(Boolean), cached: false });
	} catch (err) {
		res.status(500).json({ error: 'summarize_failed', details: String(err) });
	}
});

// Workspace management endpoints
app.get('/api/workspaces', (req, res) => {
	try {
		res.json(storage.workspaces);
	} catch (err) {
		res.status(500).json({ error: 'Failed to get workspaces', details: String(err) });
	}
});

app.post('/api/workspaces', (req, res) => {
	try {
		const { id, name, url } = req.body;
		if (!id || !name) {
			return res.status(400).json({ error: 'Missing required fields: id, name' });
		}
		const workspace = {
			id,
			name,
			url: url || 'https://www.google.com',
			createdAt: new Date().toISOString()
		};
		storage.workspaces.push(workspace);
		res.json({ success: true, workspace });
	} catch (err) {
		res.status(500).json({ error: 'Failed to create workspace', details: String(err) });
	}
});

app.get('/api/history/:workspaceId?', (req, res) => {
	try {
		const { workspaceId } = req.params;
		const history = workspaceId 
			? storage.history.filter(h => h.workspaceId === workspaceId)
			: storage.history;
		res.json(history.slice(-100)); // Limit to last 100 entries
	} catch (err) {
		res.status(500).json({ error: 'Failed to get history', details: String(err) });
	}
});

app.post('/api/history', (req, res) => {
	try {
		const { workspaceId, url, title } = req.body;
		if (!url) {
			return res.status(400).json({ error: 'Missing required field: url' });
		}
		const entry = {
			id: Date.now(),
			workspaceId,
			url,
			title: title || url,
			visitedAt: new Date().toISOString()
		};
		storage.history.push(entry);
		res.json({ success: true });
	} catch (err) {
		res.status(500).json({ error: 'Failed to add history', details: String(err) });
	}
});

app.get('/api/memory/:workspaceId', (req, res) => {
	try {
		const { workspaceId } = req.params;
		const memory = storage.memory.filter(m => m.workspaceId === workspaceId);
		res.json(memory.slice(-50)); // Limit to last 50 entries
	} catch (err) {
		res.status(500).json({ error: 'Failed to get memory', details: String(err) });
	}
});

// Health check endpoint
app.get('/api/health', (req, res) => {
	res.json({ 
		status: 'ok', 
		gemini: !!genAI,
		timestamp: new Date().toISOString()
	});
});

app.listen(PORT, () => {
	console.log(`🚀 Comet AI Browser server running on http://localhost:${PORT}`);
	console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
	if (!genAI) {
		console.log('⚠️  Warning: GEMINI_API_KEY not found. AI features will be limited.');
	}
});