# NimbusCloud Web

Next.js 14 frontend for the NimbusCloud cloud media storage service.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **State**: Zustand (auth + drive UI state)
- **Server state / Caching**: TanStack Query v5
- **HTTP client**: Axios (with auto-refresh interceptor)
- **Uploads**: react-dropzone + XHR presigned upload
- **Icons**: Lucide React
- **Font**: Outfit + DM Mono (Google Fonts)

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env.local
# Set NEXT_PUBLIC_API_URL to your backend URL

# 3. Start development server
npm run dev
```

App runs at `http://localhost:3000`

## Environment Variables

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | Backend API URL (e.g. http://localhost:8080) |
| `NEXT_PUBLIC_APP_URL` | App public URL for share links |

## Features

- **Auth**: Email/password register & login with JWT (httpOnly cookies + auto-refresh)
- **Drive**: Folder tree, breadcrumb navigation, grid/list view toggle
- **Upload**: Drag & drop or picker, multipart with progress bar
- **File ops**: Rename, move, delete (trash), restore
- **Sharing**: Per-user ACL (viewer/editor), revoke access
- **Public links**: Create links with optional expiry + password
- **Search**: Real-time fuzzy search across files and folders
- **Starred**: Star/unstar files and folders
- **Trash**: View, restore, or permanently delete trashed items
- **Sort**: By name, size, or date modified

## Project Structure

```
src/
├── app/
│   ├── drive/page.tsx         # Main drive page (protected)
│   ├── login/page.tsx         # Login + register
│   ├── shared/[token]/page.tsx # Public link resolver
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── drive/
│   │   ├── DriveView.tsx      # Main content area
│   │   ├── DriveItem.tsx      # Folder/file cards + list rows
│   │   └── UploadBar.tsx      # Upload progress toasts
│   ├── layout/
│   │   ├── TopNav.tsx         # Header with search + user menu
│   │   ├── Sidebar.tsx        # Nav + folder tree + storage bar
│   │   └── DriveToolbar.tsx   # Breadcrumb + actions + view toggle
│   ├── modals/
│   │   ├── RenameModal.tsx
│   │   ├── ShareModal.tsx
│   │   └── LinkModal.tsx
│   └── layout/Providers.tsx   # QueryClient + auth init
├── hooks/
│   ├── useApi.ts              # TanStack Query hooks
│   └── useUpload.ts           # Upload with progress
├── lib/
│   ├── api.ts                 # Axios client + typed helpers
│   └── utils.ts               # Formatting, colors, emoji
├── store/
│   ├── authStore.ts           # Zustand auth state
│   └── driveStore.ts          # Zustand drive UI state
└── types/index.ts             # Shared TypeScript types
```

## Deployment (Vercel)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set env vars in Vercel dashboard or via CLI
vercel env add NEXT_PUBLIC_API_URL
```

The `next.config.js` includes an API rewrite so `/api/*` proxies to the backend in development.
