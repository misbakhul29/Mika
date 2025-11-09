# Member Invitation Feature

## Overview
Fitur undangan member memungkinkan owner dan admin workspace untuk mengundang anggota baru ke workspace mereka melalui sistem invitation link.

## Features

### 1. Halaman Accept Invitation
**Path**: `/accept-invitation?token=<invitation_token>`

Halaman khusus untuk menerima undangan dengan fitur:
- **Loading State**: Menampilkan spinner saat memproses undangan
- **Success State**: 
  - Pesan selamat bergabung
  - Info workspace yang baru diikuti
  - Tombol navigasi ke Dashboard atau Workspace Settings
  - Auto-redirect ke dashboard setelah 3 detik
- **Error State**:
  - Pesan error yang jelas
  - Penjelasan kemungkinan penyebab error
  - Tombol Contact Support
  - Tombol kembali ke Dashboard

### 2. Workspace Settings - Invitations Tab

#### Create Invitation
- Form untuk memasukkan email dan memilih role (admin/member)
- Info box yang menjelaskan cara share invitation link
- Button "Create Invitation" untuk membuat undangan baru
- Setelah sukses, otomatis pindah ke tab Invitations

#### Pending Invitations List
- Tampilan semua undangan yang masih pending
- Info untuk setiap undangan:
  - Email yang diundang
  - Tanggal pembuatan undangan
  - Tanggal kadaluarsa (7 hari dari pembuatan)
  - Role yang akan diberikan
  - Status badge
  - **Copy Link Button**: Tombol untuk copy invitation link ke clipboard

### 3. Copy Invitation Link
- Icon copy yang berubah jadi check mark saat berhasil
- Toast notification "Invitation link copied to clipboard!"
- Auto-reset setelah 2 detik
- Format link: `https://your-domain.com/accept-invitation?token=<unique_token>`

## User Flow

### Untuk Owner/Admin (Mengundang Member)

1. **Buka Workspace Settings**
   - Klik workspace selector di sidebar
   - Pilih "Workspace Settings"

2. **Create Invitation**
   - Pilih tab "Members"
   - Isi email dan pilih role
   - Klik "Create Invitation"

3. **Copy & Share Link**
   - Otomatis pindah ke tab "Invitations"
   - Klik icon copy pada undangan yang baru dibuat
   - Share link via email, chat, atau medium komunikasi lain

### Untuk Member (Menerima Undangan)

1. **Terima Link**
   - Terima invitation link dari admin/owner

2. **Login ke Aplikasi**
   - Jika belum login, login terlebih dahulu
   - Link invitation hanya bisa diakses oleh user yang sudah terautentikasi

3. **Accept Invitation**
   - Klik invitation link
   - Sistem otomatis memproses undangan
   - Jika berhasil, akan melihat pesan welcome
   - User otomatis masuk ke workspace

4. **Mulai Berkolaborasi**
   - Workspace baru muncul di workspace selector
   - Bisa langsung switch ke workspace tersebut
   - Akses sesuai dengan role yang diberikan

## Technical Details

### API Endpoint
```
POST /api/workspaces/accept-invitation/:token
```

### Token
- Cryptographically random token
- Valid selama 7 hari
- One-time use (status berubah jadi 'accepted')
- Stored secara aman di database

### Security
- User harus terautentikasi untuk accept invitation
- Validasi token dilakukan di backend
- Check expiration date
- Tidak bisa accept invitation yang sudah expired atau accepted

### State Management
- `workspaceStore.acceptInvitation(token)` untuk accept invitation
- Otomatis refresh workspace list setelah accept
- Error handling dengan try-catch

## UI Components

### AcceptInvitation.jsx
**Props**: Tidak ada (menggunakan URL query params)

**States**:
- `status`: 'loading' | 'success' | 'error'
- `message`: String pesan untuk user
- `workspaceInfo`: Data workspace yang di-join

**Styling**:
- Full-screen centered layout
- Gradient background
- Card dengan rounded corners dan shadow
- Responsive design
- Icon states dengan warna sesuai status

### WorkspaceSettings.jsx Updates
**New States**:
- `copiedToken`: String untuk track token yang di-copy

**New Functions**:
- `handleCopyInvitationLink(token)`: Copy invitation link ke clipboard

**Updated Functions**:
- `handleInviteMember()`: Auto-switch ke Invitations tab setelah create
- Semua alert() diganti dengan toast notification

## Notifications

Menggunakan `react-hot-toast` untuk semua notifikasi:

**Success Messages**:
- ✅ "Invitation link copied to clipboard!"
- ✅ "Invitation created! You can copy the link in the Invitations tab."
- ✅ "You have successfully joined the workspace!"

**Error Messages**:
- ❌ "Failed to copy link"
- ❌ "Failed to send invitation"
- ❌ "Failed to accept invitation. The link may be expired or invalid."

## Best Practices

### Untuk Admin/Owner
1. **Verifikasi email** sebelum membuat invitation
2. **Pilih role yang tepat** sesuai tanggung jawab member
3. **Share link dengan aman** (jangan post di tempat public)
4. **Monitor pending invitations** dan hapus yang tidak terpakai
5. **Set member permissions** di workspace settings sesuai kebutuhan

### Untuk Member
1. **Login dulu** sebelum klik invitation link
2. **Klik link segera** karena expire dalam 7 hari
3. **Simpan link** jika belum sempat accept
4. **Contact admin** jika link expired untuk minta invitation baru

## Error Handling

### Common Errors

**"Invalid invitation link. Token is missing."**
- Cause: URL tidak memiliki token parameter
- Solution: Minta invitation link yang benar dari admin

**"Failed to accept invitation. The link may be expired or invalid."**
- Cause: Token expired (>7 hari) atau sudah digunakan
- Solution: Minta invitation baru dari admin

**"You do not have permission"**
- Cause: User bukan admin/owner
- Solution: Hanya admin dan owner yang bisa invite member

### Backend Validation
- Token existence check
- Token expiration check  
- Token status check (must be 'pending')
- Email uniqueness check
- Workspace existence check

## Future Enhancements

### Planned Features
1. **Email Integration**
   - Kirim invitation link otomatis via email
   - Email template dengan branding
   - Email notification untuk status changes

2. **Bulk Invitations**
   - Upload CSV dengan daftar email
   - Invite multiple members sekaligus
   - Progress indicator untuk bulk operations

3. **Invitation Management**
   - Resend invitation
   - Cancel/revoke invitation
   - Edit invitation role before acceptance

4. **Analytics**
   - Track invitation success rate
   - Time to acceptance metrics
   - Most active inviters

5. **Customization**
   - Custom invitation message
   - Welcome message untuk new members
   - Onboarding checklist

## Testing Checklist

### Manual Testing
- [ ] Create invitation dengan email valid
- [ ] Create invitation dengan email duplicate
- [ ] Copy invitation link
- [ ] Paste link di browser baru
- [ ] Accept invitation dengan user yang login
- [ ] Try accept expired invitation
- [ ] Try accept invitation twice
- [ ] Check workspace selector shows new workspace
- [ ] Verify member role dan permissions
- [ ] Check invitations tab updates after accept
- [ ] Test toast notifications
- [ ] Test auto-redirect setelah accept
- [ ] Test error states dengan invalid token
- [ ] Test UI responsive di mobile

### Edge Cases
- [ ] User belum login saat klik invitation link
- [ ] Token expired exactly 7 days
- [ ] Multiple invitations ke email yang sama
- [ ] Accept invitation dari workspace yang sudah jadi member
- [ ] Network error saat accept invitation
- [ ] Copy link di browser yang tidak support clipboard API

## Troubleshooting

**Link tidak bisa di-copy**
```javascript
// Pastikan browser support clipboard API
if (!navigator.clipboard) {
  // Fallback method
  const textarea = document.createElement('textarea');
  textarea.value = invitationUrl;
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  document.body.removeChild(textarea);
}
```

**Auto-redirect tidak bekerja**
```javascript
// Check setTimeout implementation
setTimeout(() => {
  navigate('/dashboard');
}, 3000);

// Atau tambahkan manual button
<button onClick={() => navigate('/dashboard')}>
  Go Now
</button>
```

**Toast tidak muncul**
```javascript
// Pastikan Toaster component ada di root
import { Toaster } from 'react-hot-toast';

<App>
  <Toaster position="top-right" />
  {/* ... */}
</App>
```

## Conclusion

Fitur member invitation memudahkan kolaborasi tim dengan sistem invitation link yang aman dan user-friendly. Link bisa di-copy dan share dengan mudah, dengan validation dan error handling yang komprehensif.
