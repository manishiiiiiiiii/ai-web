import React, { useEffect, useMemo, useState } from 'react';
import { TopBar, WorkspaceManager } from './TopBar.jsx';
import AIChat from './AIChat.jsx';
import SettingsPanel from './SettingsPanel.jsx';

// Mock API for web version
const mockApi = {
  workspaces: {
    list: async () => {
      const workspaces = JSON.parse(localStorage.getItem('comet-workspaces') || '[]');
      return workspaces.map(ws => ({ ...ws, active: ws.id === localStorage.getItem('active-workspace') }));
    },
    create: async (payload) => {
      const workspaces = JSON.parse(localStorage.getItem('comet-workspaces') || '[]');
      const newWorkspace = {
        id: `ws-${Date.now()}`,
        name: payload.name || 'New Workspace',
        url: payload.targetUrl || 'https://www.google.com',
        createdAt: new Date().toISOString()
      };
      workspaces.push(newWorkspace);
      localStorage.setItem('comet-workspaces', JSON.stringify(workspaces));
      localStorage.setItem('active-workspace', newWorkspace.id);
      return newWorkspace;
    },
    switch: async (id) => {
      localStorage.setItem('active-workspace', id);
      return true;
    }
  },
  nav: {
    go: async (url) => {
      const activeWorkspace = localStorage.getItem('active-workspace');
      if (activeWorkspace) {
        const workspaces = JSON.parse(localStorage.getItem('comet-workspaces') || '[]');
        const workspace = workspaces.find(ws => ws.id === activeWorkspace);
        if (workspace) {
          workspace.url = url;
          workspace.lastVisited = new Date().toISOString();
          localStorage.setItem('comet-workspaces', JSON.stringify(workspaces));
        }
      }
      return true;
    },
    activeUrl: async () => {
      const activeWorkspace = localStorage.getItem('active-workspace');
      if (activeWorkspace) {
        const workspaces = JSON.parse(localStorage.getItem('comet-workspaces') || '[]');
        const workspace = workspaces.find(ws => ws.id === activeWorkspace);
        return workspace?.url || '';
      }
      return '';
    }
  },
  ai: {
    chat: async (messages) => {
      try {
        const response = await fetch('http://localhost:8787/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages })
        });
        return await response.json();
      } catch (error) {
        return { text: 'AI service is not available. Please start the server with: npm run dev:server' };
      }
    },
    summarize: async (payload) => {
      try {
        const response = await fetch('http://localhost:8787/api/summarize', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        return await response.json();
      } catch (error) {
        return { bullets: ['AI service is not available. Please start the server with: npm run dev:server'] };
      }
    }
  }
};

export default function App() {
  const [workspaces, setWorkspaces] = useState([]);
  const [activeUrl, setActiveUrl] = useState('');
  const [activeWorkspaceId, setActiveWorkspaceId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [settings, setSettings] = useState({
    adBlocking: true,
    localOnly: false,
    aiMemory: true,
    theme: 'dark',
    sidebarWidth: 320,
    aiModel: 'gemini-1.5-flash',
    responseLength: 'medium'
  });

  const api = useMemo(() => mockApi, []);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const list = await api.workspaces.list();
        if (mounted) {
          setWorkspaces(list);
          if (list.length > 0 && !activeWorkspaceId) {
            setActiveWorkspaceId(list[0].id);
          }
        }
        const url = await api.nav.activeUrl();
        if (mounted) setActiveUrl(url || '');
      } catch (error) {
        console.error('Error loading workspaces:', error);
      }
    };
    load();
    const id = setInterval(load, 2000);
    return () => { mounted = false; clearInterval(id); };
  }, [api, activeWorkspaceId]);

  const onCreateWorkspace = async (payload) => {
    try {
      const result = await api.workspaces.create(payload);
      if (result) {
        setWorkspaces(await api.workspaces.list());
        setActiveWorkspaceId(result.id);
      }
    } catch (error) {
      console.error('Error creating workspace:', error);
    }
  };

  const onSwitchWorkspace = async (id) => {
    try {
      const success = await api.workspaces.switch(id);
      if (success) {
        setActiveWorkspaceId(id);
        setWorkspaces(await api.workspaces.list());
        setActiveUrl(await api.nav.activeUrl());
        setMessages([]);
      }
    } catch (error) {
      console.error('Error switching workspace:', error);
    }
  };

  const onDeleteWorkspace = async (id) => {
    try {
      const workspaces = JSON.parse(localStorage.getItem('comet-workspaces') || '[]');
      const filtered = workspaces.filter(ws => ws.id !== id);
      localStorage.setItem('comet-workspaces', JSON.stringify(filtered));
      setWorkspaces(await api.workspaces.list());
    } catch (error) {
      console.error('Error deleting workspace:', error);
    }
  };

  const onNavigate = async (target) => {
    try {
      setIsLoading(true);
      const normalized = target.match(/^https?:\/\//) 
        ? target 
        : `https://www.google.com/search?q=${encodeURIComponent(target)}`;
      
      const success = await api.nav.go(normalized);
      if (success) {
        setActiveUrl(await api.nav.activeUrl());
      }
    } catch (error) {
      console.error('Error navigating:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const onSendMessage = async (content) => {
    try {
      setIsLoading(true);
      const userMessage = { role: 'user', content };
      setMessages(prev => [...prev, userMessage]);

      const response = await api.ai.chat([...messages, userMessage]);
      
      if (response.text) {
        setMessages(prev => [...prev, { role: 'assistant', content: response.text }]);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: 'Sorry, I encountered an error. Please try again.' 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const onQuickAction = async (action) => {
    const actionPrompts = {
      summarize: 'Please summarize the current page content',
      explain: 'Please explain the main concepts on this page',
      translate: 'Please translate this page to English',
      compare: 'Please help me compare this with similar topics'
    };

    const prompt = actionPrompts[action] || 'Please help me with this page';
    await onSendMessage(prompt);
  };

  const onUpdateSettings = (newSettings) => {
    setSettings(newSettings);
    localStorage.setItem('comet-settings', JSON.stringify(newSettings));
  };

  useEffect(() => {
    const savedSettings = localStorage.getItem('comet-settings');
    if (savedSettings) {
      try {
        setSettings(JSON.parse(savedSettings));
      } catch (error) {
        console.error('Error loading settings:', error);
      }
    }
  }, []);

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <TopBar 
        onGo={onNavigate} 
        activeUrl={activeUrl} 
        isLoading={isLoading}
      />
      
      <div className="flex flex-1 min-h-0">
        {/* Sidebar */}
        <div 
          className="bg-slate-900/50 border-r border-slate-700/30 flex flex-col"
          style={{ width: settings.sidebarWidth }}
        >
          {/* Workspace Manager */}
          <div className="flex-1 overflow-hidden">
            <WorkspaceManager
              workspaces={workspaces}
              onCreate={onCreateWorkspace}
              onSwitch={onSwitchWorkspace}
              onDelete={onDeleteWorkspace}
              activeWorkspaceId={activeWorkspaceId}
            />
          </div>

          {/* AI Chat */}
          <div className="border-t border-slate-700/30 h-96">
            <AIChat
              messages={messages}
              onSend={onSendMessage}
              onAction={onQuickAction}
              isLoading={isLoading}
            />
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-slate-800/20 to-slate-900/20">
          <div className="text-center max-w-md mx-auto p-8">
            <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center">
              <svg className="w-10 h-10 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9v-9m0-9v9" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-slate-200 mb-3">
              Welcome to Comet AI Browser
            </h2>
            <p className="text-slate-400 mb-6 leading-relaxed">
              Your AI-powered browsing experience starts here. Create workspaces, ask questions, 
              and let AI help you navigate the web more efficiently.
            </p>
            
            {/* Web Version Notice */}
            <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4 mb-6">
              <p className="text-blue-300 text-sm">
                <strong>Web Version:</strong> This is a demo version running in your browser. 
                For the full Electron experience with actual web browsing, install dependencies and run the desktop version.
              </p>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => onCreateWorkspace({ name: 'My First Workspace' })}
                className="btn btn-primary w-full"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Create Your First Workspace
              </button>
              <button
                onClick={() => setShowSettings(true)}
                className="btn btn-secondary w-full"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                Open Settings
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Settings Modal */}
      <SettingsPanel
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        settings={settings}
        onUpdateSettings={onUpdateSettings}
      />
    </div>
  );
}