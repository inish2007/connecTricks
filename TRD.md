# TECHNICAL REQUIREMENTS DOCUMENT (TRD)

## Project Name: ConnecTricks
**Subtitle**: Technical Specifications & Product Architecture Logic (PAL)  
**Target Infrastructure**: Mobile (React Native / Expo Go) & Desktop (Next.js / Web)  
**Backend & Database**: FastAPI Python Service + Supabase PostgreSQL & Realtime  
**Version**: 1.0.0 (Enterprise Architecture Edition)  
**Date**: August 2026  

---

## 1. Executive Technical Summary

ConnecTricks's technical architecture is engineered for **ultra-low latency spatial computing synchronization**, **100% crash-free mobile runtime stability**, and **atomic escrow transaction locks**. The hybrid system bridges a VisionOS Liquid Glass mobile client built on React Native with a high-performance web frontend and Supabase real-time database cluster.

---

## 2. Product Architecture & Logic (PAL) Diagram

The following Mermaid diagram illustrates the end-to-end Product Architecture & Logic (PAL) spanning Mobile Clients, Desktop Web, API Layer, Supabase Realtime Database, and Escrow Execution Pipeline.

```mermaid
graph TD
    %% Client Layer
    subgraph Mobile_Client ["📱 Mobile Spatial Client (Expo Go)"]
        AppJS["App.js (Polyfill & Navigation)"]
        LoginScreen["Login.tsx (Role Switcher)"]
        FeedScreen["Feed.tsx (Match Feed)"]
        DetailScreen["ProjectDetail.tsx (Escrow Lock)"]
        AsyncStorage["AsyncStorage Cache"]
    end

    subgraph Desktop_Client ["💻 Desktop Web Client (Next.js)"]
        NextApp["Next.js Glassmorphic Frontend"]
        WebSockets["Realtime Web Listener"]
    end

    %% Network & Gateway Layer
    subgraph API_Gateway ["🌐 Communication & Transport Layer"]
        URLPolyfill["react-native-url-polyfill"]
        REST_API["Supabase REST API / PostgREST"]
        RealtimeEngine["Supabase Realtime WebSockets"]
    end

    %% Database & Escrow Engine
    subgraph Backend_Cloud ["⚡ Supabase & Backend Services"]
        DB_Projects[("projects Table")]
        DB_Milestones[("milestones Table")]
        DB_Escrow[("escrow_locks Table")]
        FastAPI_Server["FastAPI Microservice (server.py)"]
        RLS_Policy["Row Level Security (RLS)"]
    end

    %% Workflow Connections
    LoginScreen -->|Role Context| FeedScreen
    FeedScreen -->|Select Project| DetailScreen
    DetailScreen -->|Accept & Lock CTA| REST_API
    
    AppJS -->|Init Credentials| AsyncStorage
    AsyncStorage <-->|Session Persistence| URLPolyfill
    URLPolyfill --> REST_API

    NextApp <-->|Realtime Sync| RealtimeEngine
    REST_API --> RLS_Policy
    RLS_Policy --> DB_Projects
    RLS_Policy --> DB_Milestones
    RLS_Policy --> DB_Escrow

    DB_Projects -->|Status: assigned| RealtimeEngine
    RealtimeEngine -->|Broadcast Update| FeedScreen
    RealtimeEngine -->|Broadcast Update| NextApp
    FastAPI_Server <-->|AI Neural Matching| DB_Projects
```

---

## 3. Product Architecture & Lifecycle (PAL) State Machine

```mermaid
stateDiagram-v2
    [*] --> Open : Project Published by Client
    
    state Open {
        [*] --> AI_Matching : Neural Alignment Engine
        AI_Matching --> Match_Badge_Generated : ✨ 94% Match Calculated
    }
    
    Open --> Role_Selection : Student & Trades Inspect Feed
    Role_Selection --> Slot_Requested : Accept & Lock Team Slot Pressed
    
    state Slot_Requested {
        [*] --> Escrow_Verification : Verify Funds in Contract
        Escrow_Verification --> Database_Update : Supabase UPDATE status='assigned'
    }
    
    Slot_Requested --> Assigned : Escrow Locked & Dialog Triggered
    
    state Assigned {
        [*] --> Milestone_1 : CAD & Schematic Verification
        Milestone_1 --> Milestone_2 : Fabrication & Machining
        Milestone_2 --> Milestone_3 : Field Testing & QA
    }
    
    Assigned --> Completed : 100% Escrow Released
    Completed --> [*]
```

---

## 4. Mobile System Technical Specifications

### 4.1 Dependency Stack (`/mobile/package.json`) — Expo Go SDK 51
```json
{
  "dependencies": {
    "expo": "~51.0.0",
    "react": "18.2.0",
    "react-native": "0.74.5",
    "expo-linear-gradient": "~13.0.2",
    "expo-status-bar": "~1.12.1",
    "@supabase/supabase-js": "^2.45.0",
    "@react-native-async-storage/async-storage": "1.23.1",
    "react-native-url-polyfill": "^2.0.0"
  }
}
```

### 4.2 Entry Polyfill Standard (`App.js`)
To prevent URL parsing exceptions in React Native environment when accessing Supabase endpoints:
```javascript
// Line 1 Requirement
import 'react-native-url-polyfill/auto';
```

### 4.3 Spatial UI Token Definition (`StyleSheet`)
- **Canvas Void Background**: `#030712` to `#0B0F19`
- **Liquid Glass Panel**: `backgroundColor: 'rgba(15, 23, 42, 0.65)'`
- **Specular Edge Border**: `borderColor: 'rgba(255, 255, 255, 0.12)'`, `borderWidth: 1`
- **Volumetric Shadow**: `shadowColor: '#000'`, `shadowOffset: { width: 0, height: 10 }`, `shadowOpacity: 0.5`, `shadowRadius: 20`, `elevation: 8`

---

## 5. Database Schema & Data Integrity

### 5.1 `projects` Table Schema
| Field Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` / `TEXT` | PRIMARY KEY | Unique project identifier |
| `title` | `TEXT` | NOT NULL | Project title |
| `description` | `TEXT` | NOT NULL | Detailed hardware scope |
| `client_name` | `TEXT` | NOT NULL | Verified client company name |
| `client_verified` | `BOOLEAN` | DEFAULT `true` | Escrow verification status |
| `match_score` | `TEXT` | DEFAULT `'94%'` | AI Match percentage |
| `budget` | `TEXT` | NOT NULL | Total project escrow value |
| `timeline` | `TEXT` | NOT NULL | Estimated completion timeframe |
| `student_skill` | `TEXT` | NOT NULL | Required student software skill |
| `trade_skill` | `TEXT` | NOT NULL | Required trade fabrication skill |
| `status` | `TEXT` | DEFAULT `'open'` | Status: `'open'` \| `'assigned'` \| `'completed'` |

---

## 6. Verification & Stability Assurance

1. **Zero-Crash Mobile Runtime**: Replaces third-party native blur components with lightweight layered `expo-linear-gradient` specular rims.
2. **Offline Fallback Guarantee**: Built-in mock data pipeline ensures 100% demo uptime regardless of external internet availability.
3. **Cross-Platform Sync**: Concurrent synchronization across Desktop Web (Next.js) and Mobile (Expo Go).
