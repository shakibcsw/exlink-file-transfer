# ExLink File Transfer

ExLink is a seamless, serverless file and text transfer application designed to securely stream data between desktop, mobile, and web clients over local networks. By leveraging direct **WebRTC Peer-to-Peer (P2P)** channels, files are transferred directly from device to device with zero server storage, ensuring maximum privacy and transfer speeds.

## 📱 App Demos

<p align="center">
  <img src="apps/web/public/demos/mobile_demo_1.jpg" width="32%" alt="Mobile Client UI - Discovery" />
  <img src="apps/web/public/demos/mobile_demo_2.jpg" width="32%" alt="Mobile Client UI - Connection" />
  <img src="apps/web/public/demos/mobile_demo_3.jpg" width="32%" alt="Mobile Client UI - Staging" />
</p>

<p align="center">
  <img src="apps/web/public/demos/desktop_demo.png" width="49%" alt="Desktop Client UI" />
  <img src="apps/web/public/demos/web_demo.png" width="49%" alt="Web Client UI" />
</p>

---

## 🚀 Key Features

- **True Peer-to-Peer Transfers**: Utilizes WebRTC datachannels for direct, serverless transfers with local discovery signaling.
- **Cross-Platform Support**: Consists of a responsive web client, a native desktop wrapper, and an Expo-based mobile app.
- **Curated Aesthetics**: Built with a sleek monochrome design system (Zinc default) and customizable signature accent themes (such as ExLink Teal).
- **Responsive Mobile Header**: Clean, adaptive navigation bars that automatically collapse labels and color swatches on mobile devices.
- **Sleek Custom Scrollbars**: Modern, thin scrollbar styling that fades out of view to avoid browser UI clutter.
- **Selection Bin & Quick Snippets**: Add files, folders, or clipboard text snippets to a staging area before sending to any peer.

---

## 📊 Architecture Diagram

ExLink leverages a serverless WebRTC Peer-to-Peer architecture. Peer discovery is achieved via a local signaling service, after which a direct WebRTC DataChannel is established between clients for secure, localized data streaming with zero server storage.

```mermaid
graph TD
    subgraph Client Applications
        Web["Web Client (Next.js)"]
        Desktop["Desktop Client (Electron)"]
        Mobile["Mobile Client (Expo)"]
    end

    subgraph Peer Discovery
        Signaling["Local Signaling Server"]
    end

    Web <-->|1. Discovery & WebRTC SDP/ICE exchange| Signaling
    Desktop <-->|1. Discovery & WebRTC SDP/ICE exchange| Signaling
    Mobile <-->|1. Discovery & WebRTC SDP/ICE exchange| Signaling

    Web ===|2. Direct WebRTC P2P DataChannel| Desktop
    Desktop ===|2. Direct WebRTC P2P DataChannel| Mobile
    Mobile ===|2. Direct WebRTC P2P DataChannel| Web
```

---

## 🛠️ Project Structure

This project is structured as a monorepo managed by **Turborepo** and **PNPM**:

```bash
exlink-file-transfer/
├── apps/
│   ├── web/         # Next.js 15 Web Application (Serverless client)
│   ├── desktop/     # Electron + React + Vite Desktop Application
│   └── mobile/      # Expo / React Native Mobile Application
├── packages/
│   ├── ui/          # Shared shadcn/ui Design System & Tailwind styles
│   ├── eslint-config/    # Shared linting configs
│   └── typescript-config/# Shared TS compilations configs
└── package.json     # Workspace orchestration root
```

---

## 💻 Tech Stack

- **Frameworks**: Next.js 15, Electron, React, Expo (React Native)
- **Styling**: Tailwind CSS, Vanilla CSS variables (Zinc default & Teal theme)
- **Language**: TypeScript
- **P2P Networking**: WebRTC (using public STUN signaling channels)

---

## ⚙️ Local Development Setup

Follow these instructions to clone, install, and run ExLink in your local development environment.

### 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js**: `v20.x` or later (verify with `node -v`)
- **PNPM**: `v9.15.x` or later (verify with `pnpm -v`)
- **Git**: (verify with `git --version`)

### 📥 1. Git Clone & Project Setup

First, clone the official repository from GitHub:

```bash
git clone https://github.com/shakibcsw/exlink-file-transfer.git
cd exlink-file-transfer
```

### 📦 2. Installation & Dependency Fetching

Install all workspace and package dependencies using `pnpm`. Since this is a monorepo, `pnpm` will automatically configure the symbolic links for internal packages (`@workspace/ui`, `@workspace/eslint-config`, and `@workspace/typescript-config`):

```bash
pnpm install
```

### 🚀 3. Running Development Servers

Start the local development server pipeline simultaneously for all desktop, mobile, and web applications. This script triggers **Turborepo** to launch individual dev bundles:

```bash
pnpm dev
```

#### Client Ports and Access

- **Web Client**: Boots up on [http://localhost:3000](http://localhost:3000) using Next.js.
- **Desktop Client**: Boots in dev mode with Vite hot-reloading and launches an Electron container wrapper.
- **Mobile Client**: Runs Metro Bundler. Press `a` for Android Emulator, `i` for iOS Simulator, or scan the QR code using the Expo Go app.

### 🏗️ 4. Building for Production

To run a production-ready compilation across all workspaces (which builds static outputs and packs the Electron setup bundle):

```bash
pnpm build
```

---

## 📊 Code Quality & Verification

We enforce strict quality control on formatting, linting, and types:

- **Check Formatting**:
  Verify formatting using Prettier across all workspaces:

  ```bash
  pnpm format:check
  ```

- **Run Linter**:
  Analyze code structures for warnings/errors using ESLint:

  ```bash
  pnpm lint
  ```

- **Type Checking**:
  Check TypeScript static type safety:

  ```bash
  pnpm typecheck
  ```

- **Auto-Formatting**:
  Correct formatting issues automatically:
  ```bash
  pnpm format
  ```

---

## 🤝 Contributing

We welcome all contributions! Please read our [Contributing Guidelines](CONTRIBUTING.md) and adhere to our [Code of Conduct](CODE_OF_CONDUCT.md).

## 📄 License

This project is licensed under the MIT License - see the `LICENSE` file for details.
