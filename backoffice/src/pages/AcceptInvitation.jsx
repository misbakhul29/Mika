import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle, XCircle, Loader, Mail, Users } from 'lucide-react';
import workspaceStore from '../store/workspaceStore';

export default function AcceptInvitation() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  
  const { acceptInvitation, loading } = workspaceStore();
  
  const [status, setStatus] = useState('loading'); // loading, success, error
  const [message, setMessage] = useState('');
  const [workspaceInfo, setWorkspaceInfo] = useState(null);
  const [hasAccepted, setHasAccepted] = useState(false); // Guard to prevent double API call

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('Invalid invitation link. Token is missing.');
      return;
    }

    // Prevent double API call in React StrictMode (development)
    if (hasAccepted) return;

    handleAcceptInvitation();
  }, [token]);

  const handleAcceptInvitation = async () => {
    try {
      setStatus('loading');
      setHasAccepted(true); // Mark as accepted to prevent double call
      
      const response = await acceptInvitation(token);
      
      setStatus('success');
      setMessage(response.message || 'You have successfully joined the workspace!');
      setWorkspaceInfo(response.workspace);
      
      // Redirect to workspace dashboard after 3 seconds
      setTimeout(() => {
        if (response.workspace?._id) {
          navigate(`/${response.workspace._id}/dashboard`);
        } else {
          navigate('/workspaces');
        }
      }, 3000);
    } catch (error) {
      setStatus('error');
      setMessage(error.response?.data?.message || 'Failed to accept invitation. The link may be expired or invalid.');
      setHasAccepted(false); // Reset on error so user can retry
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-2xl mb-4">
              <Users className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Workspace Invitation</h1>
          </div>

          {/* Loading State */}
          {status === 'loading' && (
            <div className="text-center py-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-100 rounded-full mb-4">
                <Loader className="w-8 h-8 text-indigo-600 animate-spin" />
              </div>
              <p className="text-gray-600 text-lg">Processing your invitation...</p>
              <p className="text-gray-500 text-sm mt-2">Please wait a moment</p>
            </div>
          )}

          {/* Success State */}
          {status === 'success' && (
            <div className="text-center py-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Welcome to the team!
              </h2>
              <p className="text-gray-600 mb-6">{message}</p>
              
              {workspaceInfo && (
                <div className="bg-indigo-50 rounded-lg p-4 mb-6">
                  <p className="text-sm font-medium text-gray-700 mb-1">
                    You've joined:
                  </p>
                  <p className="text-lg font-bold text-indigo-900">
                    {workspaceInfo.name}
                  </p>
                  {workspaceInfo.description && (
                    <p className="text-sm text-gray-600 mt-1">
                      {workspaceInfo.description}
                    </p>
                  )}
                </div>
              )}

              <div className="space-y-3">
                <button
                  onClick={() => navigate('/dashboard')}
                  className="w-full px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
                >
                  Go to Dashboard
                </button>
                <button
                  onClick={() => navigate('/workspaces/settings')}
                  className="w-full px-6 py-3 bg-white text-indigo-600 border-2 border-indigo-600 rounded-lg hover:bg-indigo-50 transition-colors font-medium"
                >
                  View Workspace Settings
                </button>
              </div>

              <p className="text-sm text-gray-500 mt-4">
                Redirecting to dashboard in 3 seconds...
              </p>
            </div>
          )}

          {/* Error State */}
          {status === 'error' && (
            <div className="text-center py-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-4">
                <XCircle className="w-8 h-8 text-red-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Unable to Accept Invitation
              </h2>
              <p className="text-gray-600 mb-6">{message}</p>
              
              <div className="bg-red-50 rounded-lg p-4 mb-6 text-left">
                <p className="text-sm font-medium text-gray-900 mb-2">
                  Common reasons:
                </p>
                <ul className="text-sm text-gray-700 space-y-1 list-disc list-inside">
                  <li>Invitation link has expired (valid for 7 days)</li>
                  <li>Invitation has already been accepted</li>
                  <li>Invalid or corrupted invitation token</li>
                  <li>You need to be logged in to accept invitations</li>
                </ul>
              </div>

              <div className="space-y-3">
                <button
                  onClick={() => navigate('/dashboard')}
                  className="w-full px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
                >
                  Go to Dashboard
                </button>
                <button
                  onClick={() => window.location.href = 'mailto:support@example.com?subject=Invitation Issue'}
                  className="w-full px-6 py-3 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium flex items-center justify-center gap-2"
                >
                  <Mail size={16} />
                  Contact Support
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Help Text */}
        <div className="text-center mt-6">
          <p className="text-sm text-gray-600">
            Need help?{' '}
            <a href="/help" className="text-indigo-600 hover:text-indigo-700 font-medium">
              Visit our Help Center
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
