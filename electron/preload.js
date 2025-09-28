import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('api', {
	workspaces: {
		list: () => ipcRenderer.invoke('workspaces:list'),
		create: (payload) => ipcRenderer.invoke('workspaces:create', payload),
		switch: (id) => ipcRenderer.invoke('workspaces:switch', id)
	},
	nav: {
		go: (targetUrl) => ipcRenderer.invoke('nav:go', targetUrl),
		activeUrl: () => ipcRenderer.invoke('active:url')
	},
	ai: {
		chat: async (messages) => {
			const res = await fetch('http://localhost:8787/api/chat', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ messages })
			});
			return res.json();
		},
		summarize: async (payload) => {
			const res = await fetch('http://localhost:8787/api/summarize', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(payload)
			});
			return res.json();
		}
	}
});



