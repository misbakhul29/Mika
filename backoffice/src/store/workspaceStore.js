import { create } from 'zustand';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const workspaceStore = create((set, get) => ({
  workspaces: [],
  currentWorkspace: null,
  loading: false,
  error: null,

  // Fetch all workspaces for the current user
  fetchWorkspaces: async () => {
    set({ loading: true, error: null });
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/workspaces`, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        }
      });

      set({ 
        workspaces: response.data.data,
        loading: false 
      });

      // Set first workspace as current if none selected
      const current = get().currentWorkspace;
      if (!current && response.data.data.length > 0) {
        set({ currentWorkspace: response.data.data[0] });
        localStorage.setItem('currentWorkspaceId', response.data.data[0]._id);
      }
      
      // If current workspace exists, update it with fresh data
      if (current) {
        const updatedCurrent = response.data.data.find(w => w._id === current._id);
        if (updatedCurrent) {
          set({ currentWorkspace: updatedCurrent });
        }
      }
      
      console.log('Workspaces fetched:', response.data.data);
    } catch (error) {
      set({ 
        error: error.response?.data?.message || 'Failed to fetch workspaces',
        loading: false 
      });
    }
  },

  // Create a new workspace
  createWorkspace: async (workspaceData) => {
    set({ loading: true, error: null });
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_URL}/workspaces`, workspaceData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const newWorkspace = response.data.data;
      set({ 
        workspaces: [...get().workspaces, newWorkspace],
        currentWorkspace: newWorkspace,
        loading: false 
      });
      
      localStorage.setItem('currentWorkspaceId', newWorkspace._id);
      return newWorkspace;
    } catch (error) {
      set({ 
        error: error.response?.data?.message || 'Failed to create workspace',
        loading: false 
      });
      throw error;
    }
  },

  // Update workspace
  updateWorkspace: async (workspaceId, updates) => {
    set({ loading: true, error: null });
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(`${API_URL}/workspaces/${workspaceId}`, updates, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const updatedWorkspace = response.data.data;
      set({ 
        workspaces: get().workspaces.map(w => 
          w._id === workspaceId ? updatedWorkspace : w
        ),
        currentWorkspace: get().currentWorkspace?._id === workspaceId 
          ? updatedWorkspace 
          : get().currentWorkspace,
        loading: false 
      });

      return updatedWorkspace;
    } catch (error) {
      set({ 
        error: error.response?.data?.message || 'Failed to update workspace',
        loading: false 
      });
      throw error;
    }
  },

  // Delete workspace
  deleteWorkspace: async (workspaceId) => {
    set({ loading: true, error: null });
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/workspaces/${workspaceId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const updatedWorkspaces = get().workspaces.filter(w => w._id !== workspaceId);
      set({ 
        workspaces: updatedWorkspaces,
        currentWorkspace: get().currentWorkspace?._id === workspaceId 
          ? (updatedWorkspaces[0] || null)
          : get().currentWorkspace,
        loading: false 
      });

      if (updatedWorkspaces.length > 0) {
        localStorage.setItem('currentWorkspaceId', updatedWorkspaces[0]._id);
      } else {
        localStorage.removeItem('currentWorkspaceId');
      }
    } catch (error) {
      set({ 
        error: error.response?.data?.message || 'Failed to delete workspace',
        loading: false 
      });
      throw error;
    }
  },

  // Invite member to workspace
  inviteMember: async (workspaceId, email, role) => {
    set({ loading: true, error: null });
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API_URL}/workspaces/${workspaceId}/invite`, 
        { email, role },
        { 
          headers: { 
            Authorization: `Bearer ${token}`,
            'Cache-Control': 'no-cache'
          } 
        }
      );

      // Update workspace with new invitation
      const updatedWorkspace = response.data.data;
      
      const newWorkspaces = get().workspaces.map(w => 
        w._id === workspaceId ? updatedWorkspace : w
      );
      
      set({ 
        workspaces: newWorkspaces,
        currentWorkspace: get().currentWorkspace?._id === workspaceId 
          ? updatedWorkspace 
          : get().currentWorkspace,
        loading: false 
      });

      console.log('Invitation created, workspace updated:', updatedWorkspace);
      return response.data;
    } catch (error) {
      set({ 
        error: error.response?.data?.message || 'Failed to send invitation',
        loading: false 
      });
      throw error;
    }
  },

  // Accept invitation
  acceptInvitation: async (token) => {
    set({ loading: true, error: null });
    try {
      const authToken = localStorage.getItem('token');
      const response = await axios.post(
        `${API_URL}/workspaces/accept-invitation/${token}`,
        {},
        { headers: { Authorization: `Bearer ${authToken}` } }
      );

      // Refresh workspaces after accepting
      await get().fetchWorkspaces();
      
      set({ loading: false });
      return response.data;
    } catch (error) {
      set({ 
        error: error.response?.data?.message || 'Failed to accept invitation',
        loading: false 
      });
      throw error;
    }
  },

  // Update member role
  updateMemberRole: async (workspaceId, memberId, role) => {
    set({ loading: true, error: null });
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(
        `${API_URL}/workspaces/${workspaceId}/members/${memberId}`,
        { role },
        { 
          headers: { 
            Authorization: `Bearer ${token}`,
            'Cache-Control': 'no-cache'
          } 
        }
      );

      const updatedWorkspace = response.data.data;
      
      const newWorkspaces = get().workspaces.map(w => 
        w._id === workspaceId ? updatedWorkspace : w
      );
      
      set({ 
        workspaces: newWorkspaces,
        currentWorkspace: get().currentWorkspace?._id === workspaceId 
          ? updatedWorkspace 
          : get().currentWorkspace,
        loading: false 
      });

      console.log('Member role updated, workspace updated:', updatedWorkspace);
      return updatedWorkspace;
    } catch (error) {
      set({ 
        error: error.response?.data?.message || 'Failed to update member role',
        loading: false 
      });
      throw error;
    }
  },

  // Remove member from workspace
  removeMember: async (workspaceId, memberId) => {
    set({ loading: true, error: null });
    try {
      const token = localStorage.getItem('token');
      const response = await axios.delete(
        `${API_URL}/workspaces/${workspaceId}/members/${memberId}`,
        { 
          headers: { 
            Authorization: `Bearer ${token}`,
            'Cache-Control': 'no-cache'
          } 
        }
      );

      const updatedWorkspace = response.data.data;
      
      // Force update both workspaces array and currentWorkspace
      const newWorkspaces = get().workspaces.map(w => 
        w._id === workspaceId ? updatedWorkspace : w
      );
      
      set({ 
        workspaces: newWorkspaces,
        currentWorkspace: get().currentWorkspace?._id === workspaceId 
          ? updatedWorkspace 
          : get().currentWorkspace,
        loading: false 
      });

      console.log('Member removed, workspace updated:', updatedWorkspace);
      return updatedWorkspace;
    } catch (error) {
      set({ 
        error: error.response?.data?.message || 'Failed to remove member',
        loading: false 
      });
      throw error;
    }
  },

  // Leave workspace
  leaveWorkspace: async (workspaceId) => {
    set({ loading: true, error: null });
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${API_URL}/workspaces/${workspaceId}/leave`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const updatedWorkspaces = get().workspaces.filter(w => w._id !== workspaceId);
      set({ 
        workspaces: updatedWorkspaces,
        currentWorkspace: get().currentWorkspace?._id === workspaceId 
          ? (updatedWorkspaces[0] || null)
          : get().currentWorkspace,
        loading: false 
      });

      if (updatedWorkspaces.length > 0) {
        localStorage.setItem('currentWorkspaceId', updatedWorkspaces[0]._id);
      } else {
        localStorage.removeItem('currentWorkspaceId');
      }
    } catch (error) {
      set({ 
        error: error.response?.data?.message || 'Failed to leave workspace',
        loading: false 
      });
      throw error;
    }
  },

  // Set current workspace
  setCurrentWorkspace: (workspace) => {
    set({ currentWorkspace: workspace });
    if (workspace) {
      localStorage.setItem('currentWorkspaceId', workspace._id);
    }
  },

  // Get user role in current workspace
  getUserRole: () => {
    const { currentWorkspace } = get();
    if (!currentWorkspace) {
      console.log('getUserRole: No current workspace');
      return null;
    }

    // First try to get userRole from workspace object (sent by server)
    if (currentWorkspace.userRole) {
      console.log('getUserRole: Using userRole from server:', currentWorkspace.userRole);
      return currentWorkspace.userRole;
    }

    // Fallback: Get userId from auth storage
    let userId = null;
    try {
      const authStorage = localStorage.getItem('auth-storage');
      if (authStorage) {
        const parsed = JSON.parse(authStorage);
        userId = parsed.state?.user?._id || parsed.state?.user?.id;
        console.log('getUserRole: Got userId from auth storage:', userId);
      }
    } catch (error) {
      console.error('Error parsing auth storage:', error);
    }

    if (!userId) {
      console.log('getUserRole: No userId found');
      return null;
    }

    // Check if user is owner
    const ownerId = currentWorkspace.ownerId?._id || currentWorkspace.ownerId;
    console.log('getUserRole: Comparing userId:', userId, 'with ownerId:', ownerId);
    if (ownerId === userId) {
      console.log('getUserRole: User is owner');
      return 'owner';
    }

    // Check if user is in members array
    const member = currentWorkspace.members?.find(m => {
      const memberId = m.userId?._id || m.userId;
      return memberId === userId;
    });
    
    const role = member ? member.role : null;
    console.log('getUserRole: Found member role:', role);
    return role;
  },

  // Check if user has permission
  hasPermission: (permission) => {
    const role = get().getUserRole();
    if (!role) return false;

    const { currentWorkspace } = get();
    if (!currentWorkspace) return false;

    // Owner and admin have all permissions
    if (role === 'owner' || role === 'admin') return true;

    // Check member permissions
    const permissions = currentWorkspace.settings?.permissions?.member || {};
    return permissions[permission] || false;
  },

  // Clear error
  clearError: () => set({ error: null }),

  // Reset store
  reset: () => set({
    workspaces: [],
    currentWorkspace: null,
    loading: false,
    error: null
  })
}));

export default workspaceStore;
