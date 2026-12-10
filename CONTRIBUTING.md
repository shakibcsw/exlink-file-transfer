# Contributing to ExLink

Thank you for your interest in contributing to ExLink! We welcome bug reports, feature suggestions, code contributions, and documentation improvements.

Follow these guidelines to ensure a smooth contribution process.

## Code of Conduct

By participating in this project, you agree to abide by the terms of our [Code of Conduct](CODE_OF_CONDUCT.md). Please report any unacceptable behavior to the project maintainers.

## How to Contribute

### 1. Reporting Bugs

Before creating a new bug report, search the existing [GitHub Issues](https://github.com/shakibcsw/exlink-file-transfer/issues) to see if the issue has already been reported.

When reporting a bug, please include:

- A clear, descriptive title.
- Steps to reproduce the issue.
- Expected vs. actual behavior.
- Screenshots or screen recordings, if applicable.
- Environment details (OS version, Node/PNPM versions, target browser or app build).

### 2. Suggesting Features

We welcome new ideas! To suggest a feature:

- Open a GitHub issue and select the **Feature Request** template.
- Describe the feature you want, why it is needed, and how it should behave.
- If possible, provide mockups, designs, or examples from other applications.

### 3. Submitting Pull Requests

We use a monorepo structure managed by Turborepo and PNPM:

- `apps/web`: Next.js web application
- `apps/desktop`: Electron / React desktop app
- `apps/mobile`: Expo / React Native mobile app
- `packages/ui`: Shared UI components package

## Git & Development Workflow

To ensure a smooth collaboration process, please follow this step-by-step Git workflow to fork, setup, code, sync, and create a pull request.

### 🍴 Step 1: Fork the Repository

Go to the [ExLink File Transfer Repository on GitHub](https://github.com/shakibcsw/exlink-file-transfer) and click the **Fork** button in the upper-right corner. This creates a copy of the repository in your GitHub account.

### 👥 Step 2: Clone Your Fork

Clone your personal fork to your local development machine:

```bash
git clone https://github.com/<your-github-username>/exlink-file-transfer.git
cd exlink-file-transfer
```

### ⚙️ Step 3: Setup Upstream Remote & Install Dependencies

Configure a Git remote pointing to the parent repository (`upstream`) so you can fetch latest updates easily. Then, install all dependencies:

```bash
# Add upstream remote
git remote add upstream https://github.com/shakibcsw/exlink-file-transfer.git

# Verify remotes (should show 'origin' pointing to your fork, and 'upstream' to the official repo)
git remote -v

# Install dependencies in the workspace
pnpm install
```

### 🌿 Step 4: Create a Dedicated Branch

Never make changes directly on the `main` branch. Create a descriptive feature or bugfix branch:

```bash
# Ensure you are starting from latest main branch
git checkout main
git pull upstream main

# Create and switch to your feature branch
git checkout -b feature/your-feature-name
```

### 💻 Step 5: Start Dev Servers & Make Changes

To run the full monorepo development pipeline in real-time, run:

```bash
pnpm dev
```

Make your code changes, and verify your implementation across the respective app folders:

- Web App: `apps/web`
- Desktop App: `apps/desktop`
- Mobile App: `apps/mobile`
- Shared UI Package: `packages/ui`

### 🧪 Step 6: Verify Code Quality & Format

Before staging your changes, run our code quality check suite to make sure all builds and validations succeed:

```bash
# 1. Format code using Prettier
pnpm format

# 2. Check for styling or syntax guidelines compliance
pnpm format:check

# 3. Analyze logic using ESLint
pnpm lint

# 4. Check static TypeScript types compilation
pnpm typecheck

# 5. Build for production (optional check)
pnpm build
```

### 🔄 Step 7: Sync with Upstream

Before submitting, pull latest changes from the official `upstream` main branch to resolve any merge conflicts locally:

```bash
# Fetch latest main changes
git fetch upstream

# Rebase your feature branch on top of upstream main
git rebase upstream/main
```

### 🚀 Step 8: Push & Create a Pull Request

Push your feature branch to your GitHub fork:

```bash
git push origin feature/your-feature-name
```

Finally, go to your fork page on GitHub, click the **Compare & pull request** button, write a clear summary of your changes, and submit the **Pull Request** to the `main` branch of ExLink!
