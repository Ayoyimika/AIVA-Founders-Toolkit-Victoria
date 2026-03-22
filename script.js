// Local Storage Key
const STORAGE_KEY = 'founderToolkitFeedback';

// DOM Elements
const feedbackForm = document.getElementById('feedbackForm');
const problemInput = document.getElementById('problem');
const savedFeedbackSection = document.getElementById('savedFeedbackSection');
const savedFeedbackList = document.getElementById('savedFeedbackList');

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

// Load saved feedback on page load
document.addEventListener('DOMContentLoaded', () => {
    displaySavedFeedback();
});
