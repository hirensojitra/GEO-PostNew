Software Requirements Specification (SRS)

Project Name: GEO PostNew.in
Version: 2.0
Author: Hiren Sojitra
Contact: hirensojitra007@gmail.com
Date: 12 December 2025

1. Introduction

1.1 Purpose

The purpose of this document is to define the functional and non-functional requirements for "GEO PostNew.in," a Progressive Web Application (PWA) designed to overlay geolocation data onto user-uploaded photographs. This version focuses on delivering a native Android-like experience directly within a web browser.

1.2 Scope

The application is a client-side tool running in web browsers. It allows users to capture photos via live camera or upload files, automatically detects location data (EXIF/GPS), fetches address details, and generates a watermarked image. It features a UI indistinguishable from a native Android app, optimized for Google search rankings (SEO) and social sharing.

1.3 Definitions and Acronyms

PWA: Progressive Web App (Web app acting like a native app).

Material You (M3): Google's latest design system with dynamic color and personalization.

Predictive Back: Android gesture animation showing the destination before completing navigation.

SEO: Search Engine Optimization.

Web Share API: Browser API to invoke the native device share sheet.

2. Overall Description

2.1 Product Perspective

This is a standalone PWA. While it relies on Nominatim (OSM) for geocoding, the user experience mimics a native Android application, utilizing advanced browser capabilities for camera access, haptics, and fluid animations.

2.2 User Characteristics

Mobile-First Users: Users expecting familiar gestures (swiping, bottom sheets) and native-app responsiveness.

Field Agents/Travelers: Users needing quick, one-tap documentation of their location.

2.3 Operating Environment

Primary: Mobile Web Browsers (Chrome on Android, Safari on iOS).

Secondary: Desktop Browsers (Edge, Firefox) with responsive adaptation.

Requirement: Internet connection for Map Tiles; Offline support for UI loading (Service Workers).

3. Functional Requirements

3.1 Image Acquisition

FR-01 (File Selection): The system shall allow users to select images from the local gallery.

FR-01.1 (Live Camera): The system shall provide an integrated Live Camera Viewfinder within the browser, allowing users to capture photos directly without leaving the app interface (mimicking a native camera app).

FR-02: Support for JPG, PNG, WebP.

FR-03: Client-side conversion of HEIC/HEIF formats to JPEG.

3.2 Location Detection

FR-04 (EXIF Extraction): Extract GPS coordinates from uploaded file metadata.

FR-05 (Live Geolocation): "Use Current Location" feature using the Geolocation API with high-accuracy mode enabled.

3.3 Data Processing

FR-06 (Reverse Geocoding): Fetch human-readable addresses (City, State, Plus Code) via OpenStreetMap Nominatim API.

FR-07 (Map Tile Fetching): Dynamically generate a static map visualization for the specific coordinates.

3.4 Image Rendering (Canvas)

FR-08: Render the final composition on an HTML5 Canvas.

FR-09: Overlay a translucent, modern information panel containing:

Map Snapshot with Pin.

Formatted Address & Coordinates.

Date/Time (Local format).

FR-10: Smart text wrapping to ensure legibility on all screen sizes.

3.5 User Interaction & Customization

FR-11 (Step Logic): The UI shall use "Bottom Sheet" transitions for editing controls, keeping the preview central.

FR-12 (Positioning): Users can drag/tap to move the overlay to 4 corners.

FR-13 (Author Info Display): A unique, distinctively designed "About" section or floating card must display author details using brand icons:

<i class="fab fa-facebook"></i> Facebook: SOJITRAHIREN

<i class="fab fa-github"></i> GitHub: hirensojitra

<i class="fab fa-linkedin"></i> LinkedIn: sojitrahiren

FR-14 (Reset): One-tap "Clear" FAB (Floating Action Button) to reset the session.

3.6 Output & Sharing

FR-15 (Download): Save the processed image as a high-quality JPEG.

FR-16 (Native Sharing): The system must use the Web Share API (navigator.share) to trigger the native Android/iOS share sheet, allowing direct sharing to WhatsApp, Instagram, etc., matching native app behavior.

3.7 Search Engine Optimization (SEO)

FR-17: The application structure must rely on semantic HTML5 to ensure crawlability.

FR-18: Dynamic meta tags (Open Graph, Twitter Cards) must be implemented for rich preview when the app link is shared.

4. Interface Requirements

4.1 User Interface (UI) Design

Design System: The UI must strictly follow Material Design 3 (Material You) guidelines.

Color: Use dynamic color extraction or a trendy, high-contrast color palette.

Components: Use large, rounded corners (approx 24px-32px), pill-shaped buttons, and bottom navigation bars.

Mobile-First Layout:

Navigation: Bottom-aligned controls to ensure one-handed usage on tall screens.

Immersive Mode: The app should request full-screen display (manifest display: standalone) to hide browser URL bars.

4.2 Animation & Experience (Android 16 Standards)

Fluid Motion: Use physics-based spring animations for all UI movements (no linear transitions).

Page Transitions: Implement "Shared Element Transitions" where the image expands from a thumbnail to full screen smoothly.

Predictive Back: Visual cues must indicate when a swipe will return to the previous state/screen, consistent with Android 16 gesture navigation.

Touch Feedback: All interactive elements must provide visual ripple effects and (if supported) haptic feedback upon touch.

5. Non-Functional Requirements

5.1 Privacy & Security

NFR-01: Client-side only processing. No user photos uploaded to servers.

NFR-02: HTTPS enforcement (mandatory for Camera and Geolocation APIs).

5.2 Performance & SEO

NFR-03 (Core Web Vitals):

LCP (Largest Contentful Paint): < 2.5s.

CLS (Cumulative Layout Shift): < 0.1.

INP (Interaction to Next Paint): < 200ms.

NFR-04 (Ranking): The application must achieve a Google Lighthouse SEO score of 100/100 to support first-page listing potential.

NFR-05 (Load Time): Initial bundle size must be minimized (< 150KB gzipped) for instant loading on 4G networks.

6. Technical Stack

Markup: HTML5 (Semantic).

Styling: CSS3 (Grid/Flexbox), Glassmorphism effects, Material Design tokens.

Scripting: Vanilla JavaScript (ES6+).

APIs:

navigator.share() (Web Share).

navigator.mediaDevices (Live Camera).

IntersectionObserver (Scroll animations).

SEO Tools: JSON-LD Structured Data (Schema.org/SoftwareApplication).