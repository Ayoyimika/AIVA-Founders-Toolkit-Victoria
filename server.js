require('dotenv').config();
const express = require('express');
const path = require('path');
const fetch = global.fetch || require('node-fetch');

const app = express();
const port = process.env.PORT || 3000;
const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
    console.error('Error: GEMINI_API_KEY is not set in .env');
    process.exit(1);
}

app.use(express.json());
app.use(express.static(path.resolve(__dirname)));

// Analyze endpoint using Gemini API
app.post('/api/analyze', async (req, res) => {
    const { problem, feedback = [], stakeholders = [] } = req.body;
    if (!problem) {
        return res.status(400).json({ error: 'Problem statement is required for analysis.' });
    }

    const prompt = `You are an expert business analyst. Analyze the stakeholder feedback provided as it relates to the problem and structure your response with the following sections:\n\nPATTERNS: What themes appear across multiple sources? (3-5 bullets)\nSURPRISES: Where sources disagree and what that might mean (3-5 bullets)\nASSUMPTIONS TO REVISIT: What assumptions were challenged or proven wrong? (3-5 bullets)\nRED FLAGS: What concerns or risks surfaced? (3-5 bullets)\nTOP 3 INSIGHTS: The most important takeaways for your problem (3-5 bullets)\n\nProblem:\n${problem}\n\nFeedback Records:\n${JSON.stringify(feedback, null, 2)}\n\nStakeholder Records:\n${JSON.stringify(stakeholders, null, 2)}`;

    try {
        const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
        const endpoint = process.env.GEMINI_ENDPOINT || `https://gemini.googleapis.com/v1/models/${model}:generate`;

        const bodyPayload = {
            prompt: { text: prompt },
            temperature: 0.7,
            max_output_tokens: 1024
        };

        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify(bodyPayload)
        });

        const responseText = await response.text();

        if (!response.ok) {
            console.error('Gemini API returned error status', response.status, response.statusText, responseText);
            return res.status(response.status).json({
                error: `Gemini API Error ${response.status}: ${response.statusText}`,
                details: responseText
            });
        }

        let responseBody;
        try {
            responseBody = JSON.parse(responseText);
        } catch (parseError) {
            console.error('Gemini response JSON parsing failed:', parseError, responseText);
            return res.status(500).json({
                error: 'Unable to parse Gemini response.',
                details: responseText
            });
        }

        // Handle common output formats
        let analysis = '';
        if (responseBody.candidates && responseBody.candidates.length > 0) {
            analysis = responseBody.candidates[0].content;
        } else if (responseBody.output && Array.isArray(responseBody.output) && responseBody.output[0] && responseBody.output[0].content) {
            analysis = responseBody.output[0].content[0]?.text || JSON.stringify(responseBody.output);
        } else if (responseBody.text) {
            analysis = responseBody.text;
        } else if (responseBody.predictions && responseBody.predictions.length > 0) {
            analysis = responseBody.predictions[0].content || JSON.stringify(responseBody.predictions);
        } else {
            analysis = JSON.stringify(responseBody, null, 2);
        }

        res.json({ analysis });
    } catch (error) {
        console.error('Error calling Gemini:', error);
        res.status(500).json({ error: 'Failed to analyze feedback.', details: error.message || String(error) });
    }
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});