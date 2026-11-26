# Agents

This project utilizes autonomous agents to manage complex tasks. Below is a summary of the available agent types and their roles:

- **explore**: Specialized for codebase navigation, searching, and answering questions about existing code architecture and implementation.
- **general**: A versatile agent for multi-step tasks, research, and executing complex workflows that require orchestration of multiple actions.
- **frontend**: Specialized in UI/UX development using React, PrimeReact, and CSS. Focuses on component creation, styling, and interactivity.
- **state**: Focused on data management, including Zustand store architecture, API interactions with Supabase, and local state persistence.
- **test**: Dedicated to configuring, writing, and maintaining unit and integration test suites.
- **refactor**: Specialized in improving code quality, enhancing type safety, performance optimization, and managing library migrations.

## Project Context

- **Description**: A character management application for tabletop role-playing games, built with React, Vite, and TypeScript.
- **Package Manager**: Use `yarn` for all package management and script execution.
- **Tech Stack**:
  - UI: React 19, PrimeReact, PrimeFlex, Tiptap.
  - State Management: Zustand, `use-local-storage-state`.
  - Backend/Data: Supabase.
  - Utilities: React Router, `react-hotkeys-hook`.
- **Primary Commands**:
  - Development: `yarn dev`
  - Build: `yarn build`
