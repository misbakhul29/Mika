# Workspace & Team Collaboration Feature

## Overview
This document explains the workspace and team collaboration features added to the Mika Chatbot system. The feature allows multiple users to collaborate on managing chatbots within shared workspaces with role-based permissions.

## Architecture

### Database Models

#### Workspace Model (`server/src/models/Workspace.model.js`)
```javascript
{
  name: String,              // Workspace name
  description: String,       // Optional description
  ownerId: ObjectId,        // Reference to User who owns the workspace
  members: [{               // Array of workspace members
    userId: ObjectId,
    role: enum['owner', 'admin', 'member'],
    joinedBy: ObjectId,
    joinedAt: Date
  }],
  invitations: [{           // Pending/accepted invitations
    email: String,
    role: enum['admin', 'member'],
    invitedBy: ObjectId,
    token: String,          // Unique invitation token
    status: enum['pending', 'accepted', 'expired'],
    expiresAt: Date,        // 7 days from creation
    createdAt: Date
  }],
  settings: {
    permissions: {
      member: {
        canCreateBots: Boolean,
        canEditBots: Boolean,
        canDeleteBots: Boolean,
        canViewAnalytics: Boolean
      }
    }
  },
  isActive: Boolean
}
```

#### Updated Bot Model (`server/src/models/Bot.model.js`)
- Added `workspaceId` field (required) - references Workspace model
- Bots now belong to workspaces instead of individual users
- API key auto-generation with `sparse: true` for unique constraint

### API Endpoints

#### Workspace Management (`/api/workspaces`)

**GET /workspaces**
- List all workspaces user has access to
- Returns workspaces where user is owner or member

**POST /workspaces**
- Create a new workspace
- User becomes the owner automatically
- Default permissions are set for members

**PUT /workspaces/:id**
- Update workspace name and description
- Requires owner or admin role

**DELETE /workspaces/:id**
- Delete workspace and all associated bots
- Only workspace owner can delete
- Members are notified

#### Team Management

**POST /workspaces/:id/invite**
- Send invitation to new member via email
- Specify role: 'admin' or 'member'
- Generates unique token valid for 7 days
- Requires admin or owner role

**POST /workspaces/accept-invitation/:token**
- Accept workspace invitation
- User must be authenticated
- Token must be valid and not expired
- Automatically adds user to workspace

**PUT /workspaces/:id/members/:memberId**
- Update member role (admin ↔ member)
- Cannot change owner role
- Requires admin or owner role

**DELETE /workspaces/:id/members/:memberId**
- Remove member from workspace
- Cannot remove owner
- Requires admin or owner role

**POST /workspaces/:id/leave**
- Leave workspace
- Owner cannot leave (must delete workspace or transfer ownership)
- Member automatically removed

#### Updated Bot Endpoints (`/api/bots`)

All bot endpoints now require `workspaceId` query parameter and validate workspace access:

**GET /bots?workspaceId=xxx**
- List all bots in workspace
- User must be member of workspace

**POST /bots**
- Create bot in workspace
- Requires `workspaceId` in request body
- Checks `canCreateBots` permission for members

**PUT /bots/:id**
- Update bot
- Validates workspace access
- Checks `canEditBots` permission for members

**DELETE /bots/:id**
- Delete bot
- Validates workspace access
- Checks `canDeleteBots` permission for members

**POST /bots/:id/regenerate-key**
- Regenerate API key
- Validates workspace access
- Checks `canEditBots` permission for members

### Role-Based Access Control (RBAC)

#### Roles

1. **Owner**
   - Full control over workspace
   - Can manage all settings
   - Can delete workspace
   - Cannot leave (must delete or transfer)
   - Only one owner per workspace

2. **Admin**
   - Can manage bots (create, edit, delete)
   - Can invite new members
   - Can manage member roles
   - Can update workspace settings
   - Cannot delete workspace

3. **Member**
   - Default role for invited users
   - Permissions configurable per workspace:
     - `canCreateBots` - Create new bots
     - `canEditBots` - Edit existing bots
     - `canDeleteBots` - Delete bots
     - `canViewAnalytics` - View analytics
   - By default: view-only access
   - Admins can upgrade to admin role

#### Default Permissions

When workspace is created:
```javascript
permissions: {
  member: {
    canCreateBots: false,
    canEditBots: false,
    canDeleteBots: false,
    canViewAnalytics: true
  }
}
```

## Frontend Implementation

### State Management

#### Workspace Store (`backoffice/src/store/workspaceStore.js`)
Zustand store managing:
- List of user's workspaces
- Currently selected workspace
- CRUD operations for workspaces
- Team management (invite, remove, update role)
- Permission checking helper functions

Key methods:
- `fetchWorkspaces()` - Load all workspaces
- `createWorkspace(data)` - Create new workspace
- `setCurrentWorkspace(workspace)` - Switch workspace
- `inviteMember(workspaceId, email, role)` - Send invitation
- `acceptInvitation(token)` - Accept invite
- `getUserRole()` - Get current user's role
- `hasPermission(permission)` - Check if user has specific permission

#### Updated Bot Store (`backoffice/src/store/botStore.js`)
- `fetchBots(workspaceId)` now requires workspaceId parameter
- All bot operations filtered by workspace

### UI Components

#### WorkspaceSelector (`backoffice/src/components/WorkspaceSelector.jsx`)
- Dropdown in sidebar showing current workspace
- Lists all workspaces user belongs to
- Quick switch between workspaces
- Links to create new workspace and workspace settings

#### WorkspaceSettings (`backoffice/src/pages/WorkspaceSettings.jsx`)
Comprehensive settings page with tabs:
- **General** - Edit name and description
- **Members** - View all members, update roles, remove members
- **Invitations** - View pending invitations, send new invites
- **Danger Zone** - Delete workspace (owner only)

Features:
- Invite members with email and role selection
- Role badges (owner/admin/member)
- Status indicators (active/pending/expired)
- Permission-based UI (only show actions user can perform)
- Leave workspace option (non-owners)

#### NewWorkspace (`backoffice/src/pages/NewWorkspace.jsx`)
Simple form to create new workspace:
- Workspace name (required)
- Description (optional)
- Shows default permissions info
- Auto-navigates to new workspace after creation

### Integration

#### Sidebar Update
- WorkspaceSelector added above navigation menu
- Shows workspace name and member count
- Persistent selection (saved to localStorage)

#### Bots Page Update
- Requires workspace selection
- Shows workspace name in header
- Create button respects `canCreateBots` permission
- Delete action checks `canDeleteBots` permission
- Automatically loads bots for selected workspace

#### Routing
New routes added to `App.jsx`:
- `/workspaces/new` - Create workspace
- `/workspaces/settings` - Manage workspace

## Usage Flow

### First Time Setup

1. **User logs in**
   - If no workspaces exist, prompt to create one
   - Automatic redirect to workspace creation

2. **Create Workspace**
   - Enter workspace name and description
   - System creates workspace with user as owner
   - Automatically selected as current workspace

3. **Invite Team Members**
   - Go to Workspace Settings → Invitations tab
   - Enter email and select role (admin/member)
   - System sends invitation token (would be via email in production)

4. **Accept Invitation**
   - Invited user logs in
   - Uses invitation link with token
   - Automatically added to workspace
   - Can see workspace in selector

### Daily Operations

1. **Switch Workspace**
   - Click workspace selector in sidebar
   - Choose from dropdown list
   - Bot list and all actions now scoped to that workspace

2. **Manage Bots**
   - Create bot (if permitted)
   - Bot automatically assigned to current workspace
   - Edit/delete based on permissions

3. **Team Management**
   - Owners/admins can add members
   - Adjust member roles as needed
   - Remove members who leave team

## Security Considerations

### Workspace Access Control
- Every API request validates workspace membership
- Helper function `checkWorkspaceAccess()` ensures user belongs to workspace
- Returns 403 if access denied

### Permission Validation
- Backend validates permissions for each action
- Members cannot perform actions they don't have permission for
- Frontend also hides UI elements user can't access (defense in depth)

### Invitation Tokens
- Cryptographically random tokens
- 7-day expiration
- One-time use (status changes to 'accepted')
- Stored hashed in database

### API Key Security
- Bot API keys remain secure
- Only workspace members can view keys
- Regeneration requires edit permission

## Future Enhancements

### Planned Features
1. **Email Integration**
   - Send actual invitation emails
   - Include invitation links
   - Notify on role changes

2. **Workspace Transfer**
   - Allow owner to transfer ownership
   - Transfer all bots and settings

3. **Audit Logging**
   - Track all workspace actions
   - Who created/modified bots
   - Member join/leave history

4. **Advanced Permissions**
   - Per-bot permissions
   - Custom role definitions
   - Granular analytics access

5. **Workspace Templates**
   - Pre-configured workspace setups
   - Industry-specific templates
   - Quick start guides

6. **Team Analytics**
   - Workspace-level metrics
   - Member activity tracking
   - Collaboration insights

## Migration Guide

### Existing Installations

If upgrading from single-user version:

1. **Database Migration**
   ```javascript
   // Create default workspace for each user
   const users = await User.find();
   for (const user of users) {
     const workspace = await Workspace.create({
       name: `${user.name}'s Workspace`,
       ownerId: user._id,
       members: [],
       settings: { /* defaults */ }
     });
     
     // Assign all user's bots to their workspace
     await Bot.updateMany(
       { userId: user._id },
       { workspaceId: workspace._id }
     );
   }
   ```

2. **Frontend Update**
   - Update API calls to include workspaceId
   - Install new components and routes
   - Update bot store to pass workspaceId

3. **User Communication**
   - Notify users of workspace feature
   - Provide documentation on inviting members
   - Explain role-based permissions

## Testing Checklist

### Backend
- [ ] Create workspace
- [ ] Update workspace (owner/admin)
- [ ] Delete workspace (owner only)
- [ ] Invite member with valid email
- [ ] Accept invitation with valid token
- [ ] Reject expired/invalid token
- [ ] Update member role (admin ↔ member)
- [ ] Remove member from workspace
- [ ] Leave workspace (non-owner)
- [ ] Create bot in workspace (with permission)
- [ ] Update bot in workspace (with permission)
- [ ] Delete bot in workspace (with permission)
- [ ] Block unauthorized workspace access
- [ ] Block actions without permission

### Frontend
- [ ] Display workspace selector
- [ ] Switch between workspaces
- [ ] Create new workspace
- [ ] Update workspace settings
- [ ] Invite new member
- [ ] View member list with roles
- [ ] Update member roles
- [ ] Remove member
- [ ] Leave workspace
- [ ] Create bot in workspace
- [ ] Bot list filtered by workspace
- [ ] Permission-based UI rendering
- [ ] Persistent workspace selection

## Troubleshooting

### Common Issues

**Issue**: "Workspace ID is required"
- **Solution**: Ensure workspace is selected before creating bot
- Check `currentWorkspace` is set in store

**Issue**: "Access denied to this workspace"
- **Solution**: Verify user is member of workspace
- Check user._id matches ownerId or member userId

**Issue**: "You do not have permission to create bots"
- **Solution**: Admin needs to grant `canCreateBots` permission
- Or upgrade user to admin role

**Issue**: "Invitation token expired"
- **Solution**: Request new invitation from admin
- Tokens expire after 7 days

**Issue**: No workspaces shown
- **Solution**: Create first workspace
- Or check if user has accepted pending invitations

## API Examples

### Create Workspace
```javascript
POST /api/workspaces
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "My Team Workspace",
  "description": "Workspace for customer support bots"
}
```

### Invite Member
```javascript
POST /api/workspaces/workspace_id/invite
Authorization: Bearer <token>
Content-Type: application/json

{
  "email": "colleague@example.com",
  "role": "admin"
}
```

### Create Bot in Workspace
```javascript
POST /api/bots
Authorization: Bearer <token>
Content-Type: application/json

{
  "workspaceId": "workspace_id",
  "name": "Support Bot",
  "description": "Handles customer inquiries"
}
```

### Get Bots in Workspace
```javascript
GET /api/bots?workspaceId=workspace_id
Authorization: Bearer <token>
```

## Conclusion

The workspace feature transforms Mika Chatbot from a single-user system to a collaborative platform. Teams can now work together, with appropriate access controls and permissions, to manage chatbots at scale. The architecture is extensible, allowing for future enhancements while maintaining security and usability.
