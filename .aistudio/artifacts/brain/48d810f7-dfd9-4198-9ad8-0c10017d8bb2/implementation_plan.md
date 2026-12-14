# Shivam Yadav — Exact Reference Poster Editorial Portfolio

A 1:1 visual recreation of the attached crimson-and-obsidian editorial poster layout, personalized completely for Shivam Yadav (Full Stack Web Developer) with his own portrait rendered in high-contrast black and white under an interactive Three.js Robot Mask cursor scanner, while preserving clickable project previews and the separated backend-powered Admin Panel accessible cleanly from the footer.

## User Review & Critical Decisions

> [!IMPORTANT]
> All major visual and interaction choices were confirmed during Phase 1 clarification and are locked into this plan. Review the summary below and click **Proceed** to begin implementation.

- **Confirmed Decision 1 — Hero Portrait Interaction**: Keep the interactive **Three.js Robot Mask Cursor Scanner** layered directly over Shivam's real portrait, with zero extra control bars or HUD overlays beneath the portrait so the hero matches the poster silhouette cleanly.
- **Confirmed Decision 2 — Portrait Aesthetic**: Render Shivam's real portrait in **high-contrast Black & White monochrome** studio grading to match the reference poster's monochrome editorial photography seamlessly.
- **Confirmed Decision 3 — Layout Fidelity & Admin Access**: Recreate the **exact 4-band reference poster layout** with zero extra navigation bars, hero CTA buttons, KPI blocks, tech strips, or category filter tabs; retain interactive Project Live Previews on card click and place the **Admin Panel** trigger quietly in the footer only.

---

## 1. Overview & Core Concept

- **What It Does**: Presents Shivam Yadav's full-stack web development portfolio in an authentic, museum-grade single-sheet editorial poster layout. Visitors experience the exact bold crimson-on-obsidian visual rhythm of the reference poster, enhanced by an unobtrusive WebGL robot mask scanner on the hero portrait, interactive live case-study previews for all four projects, a 3D animated laptop showcasing Shivam's monochrome portfolio screen, an inline freelance inquiry form, and a password-protected Admin Panel reachable from the footer.
- **Target Audience / Persona**: Hiring managers, engineering leads, startup founders, and freelance clients evaluating Shivam Yadav's full-stack engineering credentials, technical stack, and visual craft.
- **Key Value**: Delivers uncompromising 1:1 fidelity to the user's chosen poster aesthetic without sacrificing the underlying full-stack architecture, live interactive previews, or owner-managed content editing.

---

## 2. User Experience & Visual Design

### Key User Flows

1. **Band 1 — Top Strip & Hero Poster Composition**:
   - **Editorial Top Strip**: Clean non-sticky two-sided header on pure obsidian (`#070709`) — left side displays `FULL STACK DEVELOPER` in crimson stacked above `WEB ARCHITECT` in crisp white; right side displays `AVAILABLE FOR PROJECTS` paired with a crimson 4-point editorial star. No sticky navbar, nav links, or top-bar buttons.
   - **Giant Crimson Wordmark & Centered Portrait**: Edge-to-edge condensed display typography spelling `PORTFOLIO` in deep crimson sits directly behind Shivam's centered, borderless 1:1 Three.js portrait canvas. Moving the cursor (or dragging on touchscreens) glides a precision biometric reveal lens across the full-face Robot Mask to expose Shivam's real portrait graded in dramatic high-contrast Black & White.
   - **Left Identity Overlay**: Positioned cleanly over the lower-left edge of `PORTFOLIO`, displaying the crimson handwritten script *"Hello, I'm"*, bold stacked white display text `SHIVAM YADAV` / `FULL STACK DEVELOPER`, a concise four-line full-stack engineering introduction, and a crimson map-pin marker reading `BASED IN INDIA` (no extra buttons or metrics).
   - **Right Capabilities Overlay**: Positioned on the mid-right, featuring a crimson-outlined circular 4-point star emblem beside a short three-line lead (*"Turning ideas into powerful digital products."*), followed by three crimson-star bullet points highlighting core engineering pillars (`REST API & Database Engineering`, `Auth & Role-Based Access (RBAC)`, and `Responsive Full-Stack Interfaces`).

2. **Band 2 — Selected Projects**:
   - Left-aligned uppercase `SELECTED PROJECTS` section title with no filter pills or extra subtitles.
   - Four equal horizontal project cards (`AUTHGUARD RBAC`, `PULSECOMMERCE`, `NEXUSOPS API`, `ESTATEFLOW HUB`), each displaying a crisp rounded-corner preview thumbnail on top, title and two-line role/category caption on the bottom-left, and bold crimson index markers (`01 →`, `02 →`, `03 →`, `04 →`) on the bottom-right.
   - Clicking any card opens the interactive Project Live Preview modal with working full-stack product demos, architecture highlights, and stack tags.

3. **Band 3 — Three-Column Editorial Information Grid**:
   - Separated by razor-thin hairline dividers (`1px solid #1E1E24`) matching the reference poster:
     - **Column 1 (`EDUCATION & SKILLS`)**: `EDUCATION` sub-section with two academic/certification entries (white title left, crimson year range right, compact description below), followed by `SKILLS` displaying all 19 of Shivam's technologies (HTML5, CSS3, JavaScript, React.js, Next.js, Tailwind CSS, Node.js, Express.js, REST API Development & Integration, MongoDB, MySQL, PostgreSQL, Git, GitHub, Postman, Responsive Web Design, Authentication, Role-Based Access Control (RBAC), Testing & Debugging) in the reference poster's compact dark bordered capsule grid.
     - **Column 2 (`WORK PROCESS`)**: Vertical six-step engineering timeline (`Discover`, `Architect`, `Develop`, `Secure`, `Test & Debug`, `Deliver`) featuring circular crimson-outlined icons linked by a vertical hairline spine, paired with crisp white step titles and muted descriptions.
     - **Column 3 (Crimson Marble Quote Panel)**: Full-bleed dark crimson textured editorial panel with a bold crimson opening quotation mark (`“`), concise engineering philosophy quote with crimson italic emphasis, Shivam's white handwritten script signature (`Shivam`), closing uppercase callout (`LET'S BUILD SOMETHING GREAT TOGETHER.`), and a crimson 4-point star.

4. **Band 4 — Footer Contact, 3D Laptop & Quiet Admin Access**:
   - **Left Column**: Bold stacked `LET'S WORK TOGETHER` heading with crimson 4-point star, two-line availability message, and a circular crimson-outlined arrow paired with `AVAILABLE FOR FREELANCE`. Clicking this trigger toggles a compact, unobtrusive inline inquiry form wired to the backend contact API.
   - **Center Column**: Four evenly spaced vertical contact rows with circular crimson-outlined icons (`Email`, `GitHub`, `LinkedIn`, `Postman`) and direct clickable links/addresses.
   - **Right Column**: Interactive Three.js 3D Laptop whose live canvas screen renders Shivam's actual high-contrast Black & White portrait framed against the crimson `PORTFOLIO` headline, mirroring the reference poster's angled laptop showcase.
   - **Quiet Bottom Strip**: Subtle single-line footer with copyright notice and the sole **Admin Panel** trigger button for managing portfolio content, projects, skills, and client inquiries.

### Visual Identity & Theme

- **Aesthetic Direction**: High-fashion dark editorial print poster merged with precision WebGL studio craft — disciplined monochrome photography, deep crimson accents, hairline architectural grids, and zero decorative clutter.
- **Color Palette & Mood**:
  - `--background`: `#070709` (pure matte obsidian poster canvas)
  - `--surface`: `#101014` (subtle card and quote depth)
  - `--primary`: `#C81D25` (deep editorial crimson for `PORTFOLIO` backdrop, accents, indices, icons, and quote texture)
  - `--foreground`: `#F5F5F7` (crisp archival white for headlines and primary text)
  - `--muted`: `#9A9AA4` (restrained cool gray for secondary descriptions)
  - `--border`: `#1F1F26` (hairline editorial dividers and skill tag borders)
- **Typography & Hierarchy**:
  - Display & Section Headings: Condensed heavy uppercase (`Oswald` / `Anton`) with tight tracking (`-0.02em`) for commanding poster authority.
  - Script Signature & Intro Accent: Handwritten brush script (`Dancing Script` / `Caveat`) exclusively for *"Hello, I'm"* and the *"Shivam"* quote signature.
  - Body & Technical Metadata: Clean geometric sans (`Inter` / `Plus Jakarta Sans`) with restrained 13px–14px density and tabular numerals for `01 →`–`04 →` indices and year ranges.
- **Responsive Adaptation**: Preserves the exact multi-column poster proportions on desktop (`>= 1024px`), collapses gracefully to balanced 2-column tablets and a clean single-column vertical editorial sequence on mobile (`< 768px`) where the portrait remains centered above `PORTFOLIO` and all touch interactions remain smooth.

### Interactive Feedback & Motion

- **Portrait Scanner Shader**: GPU-accelerated cursor lens with subtle crimson rim glow and soft radial transition revealing Shivam's high-contrast B&W portrait beneath the metallic robot armor; gently recedes to full robot mask or subtle idle reveal without cluttering the viewport with UI controls.
- **Card & Icon Micro-Interactions**: Project cards lift subtly with sharpened crimson arrow translation (`01 →`) on hover; circular crimson contact icons gently glow on pointer hover.
- **3D Laptop Motion**: Subtle ambient float and gentle pointer parallax tilt on the Three.js laptop model, keeping the monochrome portfolio screen legible at all angles.
- **Inline Inquiry & Admin Feedback**: Clear inline validation, submitting spinners, and confirmation banners when sending a freelance inquiry or saving edits inside the footer-triggered Admin Panel.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Exact Poster Cleanliness Over Hero Scanner Controls**
  - *Chosen Approach*: Keep the Three.js Robot Mask interactive directly via hover/touch movement across the portrait, while removing the visible bottom control bar (`Lens / Sweep / Scratch / Reset / Tune`) from the public hero.
  - *Why*: The reference poster's dramatic impact depends on uninterrupted negative space around the centered portrait and crisp horizontal transition into `SELECTED PROJECTS`. Removing hero HUD chrome guarantees 1:1 visual fidelity while keeping the 3D scanner immediately discoverable on pointer movement; fine scanner tuning remains available inside the footer Admin Panel.
  - *Alternatives Considered*: Leaving a floating compact toolbar below the portrait — rejected because it breaks the poster's clean silhouette and introduces UI elements not present in the reference image.

- **Decision 2 — GPU GLSL Monochrome Grading for Shivam's Real Portrait**
  - *Chosen Approach*: Apply cinema-grade high-contrast Black & White luminance conversion, soft S-curve micro-contrast, and subtle studio rim falloff directly inside the Three.js fragment shader and 3D laptop screen texture using Shivam's existing transparent headshot asset.
  - *Why*: Preserves the exact sharpness and facial likeness of Shivam's real photo without altering or replacing the image file, ensures consistent B&W tone across both the hero portrait and the footer laptop screen, and allows effortless adjustment if ever needed.
  - *Alternatives Considered*: Pre-baking a static grayscale PNG or CSS-only `grayscale()` filter — rejected because shader-level grading keeps the crimson scanner rim crisp and vibrant while rendering only the revealed portrait in rich editorial monochrome.

- **Decision 3 — Preserving Full-Stack Backend & Interactive Modals Under a Pure Poster Shell**
  - *Chosen Approach*: Retain the existing separated Express REST API, first-run scrypt Admin setup, HMAC RBAC session auth, and interactive Project Live Preview modal, surfacing the Admin Panel exclusively through a quiet footer button.
  - *Why*: Protects all existing backend engineering investments and owner-editability without violating the user's strict *"do not change UI"* requirement on the visible poster layout.
  - *Alternatives Considered*: Converting the app to a purely static read-only page — rejected because it would lose live contact message storage and dynamic portfolio editing already built in the separated backend.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### Architecture & Component Diagram

```text
┌───────────────────────────────────────────────────────────────────────────┐
│                         POSTER PORTFOLIO SHELL                            │
│  (4-Band Exact Reference Layout • Pure Obsidian & Deep Crimson Theme)     │
├───────────────────────────────────────────────────────────────────────────┤
│  Band 1: Editorial Top Strip + Giant "PORTFOLIO" + Hero Identity Overlays │
│          └──► [Three.js Robot Mask Scanner]                               │
│               (GLSL High-Contrast B&W Portrait + Biometric Reveal Lens)   │
│                                                                           │
│  Band 2: Selected Projects (4 Poster Cards: 01→ to 04→)                   │
│          └──► [Interactive Project Live Preview Modal]                    │
│                                                                           │
│  Band 3: 3-Column Editorial Grid                                          │
│          ├── Col 1: Education & 19-Skill Bordered Capsule Grid            │
│          ├── Col 2: 6-Step Crimson-Ring Work Process Timeline             │
│          └── Col 3: Deep Crimson Marble Quote & Signature Panel           │
│                                                                           │
│  Band 4: Let's Work Together + 4 Contact Links + [Three.js 3D Laptop]     │
│          ├── Inline Freelance Inquiry Drawer (triggered by CTA)           │
│          └── Quiet Footer Bar ──► [RBAC Admin Panel Drawer]               │
└───────────────────────────────┬───────────────────────────┬───────────────┘
                                │ REST JSON                 │ Bearer Token
                                ▼                           ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                       SEPARATED EXPRESS BACKEND                           │
│  • Public Portfolio & Contact Endpoints (/api/portfolio, /api/contact)    │
│  • RBAC Admin Auth & CMS Endpoints (/api/admin/status, setup, login,      │
│    portfolio updates, inquiry management)                                 │
│  • Persistent Server Store (scrypt hashed passcode + portfolio records)   │
└───────────────────────────────────────────────────────────────────────────┘
```

### Data Model & State

- **Portfolio State**: Loaded once on mount from the Express backend (`GET /api/portfolio`) with immediate fallback to Shivam's default full-stack profile (identity, bio, capabilities, 4 projects, 2 education records, 19 skills, 6 process steps, quote, contact links, and scanner configuration).
- **Interactive UI State**:
  - Selected project modal state (`null | ProjectItem`) for launching live previews.
  - Inline contact form expansion, form fields, submission loading, and status banner state.
  - Footer-triggered Admin Panel open state, authenticated session token, and live save synchronization back to the poster view.

### Interactive Component & State Mapping

- **Hero Portrait Canvas**: Tracks pointer/touch coordinates relative to the canvas bounds, smoothly interpolates reveal radius and parallax uniforms inside `requestAnimationFrame`, blends the metallic robot mask with the GLSL monochrome-graded headshot of Shivam, and cleans up WebGL geometries, materials, and textures on unmount.
- **Selected Project Cards (`01 →` – `04 →`)**: Clicking any card sets `activeProject` to open the full interactive preview modal; Escape key or close control restores focus cleanly.
- **Freelance Contact Trigger**: Clicking `AVAILABLE FOR FREELANCE` toggles the compact inline inquiry form; submitting validates name, email, and message, dispatches `POST /api/contact`, resets inputs on success, and renders an explicit confirmation or recoverable error state.
- **Footer 3D Laptop Canvas**: Dynamically composites Shivam's real portrait in monochrome B&W over a mini `PORTFOLIO` poster layout onto a `CanvasTexture` mapped to the 3D screen mesh, with gentle cursor-responsive tilt and proper disposal on unmount.
- **Footer Admin Panel Trigger**: Opens the slide-over Admin Panel checking `GET /api/admin/status` for first-run passcode setup or login; authenticated updates persist via `PUT /api/admin/portfolio` and immediately refresh the live poster UI.

### Key Sequences & Integrations

1. **Initial Hydration**: Frontend fetches `/api/portfolio` while rendering the full poster immediately with default full-stack data so first paint has zero layout shift, then hydrates any saved Admin Panel edits seamlessly.
2. **Texture & Shader Lifecycle**: Both Three.js stages load Shivam's local portrait and mask assets asynchronously, configure `SRGBColorSpace` and anisotropic filtering, apply real-time monochrome luminance grading on GPU/canvas, and pause or dampen motion cleanly on `prefers-reduced-motion`.
