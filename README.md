# PebbleAI (AgentApp)

<div align="center">

![PebbleAI Logo](assets/icon.png)

**A high-performance, cross-platform mobile application for orchestrating and managing autonomous AI agents.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react&logoColor=black)](https://reactnative.dev)
[![Expo](https://img.shields.io/badge/Expo%20SDK-58-000020?logo=expo&logoColor=white)](https://expo.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![TanStack Query](https://img.shields.io/badge/TanStack%20Query-v5-FF4154?logo=reactquery&logoColor=white)](https://tanstack.com/query)

</div>

---

## 📖 Overview

**PebbleAI** is a mobile platform built on React Native and Expo SDK 58 designed to give users a personal command center for autonomous AI agents. Whether conducting deep research, executing automated workflows, or communicating with specialized multi-agent teams, PebbleAI manages credentials, connectors, streaming chats, and agent life cycles.

---

## 🌐 The Agent Playground Ecosystem

PebbleAI is the mobile client within the **Agent Playground** distributed architecture:

| Component | Repository | Role |
| :--- | :--- | :--- |
| **Agent-Playground-api** | [`BubbleIndexOne/Agent-Playground-api`](https://github.com/BubbleIndexOne/Agent-Playground-api) | Unified Cloudflare Workers backend, Postgres models, AES-256 vault, SSE streaming & tool execution runtime. |
| **AI-Playground** | [`BubbleIndexOne/AI-Playground`](https://github.com/BubbleIndexOne/AI-Playground) | Modern web client for agent creation, sandbox tool evaluation, marketplace discovery, and streaming chat. |
| **PebbleAI** *(this repo)* | [`BubbleIndexOne/PebbleAI`](https://github.com/BubbleIndexOne/PebbleAI) | Cross-platform mobile companion app (Expo / React Native) for managing agents, BYOK keys, and conversations on the go. |

---

## ✨ Key Features

- 🤖 **Agent Command Center**: Deploy, configure, and monitor autonomous AI agents with customized personas, prompts, and capabilities.
- 💬 **Real-time Streaming Chat**: Low-latency Server-Sent Events (SSE) streaming chat with interactive tool invocations, rich markdown, and lazy draft recovery.
- 🔌 **Tool & Service Connectors**: Connect external integrations, APIs, and workflows seamlessly into your agents' toolkits.
- 🔐 **Secure Credential Vault (BYOK)**: Store API keys and credentials locally using hardware-backed encryption via `expo-secure-store`.
- 🏪 **Agent Marketplace**: Discover, install, and share pre-configured agent packs with version tracking and one-tap installation.
- 🎨 **Adaptive Theme & Fluid UI**: Fluid animations powered by `react-native-reanimated`, glassmorphism blur effects with `expo-blur`, and full dark/light mode responsiveness.
- 🛡️ **Zero-Logic Presentation Architecture**: Strict separation of concerns — UI views remain 100% declarative while headless presenters (`use*Presenter`) manage state, effects, and business logic.

---

## 🏛️ Architecture & Golden Rules

PebbleAI adheres strictly to the architectural principles codified in [`AGENT_RULES.md`](./AGENT_RULES.md):

1. **Zero Logic in Presentation Files (`.tsx`)**: Presentation components only render layout and dispatch to presenter hooks.
2. **Headless Companion Presenters (`use<Component>Presenter.ts`)**: State, side effects, mutations, and business rules reside in dedicated presenters.
3. **Strict Line Budget**: Every file is constrained within 300 lines to enforce modularity and prevent monolithic drift.
4. **Zod Runtime Schema Validation**: All external API contracts, storage schemas, and navigation parameters are strongly typed and validated.
5. **Decoupled API Clients**: Centralized `HttpClient` with automatic JWT token refresh, error normalization, and offline resiliency.

---

## 📁 Project Structure

```text
AgentApp/
├── app/                       # Expo Router file-based routes
│   ├── (auth)/                # Authentication routes (login, signup)
│   ├── (tabs)/                # Main bottom tab navigators
│   │   ├── agents/            # Active agents & management
│   │   ├── chats/             # Chat threads & history
│   │   ├── explore/           # Discovery & marketplace
│   │   └── settings/          # App settings & preferences
│   ├── chat/[chatId].tsx      # Dynamic real-time chat screen
│   ├── modal/                 # Modals (API keys, connectors, marketplace)
│   └── _layout.tsx            # Root layout & providers
├── src/
│   ├── features/              # Feature modules
│   │   ├── agents/            # Agent management & schemas
│   │   ├── auth/              # Auth state, JWT refresh, presenters
│   │   ├── chat/              # Chat streaming, SSE, message drafts
│   │   ├── connectors/        # Third-party service connectors
│   │   ├── credentials/       # Encrypted credential storage
│   │   ├── marketplace/       # Agent package marketplace
│   │   └── settings/          # User settings & configuration
│   ├── providers/             # React Query, Theme, and Blur providers
│   └── shared/                # Global utilities, HTTP client, constants
├── __tests__/                 # Comprehensive Jest test suites
├── assets/                    # Static images, icons, and fonts
├── AGENT_RULES.md             # Architecture and agent coding standards
└── app.json                   # Expo configuration
```

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v20+ recommended)
- [Expo CLI](https://docs.expo.dev/get-started/installation/)
- iOS Simulator (macOS) or Android Studio / Emulator (Windows/macOS/Linux)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/BubbleIndexOne/PebbleAI.git
   cd PebbleAI
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the Expo development server:
   ```bash
   npm run start
   ```

4. Run on a simulator or device:
   - **Android**: `npm run android`
   - **iOS**: `npm run ios`
   - **Web**: `npm run web`

---

## 🧪 Testing & Quality Assurance

Run the test suite using Jest:

```bash
npm test
```

Run test suite with coverage:

```bash
npm run test:coverage
```

Type checking:

```bash
npm run typecheck
```

Enforce 300-line budget:

```bash
npm run lint:lines
```

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
