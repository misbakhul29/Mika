import React, { useEffect, useState } from 'react';
import { ChevronDown, Plus, Settings, Users } from 'lucide-react';
import workspaceStore from '../store/workspaceStore';
import { useNavigate, useParams, useLocation } from 'react-router-dom';

export default function WorkspaceSelector() {
  const navigate = useNavigate();
  const { workspaceId } = useParams();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [hasFetched, setHasFetched] = useState(false); // Guard to prevent double fetch
  const { workspaces, currentWorkspace, setCurrentWorkspace, fetchWorkspaces, loading } = workspaceStore();

  useEffect(() => {
    // Prevent double fetch in React StrictMode (development)
    if (hasFetched) return;
    
    setHasFetched(true);
    fetchWorkspaces();
  }, []);

  useEffect(() => {
    // Set workspace from URL parameter
    if (workspaceId && workspaces.length > 0) {
      const workspace = workspaces.find(w => w._id === workspaceId);
      if (workspace && (!currentWorkspace || currentWorkspace._id !== workspaceId)) {
        setCurrentWorkspace(workspace);
      }
    }
  }, [workspaceId, workspaces, currentWorkspace, setCurrentWorkspace]);

  const handleWorkspaceChange = (workspace) => {
    setCurrentWorkspace(workspace);
    setIsOpen(false);
    
    // Navigate to the same page but with new workspace ID
    const currentPath = location.pathname.split('/').slice(2).join('/') || 'dashboard';
    navigate(`/${workspace._id}/${currentPath}`);
  };

  const handleCreateWorkspace = () => {
    setIsOpen(false);
    navigate('/workspaces/new');
  };

  const handleManageWorkspace = () => {
    setIsOpen(false);
    if (currentWorkspace) {
      navigate(`/${currentWorkspace._id}/settings`);
    }
  };

  if (loading && workspaces.length === 0) {
    return (
      <div className="px-4 py-2">
        <div className="animate-pulse h-10 bg-gray-200 rounded"></div>
      </div>
    );
  }

  if (workspaces.length === 0) {
    return (
      <div className="px-4 py-2">
        <button
          onClick={handleCreateWorkspace}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <Plus size={16} />
          Create Workspace
        </button>
      </div>
    );
  }

  return (
    <div className="relative px-4 py-2">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-4 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 text-white rounded-lg flex items-center justify-center font-semibold">
            {currentWorkspace?.name?.charAt(0).toUpperCase() || 'W'}
          </div>
          <div className="text-left">
            <p className="text-sm font-medium text-gray-900">
              {currentWorkspace?.name || 'Select Workspace'}
            </p>
            <p className="text-xs text-gray-500">
              {currentWorkspace?.members?.length || 0} members
            </p>
          </div>
        </div>
        <ChevronDown 
          size={16} 
          className={`text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} 
        />
      </button>

      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-10" 
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute top-full left-4 right-4 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-20 max-h-96 overflow-y-auto">
            <div className="p-2">
              <p className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Your Workspaces
              </p>
              {workspaces.map((workspace) => (
                <button
                  key={workspace._id}
                  onClick={() => handleWorkspaceChange(workspace)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors ${
                    currentWorkspace?._id === workspace._id ? 'bg-indigo-50' : ''
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-semibold ${
                    currentWorkspace?._id === workspace._id 
                      ? 'bg-indigo-600 text-white' 
                      : 'bg-gray-200 text-gray-700'
                  }`}>
                    {workspace.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 text-left">
                    <p className="text-sm font-medium text-gray-900">
                      {workspace.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {workspace.members?.length || 0} members
                    </p>
                  </div>
                  {currentWorkspace?._id === workspace._id && (
                    <div className="w-2 h-2 bg-indigo-600 rounded-full" />
                  )}
                </button>
              ))}
            </div>

            <div className="border-t border-gray-200 p-2">
              <button
                onClick={handleManageWorkspace}
                className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <Settings size={16} />
                Workspace Settings
              </button>
              <button
                onClick={handleCreateWorkspace}
                className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <Plus size={16} />
                Create Workspace
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
