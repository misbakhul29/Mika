import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  ArrowLeft, Save, Trash2, Users, Mail, Shield, 
  UserX, LogOut, CheckCircle, XCircle, Clock, Copy, Check
} from 'lucide-react';
import workspaceStore from '../store/workspaceStore';
import toast from 'react-hot-toast';

export default function WorkspaceSettings() {
  const navigate = useNavigate();
  const { workspaceId } = useParams();
  const { 
    currentWorkspace, 
    updateWorkspace, 
    deleteWorkspace, 
    inviteMember,
    updateMemberRole,
    removeMember,
    leaveWorkspace,
    getUserRole,
    loading 
  } = workspaceStore();

  const [activeTab, setActiveTab] = useState('general');
  const [formData, setFormData] = useState({
    name: '',
    description: ''
  });
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('member');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [copiedToken, setCopiedToken] = useState(null);

  const userRole = getUserRole();
  
  const canManage = userRole === 'owner' || userRole === 'admin';
  const isOwner = userRole === 'owner';

  useEffect(() => {
    if (!currentWorkspace) {
      navigate('/workspaces');
      return;
    }
    
    setFormData({
      name: currentWorkspace.name || '',
      description: currentWorkspace.description || ''
    });
  }, [currentWorkspace, navigate]);

  const handleUpdateWorkspace = async (e) => {
    e.preventDefault();
    try {
      await updateWorkspace(currentWorkspace._id, formData);
      toast.success('Workspace updated successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update workspace');
    }
  };

  const handleInviteMember = async (e) => {
    e.preventDefault();
    try {
      const response = await inviteMember(currentWorkspace._id, inviteEmail, inviteRole);
      setInviteEmail('');
      setInviteRole('member');
      
      // Show success with copy link option
      toast.success('Invitation created! You can copy the link in the Invitations tab.');
      
      // Switch to invitations tab to show the new invitation
      setActiveTab('invitations');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send invitation');
    }
  };

  const handleUpdateMemberRole = async (memberId, newRole) => {
    if (!confirm('Are you sure you want to change this member\'s role?')) return;
    
    try {
      await updateMemberRole(currentWorkspace._id, memberId, newRole);
      toast.success('Member role updated successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update member role');
    }
  };

  const handleRemoveMember = async (memberId) => {
    if (!confirm('Are you sure you want to remove this member?')) return;
    
    try {
      await removeMember(currentWorkspace._id, memberId);
      toast.success('Member removed successfully!');
      window.location.reload();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to remove member');
    }
  };

  const handleLeaveWorkspace = async () => {
    if (!confirm('Are you sure you want to leave this workspace?')) return;
    
    try {
      await leaveWorkspace(currentWorkspace._id);
      navigate('/workspaces');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to leave workspace');
    }
  };

  const handleDeleteWorkspace = async () => {
    if (!confirm('This action cannot be undone. Type DELETE to confirm.')) return;
    
    try {
      await deleteWorkspace(currentWorkspace._id);
      navigate('/workspaces');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete workspace');
    }
  };

  const handleCopyInvitationLink = (token) => {
    const invitationUrl = `${window.location.origin}/accept-invitation?token=${token}`;
    
    navigator.clipboard.writeText(invitationUrl).then(() => {
      setCopiedToken(token);
      toast.success('Invitation link copied to clipboard!');
      
      // Reset copied state after 2 seconds
      setTimeout(() => {
        setCopiedToken(null);
      }, 2000);
    }).catch(() => {
      toast.error('Failed to copy link');
    });
  };

  const getInvitationStatusBadge = (status) => {
    const badges = {
      pending: { icon: Clock, color: 'bg-yellow-100 text-yellow-800', text: 'Pending' },
      accepted: { icon: CheckCircle, color: 'bg-green-100 text-green-800', text: 'Accepted' },
      expired: { icon: XCircle, color: 'bg-red-100 text-red-800', text: 'Expired' }
    };
    
    const badge = badges[status] || badges.pending;
    const Icon = badge.icon;
    
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${badge.color}`}>
        <Icon size={12} />
        {badge.text}
      </span>
    );
  };

  const getRoleBadge = (role) => {
    const colors = {
      owner: 'bg-purple-100 text-purple-800',
      admin: 'bg-blue-100 text-blue-800',
      member: 'bg-gray-100 text-gray-800'
    };
    
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${colors[role]}`}>
        <Shield size={12} />
        {role.charAt(0).toUpperCase() + role.slice(1)}
      </span>
    );
  };

  if (!currentWorkspace) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-6">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate(`/${workspaceId}/dashboard`)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft size={20} />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Workspace Settings</h1>
                <p className="text-sm text-gray-500">{currentWorkspace.name}</p>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-4 border-b border-gray-200">
            <button
              onClick={() => setActiveTab('general')}
              className={`px-4 py-3 font-medium transition-colors border-b-2 ${
                activeTab === 'general'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              General
            </button>
            <button
              onClick={() => setActiveTab('members')}
              className={`px-4 py-3 font-medium transition-colors border-b-2 ${
                activeTab === 'members'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Members
            </button>
            {canManage && (
              <button
                onClick={() => setActiveTab('invitations')}
                className={`px-4 py-3 font-medium transition-colors border-b-2 ${
                  activeTab === 'invitations'
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Invitations
              </button>
            )}
            {isOwner && (
              <button
                onClick={() => setActiveTab('danger')}
                className={`px-4 py-3 font-medium transition-colors border-b-2 ${
                  activeTab === 'danger'
                    ? 'border-red-600 text-red-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Danger Zone
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* General Settings */}
        {activeTab === 'general' && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">General Settings</h2>
            <form onSubmit={handleUpdateWorkspace} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Workspace Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  disabled={!canManage}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-100"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  disabled={!canManage}
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-100"
                />
              </div>

              {canManage && (
                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
                >
                  <Save size={16} />
                  Save Changes
                </button>
              )}
            </form>

            {!isOwner && (
              <div className="mt-6 pt-6 border-t border-gray-200">
                <button
                  onClick={handleLeaveWorkspace}
                  className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <LogOut size={16} />
                  Leave Workspace
                </button>
              </div>
            )}
          </div>
        )}

        {/* Members Tab */}
        {activeTab === 'members' && (
          <div className="space-y-6">
            {/* Invite Form */}
            {canManage && (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-2">Invite Member</h2>
                <p className="text-sm text-gray-600 mb-4">
                  Create an invitation and copy the link to share with your team member.
                </p>
                <form onSubmit={handleInviteMember} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                        placeholder="member@example.com"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Role
                      </label>
                      <select
                        value={inviteRole}
                        onChange={(e) => setInviteRole(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      >
                        <option value="member">Member</option>
                        <option value="admin">Admin</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg">
                    <Mail size={16} className="text-blue-600 mt-0.5" />
                    <p className="text-sm text-blue-900">
                      After creating the invitation, switch to the <strong>Invitations</strong> tab to copy the invitation link and share it with the member.
                    </p>
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
                  >
                    <Mail size={16} />
                    Create Invitation
                  </button>
                </form>
              </div>
            )}

            {/* Members List */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Users size={20} />
                Members ({currentWorkspace.members?.length || 0})
              </h2>
              <div className="space-y-3">
                {/* Owner */}
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-purple-600 text-white rounded-full flex items-center justify-center font-semibold">
                      {currentWorkspace.ownerId?.email?.charAt(0).toUpperCase() || 'O'}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {currentWorkspace.ownerId?.email || 'Owner'}
                      </p>
                      <p className="text-sm text-gray-500">Workspace owner</p>
                    </div>
                  </div>
                  {getRoleBadge('owner')}
                </div>

                {/* Members */}
                {currentWorkspace.members?.map((member) => (
                  <div key={member._id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-indigo-600 text-white rounded-full flex items-center justify-center font-semibold">
                        {member.userId?.email?.charAt(0).toUpperCase() || 'M'}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">
                          {member.userId?.email || 'Member'}
                        </p>
                        <p className="text-sm text-gray-500">
                          Joined {new Date(member.joinedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {canManage && member.role !== 'owner' ? (
                        <select
                          value={member.role}
                          onChange={(e) => handleUpdateMemberRole(member._id, e.target.value)}
                          className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        >
                          <option value="member">Member</option>
                          <option value="admin">Admin</option>
                        </select>
                      ) : (
                        getRoleBadge(member.role)
                      )}
                      {canManage && member.role !== 'owner' && (
                        <button
                          onClick={() => handleRemoveMember(member._id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Remove member"
                        >
                          <UserX size={16} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Invitations Tab */}
        {activeTab === 'invitations' && canManage && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-2">Pending Invitations</h2>
              <p className="text-sm text-gray-600 mb-4">
                Click the copy button to get the invitation link and share it with your team members. Links expire after 7 days.
              </p>
              {currentWorkspace.invitations?.filter(inv => inv.status === 'pending').length > 0 ? (
                <div className="space-y-3">
                  {currentWorkspace.invitations
                    .filter(inv => inv.status === 'pending')
                    .map((invitation) => (
                      <div key={invitation._id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-indigo-300 transition-colors">
                        <div className="flex items-center gap-3 flex-1">
                          <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                            <Mail size={20} className="text-indigo-600" />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-gray-900">{invitation.email}</p>
                          <p className="text-sm text-gray-500">
                            Invited {new Date(invitation.createdAt).toLocaleDateString()} • Expires {new Date(invitation.expiresAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {getRoleBadge(invitation.role)}
                        {getInvitationStatusBadge(invitation.status)}
                        <button
                          onClick={() => handleCopyInvitationLink(invitation.token)}
                          className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                          title="Copy invitation link"
                        >
                          {copiedToken === invitation.token ? (
                            <Check size={18} className="text-green-600" />
                          ) : (
                            <Copy size={18} />
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">No pending invitations</p>
              )}
            </div>
          </div>
        )}

        {/* Danger Zone */}
        {activeTab === 'danger' && isOwner && (
          <div className="bg-white rounded-lg shadow-sm p-6 border-2 border-red-200">
            <h2 className="text-lg font-semibold text-red-600 mb-4">Danger Zone</h2>
            <div className="space-y-4">
              <div className="p-4 bg-red-50 rounded-lg">
                <h3 className="font-medium text-gray-900 mb-2">Delete Workspace</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Once you delete a workspace, there is no going back. This will permanently delete all bots, conversations, and settings.
                </p>
                <button
                  onClick={handleDeleteWorkspace}
                  className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  <Trash2 size={16} />
                  Delete Workspace
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
