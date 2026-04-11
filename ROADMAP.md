# Technical Roadmap: Protocol Fitness Platform

This roadmap outlines the prioritized engineering tasks required to transition the Protocol application from a prototype to a production-ready, hardened foundation.

## 1. Critical Security & Infrastructure (P0 - Immediate Action)

### AI Proxy Implementation
- **Issue:** `GEMINI_API_KEY` is currently exposed in client-side components (`AICoach.tsx`, `Workout.tsx`).
- **Action:** Implement a server-side proxy in the Express backend to handle all Gemini AI requests. Remove all client-side API key references.
- **Work Stream:** Security / Backend

### Infrastructure & Documentation Alignment
- **Issue:** Discrepancy between high-level Architecture Doc (C++/Native/AR) and current React/Vite implementation.
- **Action:** Synchronize documentation with actual implementation. Define a clear migration path for native features.
- **Work Stream:** Documentation / Architecture

### Native Build System Scaffolding
- **Issue:** Missing build configurations for proposed C++ shared core.
- **Action:** Provide `CMakeLists.txt`, Gradle native configs, and Xcode project files to support the shared logic core.
- **Work Stream:** Infrastructure / Native

---

## 2. Architecture & Data Integrity (P1 - High Priority)

### Routing Engine Implementation
- **Issue:** Manual `useState` navigation in `App.tsx` lacks deep linking and browser history support.
- **Action:** Replace with `react-router-dom` or `TanStack Router`.
- **Work Stream:** Frontend Architecture

### Data Model Normalization
- **Issue:** Inconsistent date handling (ISO strings vs. Firestore Timestamps).
- **Action:** Standardize on Firestore `serverTimestamp()` or ISO strings globally. Centralize serialization logic in a data service layer.
- **Work Stream:** Data / Backend

### Mock Data Elimination
- **Issue:** Hardcoded values for readiness, HRV, and DXA.
- **Action:** Connect to real data paths. Implement a global `DEMO_MODE` flag for placeholder behavior.
- **Work Stream:** Data / Feature Parity

### AI Rate Limiting & Debouncing
- **Issue:** Potential for billing spikes and API abuse.
- **Action:** Implement server-side rate limiting (Express) and client-side debouncing for AI calls.
- **Work Stream:** Security / Infrastructure

---

## 3. Code Quality & Refactoring (P1 - Medium Priority)

### Component Decomposition
- **Issue:** Monolithic components (e.g., `Workout.tsx` > 1,200 lines).
- **Action:** Break down into `WorkoutTimer`, `ExerciseCard`, `RoutineLibrary`, etc. Refactor `Settings.tsx` and `Progress.tsx` into domain hooks.
- **Work Stream:** Frontend / DX

### Strict Type Safety
- **Issue:** Usage of `any[]` and loose typing in core models.
- **Action:** Define strict TypeScript interfaces for `Profile`, `Training`, and `Nutrition`. Eliminate all `any` instances.
- **Work Stream:** DX / Quality

### User-Centric Error Handling
- **Issue:** Developer-centric `throw Error` patterns.
- **Action:** Implement React Error Boundaries and a global toast/notification system for retryable UI states.
- **Work Stream:** UX / Quality

---

## 4. Engineering Hygiene (P2 - Quality of Life)

### Testing Suite Initialization
- **Action:** Initialize `Vitest` and `Playwright`. Create test runners for C++ logic and integration tests for core React flows.
- **Work Stream:** QA / Infrastructure

### Repository Cleanup
- **Action:** Rename `package.json` name. Move build tools to `devDependencies`. Update `README.md` to reflect the actual product.
- **Work Stream:** DX

### CI/CD Pipeline
- **Action:** Establish a CI pipeline for type-checking, linting, and automated testing on every PR.
- **Work Stream:** DevOps
