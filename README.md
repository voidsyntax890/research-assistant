# Research Assistant

A personal, AI-powered research assistant built with **Spring Boot, Spring AI, Google Gemini, PostgreSQL, and a Chrome Extension**. It helps you analyze selected webpage content, generate structured research output, and keep useful results in a research history that can be viewed from the extension.

> **Project status:** Local development project. The application is designed to run on your own machine and is not intended to be a public or production deployment.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [How It Works](#how-it-works)
- [Technology Stack](#technology-stack)
- [Repository Structure](#repository-structure)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
  - [1. Clone the Repository](#1-clone-the-repository)
  - [2. Create the PostgreSQL Database](#2-create-the-postgresql-database)
  - [3. Configure Environment Variables](#3-configure-environment-variables)
  - [4. Build and Run the Backend](#4-build-and-run-the-backend)
  - [5. Load the Chrome Extension](#5-load-the-chrome-extension)
- [Using the Extension](#using-the-extension)
- [Backend API](#backend-api)
  - [Process Webpage Content](#1-process-webpage-content)
  - [Save Research History](#2-save-research-history)
  - [Get Research History](#3-get-research-history)
  - [Get One Research Record](#4-get-one-research-record)
  - [Delete a Research Record](#5-delete-a-research-record)
- [Database and Persistence](#database-and-persistence)
- [Configuration Reference](#configuration-reference)
- [Testing](#testing)
- [Troubleshooting](#troubleshooting)
- [Limitations and Security Notes](#limitations-and-security-notes)

---

## Overview

Research Assistant connects a Chrome side panel to a Spring Boot REST API. You select relevant text on a webpage, choose a research operation, and the backend uses Spring AI with Google's Gemini model to generate a structured result.

Generated research can be saved to a local PostgreSQL database and revisited from the extension. The extension also has a separate **Research Notes** area for manually written notes, stored using Chrome's local storage.

The project is split into two independently run components:

1. **Backend:** Handles API requests, AI orchestration, validation, and research-history persistence.
2. **Chrome Extension:** Reads selected webpage text, provides the side-panel interface, displays AI results, and manages saved research and local notes.

## Features

### AI-powered research operations

| Operation | What it does |
|---|---|
| **Summarize** | Produces a summary of the selected content and extracts important key points. |
| **Suggest Related Topics** | Recommends relevant directions for further research based on the selected content. |
| **Extract Concepts** | Identifies important concepts and provides a short explanation for each. |
| **Ask a Question** | Answers a question using the selected webpage content as the primary context. |

Summarization supports three styles:

- **Concise** – a short overview.
- **Detailed** – a more comprehensive explanation.
- **Key Points** – a brief overview with emphasis on the main points.

### Research history

- Save generated AI results to PostgreSQL.
- View the list of previously saved research from the side panel.
- Open an individual saved record.
- Delete a saved record.
- Preserve useful source information, including the webpage title and URL when available.

### Personal research notes

- Write and edit notes directly in the extension.
- Save and reload notes using `chrome.storage.local`.
- Notes are separate from AI-generated research history and are not stored in PostgreSQL.

### Extension experience

- Chrome Manifest V3 side panel.
- Loading and status feedback during research operations.
- Separate controls for research operations and summary styles.
- Structured display of summaries, key points, concepts, related topics, and answers.

## How It Works

```text
                  CHROME BROWSER
                         |
               User selects webpage text
                         |
                         v
             Research Assistant Side Panel
                         |
              POST /api/research/process
                         |
                         v
                 SPRING BOOT API
                         |
                         v
                  ResearchService
                         |
                 Spring AI ChatClient
                         |
                         v
                 GOOGLE GEMINI API
                         |
                 Structured AI result
                         |
                         v
                Chrome side panel UI
                         |
               User chooses to save
                         |
                         v
                 Research History API
                         |
                 Spring Data JPA
                         |
                         v
                    PostgreSQL
```

The extension and backend communicate over the local HTTP endpoint `http://localhost:8080`. The backend uses Spring AI's `ChatClient` to interact with Google Gemini and maps the generated response into a structured research result.

## Technology Stack

| Area | Technologies |
|---|---|
| Language | Java 17 compilation target |
| Backend framework | Spring Boot 4.2.0, Spring MVC |
| AI integration | Spring AI 2.1.0, Google GenAI (Gemini) |
| AI orchestration | Spring AI `ChatClient` with structured result mapping |
| Persistence | Spring Data JPA, Hibernate |
| Database | PostgreSQL |
| Schema migration | Flyway |
| Validation | Jakarta Bean Validation |
| Build tool | Maven Wrapper |
| Browser extension | Chrome Extension Manifest V3, JavaScript, HTML, CSS |
| Browser APIs | Chrome Side Panel API, Scripting API, Storage API |

## Repository Structure

```text
research-assistant/
│
├── research-assistant/                    # Spring Boot backend
│   ├── .mvn/                               # Maven Wrapper configuration
│   ├── mvnw
│   ├── mvnw.cmd
│   ├── pom.xml
│   └── src/
│       ├── main/
│       │   ├── java/com/research/assistant/
│       │   │   ├── controller/             # Research history REST controller
│       │   │   ├── dto/                    # Request and response DTOs
│       │   │   ├── entity/                 # JPA entities and value objects
│       │   │   ├── repository/             # Spring Data repositories
│       │   │   ├── service/                # Research history service
│       │   │   ├── ResearchController.java # AI research endpoint
│       │   │   ├── ResearchService.java    # Spring AI integration and prompts
│       │   │   ├── ResearchRequest.java
│       │   │   ├── ResearchResult.java
│       │   │   └── GlobalExceptionHandler.java
│       │   └── resources/
│       │       ├── application.properties
│       │       └── db/migration/            # Flyway SQL migrations
│       └── test/                            # Backend tests
│
├── research-assistant-ext/                 # Chrome extension
│   ├── manifest.json
│   ├── background.js
│   ├── sidepanel.html
│   ├── sidepanel.css
│   └── sidepanel.js
│
├── .gitignore
└── README.md
```

## Prerequisites

Make sure the following are installed and available on your machine:

- **JDK 17 or later**. The Maven project targets Java 17; development has also been run with JDK 23.
- **Google Chrome**.
- **PostgreSQL** running locally (the project has been developed with PostgreSQL 17).
- **pgAdmin** or another PostgreSQL GUI to create the local database.
- A **Google Gemini API key** from [Google AI Studio](https://aistudio.google.com/apikey).
- Internet access for Maven dependency downloads and Gemini API requests.

A separate Maven installation is not required because the repository includes the Maven Wrapper.

## Getting Started

The following instructions use **Windows PowerShell** and match the current local project configuration.

### 1. Clone the Repository

```powershell
git clone https://github.com/voidsyntax890/research-assistant.git
cd research-assistant
```

### 2. Create the PostgreSQL Database

Start PostgreSQL and open **pgAdmin**.

1. Connect to your local PostgreSQL server.
2. Right-click **Databases** and choose **Create → Database**.
3. Set the database name to:

   ```text
   research_assistant
   ```

4. Save the database.

The backend is currently configured for `localhost:5432` and the PostgreSQL username `postgres`. Set the password for that local PostgreSQL account in the `DB_PASSWORD` environment variable in the next step.

**Important:** Create only the database. Flyway runs the project's database migration and creates the `research_history` table automatically when the backend starts. Do not create the table manually.

### 3. Configure Environment Variables

The backend reads its Gemini API key and PostgreSQL password from environment variables. Set them in the same PowerShell session that you will use to run the backend:

```powershell
$env:GEMINI_KEY = "YOUR_GEMINI_API_KEY"
$env:DB_PASSWORD = "YOUR_POSTGRES_PASSWORD"
```

Optional configuration:

```powershell
# Optional: defaults to gemini-3.8-flash
$env:GEMINI_MODEL = "gemini-3.8-flash"

# Optional: only needed if your unpacked extension has a different ID
$env:EXTENSION_ORIGIN = "chrome-extension://YOUR_EXTENSION_ID"
```

The current default extension origin is already configured in `application.properties`. You only need to set `EXTENSION_ORIGIN` when the extension ID in your Chrome installation is different.

These `$env:` values apply to the current PowerShell session. Set them again in a new session, or configure them through Windows Environment Variables for continued local use. **Never commit API keys or database passwords to Git.**

### 4. Build and Run the Backend

From the repository root, run:

```powershell
cd .\research-assistant

# Compile the project and run the automated tests
.\mvnw.cmd clean test

# Start the Spring Boot application
.\mvnw.cmd spring-boot:run
```

When the application starts successfully, the backend is available at:

```text
http://localhost:8080
```

Keep this PowerShell window open while using the Chrome extension. On the first successful startup, Flyway applies the database migration automatically. Hibernate is configured to validate the database schema against the entity mappings.

### 5. Load the Chrome Extension

1. Open Google Chrome.
2. Navigate to `chrome://extensions`.
3. Enable **Developer mode**.
4. Click **Load unpacked**.
5. Select the repository's `research-assistant-ext` folder.
6. Open a webpage and select some text.
7. Click the Research Assistant extension icon to open the side panel.

The extension calls the backend at `http://localhost:8080`. The backend must be running before you submit a research operation or access saved research history.

**Extension ID note:** If you reload or reinstall the unpacked extension and Chrome assigns it a different ID, update `EXTENSION_ORIGIN` to `chrome-extension://<the-extension-id>` and restart the backend.

## Using the Extension

### Generate AI research

1. Open a webpage in Chrome.
2. Select the text you want to analyze.
3. Open the Research Assistant side panel.
4. Choose one of the available operations: **Summarize Content**, **Suggest Related Topics**, **Extract Important Concepts**, or **Ask a Question**.
5. For summarization, select a summary style: **Concise**, **Detailed**, or **Key Points**.
6. For question answering, enter a question in the question field.
7. Click the operation button and wait for the result to appear.

The selected webpage text is sent to the local backend, which submits it to the configured Gemini model for processing.

### Save and revisit generated research

1. After an AI result appears, click **Save to Research History**.
2. Open the **Research History** section to see saved entries.
3. Use **View** to display a saved result.
4. Use **Delete** to remove a saved entry.
5. Use **Refresh** to reload the history list from PostgreSQL.

### Use personal notes

The **Research Notes** section is independent of generated research history. Type notes in the text area and click **Save Notes**. The extension saves these notes in Chrome local storage.

## Backend API

The backend base URL is:

```text
http://localhost:8080
```

All request and response bodies use JSON.

### 1. Process Webpage Content

**Endpoint**

```http
POST /api/research/process
```

**Summarization request**

```json
{
  "content": "Text selected from a webpage goes here.",
  "operation": "summarize",
  "summaryStyle": "concise"
}
```

Supported operations and operation-specific inputs:

| `operation` | Additional input | Main result fields |
|---|---|---|
| `summarize` | `summaryStyle`: `concise`, `detailed`, or `key-points` | `title`, `summary`, `keyPoints` |
| `suggest` | None | `title`, `relatedTopics` |
| `extract` | None | `title`, `concepts` (`term` and `explanation`) |
| `ask` | `question` is required | `title`, `answer` |

For example, a question-answering request is:

```json
{
  "content": "Text selected from a webpage goes here.",
  "operation": "ask",
  "question": "What are the main ideas discussed in this section?"
}
```

The endpoint returns a structured research result containing the fields `operation`, `title`, `summary`, `keyPoints`, `concepts`, `relatedTopics`, and `answer`. Fields that do not apply to the selected operation are returned empty.

**Success status:** `200 OK`.

### 2. Save Research History

**Endpoint**

```http
POST /api/research/history
```

**Example request**

```json
{
  "operation": "summarize",
  "summaryStyle": "concise",
  "title": "Introduction to Distributed Systems",
  "summary": "A short summary of the selected content.",
  "keyPoints": [
    "A distributed system consists of multiple connected components.",
    "Components coordinate to provide a shared service."
  ],
  "concepts": [],
  "relatedTopics": [],
  "answer": "",
  "question": null,
  "sourceTitle": "Introduction to Distributed Systems",
  "sourceUrl": "https://example.com/article"
}
```

**Success status:** `201 Created`. The response contains the saved record, including its generated UUID and creation timestamp.

### 3. Get Research History

**Endpoint**

```http
GET /api/research/history
```

Returns the saved research records ordered from newest to oldest.

**Success status:** `200 OK`.

### 4. Get One Research Record

**Endpoint**

```http
GET /api/research/history/{id}
```

Replace `{id}` with the UUID of the saved record.

**Success status:** `200 OK` when the record exists; `404 Not Found` when it does not.

### 5. Delete a Research Record

**Endpoint**

```http
DELETE /api/research/history/{id}
```

Replace `{id}` with the UUID of the saved record.

**Success status:** `204 No Content` when the record is deleted; `404 Not Found` when it does not exist.

## Database and Persistence

PostgreSQL is used to store generated research history.

- Database: `research_assistant`
- Default connection: `localhost:5432`
- Default database username in the current configuration: `postgres`
- Password source: `DB_PASSWORD` environment variable
- Migration location: `research-assistant/src/main/resources/db/migration`
- Initial migration: `V1__create_research_history.sql`
- Table: `research_history`

The history table stores the research operation, summary style, title, summary, key points, extracted concepts, related topics, answer, question, source metadata, and creation timestamp. UUIDs are used as record identifiers. Collection data such as key points and concepts is stored in PostgreSQL `JSONB` columns.

Flyway manages schema creation and versioned migrations. Hibernate uses `ddl-auto=validate`, so it validates the mapped schema rather than creating or updating database tables itself.

There are two separate storage locations in this project:

| Data | Storage location |
|---|---|
| Saved AI-generated research | Local PostgreSQL database |
| Manually written Research Notes | Chrome local storage (`chrome.storage.local`) |

## Configuration Reference

The main backend configuration file is:

```text
research-assistant/src/main/resources/application.properties
```

| Setting | Purpose | Current behavior |
|---|---|---|
| `GEMINI_KEY` | Google Gemini API key | Required to call Gemini; supplied through an environment variable. |
| `GEMINI_MODEL` | Gemini model name | Optional; defaults to `gemini-3.8-flash`. |
| `DB_PASSWORD` | PostgreSQL password | Required for the configured local database account. |
| `EXTENSION_ORIGIN` | Chrome extension origin for CORS | Optional; defaults to the extension ID currently configured in the project. |

The backend's database URL and username are currently configured in `application.properties` as `jdbc:postgresql://localhost:5432/research_assistant` and `postgres`, respectively. Update those properties if your local PostgreSQL setup uses a different database name, host, port, or username.

## Testing

Run the backend test suite from the backend directory:

```powershell
.\mvnw.cmd clean test
```

The current automated test suite includes an application-context loading test. The research API, PostgreSQL history operations, and Chrome extension flows have also been exercised manually during development. Automated coverage for individual service methods, controllers, and browser-extension behavior is still limited.

## Troubleshooting

| Problem | Things to check |
|---|---|
| Backend does not start because the Gemini key is missing | Confirm `GEMINI_KEY` is set in the same PowerShell session used to start Spring Boot. |
| Backend cannot connect to PostgreSQL | Confirm PostgreSQL is running, the `research_assistant` database exists, the configured username is correct, and `DB_PASSWORD` is correct. Check that PostgreSQL is listening on port `5432`. |
| Flyway cannot connect or apply its migration | Confirm the database is empty or has a compatible Flyway schema history, and that the configured database account can create the migration objects. |
| Extension cannot reach the backend | Confirm the Spring Boot application is running at `http://localhost:8080`. Check the browser console and backend logs for the reported error. |
| CORS error appears in Chrome | Check the extension ID at `chrome://extensions`. Set `EXTENSION_ORIGIN` to `chrome-extension://<extension-id>` and restart the backend. |
| No research result is generated | Select text on the webpage before starting. For **Ask a Question**, enter a question as well. |
| History is unavailable | Confirm the backend and PostgreSQL are running and that the database migration completed successfully. |

## Limitations and Security Notes

This project is currently intended for personal, local development and experimentation. It has not been prepared as a public service.

- The backend does not implement user authentication or authorization. Keep it local and do not expose it to an untrusted network.
- The extension requests access to HTTP and HTTPS webpage hosts so it can read selected text from the active page. Review Chrome's extension permissions before loading it.
- Selected webpage content is sent to the configured Google Gemini service for AI processing. Do not submit confidential, private, or otherwise sensitive content unless you are comfortable sending it to that provider.
- Saved AI research is stored in the local PostgreSQL database. Manually written notes are stored in the local Chrome profile.
- The research history endpoint currently returns the full saved history; pagination has not been implemented.
- The current automated test coverage is limited, as described in the [Testing](#testing) section.
- API keys and database passwords must remain outside source control. Use environment variables for local configuration.

---

## Development Focus

The project is being developed as a practical exploration of backend engineering and Generative AI integration, with particular focus on Spring Boot, Spring AI, structured AI responses, REST API design, and persistence using PostgreSQL.