# Development Plan: GEO PostNew.in (PWA Edition)

**Based on SRS Version 2.0**
**Objective:** Transform the current tool into a native-like Progressive Web App (PWA) with Material Design 3 (Material You), live camera integration, and advanced SEO optimization.

---

## Phase 1: Core PWA Structure & SEO Foundation
**Goal:** Establish the app as a secure, installable PWA with a perfect SEO baseline.

1.  **Project Restructuring**
    *   Create a clean folder structure (`assets`, `css`, `js`, `icons`).
    *   Separate monolithic `index.html` into modular CSS and JS files for better maintainability.

2.  **Manifest & Service Worker (PWA)**
    *   Create `manifest.json`:
        *   Define `display: standalone` for immersive full-screen experience (hides browser bar).
        *   Define app icons (maskable and standard) for home screen installation.
        *   Set background/theme colors to match the brand.
    *   Implement `service-worker.js`:
        *   Cache critical assets (CSS, JS, Icons) for offline UI loading.

3.  **SEO & Metadata Overhaul**
    *   Implement semantic HTML5 tags (`<main>`, `<article>`, `<section>`).
    *   Add comprehensive `meta` tags for SEO (Description, Keywords, Robots).
    *   Add Open Graph (OG) and Twitter Card tags for rich social sharing previews.
    *   Inject JSON-LD Structured Data (`SoftwareApplication` schema) to help Google understand and rank the app.

---

## Phase 2: Material Design 3 (UI/UX) Overhaul
**Goal:** Rebuild the interface to look and feel like a native Android 16 app.

1.  **Design System Implementation**
    *   Define CSS variables for Material You color palette (Dynamic colors, Surfaces, On-Surfaces).
    *   Implement global typography using "Roboto" or "Google Sans" equivalents.
    *   Style standard components:
        *   **Buttons:** Pill-shaped, large touch targets (min 48px height).
        *   **Cards:** High border-radius (24px-32px), subtle elevation shadows.

2.  **Mobile-First Layout**
    *   **Bottom Navigation/Sheet:** Move all primary controls (Upload, Location, Download) to a fixed bottom sheet for one-handed usage.
    *   **Preview Area:** Maximize the canvas preview area at the top.
    *   **Ripple Effects:** Add pure CSS/JS ripple effects to all clickable elements.

3.  **Author Info Section**
    *   Create the distinct "About Author" floating card/section.
    *   Integrate FontAwesome icons for Facebook, GitHub, and LinkedIn.
    *   Style with brand consistency.

---

## Phase 3: Advanced Feature Implementation
**Goal:** Add the "Native-Like" features (Camera, Sharing, Gestures).

1.  **Live Camera Integration**
    *   Implement `navigator.mediaDevices.getUserMedia` to stream the camera feed directly to a `<video>` element.
    *   Create a custom "Shutter" button interface overlaying the video feed.
    *   Capture frames from the video stream to the canvas for processing.
    *   *Fallback:* Ensure file upload still works if camera permission is denied.

2.  **Native Sharing (Web Share API)**
    *   Replace the generic "Download" flow with a "Share" primary action.
    *   Implement `navigator.share()` logic:
        *   Convert canvas to Blob/File.
        *   Trigger native share sheet (WhatsApp, Instagram, etc.).
    *   Fallback: Regular download if sharing is unsupported (Desktop).

3.  **Fluid Animations (Android 16 Style)**
    *   Implement spring physics for the Bottom Sheet opening/closing.
    *   Add "Shared Element" style transitions when capturing a photo (thumbnail flying to preview).
    *   Simulate "Predictive Back" visual cues (e.g., slight shrinking of the view when swiping near edges).

---

## Phase 4: Refinement & Optimization
**Goal:** Polish performance and verify requirements.

1.  **Performance Tuning**
    *   Minify CSS and JS assets to meet the < 150KB bundle size target.
    *   Optimize image processing logic (Canvas operations) for speed.
    *   Ensure "Core Web Vitals" targets (LCP < 2.5s, CLS < 0.1).

2.  **Testing & Validation**
    *   Test on real mobile devices (Android Chrome, iOS Safari).
    *   Verify PWA installation flow.
    *   Run Google Lighthouse audit to confirm 100/100 SEO score.
    *   Verify offline capability.

3.  **Deployment Prep**
    *   Final code cleanup and commenting.
    *   Ensure HTTPS is strictly enforced (required for Camera/Geo/PWA).

---

**Execution Strategy:**
I will begin with **Phase 1**, setting up the PWA structure and separating the code files to ensure a clean foundation for the complex UI work in Phase 2.
