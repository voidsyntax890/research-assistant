// ==========================================
// RESEARCH ASSISTANT - SIDE PANEL
// ==========================================

document.addEventListener('DOMContentLoaded', () => {

    // Load previously saved notes
    loadNotes();

    // Get UI elements
    const operationSelect = document.getElementById('operationSelect');

    const runResearchBtn = document.getElementById('runResearchBtn');

    const saveNotesBtn = document.getElementById('saveNotesBtn');


    // Update fields whenever operation changes
    operationSelect.addEventListener('change', updateOperationFields);

    // Start selected research operation
    runResearchBtn.addEventListener('click', runResearch);

    // Save research notes
    saveNotesBtn.addEventListener('click', saveNotes);


    // Initialize interface
    updateOperationFields();

});


// ==========================================
// OPERATION CONFIGURATION
// ==========================================

function updateOperationFields() {

    const operation = document.getElementById('operationSelect').value;

    const summaryStyleField =
        document.getElementById('summaryStyleField');

    const questionField =
        document.getElementById('questionField');

    const runResearchBtn =
        document.getElementById('runResearchBtn');


    // Reset conditional fields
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


    try {

        // Validate question for Q&A
        if (operation === 'ask' && !question) {

            showResult('Please enter a question first.');

            return;
        }


        // Show loading state
        runResearchBtn.disabled = true;

        runResearchBtn.textContent = 'Processing...';

        showResult('Analyzing selected webpage content. Please wait...');


        // Get active browser tab
        const [tab] = await chrome.tabs.query({

            active: true,

            currentWindow: true

        });


        if (!tab || !tab.id) {

            throw new Error('Unable to access the active tab.');
        }


        // Extract selected text from webpage
        const [selection] = await chrome.scripting.executeScript({

            target: {
                tabId: tab.id
            },

            function: () => window.getSelection().toString()

        });


        const selectedText = selection?.result?.trim();


        if (!selectedText) {

            showResult(
                'Please select some text on the webpage before starting.'
            );

            return;
        }


        // Construct API request
        const requestBody = {

            content: selectedText,

            operation: operation

        };


        // Add operation-specific fields
        if (operation === 'summarize') {

            requestBody.summaryStyle = summaryStyle;

        }


        if (operation === 'ask') {

            requestBody.question = question;

        }


        // Send request to Spring Boot backend
        const response = await fetch(
            'http://localhost:8080/api/research/process',
            {

                method: 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify(requestBody)

            }
        );


        // Parse API response
        const data = await response.json().catch(() => null);


        if (!response.ok) {

            throw new Error(
                data?.message || `API Error: ${response.status}`
            );
        }


        if (!data) {

            throw new Error('Invalid response received from the server.');
        }


        // Render AI result
        renderResearchResult(data);


    } catch (error) {

        console.error('Research operation failed:', error);

        showResult('Error: ' + error.message);


    } finally {

        runResearchBtn.disabled = false;

        runResearchBtn.textContent = originalButtonText;

    }

}


// ==========================================
// RENDER RESEARCH RESULT
// ==========================================

function renderResearchResult(result) {

    const resultsContainer =
        document.getElementById('results');


    // Clear previous results
    resultsContainer.replaceChildren();


    const resultItem = document.createElement('div');

    resultItem.className = 'result-item';


    const resultContent = document.createElement('div');

    resultContent.className = 'result-content';


    // Display title
    if (result.title) {

        const title = document.createElement('h3');

        title.className = 'result-title';

        title.textContent = result.title;

        resultContent.appendChild(title);

    }


    // Display summary
    appendTextSection(
        resultContent,
        'Summary',
        result.summary
    );


    // Display answer
    appendTextSection(
        resultContent,
        'Answer',
        result.answer
    );


    // Display key points
    appendListSection(
        resultContent,
        'Key Points',
        result.keyPoints
    );


    // Display important concepts
    appendConceptSection(
        resultContent,
        result.concepts
    );


    // Display suggested topics
    appendListSection(
        resultContent,
        'Related Topics',
        result.relatedTopics
    );


    // Check if result contains useful information
    if (!result.summary &&
        !result.answer &&
        (!result.keyPoints || result.keyPoints.length === 0) &&
        (!result.concepts || result.concepts.length === 0) &&
        (!result.relatedTopics || result.relatedTopics.length === 0)) {

        const message = document.createElement('p');

        message.textContent =
            'The AI returned no displayable information. Please try again.';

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


            if (result.researchNotes) {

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