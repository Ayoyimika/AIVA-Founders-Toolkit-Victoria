// Local Storage Keys
const STORAGE_KEY = 'founderToolkitFeedback';
const STAKEHOLDER_STORAGE_KEY = 'founderToolkitStakeholders';
const ANALYZER_PROBLEM_KEY = 'founderToolkitAnalyzerProblem';

// DOM Elements
const feedbackForm = document.getElementById('feedbackForm');
const stakeholderForm = document.getElementById('stakeholderForm');
const analyzerProblemInput = document.getElementById('analyzerProblem');
const saveAnalyzerProblemBtn = document.getElementById('saveAnalyzerProblem');
const analyzeFeedbackBtn = document.getElementById('analyzeFeedback');
const analyzerResultSection = document.getElementById('analyzerResultSection');
const analyzerResult = document.getElementById('analyzerResult');
const problemInput = document.getElementById('problem');
const savedFeedbackSection = document.getElementById('savedFeedbackSection');
const savedFeedbackList = document.getElementById('savedFeedbackList');
const stakeholderTableSection = document.getElementById('stakeholderTableSection');
const stakeholderTableBody = document.getElementById('stakeholderTableBody');
const tabButtons = document.querySelectorAll('.tab-button');
const tabContents = document.querySelectorAll('.tab-content');

// Form submission handler
feedbackForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Collect form data
    const formData = {
        id: Date.now(),
        timestamp: new Date().toLocaleString(),
        problem: document.getElementById('problem').value,
        stakeholder1: {
            q1: document.getElementById('s1q1').value,
            q2: document.getElementById('s1q2').value,
            q3: document.getElementById('s1q3').value,
            q4: document.getElementById('s1q4').value
        },
        stakeholder2: {
            q1: document.getElementById('s2q1').value,
            q2: document.getElementById('s2q2').value,
            q3: document.getElementById('s2q3').value,
            q4: document.getElementById('s2q4').value
        }
    };
    
    // Save to Local Storage
    addFeedbackToStorage(formData);
    
    // Show success message
    showAlert('✓ Problem and feedback saved successfully!', 'success');
    
    // Reset form
    feedbackForm.reset();
    
    // Update display
    displaySavedFeedback();
});

// Stakeholder form submission handler
stakeholderForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Collect form data
    const formData = {
        id: Date.now(),
        timestamp: new Date().toLocaleString(),
        name: document.getElementById('stakeholderName').value,
        type: document.getElementById('stakeholderType').value,
        feedback: document.getElementById('keyFeedback').value
    };
    
    // Save to Local Storage
    addStakeholderToStorage(formData);
    
    // Show success message
    showAlert('✓ Stakeholder added successfully!', 'success');
    
    // Reset form
    stakeholderForm.reset();
    
    // Update display
    displayStakeholders();
});

// Tab switching functionality
tabButtons.forEach(button => {
    button.addEventListener('click', () => {
        const tabName = button.dataset.tab;
        
        // Remove active class from all tabs
        tabButtons.forEach(btn => btn.classList.remove('active'));
        tabContents.forEach(content => content.classList.remove('active'));
        
        // Add active class to clicked tab
        button.classList.add('active');
        document.getElementById(`${tabName}-tab`).classList.add('active');
    });
});

// Analyzer section handlers
saveAnalyzerProblemBtn.addEventListener('click', () => {
    const problem = analyzerProblemInput.value.trim();
    if (!problem) {
        showAlert('Please enter a problem before saving.', 'error');
        return;
    }

    localStorage.setItem(ANALYZER_PROBLEM_KEY, problem);
    showAlert('✓ Problem saved for analysis.', 'success');
});

analyzeFeedbackBtn.addEventListener('click', async () => {
    const problem = localStorage.getItem(ANALYZER_PROBLEM_KEY) || analyzerProblemInput.value.trim();

    if (!problem) {
        showAlert('Please enter and save a problem first.', 'error');
        return;
    }

    const feedback = getFeedbackFromStorage();
    const stakeholders = getStakeholdersFromStorage();

    if (feedback.length === 0 && stakeholders.length === 0) {
        showAlert('No feedback available to analyze. Add problem/stakeholder records first.', 'error');
        return;
    }

    try {
        analyzerResult.textContent = 'Analyzing...';
        analyzerResultSection.classList.remove('hidden');

        const response = await fetch('/api/analyze', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                problem,
                feedback,
                stakeholders
            })
        });

        if (!response.ok) {
            let errorText;
            try {
                const errorJson = await response.json();
                errorText = errorJson.error || JSON.stringify(errorJson);
            } catch {
                errorText = await response.text();
            }
            throw new Error(`Analysis API failed: ${response.status} ${response.statusText} - ${errorText}`);
        }

        const result = await response.json();
        analyzerResult.textContent = result.analysis || 'No analysis returned.';

    } catch (error) {
        console.error(error);
        showAlert('Analysis failed: see results box for details.', 'error');
        analyzerResult.textContent = `Error during analysis: ${error.message}`;
    }
});

// Add feedback to localStorage
function addFeedbackToStorage(feedbackData) {
    let allFeedback = getFeedbackFromStorage();
    allFeedback.push(feedbackData);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(allFeedback));
}

// Get all feedback from localStorage
function getFeedbackFromStorage() {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
}

// Stakeholder storage functions
function addStakeholderToStorage(stakeholderData) {
    let allStakeholders = getStakeholdersFromStorage();
    allStakeholders.push(stakeholderData);
    localStorage.setItem(STAKEHOLDER_STORAGE_KEY, JSON.stringify(allStakeholders));
}

function getStakeholdersFromStorage() {
    const stored = localStorage.getItem(STAKEHOLDER_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
}

// Display stakeholders in table
function displayStakeholders() {
    const allStakeholders = getStakeholdersFromStorage();
    
    if (allStakeholders.length === 0) {
        stakeholderTableSection.classList.add('hidden');
        return;
    }
    
    stakeholderTableSection.classList.remove('hidden');
    stakeholderTableBody.innerHTML = '';
    
    // Display in reverse order (newest first)
    allStakeholders.reverse().forEach((stakeholder) => {
        const row = createStakeholderRow(stakeholder);
        stakeholderTableBody.appendChild(row);
    });
}

// Create stakeholder table row
function createStakeholderRow(stakeholder) {
    const row = document.createElement('tr');
    row.innerHTML = `
        <td>${escapeHtml(stakeholder.name)}</td>
        <td>${escapeHtml(stakeholder.type.charAt(0).toUpperCase() + stakeholder.type.slice(1))}</td>
        <td>${escapeHtml(stakeholder.feedback)}</td>
        <td>${stakeholder.timestamp}</td>
    `;
    return row;
}

// Display saved feedback
function displaySavedFeedback() {
    const allFeedback = getFeedbackFromStorage();
    
    if (allFeedback.length === 0) {
        savedFeedbackSection.classList.add('hidden');
        return;
    }
    
    savedFeedbackSection.classList.remove('hidden');
    savedFeedbackList.innerHTML = '';
    
    // Display in reverse order (newest first)
    allFeedback.reverse().forEach((feedback) => {
        const feedbackItem = createFeedbackElement(feedback);
        savedFeedbackList.appendChild(feedbackItem);
    });
}

// Create feedback element
function createFeedbackElement(feedback) {
    const div = document.createElement('div');
    div.className = 'feedback-item';
    div.innerHTML = `
        <h3>Business Problem Feedback</h3>
        
        <div class="problem-section">
            <h4>Problem Statement</h4>
            <p>${escapeHtml(feedback.problem)}</p>
        </div>
        
        <div class="stakeholder-section">
            <h4>Stakeholder 1 Feedback</h4>
            <div class="question">
                <strong>Does this problem resonate with them?</strong>
                <p>${escapeHtml(feedback.stakeholder1.q1)}</p>
            </div>
            <div class="question">
                <strong>What aspects do they think matter most?</strong>
                <p>${escapeHtml(feedback.stakeholder1.q2)}</p>
            </div>
            <div class="question">
                <strong>What questions or concerns come to mind?</strong>
                <p>${escapeHtml(feedback.stakeholder1.q3)}</p>
            </div>
            <div class="question">
                <strong>What are you missing about this problem?</strong>
                <p>${escapeHtml(feedback.stakeholder1.q4)}</p>
            </div>
        </div>
        
        <div class="stakeholder-section">
            <h4>Stakeholder 2 Feedback</h4>
            <div class="question">
                <strong>Does this problem resonate with them?</strong>
                <p>${escapeHtml(feedback.stakeholder2.q1)}</p>
            </div>
            <div class="question">
                <strong>What aspects do they think matter most?</strong>
                <p>${escapeHtml(feedback.stakeholder2.q2)}</p>
            </div>
            <div class="question">
                <strong>What questions or concerns come to mind?</strong>
                <p>${escapeHtml(feedback.stakeholder2.q3)}</p>
            </div>
            <div class="question">
                <strong>What are you missing about this problem?</strong>
                <p>${escapeHtml(feedback.stakeholder2.q4)}</p>
            </div>
        </div>
    `;
    return div;
}

// Show alert message
function showAlert(message, type) {
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    document.querySelector('main').insertBefore(alert, document.querySelector('main').firstChild);
    
    // Remove alert after 4 seconds
    setTimeout(() => {
        alert.remove();
    }, 4000);
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Load saved feedback and stakeholders on page load
document.addEventListener('DOMContentLoaded', () => {
    displaySavedFeedback();
    displayStakeholders();

    const savedAnalyzerProblem = localStorage.getItem(ANALYZER_PROBLEM_KEY);
    if (savedAnalyzerProblem) {
        analyzerProblemInput.value = savedAnalyzerProblem;
    }
});
