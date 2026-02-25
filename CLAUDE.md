# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

El Ripley is a Next.js 16 application (using React 19) that provides an AI-powered customer service assistant for managing Facebook messages and comments. The application features a three-panel dashboard interface with real-time Socket.IO communication and Redux Toolkit for state management.

## Development Commands

### Running the Application
```bash
# Development mode with Turbopack
npm run dev

# Development mode with HTTPS (uses custom server)
npm run dev:https

# Production build
npm run build

# Start production server
npm start

# Linting
npm run lint
```

## Architecture

### Core Technology Stack
- **Framework**: Next.js 16 with App Router and Turbopack
- **State Management**: Redux Toolkit with RTK Query for API calls
- **Real-time Communication**: Socket.IO client
- **UI**: Tailwind CSS 4, Lucide React icons, react-resizable-panels
- **Forms & Notifications**: react-hot-toast for toast notifications

### Key Directory Structure

```
app/                          # Next.js App Router pages and components
  components/
    dashboard/                # Main dashboard features
      conversation-list/      # Left panel: list of conversations
      conversation-view/      # Middle panel: message/comment threads
      agent-chat-window/      # Right panel: AI agent interactions
      header/                 # Dashboard header and navigation
      fanpages/              # Facebook page management
      modals/                # Shared modal components
    landing/                 # Landing page components
    ui/                      # Reusable UI components
  dashboard/                 # Dashboard routes
    page.tsx                 # Main 3-panel dashboard layout
    fanpages/               # Facebook pages management
    billing/                # Billing and subscription
    media/                  # Media management
    settings/               # User settings
    suggest-response-history/ # AI response history

lib/                         # Core business logic
  store/                     # Redux store configuration
    api/                     # RTK Query API slices
    slice/                   # Redux state slices
    selectors/               # Reusable selectors
  socketio/                  # Socket.IO setup
    hooks/                   # Socket event handlers
    context.tsx              # Socket provider
  hooks/                     # Custom React hooks
  utils/                     # Utility functions

types/                       # TypeScript type definitions
  api/                       # API response types
  store/                     # Redux state types
  socket/                    # Socket.IO event types
  shared/                    # Shared types
  mappers/                   # Type mapping utilities
```

### State Management Pattern

The application uses Redux Toolkit with a clear separation:

1. **RTK Query API Slices** (`lib/store/api/`): Handle server communication
   - `authApiSlice`: Authentication
   - `messagesApiSlice`: Facebook messages
   - `commentsApiSlice`: Facebook comments
   - `openaiConversationsApiSlice`: AI agent conversations
   - `billingApiSlice`: Payment and subscriptions
   - `facebookSyncApiSlice`, `commentsSyncApiSlice`, `postsSyncApiSlice`: Data synchronization
   - `suggestResponseApiSlice`: AI response suggestions

2. **Redux Slices** (`lib/store/slice/`): Manage client state
   - `authSlice`: User authentication state
   - `conversationsSlice`: Conversation data
   - `commentsSlice`: Comment threads
   - `dashboardUISlice`: UI state (selected items, modals, etc.)
   - `openaiConversationsSlice`: AI agent conversation state
   - `openaiContextInfoSlice`: AI agent context information
   - `agentRunsSlice`: AI agent execution state

All API slices use `createBaseQuery` from `lib/store/api/baseQuery.ts` which:
- Configures the base URL from `lib/config.ts`
- Adds authentication headers (Bearer token and refresh token)
- Adds `ngrok-skip-browser-warning` header for development
- Handles 401 responses

### Socket.IO Architecture

Real-time updates are managed through Socket.IO:

1. **Provider**: `lib/socketio/context.tsx` wraps the app in `app/layout.tsx`
2. **Hook**: `useSocket()` provides access to the socket instance
3. **Event Listeners**: Organized in `lib/socketio/hooks/`
   - `useDashboardSocketListeners`: Registers all dashboard-level listeners
   - `useAgentRealtimeEvents`: AI agent execution updates
   - `useWebhookEvents`: Facebook webhook events
   - `useSuggestResponseGlobalEvents`: AI response suggestion events
   - `useContextInfo`: AI agent context updates

### Dashboard Layout

The main dashboard (`app/dashboard/page.tsx`) uses a three-panel layout with `react-resizable-panels`:

1. **Left Panel** (25% default): `ConversationList` - Shows Facebook conversations and comments
2. **Middle Panel** (50% default): `ConversationView` - Displays message/comment threads
3. **Right Panel** (25% default): `AgentChatWindow` - AI agent interaction interface

All panels are resizable with min/max constraints.

### Path Aliases

TypeScript path aliases are configured in `tsconfig.json`:
- `@/*` → Root directory
- `@app/*` → `./app/*`
- `@lib/*` → `./lib/*`
- `@types` → `./types/index.ts`
- `@types/*` → `./types/*`

### API Configuration

API base URL and Facebook configuration is centralized in `lib/config.ts`:
- Production: Uses `NEXT_PUBLIC_API_BASE_URL` environment variable
- Facebook App ID: `NEXT_PUBLIC_FACEBOOK_APP_ID`
- Facebook API Version: `NEXT_PUBLIC_FACEBOOK_VERSION`

The configuration includes hardcoded ngrok URL as fallback for development.

### Component Patterns

1. **Custom Hooks Pattern**: Most complex components have a corresponding `use[ComponentName].ts` hook that encapsulates logic
   - Example: `conversation-view.tsx` uses `useConversationView.ts`
   - Example: `dashboard/page.tsx` uses `useDashboard.ts`

2. **Protected Routes**: Use `ProtectedRoute` component wrapper to require authentication

3. **Message Blocks**: The AI agent chat window uses a block-based rendering system (`app/components/dashboard/agent-chat-window/message-blocks/`) with different block types:
   - `AssistantMessageBlock`: AI responses
   - `UserMessageBlock`: User inputs
   - `ToolCallBlock`: Function/tool executions
   - `ThinkingBlock`: AI reasoning display
   - `WebSearchBlock`: Search results
   - `SystemMessageBlock`: System notifications

## Key Integration Points

### Facebook Integration
- OAuth flow handled through `/auth/facebook/page.tsx`
- Scopes include: business_management, pages_read_engagement, pages_manage_engagement, pages_messaging
- Page management in `/dashboard/fanpages`
- Real-time webhook events via Socket.IO

### AI Agent System
- OpenAI conversations managed separately from Facebook conversations
- Context information tracked via `openaiContextInfoSlice`
- Agent runs tracked via `agentRunsSlice`
- Real-time execution updates via `useAgentRealtimeEvents` socket hook
- Suggest response feature for generating AI-powered reply suggestions
