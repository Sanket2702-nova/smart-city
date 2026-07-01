# UI/UX DESIGN DOCUMENT
## Smart City Dashboard: AI-Powered Urban Management System

**Version:** 1.0  
**Prepared By:** Sanket Gala  
**Project:** M.Sc. IT Final Year Project  

---

### 1. Introduction
The **Smart City Dashboard** is designed to provide citizens, city administrators, and department officers with a clean, modern, and intuitive interface for reporting and managing urban services. The design system prioritizes visual clarity, responsive performance, web accessibility, and high data density to ensure the dashboard remains usable during high-workload operations.

---

### 2. Design Goals
* **Simple and Modern Interface:** Flat and glassmorphic UI elements built on custom Tailwind styles.
* **Easy Navigation:** A consistent lateral sidebar for desktop and bottom nav bar for mobile.
* **Responsive Across Devices:** Seamless layouts fitting smartphones, tablets, laptops, and wide desktop screens.
* **Fast Access to Information:** Immediate high-level metrics visibility (total pending, weather, AQI) upon logging in.
* **High Readability:** Strong typography hierarchies and color-contrast ratios conforming to WCAG 2.1 AA.
* **Professional Government Identity:** A clean, trust-inspiring dark blue/emerald/gray palette.

---

### 3. Design Principles
1. **Consistency:** All buttons, cards, forms, and modals share uniform margins, rounded corners, and shadow scales.
2. **Visual Hierarchy:** Essential alerts and emergency SOS triggers receive high visual weights (using warnings/dangers colors), while passive metrics use neutral grays.
3. **Accessibility:** Text sizing and interactive touch-target dimensions are optimized for all demographics.
4. **Performance-First:** Clean SVG icons (Lucide) and light canvas-based charts (Recharts) prevent page-rendering lag.

---

### 4. Information Architecture & Navigation Structure

```
Home / Landing Page
 ├── Sign In / Sign Up
 ├── Citizen Dashboard
 │    ├── Weather Widget
 │    ├── AQI Widget
 │    ├── AI Chatbot Assistant
 │    ├── Report Grievance (Form with Map Pin & Photo Upload)
 │    └── Active Complaint Map
 ├── Admin Dashboard
 │    ├── City KPI Metrics Cards
 │    ├── Advanced Analytics (Trends, Departments)
 │    ├── Spatial Heatmaps & Location Pins
 │    ├── Complaint Dispatch & Management Table
 │    └── Report Exporter (CSV/PDF)
 └── Department Officer Portal
      ├── Assigned Tasks List
      └── Task Progress Editor (Evidence Upload)
```

#### Navigation Specifications
* **Desktop Top Header:** Logo, Search Field, Alert Notifications Bell, and User Profile dropdown.
* **Desktop Sidebar Navigation:** Interactive links to Dashboard, Complaints, Analytics, Maps, Reports, and Settings.
* **Mobile Navigation:** Fixed bottom navigation bar with 4 primary targets (Home, Report, Chatbot, Profile) and a floating action button (FAB) for instant SOS.

---

### 5. Design System & Brand Identity

#### 5.1 Color Palette
Our color system uses modern Tailwind color variants to ensure harmony, depth, and clean contrast.

| Token | Hex Value | Name / Purpose |
| :--- | :--- | :--- |
| **Primary** | `#2563EB` | Blue / Core branding, CTA buttons, primary highlights |
| **Secondary** | `#10B981` | Emerald / Success states, resolved status tags |
| **Success** | `#22C55E` | Green / Positive notifications, online indicators |
| **Warning** | `#F59E0B` | Amber / Warning states, in-progress tags |
| **Danger** | `#EF4444` | Red / Critical status, emergency SOS, delete buttons |
| **Info** | `#06B6D4` | Cyan / Weather and informational badges |
| **Background (Light)** | `#F8FAFC` | Off-white slate / Main page background |
| **Card (Light)** | `#FFFFFF` | Pure white / Dashboard containers, lists, and forms |
| **Text Primary** | `#1E293B` | Dark slate / Body text and high-level headings |
| **Text Secondary** | `#64748B` | Slate gray / Subtitles, labels, and muted text |
| **Dark Mode BG** | `#0F172A` | Deep slate blue / Dark mode background |

#### 5.2 Typography
* **Font Family:** Primary: *Poppins* (for headings and titles), Secondary: *Inter* (for labels, data metrics, and body copy).
* **Font Scales:**
  * **Heading 1:** `36px` / Line Height: `44px` (Bold)
  * **Heading 2:** `30px` / Line Height: `38px` (Semi-Bold)
  * **Heading 3:** `24px` / Line Height: `32px` (Medium)
  * **Heading 4:** `20px` / Line Height: `28px` (Medium)
  * **Body Copy:** `16px` / Line Height: `24px` (Regular)
  * **Caption/Muted:** `14px` / Line Height: `20px` (Regular)
  * **Button Labels:** `16px` (Semi-Bold)

#### 5.3 Borders & Shadows
* **Border Radius:**
  * **Small:** `6px` (for form input elements and tags)
  * **Medium:** `10px` (for buttons and alert banners)
  * **Large:** `16px` (for dashboard cards, chatbot windows, and modals)
* **Shadow System:**
  * **Light:** `0 1px 3px rgba(0,0,0,0.1)` (Passive cards)
  * **Medium:** `0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06)` (Interactive hover state)
  * **Large:** `0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -2px rgba(0,0,0,0.05)` (Modals and dropdown menus)

#### 5.4 Spacing System
Built on a base `4px` grid system:
* `4px` (Padding inside small badges)
* `8px` (Spacing between adjacent form labels and inputs)
* `12px` (Internal card grid margins)
* `16px` (Standard layout padding, margins between stacked components)
* `24px` (Standard page margins, spacing between section headers)
* `32px` / `48px` / `64px` (Hero banner padding and site headers)

---

### 6. Interactive Components
* **Buttons:** Flat visual style with `150ms` ease-in hover transitions. Contains leading icons (e.g. plus icon inside a "Report Complaint" button).
* **Cards:** Glassmorphic backgrounds (using backdrop-filters) and thin borders (`border-slate-100`) to maximize container separation.
* **Modals:** Centered screens blocking main interaction via a blurred overlay (`backdrop-blur-sm bg-slate-900/50`).
* **Forms:** Floating label input inputs, displaying clear active outline markers (`focus:ring-2 focus:ring-blue-500`).

---

### 7. Accessibility (WCAG 2.1 Compliance)
* **Contrast:** Minimum contrast ratio of `4.5:1` for normal text and `3:1` for large text.
* **Keyboard Navigation:** All button elements, inputs, and anchors must be focusable using `Tab` and executable using `Enter` or `Space`.
* **Alt-text:** All user-uploaded images and static layout images are required to supply dynamic description attributes.
* **Touch Targets:** Interactive targets on mobile resolutions are set to at least `44x44px` to minimize inputs overlap.

---

### 8. Animation Guidelines
* **Hover Animations:** `150ms` ease-out transitions for buttons and links.
* **Sidebar Collapsing:** `300ms` cubic-bezier transition for the panel drawer.
* **Toast Notifications:** Slide-in from top-right corner; fade-out on click or auto-dismiss timer.
* **Skeleton Loaders:** Subtle pulsing background anim (`animate-pulse`) for components waiting on database operations.

---

### 9. Conclusion
This UI/UX Design system provides a coherent framework for building the Smart City Dashboard. By balancing vibrant indicators with neutral background containers, the platform guarantees a premium, highly interactive aesthetic that simplifies complex city management workflows.
