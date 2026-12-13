# Research Assistant

A Chrome extension backed by a Spring Boot application that helps users summarize selected webpage text with Google's Gemini API. The extension also provides a simple Research Notes area whose contents are saved locally in Chrome.

> **Project status:** Initial working prototype. The current backend calls the Gemini REST API with Spring `WebClient`. Spring AI integration, database-backed research storage, summary history, and the extension usability improvements are planned work; they are not part of the current implementation.

## Current features

- Select text on a webpage and request an AI-generated summary from the Chrome side panel.
- Send the selected text from the extension to the Spring Boot REST API.
- Generate summaries through Google's Gemini API.
- Backend prompt handling includes `summarize` and `suggest` operations. The current extension UI exposes the **Summarize** action.
- Write Research Notes in the extension and save/load the notes using `chrome.storage.local`.

**Storage note:** The current Save Notes action saves the contents of the Research Notes text area. It does not create a history of generated summaries, and it does not store data in a backend database.

## Technology stack

### Backend

- Java (the Maven project compiles with Java release 17; the initial local build was verified using JDK 23.0.2)
- Spring Boot 3.4.2
- Spring Web
- Spring WebFlux `WebClient` for outbound Gemini API calls
- Jackson for processing the Gemini response
- Lombok
- Maven Wrapper

### Browser extension

- Chrome Extension Manifest V3
- JavaScript, HTML, and CSS
- Chrome Side Panel API
- Chrome Scripting API for reading the selected webpage text
- Chrome Storage API for local Research Notes

### AI provider

- Google Gemini API
- API key supplied through the `GEMINI_KEY` environment variable

## Architecture overview

```text
Webpage in Chrome
      |
      | User selects text
      v
Chrome Extension Side Panel
      |
      | POST /api/research/process
      v
Spring Boot ResearchController
      |
      v
ResearchService
      |
      | HTTP request using WebClient
      v
Google Gemini API
      |
      | Generated text response
      v
Spring Boot API
      |
      v
Chrome Extension displays the result
```

The extension and backend run as separate components. During local development, the backend listens on `http://localhost:8080`.

## Repository structure

```text
research-assistant/
├── research-assistant/          # Spring Boot backend
│   ├── .mvn/
│   ├── mvnw
│   ├── mvnw.cmd
│   ├── pom.xml
│   └── src/
│       ├── main/
│       │   ├── java/com/research/assistant/
│       │   └── resources/application.properties
│       └── test/
└── research-assistant-ext/      # Chrome extension
    ├── manifest.json
    ├── background.js
    ├── sidepanel.html
    ├── sidepanel.css
    └── sidepanel.js
```

## Prerequisites

- Windows, macOS, or Linux
- A JDK compatible with the project's Java 17 compilation target
- Google Chrome
- A Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey)
- Internet access for Maven dependency downloads and Gemini API requests

The repository includes the Maven Wrapper, so a separate Maven installation is not required.

## Configuration

The backend reads the Gemini API key from an environment variable. It must not be hardcoded in JavaScript, Java source files, or committed configuration files.

### Windows PowerShell

Set a persistent user environment variable from Windows Environment Variables, or run the following command with your own key in place of the placeholder:

```powershell
[Environment]::SetEnvironmentVariable("GEMINI_KEY", "YOUR_GEMINI_API_KEY", "User")
```

Close and reopen PowerShell after setting a persistent user variable. Verify that the variable is available without printing the key:

```powershell
Test-Path Env:GEMINI_KEY
```

The expected result is `True`.

The backend configuration is in `research-assistant/src/main/resources/application.properties`. It references `${GEMINI_KEY}` and contains the Gemini API endpoint/model configuration used by the current implementation.

## Run the backend

From the repository root, open PowerShell and run:

```powershell
cd .\research-assistant
.\mvnw.cmd clean package
.\mvnw.cmd spring-boot:run
```

The backend should start on:

```text
http://localhost:8080
```

Keep this terminal open while using the extension.

## Load the Chrome extension

1. Open Chrome and navigate to `chrome://extensions`.
2. Enable **Developer mode**.
3. Select **Load unpacked**.
4. Choose the repository's `research-assistant-ext` folder.
5. Open a webpage, select text, and open the Research Assistant side panel.
6. Select **Summarize** to send the selected text to the backend.

The extension expects the backend to be available at `http://localhost:8080`.

## REST API

### Process selected content

`POST http://localhost:8080/api/research/process`

Example request body:

```json
{
  "content": "Text selected from a webpage goes here.",
  "operation": "summarize"
}
```

The currently implemented backend operations are:

- `summarize` — asks Gemini for a concise summary.
- `suggest` — asks Gemini to suggest related topics and further reading.

The current extension UI sends the `summarize` operation.

## Verification performed for the initial prototype

The initial local verification included:

- Maven test execution: 1 test passed, 0 failures, 0 errors.
- `clean package`: completed successfully and generated the Spring Boot executable JAR.
- Spring Boot startup: verified on port 8080.
- Gemini API connectivity: verified independently with the configured API key and model endpoint.
- Backend summarization: tested through the REST endpoint.
- Chrome extension: loaded in Chrome and tested for selected-text summarization and Research Notes saving.

These checks describe the local development verification of the initial prototype; they are not a claim of production readiness.

## Current limitations and planned improvements

The following are known gaps or future work, not features already delivered:

- Integrate Spring AI as the backend's AI abstraction instead of maintaining the current direct Gemini `WebClient` integration.
- Add a visible loading state and clearer success/error feedback while summarization is running.
- Improve the extension layout, controls, and interaction states.
- Save generated summaries separately from manually entered Research Notes.
- Evaluate backend persistence and summary history.
- Add stronger request validation, structured error handling, and focused automated tests.
- Review and tighten CORS and Chrome extension permissions before any broader deployment.

## Security notes

- Never commit the Gemini API key or paste it into source files, screenshots, issue reports, or documentation.
- Keep the API key in the local `GEMINI_KEY` environment variable.
- The current prototype is intended for local development. Review API access controls, CORS, extension host permissions, input validation, and output rendering before deploying or distributing it more broadly.

## Roadmap

The project will be developed in controlled phases, with Spring AI and backend engineering as the main technical priorities. Proposed changes will be reviewed before implementation, tested, and documented. Features will only be described as complete after they have been implemented and verified.
