# BOLA / IDOR Logic Flaw Simulation Laboratory

This repository contains a local sandbox environment built with **Next.js** to replicate and demonstrate a **Broken Object Level Authorization (BOLA)** / Business Logic vulnerability found in a prominent collaboration platform.

## 📌 Vulnerability Overview
The laboratory models an insecure parameter trust flaw within a transaction processing system (simulating the alternate `/api/v3/SAVEDIT` route). The backend system blindly processes ownership state transitions based on client-controlled JSON parameters rather than validating requests against secure, server-side cryptographic session tokens.

### Impact Demonstrated:
* Unauthorized document ownership takeover.
* Immediate frontend layout locking and legitimate owner session eviction.

## 🛠️ Tech Stack & Lab Environment
* **Frontend/Backend:** Next.js (Webpack Dev Engine)
* **IDE/Development:** Neovim
* **Security Auditing Proxy:** Burp Suite

## 🚀 How to Run and Intercept
1. Clone the repository: `git clone <your-repo-link>`
2. Install dependencies: `npm install`
3. Launch the Webpack server bypassing Turbopack restrictions: `npx next dev --webpack`
4. Configure your browser to proxy traffic through **Burp Suite**.
5. Switch session to `user_one (OWNER)`, create a new document, and type some text.
6. Turn **Intercept ON** in Burp Suite, press **⚡ Sync to Cloud**, and modify the `currentUserId` parameter to the guest/attacker's UUID (`9z8y7x6w...`).
7. Forward the packet and witness the ownership theft on the server terminal and immediate eviction on the client UI.

## I have created the video if you are confused.

[BOLA Video](https://www.youtube.com/watch?v=2C69YhywKs0)
