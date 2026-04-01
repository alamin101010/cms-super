# Product Requirements Document (PRD)

## 1. Product Overview
**Product Name:** Super-CMS (CMS360 Architectures)
**Description:** A comprehensive Learning Management System (LMS) and Content Management System built with Next.js and Firebase Studio Genkit. It provides an integrated, intuitive, and highly scalable platform for managing K-12 educational content, professional skill development, and creating/administering sophisticated exams.

## 2. Target Audience
- **Educators & Content Creators:** Teachers mapping out K-12 curriculums, assigning subjects, chapters, and uploading resources.
- **Exam Administrators:** Coordinators tasked with building dynamic exams securely from a verified question bank.
- **Students (K-12 & IELTS/Professional):** End-users interacting with the exam portal, testing interfaces, and content modules.
- **System Admins:** Technical staff managing users, analyzing broad engagement metrics, and configuring platform settings.

## 3. Core Capabilities & Modules

### 3.1 Content Management & Class Creation
- **Dynamic Curriculum Mapping:** Real-time visual relationship mapping between Programs, Subjects, and Chapters. Content (e.g., FB Live Classes, Recorded Videos) must be assignable to multiple nodes.
- **Step-by-Step Contextual Organization:** Interactive breakdown of course structures where administrators can easily jump into any chapter or specific subject context.
- **Class Creations Scheduling:** Streamlined creation of class schedules and live session assignments.

### 3.2 Advanced Question Bank Management
- **Extensive Question Storage:** A fully robust repository categorized by tags, subjects, and difficulty. Supports MCQ (Multiple Choice Questions), CQ (Creative Questions), and IELTS-specific mapping.
- **Bulk Import/Export:** Powerful CSV-import utilities with intelligent duplicate checking, attribute mapping, and validation.

### 3.3 Dynamic Exam Service
- **Exam Builder Interface:** A dynamic drag-and-drop tool to author new exams using items sourced from the Question Bank. Includes randomization and point-value allocations.
- **IELTS Integration:** Specialized listening, reading, writing module simulation interfaces mirroring the real test experience.
- **Secure Exam Terminal:** An isolated, secure test-taking environment ensuring strict adherence to specified time windows, saving incremental progress, and evaluating results dynamically.

### 3.4 AI-Powered Productivity Workflows
Powered by Google Genkit, integrated into core CMS loops to automate content and assessment generation.
- **Image-to-Question:** Upload a photo of a textbook or handwritten test; the Genkit flow automatically extracts the question text, possible options, and correct answers.
- **File Document Processing:** Extract structurally complex questions from bulk documents natively.
- **Balanced Set Suggester:** Given parameters like topic and difficulty level, the Genkit flow suggests a complete, balanced MCQ set without human intervention, ensuring syllabus coverage.

### 3.5 Operational Dashboards & Analytics
- **At-a-glance Overview:** Visual dashboards for administrator usage.
- **Analytics Engine:** Tracks aggregate score distributions, completion rates, and learning progress.
- **User Management & Settings:** Role-Based Access Control and global UI settings, ensuring restricted views based on account privileges.

## 4. Technical Specifications & Architecture

- **Frontend/Backend Engine:** Next.js (15.x App Router enabled) running via `npm run dev` (`turbopack`).
- **Language & Strong Typing:** TypeScript (Strict compiler settings) enforcing robust prop and flow sharing.
- **Component Design System:**
  - Radix UI primitives nested inside ShadCN UI for accessible, unstyled interaction components.
  - Form validation heavily reliant on `react-hook-form` coupled with `zod` schema parsers.
  - Specialized components handling unique data like `embla-carousel-react`, `recharts`, and rich-text parsing via `mammoth`.
- **Generative AI Layer:** Google Genkit (`@genkit-ai/googleai`, `@genkit-ai/next`). Running distinctly on `genkit:dev` via `tsx` execution wrappers locally, injecting into the Next.js API boundaries safely.
- **Styling Pipeline:** Tailwind CSS featuring `tailwindcss-animate` and `tailwind-merge` specifically targeted within `app/`, `components/`, and `lib/utils.ts`.

## 5. Deployment & CI/CD
- Deployed via Next.js standard optimizations (`npm run build`). Configured with `vercel.json` and optionally Firebase App Hosting `apphosting.yaml`. Next Build strictly evaluates production variables, statically pre-rendering K-12 nodes and exam endpoints.

## 6. Future Scope
- **Advanced Skill Tracking:** Expanding on the "Skills" directory to build automated learning pathways.
- **Mobile Support Improvements:** Enhancing progressive Web App (PWA) features natively for low-bandwidth test-takers.
- **Plagiarism & Proctoring integration** for the remote exam-taking terminals.
