// ==========================================
// RESEARCH ASSISTANT - SIDE PANEL
// ==========================================

const API_BASE_URL = 'http://localhost:8080/api/research';

// Current generated research result.
// This is kept in memory until the user saves it
// or generates another result.

let currentResearchResult = null;

let currentResearchContext = null;

let currentlyViewedHistoryId = null;


// ==========================================
// INITIALIZATION
// ==========================================

document.addEventListener('DOMContentLoaded', () => {

    loadNotes();

    document
        .getElementById('operationSelect')
        .addEventListener('change', updateOperationFields);

    document
        .getElementById('runResearchBtn')
        .addEventListener('click', runResearch);

    document
        .getElementById('saveResearchBtn')
        .addEventListener('click', saveCurrentResearch);

    document
        .getElementById('refreshHistoryBtn')
        .addEventListener('click', loadResearchHistory);

    document
        .getElementById('saveNotesBtn')
        .addEventListener('click', saveNotes);

    updateOperationFields();

    // Load saved history whenever the side panel opens.
    loadResearchHistory();

});


// ==========================================
// OPERATION CONFIGURATION
// ==========================================

function updateOperationFields() {

    const operation =
        document.getElementById('operationSelect').value;

    const summaryStyleField =
        document.getElementById('summaryStyleField');

    const questionField =
        document.getElementById('questionField');

    const runResearchBtn =
        document.getElementById('runResearchBtn');


    summaryStyleField.hidden = true;

    questionField.hidden = true;


    switch (operation) {

        case 'summarize':

            summaryStyleField.hidden = false;

            runResearchBtn.textContent = 'Generate Summary';

            break;


        case 'suggest':

            runResearchBtn.textContent = 'Suggest Related Topics';

            break;


        case 'extract':

            runResearchBtn.textContent = 'Extract Concepts';

            break;


        case 'ask':

            questionField.hidden = false;

            runResearchBtn.textContent = 'Ask AI';

            break;

    }

}


// ==========================================
// MAIN RESEARCH FUNCTION
// ==========================================

async function runResearch() {

    const operation =
        document.getElementById('operationSelect').value;

    const summaryStyle =
        document.getElementById('summaryStyleSelect').value;

    const question =
        document.getElementById('questionInput').value.trim();

    const runResearchBtn =
        document.getElementById('runResearchBtn');

    const originalButtonText =
        runResearchBtn.textContent;

    const saveButton =
        document.getElementById('saveResearchBtn');

    const saveStatus =
        document.getElementById('saveResearchStatus');


    try {

        if (operation === 'ask' && !question) {

            showResult('Please enter a question first.');

            return;
        }


        // A new generation replaces the previous unsaved result.
        currentResearchResult = null;

        currentResearchContext = null;

        currentlyViewedHistoryId = null;

        saveButton.hidden = true;

        saveButton.disabled = false;

        saveButton.textContent = 'Save to Research History';

        saveStatus.textContent = '';


        // Loading state
        runResearchBtn.disabled = true;

        runResearchBtn.textContent = 'Processing...';

        showResult(
            'Analyzing selected webpage content. Please wait...'
        );


        // Get active browser tab
        const [tab] = await chrome.tabs.query({

            active: true,

            currentWindow: true

        });


        if (!tab || !tab.id) {

            throw new Error('Unable to access the active tab.');
        }


        // Extract selected webpage content
        const [selection] = await chrome.scripting.executeScript({

            target: {
                tabId: tab.id
            },

            function: () => window.getSelection()?.toString() || ''

        });


        const selectedText = selection?.result?.trim();


        if (!selectedText) {

            showResult(
                'Please select some text on the webpage before starting.'
            );

            return;
        }


        // Construct backend request
        const requestBody = {

            content: selectedText,

            operation: operation

        };


        if (operation === 'summarize') {

            requestBody.summaryStyle = summaryStyle;

        }


        if (operation === 'ask') {

            requestBody.question = question;

        }


        // Call GenAI backend
        const response = await fetch(
            `${API_BASE_URL}/process`,
            {

                method: 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify(requestBody)

            }
        );


        const data = await readJsonResponse(response);


        if (!response.ok) {

            throw new Error(
                data?.message || `API Error: ${response.status}`
            );
        }


        if (!data) {

            throw new Error(
                'Invalid response received from the server.'
            );
        }


        // Keep generated result available for saving.
        currentResearchResult = data;

        currentResearchContext = {

            operation: operation,

            summaryStyle:
                operation === 'summarize' ? summaryStyle : null,

            question:
                operation === 'ask' ? question : null,

            sourceTitle:
                typeof tab.title === 'string'
                    ? tab.title.trim()
                    : null,

            sourceUrl:
                getSafeSourceUrl(tab.url)

        };


        renderResearchResult(data);


        // Allow the user to save this result.
        saveButton.hidden = false;

        saveButton.disabled = false;

        saveButton.textContent = 'Save to Research History';

        saveStatus.textContent = '';


    } catch (error) {

        console.error('Research operation failed:', error);

        showResult('Error: ' + error.message);


    } finally {

        runResearchBtn.disabled = false;

        runResearchBtn.textContent = originalButtonText;

    }

}


// ==========================================
// READ JSON API RESPONSE
// ==========================================

async function readJsonResponse(response) {

    const responseText = await response.text();

    if (!responseText) {
        return null;
    }

    try {

        return JSON.parse(responseText);

    } catch {

        return {
            message: 'The server returned an invalid response.'
        };

    }

}


// ==========================================
// VALIDATE SOURCE URL
// ==========================================

function getSafeSourceUrl(value) {

    if (!value || typeof value !== 'string') {
        return null;
    }

    try {

        const url = new URL(value);

        if (url.protocol !== 'http:' && url.protocol !== 'https:') {
            return null;
        }

        return url.toString();

    } catch {

        return null;

    }

}


// ==========================================
// SAVE CURRENT RESEARCH TO POSTGRESQL
// ==========================================

async function saveCurrentResearch() {

    if (!currentResearchResult || !currentResearchContext) {

        return;
    }


    const saveButton =
        document.getElementById('saveResearchBtn');

    const saveStatus =
        document.getElementById('saveResearchStatus');


    if (saveButton.disabled) {
        return;
    }


    saveButton.disabled = true;

    saveButton.textContent = 'Saving...';

    saveStatus.textContent = 'Saving research to database...';


    const result = currentResearchResult;

    const context = currentResearchContext;


    // Map generated AI response to the persistence request DTO.
    const requestBody = {

        operation: result.operation || context.operation,

        summaryStyle: context.summaryStyle,

        title:
            cleanText(result.title) || 'Research Result',

        summary:
            cleanText(result.summary),

        keyPoints:
            normalizeStringList(result.keyPoints),

        concepts:
            normalizeConcepts(result.concepts),

        relatedTopics:
            normalizeStringList(result.relatedTopics),

        answer:
            cleanText(result.answer),

        question:
            context.question,

        sourceTitle:
            cleanText(context.sourceTitle),

        sourceUrl:
            context.sourceUrl

    };


    try {

        const response = await fetch(
            `${API_BASE_URL}/history`,
            {

                method: 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify(requestBody)

            }
        );


        const savedRecord = await readJsonResponse(response);


        if (!response.ok) {

            throw new Error(
                savedRecord?.message ||
                `Unable to save research. API Error: ${response.status}`
            );
        }


        if (!savedRecord || !savedRecord.id) {

            throw new Error(
                'Research was submitted, but the saved record ID was not returned.'
            );
        }


        saveButton.textContent = 'Saved Successfully';

        saveStatus.textContent =
            'Research saved successfully to PostgreSQL.';


        // Refresh the history list after successful saving.
        await loadResearchHistory();


    } catch (error) {

        console.error('Research saving failed:', error);

        saveButton.disabled = false;

        saveButton.textContent = 'Retry Saving';

        saveStatus.textContent =
            'Unable to save research: ' + error.message;

    }

}


// ==========================================
// NORMALIZE TEXT
// ==========================================

function cleanText(value) {

    if (typeof value !== 'string' || !value.trim()) {
        return null;
    }

    return value.trim();

}


// ==========================================
// NORMALIZE STRING ARRAYS
// ==========================================

function normalizeStringList(values) {

    if (!Array.isArray(values)) {
        return [];
    }

    return values
        .filter(value =>
            typeof value === 'string' && value.trim()
        )
        .map(value => value.trim());

}


// ==========================================
// NORMALIZE CONCEPTS
// ==========================================

function normalizeConcepts(concepts) {

    if (!Array.isArray(concepts)) {
        return [];
    }

    return concepts
        .filter(concept =>
            concept &&
            typeof concept.term === 'string' &&
            concept.term.trim() &&
            typeof concept.explanation === 'string' &&
            concept.explanation.trim()
        )
        .map(concept => ({

            term: concept.term.trim(),

            explanation: concept.explanation.trim()

        }));

}


// ==========================================
// LOAD RESEARCH HISTORY
// ==========================================

async function loadResearchHistory() {

    const historyList =
        document.getElementById('historyList');

    const historyCount =
        document.getElementById('historyCount');

    const refreshButton =
        document.getElementById('refreshHistoryBtn');

    const originalButtonText =
        refreshButton.textContent;


    refreshButton.disabled = true;

    refreshButton.textContent = 'Loading...';

    historyList.replaceChildren();

    showHistoryMessage('Loading research history...');


    try {

        const response = await fetch(
            `${API_BASE_URL}/history`,
            {
                method: 'GET',
                headers: {
                    'Accept': 'application/json'
                }
            }
        );


        const data = await readJsonResponse(response);


        if (!response.ok) {

            throw new Error(
                data?.message ||
                `Unable to retrieve history. API Error: ${response.status}`
            );
        }


        if (!Array.isArray(data)) {

            throw new Error(
                'The server returned an invalid research history response.'
            );
        }


        historyCount.textContent =
            `${data.length} saved ${data.length === 1 ? 'item' : 'items'}`;


        if (data.length === 0) {

            showHistoryMessage('No saved research yet.');

            return;
        }


        historyList.replaceChildren();


        data.forEach(record => {

            historyList.appendChild(
                createHistoryCard(record)
            );

        });


    } catch (error) {

        console.error('Research history loading failed:', error);

        historyCount.textContent = 'History unavailable';

        historyList.replaceChildren();


        const errorMessage = document.createElement('div');

        errorMessage.className = 'history-error';

        errorMessage.textContent =
            'Unable to load research history. ' + error.message;


        historyList.appendChild(errorMessage);


    } finally {

        refreshButton.disabled = false;

        refreshButton.textContent = originalButtonText;

    }

}


// ==========================================
// CREATE A RESEARCH HISTORY CARD
// ==========================================

function createHistoryCard(record) {

    const card = document.createElement('article');

    card.className = 'history-item';


    const title = document.createElement('h3');

    title.className = 'history-item-title';

    title.textContent = record.title || 'Untitled Research';


    // Operation and creation date
    const metadata = document.createElement('div');

    metadata.className = 'history-item-meta';


    const operationTag = document.createElement('span');

    operationTag.className = 'history-tag';

    operationTag.textContent =
        getOperationLabel(record.operation);


    const dateTag = document.createElement('span');

    dateTag.textContent =
        formatDate(record.createdAt);


    metadata.appendChild(operationTag);

    metadata.appendChild(dateTag);


    card.appendChild(title);

    card.appendChild(metadata);


    // Optional source information
    if (record.sourceTitle || record.sourceUrl) {

        const source = document.createElement('div');

        source.className = 'history-source';

        source.textContent =
            record.sourceTitle || record.sourceUrl;


        card.appendChild(source);

    }


    // View and delete actions
    const actions = document.createElement('div');

    actions.className = 'history-actions';


    const viewButton = document.createElement('button');

    viewButton.type = 'button';

    viewButton.className = 'view-btn';

    viewButton.textContent = 'View';


    const deleteButton = document.createElement('button');

    deleteButton.type = 'button';

    deleteButton.className = 'delete-btn';

    deleteButton.textContent = 'Delete';


    viewButton.addEventListener('click', () => {

        viewHistoryRecord(record.id);

    });


    deleteButton.addEventListener('click', () => {

        deleteHistoryRecord(record.id);

    });


    actions.appendChild(viewButton);

    actions.appendChild(deleteButton);

    card.appendChild(actions);


    return card;

}


// ==========================================
// VIEW A SAVED RESEARCH RECORD
// ==========================================

async function viewHistoryRecord(id) {

    if (!id) {
        return;
    }


    const saveButton =
        document.getElementById('saveResearchBtn');

    saveButton.hidden = true;


    showResult('Loading saved research...');


    try {

        const response = await fetch(
            `${API_BASE_URL}/history/${encodeURIComponent(id)}`,
            {
                method: 'GET',
                headers: {
                    'Accept': 'application/json'
                }
            }
        );


        const data = await readJsonResponse(response);


        if (response.status === 404) {

            throw new Error('This research record no longer exists.');
        }


        if (!response.ok) {

            throw new Error(
                data?.message ||
                `Unable to retrieve record. API Error: ${response.status}`
            );
        }


        if (!data) {

            throw new Error('Invalid research record received.');
        }


        currentlyViewedHistoryId = id;

        renderResearchResult(data, true);


    } catch (error) {

        console.error('Research record retrieval failed:', error);

        showResult('Error: ' + error.message);

    }

}


// ==========================================
// DELETE A SAVED RESEARCH RECORD
// ==========================================

async function deleteHistoryRecord(id) {

    if (!id) {
        return;
    }


    const confirmed = window.confirm(
        'Are you sure you want to delete this saved research record?'
    );


    if (!confirmed) {
        return;
    }


    try {

        const response = await fetch(
            `${API_BASE_URL}/history/${encodeURIComponent(id)}`,
            {
                method: 'DELETE'
            }
        );


        const data = await readJsonResponse(response);


        if (!response.ok) {

            throw new Error(
                data?.message ||
                `Unable to delete record. API Error: ${response.status}`
            );
        }


        // Remove the item from the interface by refreshing history.
        await loadResearchHistory();


        if (currentlyViewedHistoryId === id) {

            currentlyViewedHistoryId = null;

            showResult('The saved research record has been deleted.');

        }

    } catch (error) {

        console.error('Research deletion failed:', error);

        alert('Unable to delete research: ' + error.message);

    }

}


// ==========================================
// HISTORY EMPTY / LOADING MESSAGE
// ==========================================

function showHistoryMessage(message) {

    const historyList =
        document.getElementById('historyList');


    historyList.replaceChildren();


    const emptyState = document.createElement('div');

    emptyState.className = 'empty-state';


    const paragraph = document.createElement('p');

    paragraph.textContent = message;


    emptyState.appendChild(paragraph);

    historyList.appendChild(emptyState);

}


// ==========================================
// OPERATION LABEL
// ==========================================

function getOperationLabel(operation) {

    const labels = {

        summarize: 'Summary',

        suggest: 'Related Topics',

        extract: 'Concept Extraction',

        ask: 'Question Answering'

    };


    return labels[operation] || operation || 'Research';

}


// ==========================================
// FORMAT DATE
// ==========================================

function formatDate(value) {

    if (!value) {
        return 'Date unavailable';
    }


    const date = new Date(value);


    if (Number.isNaN(date.getTime())) {
        return 'Date unavailable';
    }


    return new Intl.DateTimeFormat(undefined, {

        dateStyle: 'medium',

        timeStyle: 'short'

    }).format(date);

}


// ==========================================
// RENDER RESEARCH RESULT
// ==========================================

function renderResearchResult(result, saved = false) {

    const resultsContainer =
        document.getElementById('results');


    resultsContainer.replaceChildren();


    const resultItem = document.createElement('div');

    resultItem.className = 'result-item';


    const resultContent = document.createElement('div');

    resultContent.className = 'result-content';


    if (saved) {

        appendTextSection(
            resultContent,
            'Saved Research',
            'Retrieved from PostgreSQL research history.'
        );

    }


    if (result.title) {

        const title = document.createElement('h3');

        title.className = 'result-title';

        title.textContent = result.title;

        resultContent.appendChild(title);

    }


    appendTextSection(
        resultContent,
        'Summary',
        result.summary
    );


    appendTextSection(
        resultContent,
        'Answer',
        result.answer
    );


    appendListSection(
        resultContent,
        'Key Points',
        result.keyPoints
    );


    appendConceptSection(
        resultContent,
        result.concepts
    );


    appendListSection(
        resultContent,
        'Related Topics',
        result.relatedTopics
    );


    const hasContent =
        Boolean(result.summary || result.answer) ||
        (Array.isArray(result.keyPoints) && result.keyPoints.length > 0) ||
        (Array.isArray(result.concepts) && result.concepts.length > 0) ||
        (Array.isArray(result.relatedTopics) && result.relatedTopics.length > 0);


    if (!hasContent) {

        const message = document.createElement('p');

        message.textContent =
            'No displayable research information was returned.';

        resultContent.appendChild(message);

    }


    resultItem.appendChild(resultContent);

    resultsContainer.appendChild(resultItem);

}


// ==========================================
// DISPLAY TEXT SECTION
// ==========================================

function appendTextSection(container, heading, text) {

    if (typeof text !== 'string' || !text.trim()) {
        return;
    }


    const section = document.createElement('div');

    section.className = 'research-section';


    const title = document.createElement('h4');

    title.textContent = heading;


    const paragraph = document.createElement('p');

    paragraph.textContent = text;


    section.appendChild(title);

    section.appendChild(paragraph);

    container.appendChild(section);

}


// ==========================================
// DISPLAY LIST SECTION
// ==========================================

function appendListSection(container, heading, items) {

    if (!Array.isArray(items) || items.length === 0) {
        return;
    }


    const section = document.createElement('div');

    section.className = 'research-section';


    const title = document.createElement('h4');

    title.textContent = heading;


    const list = document.createElement('ul');


    items.forEach(item => {

        if (typeof item !== 'string' || !item.trim()) {
            return;
        }


        const listItem = document.createElement('li');

        listItem.textContent = item;

        list.appendChild(listItem);

    });


    if (list.children.length === 0) {
        return;
    }


    section.appendChild(title);

    section.appendChild(list);

    container.appendChild(section);

}


// ==========================================
// DISPLAY EXTRACTED CONCEPTS
// ==========================================

function appendConceptSection(container, concepts) {

    if (!Array.isArray(concepts) || concepts.length === 0) {
        return;
    }


    const section = document.createElement('div');

    section.className = 'research-section';


    const title = document.createElement('h4');

    title.textContent = 'Important Concepts';

    section.appendChild(title);


    concepts.forEach(concept => {

        if (!concept || !concept.term) {
            return;
        }


        const conceptItem = document.createElement('div');

        conceptItem.className = 'concept-item';


        const term = document.createElement('strong');

        term.textContent = concept.term;


        const explanation = document.createElement('p');

        explanation.textContent = concept.explanation || '';


        conceptItem.appendChild(term);

        conceptItem.appendChild(explanation);

        section.appendChild(conceptItem);

    });


    container.appendChild(section);

}


// ==========================================
// DISPLAY STATUS / ERROR MESSAGE
// ==========================================

function showResult(message) {

    const resultsContainer =
        document.getElementById('results');


    resultsContainer.replaceChildren();


    const resultItem = document.createElement('div');

    resultItem.className = 'result-item';


    const resultContent = document.createElement('div');

    resultContent.className = 'result-content';

    resultContent.textContent = message;


    resultItem.appendChild(resultContent);

    resultsContainer.appendChild(resultItem);

}


// ==========================================
// LOAD SAVED NOTES
// ==========================================

function loadNotes() {

    chrome.storage.local.get(
        ['researchNotes'],

        function (result) {

            if (chrome.runtime.lastError) {

                console.error(
                    'Failed to load notes:',
                    chrome.runtime.lastError.message
                );

                return;
            }


            if (typeof result.researchNotes === 'string') {

                document.getElementById('notes').value =
                    result.researchNotes;

            }

        }

    );

}


// ==========================================
// SAVE RESEARCH NOTES
// ==========================================

function saveNotes() {

    const notes =
        document.getElementById('notes').value;


    chrome.storage.local.set(

        {
            researchNotes: notes
        },

        function () {

            if (chrome.runtime.lastError) {

                alert(
                    'Failed to save notes: ' +
                    chrome.runtime.lastError.message
                );

                return;
            }


            alert('Research notes saved successfully.');

        }

    );

}