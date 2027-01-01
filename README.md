# 🌊 MotionCuesApp

> 🌐 *Read this in other languages: [Español](./README_ES.md)*

> **Desktop application in Electron to reduce motion sickness by synchronizing mobile sensors in real time with a floating overlay.**

---

## 📌 About the Project

**MotionCuesApp** was born from a real and everyday need: the lack of accessible desktop tools to combat motion sickness while working on a computer.

Unlike other alternatives on the market that enforce monthly subscription models for basic features, this repository was developed with a clear vision: **to offer a transparent, subscription-free desktop solution for personal use**, ensuring that any user can access a helpful tool without recurring fees.

---

## ✨ Key Features

- 🎯 **Online and Offline Modes:** Works on local networks as well as through secure tunnels to connect your mobile devices.
- 📱 **Real-Time Mobile Control:** Uses your smartphone or tablet sensors as a motion reference.
- 🔒 **Privacy and Security:** Dynamic PIN generation and encrypted connections (`selfsigned` / `cloudflared`).
- 🚀 **Built on Electron:** Lightweight, smooth, and cross-platform interface.

---

## 🍎 macOS Additional Instructions

If macOS blocks the application the first time you try to open it (because it is not signed with a paid Apple Developer certificate), follow these steps:

1. **Move the app:** Drag **MotionCuesApp** into your **Applications** folder.
2. **Clear the quarantine flag:** Open **Terminal**, paste the following command, and press **Enter**:

   xattr -cr /Applications/MotionCuesApp.app
   
3. Launch the app: Open MotionCuesApp normally from Applications or Spotlight.

---

## 📸 Screenshots

| Start Panel | Mobile Sensor Control |
| :---: | :---: |
| <img src="./assets/panel-inicio.png" alt="MotionCuesApp Start Panel" width="320" /> | <img src="./assets/control-movil.png" alt="MotionCuesApp Mobile Control" width="260" /> |

### Floating Overlay & QR Pairing
<p align="center">
  <img src="./assets/modo-abierto.png" alt="MotionCuesApp Floating Overlay and QR" width="100%" />
</p>

---

## 🚀 How to Use

1. **Launch the Application:** Run **MotionCuesApp** on your computer. The main window will open displaying the connection mode and a 6-digit verification PIN.

2. **Choose Connection Mode:**
   * 🏠 **Offline Mode (Local Network):** Both devices (computer and phone/tablet) must be connected to the **same Wi-Fi or local network**.
   > 💡 *Network note:* The application uses **port 3000** by default. If you experience connection issues in this mode, make sure your Windows Firewall or antivirus allows incoming connections on that port.
   * 🌐 **Online Mode (Secure Tunnel):** Both devices **require an active Internet connection** to link via Cloudflare's secure tunnel.

3. **Connect Your Mobile Device:**
   * Scan the QR code displayed on the screen using your phone's camera or browser.
   * Enter the 6-digit PIN to verify access and establish the pairing.

4. **Calibrate and Use:**
   * Use your phone as a motion sensor while using your computer.
   * The app will adjust the visual screen indicator in real time to help your brain anticipate movement and reduce motion sickness.

> ⚠️ **Important during use:**
> To ensure continuous sensor synchronization, the web page on your phone must **remain open in the foreground**. Although mechanisms are in place to prevent the screen from sleeping, if the phone screen turns off or the browser is minimized, data transmission will pause until the browser window is reopened.

---

## ⌨️ Keyboard Shortcuts

- **`Ctrl + Alt + Shift + Q`** *(Windows/Linux)* / **`Cmd + Option + Shift + Q`** *(macOS)*: Quick and complete shutdown of the application (even if minimized or running in the background). You can also close it anytime from the taskbar.

---

## 🤖 Acknowledgments & Development

This project was designed and developed by **Drakener**, with the assistance of **Artificial Intelligence (AI)** tools for code optimization, architecture design, and technical problem-solving during its creation.

---

## 🔧 Troubleshooting

* **Cannot connect the phone in Offline Mode:** 
  1. Verify that both devices are on the exact same Wi-Fi network and AP isolation is disabled on your router.
  2. Ensure that **port 3000** is allowed through your Windows Firewall or security software.
  3. A self-signed certificate is used, and when scanning the QR code from the phone, the 'Your connection is not private' warning will appear. You need to click on Advanced and then on 'Proceed to your_ip (unsafe site)'.

---

## 📄 License

This project is distributed under a **Personal Non-Commercial License**. 
By downloading, cloning, accessing, or using this repository or any of its files, you agree to be bound by the terms of the [`LICENSE`](./LICENSE) file.

Permission is granted to use, study, and modify this software solely for personal and educational purposes. **Commercial use, resale, or redistribution for profit is strictly prohibited** without prior written authorization from the author.
