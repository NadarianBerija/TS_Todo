# GEMINI.md

## Project Overview

This project is a simple Kanban-style TODO board application built with TypeScript. It runs directly in the browser using ES modules, without a bundler. The application allows users to create, manage, and track tasks through different stages (Todo, WIP, Testing, Done). Task data is persisted in the browser's `localStorage`.

### Key Features

*   **Task Management:** Create, edit, and delete tasks.
*   **Drag & Drop:** Move tasks between columns.
*   **Prioritization:** Assign priorities (urgent, normal, low) to tasks.
*   **Data Persistence:** Tasks are saved in `localStorage`.
*   **Timestamps:** Automatically records creation and completion dates.

### Technologies

*   **TypeScript:** For static typing and modern JavaScript features.
*   **HTML5 & CSS3:** For the user interface and styling.
*   **localStorage:** For data storage.

## Building and Running

### Prerequisites

*   [Node.js](https://nodejs.org/) and [npm](https://www.npmjs.com/) installed.

### Installation

1.  Clone the repository.
2.  Install the dependencies:

    ```bash
    npm install
    ```

### Building the Project

To compile the TypeScript files, run the following command. The compiled JavaScript files will be placed in the `dist` directory.

```bash
npm run build
```

### Running the Application

Since the project uses ES modules, you need to serve the files using a local web server.

1.  **Using a simple HTTP server:**

    You can use a package like `http-server` to serve the project directory:

    ```bash
    npx http-server .
    ```

2.  **Using a development server with live reload:**

    For a better development experience, you can use the `dev` script, which will watch for file changes and automatically recompile the TypeScript code:

    ```bash
    npm run dev
    ```

    You will still need to serve the files with a local web server and manually refresh the browser to see the changes.

## Development Conventions

*   **Modular Structure:** The code is organized into modules with specific responsibilities:
    *   `main.ts`: The main application logic and event handling.
    *   `storage.ts`: Handles `localStorage` operations.
    *   `ui.ts`: Manages DOM manipulation and UI rendering.
    *   `types.ts`: Defines the data structures.
*   **Type Safety:** TypeScript is used to ensure type safety throughout the application.
*   **ES Modules:** The project uses native ES modules in the browser.
*   **No External Libraries:** The project is built with plain TypeScript and browser APIs, with no external runtime libraries.
*   **Clear Naming:** Functions and variables are named clearly and consistently.
