# 💼 Trusted Notifications — Multi-Channel Alert Prototype  
A Capstone Project demonstrating a reliable, safe, and timely banking notification system.  
Built entirely with **HTML, CSS, and JavaScript** — *no backend required.*

---

## 📌 Project Overview
Banks send critical alerts such as OTPs, transaction notifications, password changes, and fraud warnings through multiple channels.  
This prototype simulates a real multi-channel notification engine that ensures:

- Messages are delivered through **primary channels**
- Falls back to **alternative channels** when needed
- Stores messages in a **secure in-app inbox** if delivery fails
- Tracks real-time statistics and delivery performance

This system behaves like a simplified version of a bank-grade notification framework, designed for demonstration and academic evaluation.

---

## 🎯 Features

### 🔔 Multi-Channel Delivery
Supports delivery through:
- **SMS**
- **Push Notification**
- **Email**
- **In-App Inbox** (secure fallback)

### 🛠️ Intelligent Delivery Logic
Each event is delivered with:
- **Primary delivery channels**
- **Fallback channels** for reliability
- **Guaranteed In-App fallback** if all channels fail
- **Mirroring rules** (In-App → Push) for applicable events

### 📊 Statistics Dashboard
Accessible via the **Statistics** button.

Tracks:
- Total events  
- Per-event breakdown  
- Channel success % (SMS / Push / Email / In-App)  
- Total failures (very rare — only counted when *all* channels fail)

Statistics are stored using **localStorage**, but are cleared automatically when the index page is refreshed.

### 📥 User Inbox (Tabbed)
Messages are displayed under:
- SMS  
- Push  
- Email  
- In-App  

Delivered notifications appear immediately with a clean card layout.

### 📜 System Log
Shows each step of message delivery:
- Channel attempts  
- Success/Failure  
- Latency (milliseconds)  
- Fallback operations  
- Final delivery path  

---

## 📚 Supported Events & Channel Logic

| Event Type | Primary Channels | Fallbacks | Notes |
|------------|------------------|-----------|-------|
| **Send OTP** | SMS + In-App | Email | OTPs are never mirrored to push for security |
| **Transaction Alert** | SMS + Push + Email + In-App | — | Generates **dynamic credit/debit messages** |
| **Password Changed** | Email + Push + In-App | SMS | Mirrors to push if needed |
| **Suspicious Login** | Push + In-App | Email | High-priority alert |
| **Fraud Awareness Alert** | Email + In-App | — | Not mirrored to push |

---

## 📈 Dynamic Transaction Alerts
Transaction alerts generate realistic messages such as:

- "₹2,499 debited via UPI to @okaxis"  
- "₹899 refund processed"  
- "₹3,499 card swipe at Amazon"  
- "₹750 ATM withdrawal"  
- "₹1,299 salary credited"  

This makes the simulation feel real and banking-grade.

---

## 🔧 Technology Used
- **HTML** — page structure  
- **CSS** — polished dark banking UI  
- **JavaScript**  
  - Multi-channel delivery engine  
  - Statistics tracking using localStorage  
  - Event simulation logic  
  - Dynamic UI updates  

No external libraries or backend services.

---

## 🗂️ Project Structure
