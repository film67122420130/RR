# Passwordless Authentication Web Application using FIDO2 / WebAuthn

An academic-grade, production-quality, fully client-side FIDO2/WebAuthn Passwordless Authentication Web Application designed to demonstrate the security benefits of asymmetric keypair cryptography over archaic static passwords. 

This portal has been designed as a responsive React 18 single-page application under Vite and styled using utility Tailwind CSS. It supports authentic secure enclaves (like Windows Hello, Face ID, Touch ID, and hardware security keys like YubiKeys) as well as an interactive local biometric simulator for testing inside restricted sandboxed iframe previews.

---

## 🎯 Project Overview & Objective

The objective of this assignment is to develop an unphishable, zero-password user account registration and sign-in environment. Traditional passwords represent a high-risk security hazard susceptible to database leaks, social engineering, and dictionary/brute-force attacks. FIDO2/WebAuthn shifts authentication to a cryptographic protocol.

- **Registration Phase**: The client generates a unique, cryptographically strong keypair. The private key remains locked in the user device's hardware Secure Enclave, while the public key is registered.
- **Authentication Phase**: The client signs a single-use random challenge token delivered by the server. The user authorizes the private-key signature using native device biometric sensors.

---

## ✨ Features

- **Standard W3C WebAuthn Integration**: Real hardware binding using the native browser `navigator.credentials.create()` and `navigator.credentials.get()` APIs.
- **Interactive Biometric Simulator**: A high-fidelity simulated OS-level overlay mimicking Windows Hello, Apple Face ID, Touch ID, or external USB Security Tokens. Perfect for testing inside sandbox frames, non-secure contexts, or devices without biometric hardware.
- **Form Input Validations**: Real-time validation checks for username length (3-30 chars), unique identifier lookups on local storage, and 10-digit telephone rules.
- **Cryptographic Audit Log Tracker**: Real-time terminal log tracing WebAuthn steps, challenge exchanges, signature counters, and provider attachments.
- **Sleek, High-Contrast UI/UX**: Professional blue, white, and dark slate color palette, leveraging smooth animations with `motion/react` and a responsive layout.
- **Local Database Persistence**: High-integrity storage using `localStorage` for registered credentials, active user state, and active sessions.

---

## 📂 Folder Structure

```
/
├── .env.example             # Documented API keys & variables
├── .gitignore               # Ignored logs & artifact builds
├── index.html               # SPA Entry point
├── metadata.json            # AI Studio branding metadata
├── package.json             # App dependencies & run scripts
├── tsconfig.json            # Strict TypeScript configuration
├── vite.config.ts           # Vite Bundler with Tailwind plugins
└── src/
    ├── main.tsx             # React bootstrap file
    ├── index.css            # Google Fonts and Tailwind CSS imports
    ├── App.tsx              # React router setup and root node
    ├── types.ts             # TypeScript entity models
    ├── constants.ts         # static benefits lists and challenges
    ├── layouts/
    │   └── Layout.tsx       # Core page shell with header & footer
    ├── components/
    │   └── BiometricSimulator.tsx  # Biometric scan overlay simulation
    ├── contexts/
    │   ├── AuthContext.tsx  # Global authentication & session state
    │   └── ToastContext.tsx # Floating notification banners provider
    ├── services/
    │   ├── storage.ts       # LocalStorage CRUD operations
    │   └── webauthn.ts      # Browser WebAuthn API wrappers
    └── pages/
        ├── Home.tsx         # Platform introductions and FIDO benefits
        ├── Register.tsx     # Username credential creator
        ├── Login.tsx        # Passwordless single-input entry
        └── Dashboard.tsx    # Secure command center & audit logs
```

---

## 💻 Browser Requirements & WebAuthn Support

For the real browser-level WebAuthn Hardware API to function correctly, your environment must satisfy:
1. **Secure Context**: The webpage must be served over `https://` (or `http://localhost` / `http://127.0.0.1` for development). Browsers block WebAuthn on non-HTTPS origins.
2. **Hardware & OS Support**: Your device must have a compatible secure platform authenticator (e.g., Windows Hello PIN/Face, Apple TouchID/FaceID) enabled, OR an external FIDO2/U2F USB security key (e.g., YubiKey) plugged in.
3. **Iframe Sandboxes**: If this application is hosted inside an iframe, the hosting document must permit the sandbox privilege `allow="publickey-credentials-get"` and `allow="publickey-credentials-create"`. 

*If any of these constraints are missing, simply toggle the header switch to **"Simulator"** to enjoy the 100% interactive simulated credentialing suite.*

---

## 🚀 Installation & Local Development

To install and run this project locally, ensure you have **Node.js (v18+)** installed.

### 1. Install Dependencies
```bash
npm install
```

### 2. Run the Development Server
```bash
npm run dev
```
The application will boot up at `http://localhost:3000`.

### 3. Build & Compile for Production
To perform TypeScript checks and output compiled static assets inside the `/dist` directory:
```bash
npm run build
```

---

## 📦 Deploying to Vercel

Since this is a client-only single-page application built with Vite, it can be deployed to Vercel instantly.

### Deployment Steps:
1. Initialize a git repository and push your project to GitHub:
   ```bash
   git init
   git add .
   git commit -m "feat: passwordless webauthn portal"
   git branch -M main
   git remote add origin <your-repo-url>
   git push -u origin main
   ```
2. Log into the [Vercel Dashboard](https://vercel.com).
3. Click **Add New** ➔ **Project**, and import your GitHub repository.
4. Keep the default settings (Vercel automatically detects Vite and assigns build commands and outputs).
5. Click **Deploy**. Vercel will deliver a secure `https://` production URL where real physical WebAuthn hardware keys will work instantly.

---

## 🛡️ Security Highlights

- **Zero Passwords**: The database contains no passwords, no hash algorithms, and no salts. It is completely immune to credential stuffing.
- **Hardware Bound Keypairs**: Public keys are exported as PEM cert structures. The matching Private key is unreadable, securely isolated inside physical device TPM / TEE security chips.
- **Clone Immunity**: High-integrity sign counters increment on every biometric success, preventing cloned key replay assertions.
