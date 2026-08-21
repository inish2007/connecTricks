# PRODUCT REQUIREMENTS DOCUMENT (PRD)

## Project Name: ConnecTricks
**Subtitle**: Dynamic AI Micro-Agencies for Hardware & Tech  
**Target Platform**: Mobile (React Native / Expo Go) & Desktop (Next.js / Web)  
**Design System**: Apple VisionOS Spatial Computing & Liquid Glass System  
**Version**: 1.0.0 (Hackathon & Enterprise Pitch Edition)  
**Date**: August 2026  

---

## 1. Executive Summary & Vision

### 1.1 Problem Statement
The hardware innovation cycle faces a systemic friction bottleneck:
- **Student Innovators** (IoT, Firmware, Robotics, TinyML) possess cutting-edge embedded software expertise but lack access to industrial precision tooling, 5-axis CNC machining, composite molding, and certified fabrication facilities.
- **Skilled Trade Fabricators** (Machinists, Welders, Toolmakers) possess high-precision physical manufacturing infrastructure but often lack software/firmware automation skills to deliver full-stack smart hardware solutions.
- **Clients & Enterprises** struggle to recruit unified teams capable of executing end-to-end electro-mechanical hardware projects rapidly under escrow protection.

### 1.2 Product Vision
**ConnecTricks** is the world’s first Spatial AI platform that pairs elite **Student Innovators** with master **Skilled Trade Fabricators** into dynamic, high-velocity **Micro-Agencies**. Powered by real-time neural project matching, smart milestone escrow locks, and an ultra-premium Apple VisionOS Liquid Glass mobile interface, ConnecTricks makes physical hardware prototyping as fast and frictionless as software delivery.

---

## 2. Target User Personas

| Persona | Role | Primary Needs | Key Pain Points |
| :--- | :--- | :--- | :--- |
| **🎓 Student Innovator** | Computer Engineering / Mechatronics Undergrad | Real-world hardware exposure, paid industrial gig experience, access to CNC/fabrication resources. | Unable to build physical enclosures/chassis; lacks expensive manufacturing tools. |
| **⚙️ Skilled Trade Fabricator** | Master Machinist / Fabricator / Workshop Owner | High-margin tech integration projects, reliable digital project pipeline, firmware partners. | Limited software engineering capacity; manual billing friction. |
| **🏢 Hardware Enterprise Client** | Hardware Startup Founder / Industrial PM | Turnkey delivery of integrated smart hardware prototypes with milestone-guaranteed escrow. | Traditional agency overhead; slow vendor onboarding; risk of project failure. |

---

## 3. Core Feature Specifications

### Epic 1: Spatial Onboarding & Workspace Activation
- **Dual-Role Selection Engine**: Instant single-tap workspace activation between *Student Innovator Hub* and *Skilled Trade Fabricator*.
- **Liquid Glass Identity Card**: Displays brand authority, live platform status, and active security protocols.
- **Micro-Animation Haptics**: Smooth active feedback states on role selection.

### Epic 2: Spatial AI Neural Opportunity Feed
- **AI Match Scoring Engine**: Projects dynamically scored (e.g., `✨ 94% Match`) based on dual-skill complementarity.
- **Real-Time Live Status Pill**: Ambient green pulse indicator displaying live Supabase synchronization (`AI Realtime Active`).
- **Dual-Skill Tagging System**: Explicit visual pairing of student requirements (`[IoT Firmware]`) and trade requirements (`[5-Axis CNC]`).
- **Pull-to-Refresh Data Pipeline**: Seamless synchronization with Supabase `projects` database table with instant offline fallback dataset.

### Epic 3: Project Detail & Instant Escrow Lock
- **Elevated Spatial Scope Modal**: Detailed breakdown of project specifications, verified client status badge (`✓ Escrow Funded`), and milestone breakdown.
- **Milestone Escrow Roadmap**: Sequential 3-stage progress timeline tracking CAD design, CNC fabrication, and field testing with percentage-based escrow distribution.
- **Floating Glass Action Dock**: Persistent bottom dock housing the vibrant Liquid Amber CTA button (**"Accept & Lock Team Slot"**).
- **Smart Escrow State Lock**: Atomic state transition updating project status to `'assigned'` in Supabase and opening a VisionOS glass success confirmation dialog.

---

## 4. Technical & Architectural Constraints

### 4.1 Mobile Architecture (React Native & Expo Go)
- **100% Zero-Crash Stability**: Built exclusively using stable React Native primitives (`View`, `Text`, `TouchableOpacity`, `FlatList`, `StyleSheet`) and `expo-linear-gradient`.
- **URL Polyfill Standard**: Mandatory top-line import (`import 'react-native-url-polyfill/auto';` at line 1 of `App.js`) ensuring seamless cross-platform fetch compatibility.
- **Dynamic Credential Hydration**: Supabase initialized using `@supabase/supabase-js` and `@react-native-async-storage/async-storage`, dynamically extracting credentials from `.env` (`EXPO_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_URL`).

### 4.2 Desktop Sync & Design Parity
- **Visual Identity Synchronization**: Mobile CSS/StyleSheet tokens mirror the desktop Next.js Tailwind design system precisely.
- **Unified Database Schema**: Shared Supabase database structure allowing seamless desktop-to-mobile project syncing.

---

## 5. Non-Functional Requirements (NFRs)

- **Performance**: Feed list renders at 60 FPS smoothly on iOS and Android Expo Go environments.
- **Latency**: Supabase queries execute in < 250ms under normal network conditions.
- **Offline Resilience**: Built-in fallback spatial data provider guarantees uninterrupted demo capability even in offline/airplane mode.
- **Security**: Escrow allocations and project updates verified via RLS (Row Level Security) policies on Supabase.

---

## 6. Success Metrics & KPIs

1. **Match Conversion Rate**: > 75% of matched dual-role proposals locked into active escrow within 48 hours.
2. **Platform Velocity**: Prototype delivery time reduced by 60% compared to traditional single-vendor sourcing.
3. **Escrow Security**: 0% dispute rates on milestone payouts via automated smart escrow validation.
4. **App Quality**: 0 Expo Go bundling warnings, 0 runtime exceptions.
