# DESIGN REQUIREMENTS & REFERENCE DOCUMENT (DRD)

## Project Name: ConnecTricks - Mobile Spatial UI System
**Design Style**: Apple VisionOS Spatial Computing & Liquid Glass System  
**Framework**: React Native (`StyleSheet`) + `expo-linear-gradient`  
**Target Platform**: iOS & Android via Expo Go  
**Date**: August 2026  

---

## 1. Spatial Computing & Liquid Glass Design Tokens

### 1.1 Color Palette & Atmospheric Void
The ConnecTricks mobile design system translates Next.js Tailwind spatial tokens into native React Native `StyleSheet` tokens.

```typescript
export const SpatialTokens = {
  // Canvas & Atmospheric Void
  background: {
    obsidianVoid: '#030712',
    deepSpace: '#0B0F19',
    ambientAmberGlow: 'rgba(245, 158, 11, 0.12)',
    ambientEmeraldGlow: 'rgba(16, 185, 129, 0.08)',
  },

  // Liquid Glass Surfaces
  glass: {
    panelBackground: 'rgba(15, 23, 42, 0.65)',
    panelBackgroundDock: 'rgba(15, 23, 42, 0.85)',
    specularBorderColor: 'rgba(255, 255, 255, 0.12)',
    specularBorderWidth: 1,
    topSpecularHighlight: ['rgba(255, 255, 255, 0.16)', 'transparent'],
  },

  // Typography & Content Colors
  text: {
    primarySandstone: '#F9FAFB', // Frosted Ivory
    secondaryMutedSlate: '#94A3B8', // Warm Muted Slate
    dimmedSubtext: '#64748B',
    accentAmber: '#F59E0B',
    accentEmerald: '#10B981',
    accentSky: '#38BDF8',
  },

  // Interactive Accents & Liquid Energy
  accents: {
    liquidAmberGradient: ['#F59E0B', '#D97706'],
    emeraldSuccessGradient: ['#10B981', '#059669'],
    smokedObsidianPill: 'rgba(30, 41, 59, 0.75)',
  },

  // Corner Geometry & Shadows
  geometry: {
    cardRadius: 24,
    heroCardRadius: 28,
    pillRadius: 9999,
  },
  shadows: {
    spatialElevation: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.5,
      shadowRadius: 20,
      elevation: 8,
    },
    dockElevation: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.6,
      shadowRadius: 24,
      elevation: 10,
    },
  },
};
```

---

## 2. Optical Physics & Specular Lighting System

To simulate light bending across thick, curved optical glass (VisionOS effect) without relying on heavy native blur libraries that crash Expo Go, ConnecTricks utilizes layered linear gradients:

1. **Base Surface Layer**: Semi-transparent dark slate background (`rgba(15, 23, 42, 0.65)`).
2. **Specular Rim Lighting Layer**: A vertical `<LinearGradient>` placed on the upper 20% of cards (`colors={['rgba(255,255,255,0.12)', 'transparent']}`).
3. **Thin Edge Highlight**: `borderWidth: 1` with high-contrast white transparency (`borderColor: 'rgba(255, 255, 255, 0.12)'`).
4. **Volumetric Drop Shadow**: Deep multi-stop black drop shadow creating visual floatation off the obsidian canvas.

---

## 3. Screen Design Architecture & UX Flows

### Screen 1: Spatial Onboarding & Role Switcher (`/screens/Login.tsx`)
- **Layout**: Centered hero glass card floating over dual ambient glow circles (Amber top-right, Emerald bottom-left).
- **Header**: Pill badge with pulsing amber dot: `SPATIAL COMPUTING PLATFORM`.
- **Title**: Sandstone White wordmark `ConnecTricks` paired with frosted subtitle *"Dynamic AI Micro-Agencies for Hardware & Tech"*.
- **Role Activation Controls**:
  - `Button 1` (**🎓 Student Innovator Hub**): Full Liquid Amber Gradient Pill (`#F59E0B` to `#D97706`) with top specular highlight rim.
  - `Button 2` (**⚙️ Skilled Trade Fabricator**): Translucent Smoked Obsidian Pill with white/amber specular border.

```
+-------------------------------------------------------+
|  [ Ambient Amber Glow ]                               |
|                                                       |
|   +-----------------------------------------------+   |
|   |  (•) SPATIAL COMPUTING PLATFORM               |   |
|   |                                               |   |
|   |  ConnecTricks                                     |   |
|   |  Dynamic AI Micro-Agencies for Hardware...    |   |
|   |                                               |   |
|   |  [ 🎓 Student Innovator Hub ]                 |   |
|   |  [ ⚙️ Skilled Trade Fabricator ]               |   |
|   +-----------------------------------------------+   |
|                                                       |
|  [ Ambient Emerald Glow ]                             |
+-------------------------------------------------------+
```

---

### Screen 2: Spatial Opportunity Feed (`/screens/Feed.tsx`)
- **Layout**: Top floating app bar + active role indicator + scrollable list of glass project tiles.
- **Top App Bar**: Floating frosted capsule featuring `ConnecTricks | Match Feed` and a green live indicator (`AI Realtime Active`).
- **Project Match Card**:
  - Top row: `✨ 94% Match` amber pill & `OPEN / LOCKED` status pill.
  - Title: Sandstone White 18px semi-bold.
  - Dual Skill Tags: Frosted Sky Blue pill (`🎓 IoT Firmware`) & Frosted Amber pill (`⚙️ CNC Fabrication`).
  - Footer row: Budget (`$6,500`), Timeline (`⏱️ 3 Weeks`), and `Inspect ➔` CTA button.

```
+-------------------------------------------------------+
|   ( ConnecTricks | Match Feed )    (• AI Realtime Active) |
+-------------------------------------------------------+
| Active: 🎓 Student Innovator             [Switch Role]|
+-------------------------------------------------------+
| +---------------------------------------------------+ |
| | ✨ 94% Match                             [OPEN]   | |
| | Autonomous Drone Chassis & Sensor Array           | |
| | [🎓 IoT Firmware & RTOS]  [⚙️ 5-Axis CNC]        | |
| |---------------------------------------------------| |
| | BUDGET: $6,500  TIMELINE: ⏱️ 3 Weeks  [Inspect ➔] | |
| +---------------------------------------------------+ |
+-------------------------------------------------------+
```

---

### Screen 3: Project Detail & Instant Escrow Lock (`/screens/ProjectDetail.tsx`)
- **Layout**: Back navigation header + scrollable spatial scope card + floating bottom action dock + success modal dialog.
- **Scope Card**: Verified client header (`AeroTech Dynamics`), project specifications, dual-skill breakdown, and sequential 3-milestone escrow roadmap.
- **Floating Bottom Action Dock**: Glass capsule housing the total escrow amount (`$6,500`) and the primary glowing amber CTA button (**"⚡ Accept & Lock Team Slot"**).
- **Success Modal Dialog**: Spatial glass popup confirming smart contract escrow locking with instant return to feed navigation.

```
+-------------------------------------------------------+
| ‹ Back            Project Scope & Lock                |
+-------------------------------------------------------+
| +---------------------------------------------------+ |
| | ✨ 96% AI Match             [SLOT AVAILABLE]      | |
| | Autonomous Drone Chassis & Sensor Array           | |
| | (A) AeroTech Dynamics  ✓ Verified Client          | |
| |                                                   | |
| | MILESTONE ROADMAP                                 | |
| | (1) CAD Frame Optimization        - $1,500        | |
| | (2) LiDAR Sensor Integration      - $2,500        | |
| | (3) Flight Test & Verification    - $2,500        | |
| +---------------------------------------------------+ |
|                                                       |
| +---------------------------------------------------+ |
| | TOTAL ESCROW: $6,500   [ ⚡ Accept & Lock Slot ]   | |
| +---------------------------------------------------+ |
+-------------------------------------------------------+
```

---

## 4. Database Integration & Supabase Schema

### `projects` Table Definition Reference
```sql
CREATE TABLE public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  client_name TEXT NOT NULL,
  client_verified BOOLEAN DEFAULT true,
  match_score TEXT DEFAULT '94%',
  budget TEXT NOT NULL,
  timeline TEXT NOT NULL,
  student_skill TEXT NOT NULL,
  trade_skill TEXT NOT NULL,
  status TEXT DEFAULT 'open', -- 'open' | 'assigned' | 'completed'
  created_at TIMESTAMPTZ DEFAULT now()
);
```

### Client Data Operations (`/mobile/src/lib/supabase.ts`)
- **Fetch Feed**: `supabase.from('projects').select('*')`
- **Lock Team Slot**: `supabase.from('projects').update({ status: 'assigned' }).eq('id', projectId)`
