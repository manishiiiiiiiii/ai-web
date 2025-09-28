import React, { useState, useEffect } from 'react';

const TopBar = ({ onGo, activeUrl, isLoading }) => {
  const [input, setInput] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    setInput(activeUrl || '');
  }, [activeUrl]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim()) {
      onGo(input);
    }
  };

  return (
    <div className="glass border-b border-slate-700/30 px-4 py-3">
      <div className="flex items-center gap-3">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <span className="text-white font-bold text-sm">C</span>
          </div>
          <span className="gradient-text font-semibold text-lg">Comet</span>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSubmit} className="flex-1 max-w-2xl">
          <div className="relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              placeholder="Search or enter URL..."
              className={`input pr-12 transition-all duration-200 ${
                isFocused ? 'ring-2 ring-blue-500/20 border-blue-500' : ''
              }`}
            />
            <button
              type="submit"
              disabled={isLoading}
              className="absolute right-2 top-1/2 -translate-y-1/2 btn btn-primary px-3 py-1 text-xs"
            >
              {isLoading ? <div className="spinner" /> : 'Go'}
            </button>
          </div>
        </form>

        {/* Quick Actions */}
        <div className="flex items-center gap-2">
          <button className="btn btn-ghost p-2" title="Refresh">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
          <button className="btn btn-ghost p-2" title="Settings">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

const WorkspaceCard = ({ workspace, isActive, onClick, onDelete }) => {
  return (
    <div
      className={`card cursor-pointer transition-all duration-200 hover:scale-105 ${
        isActive ? 'ring-2 ring-blue-500/50 bg-slate-800/60' : 'hover:bg-slate-800/40'
      }`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center">
            <span className="text-white font-semibold text-sm">
              {workspace.name?.charAt(0) || 'W'}
            </span>
          </div>
          <div>
            <h3 className="font-medium text-slate-200">{workspace.name || 'Workspace'}</h3>
            <p className="text-xs text-slate-400 truncate max-w-32">
              {workspace.url || 'No URL'}
            </p>
          </div>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(workspace.id);
          }}
          className="btn btn-ghost p-1 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>
  );
};

const WorkspaceManager = ({ workspaces, onCreate, onSwitch, onDelete, activeWorkspaceId }) => {
  const [isCreating, setIsCreating] = useState(false);
  const [newWorkspaceName, setNewWorkspaceName] = useState('');

  const handleCreate = async () => {
    if (newWorkspaceName.trim()) {
      await onCreate({ name: newWorkspaceName.trim() });
      setNewWorkspaceName('');
      setIsCreating(false);
    }
  };

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-slate-200">Workspaces</h2>
        <button
          onClick={() => setIsCreating(true)}
          className="btn btn-primary text-sm px-3 py-1"
        >
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New
        </button>
      </div>

      {/* Create Workspace Form */}
      {isCreating && (
        <div className="card mb-4 animate-fadeIn">
          <div className="space-y-3">
            <input
              type="text"
              value={newWorkspaceName}
              onChange={(e) => setNewWorkspaceName(e.target.value)}
              placeholder="Workspace name..."
              className="input"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreate();
                if (e.key === 'Escape') setIsCreating(false);
              }}
            />
            <div className="flex gap-2">
              <button onClick={handleCreate} className="btn btn-primary text-sm px-3 py-1">
                Create
              </button>
              <button
                onClick={() => setIsCreating(false)}
                className="btn btn-secondary text-sm px-3 py-1"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Workspaces List */}
      <div className="space-y-2">
        {workspaces.length === 0 ? (
          <div className="text-center py-8 text-slate-400">
            <svg className="w-12 h-12 mx-auto mb-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            <p>No workspaces yet</p>
            <p className="text-xs">Create your first workspace to get started</p>
          </div>
        ) : (
          workspaces.map((workspace) => (
            <div key={workspace.id} className="group">
              <WorkspaceCard
                workspace={workspace}
                isActive={workspace.id === activeWorkspaceId}
                onClick={() => onSwitch(workspace.id)}
                onDelete={onDelete}
              />
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export { TopBar, WorkspaceManager };
