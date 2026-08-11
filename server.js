const express = require("express");
const dotenv = require("dotenv");
const { GoogleGenAI } = require("@google/genai");
const path = require("path");

dotenv.config();

const app = express();

// Render provides PORT automatically.
// Local machine par 3000 use hoga.
const PORT = process.env.PORT || 3000;

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

app.use(express.json({ limit: "5mb" }));
app.use(express.static(__dirname));


// =====================================================
// INSIGHT AI ANALYSIS API
// =====================================================

app.post("/api/analyze", async (req, res) => {

    try {

        const { text } = req.body;

        if (!text || !text.trim()) {

            return res.status(400).json({
                error: "No content provided."
            });

        }

        const input = text.trim();

        console.log("================================");
        console.log("INSIGHT REQUEST");
        console.log(input.substring(0, 200));
        console.log("================================");


        const prompt = `
You are Insight, an AI Reading OS.

Your purpose is to help users understand information.

You are NOT a general-purpose chatbot.

However, users can give short prompts if they are related
to understanding, explaining, summarizing, or analyzing information.


VALID REQUESTS INCLUDE:

- "Explain AI"
- "Explain blockchain"
- "Explain quantum computing"
- "Explain this simply"
- "Explain this like I'm 15"
- "Summarize this"
- "Give me the key points"
- "What is artificial intelligence?"
- "Why is this important?"
- "Make this easier to understand"
- Articles
- Research papers
- News articles
- Documentation
- Essays
- Educational content
- Any substantial information the user wants to understand


INVALID REQUESTS INCLUDE:

- "hello"
- "hi"
- "hey"
- "how are you?"
- "tell me a joke"
- "what is your favorite movie?"
- Casual conversation
- Unrelated entertainment requests
- Unrelated personal requests


IMPORTANT:

DO NOT reject a request just because it is short.

For example:

"Explain AI"

is a VALID request.


YOUR FIRST JOB:

Determine the user's intent.

Possible intent values:

"analyze"
"explain"
"summarize"
"question"
"unsupported"


RETURN ONLY VALID JSON.

Use EXACTLY this structure:

{
    "type": "analyze | explain | summarize | question | unsupported",
    "title": "string",
    "summary": "string",
    "important_points": ["string"],
    "key_concepts": ["string"],
    "facts": [
        {
            "value": "string",
            "context": "string"
        }
    ],
    "main_insight": "string"
}


RULES:

1. Do not invent information.
2. Keep summaries concise.
3. Extract important ideas.
4. Extract useful key concepts.
5. Preserve important numbers and dates.
6. Extract only facts supported by the input.
7. Give a clear main takeaway.
8. Do not behave like a casual chatbot.


IF THE USER PROVIDES AN ARTICLE OR SUBSTANTIAL CONTENT:

- Analyze the content.
- Keep the summary concise.
- Extract important ideas.
- Extract key concepts.
- Preserve important numbers and dates.
- Extract only facts actually present.
- Do not invent information.
- Give a clear main takeaway.


IF THE USER ASKS TO EXPLAIN A CONCEPT:

Explain it clearly and accurately.

Example:

User:
"Explain AI"

Give a beginner-friendly explanation.

User:
"Explain AI like I'm 15"

Adapt the explanation to that level.

Do not require an article.


IF THE USER ASKS FOR A SUMMARY:

Give a concise summary of the provided information.

If there is not enough content to summarize,
explain the concept briefly instead.


IF THE USER ASKS AN INFORMATIONAL QUESTION:

Answer the question clearly.

Do not pretend the question is an article.


IF THE REQUEST IS CASUAL OR UNRELATED:

Return exactly this type of response:

{
    "type": "unsupported",
    "title": "Insight isn't a chatbot",
    "summary": "Insight is an AI-powered Reading OS built to help you understand and analyze information.",
    "important_points": [],
    "key_concepts": [],
    "facts": [],
    "main_insight": "Ask me to explain, summarize, analyze, or understand something."
}


USER INPUT:

${input}
`;


        const response = await ai.models.generateContent({

            model: "gemini-3.6-flash",

            contents: prompt,

            config: {
                responseMimeType: "application/json"
            }

        });


        console.log("GEMINI RESPONSE RECEIVED");


        const output = response.text;


        let result;


        try {

            result = JSON.parse(output);

        } catch (parseError) {

            console.log("================================");
            console.log("RAW GEMINI RESPONSE:");
            console.log(output);
            console.log("================================");

            return res.status(500).json({
                error: "AI returned invalid JSON."
            });

        }


        // Safety fallback
        if (!result.type) {
            result.type = "analyze";
        }


        res.json(result);


    } catch (error) {

        console.error("================================");
        console.error("GEMINI ERROR:");
        console.error(error);
        console.error("================================");


        res.status(500).json({

            error: "AI analysis failed.",

            details: error.message

        });

    }

});


// =====================================================
// FRONTEND
// =====================================================

app.get("*splat", (req, res) => {

    res.sendFile(
        path.join(__dirname, "index.html")
    );

});


// =====================================================
// START SERVER
// =====================================================

app.listen(PORT, "0.0.0.0", () => {

    console.log("");
    console.log("==============================");
    console.log("      INSIGHT AI READING OS");
    console.log("==============================");
    console.log("");
    console.log(`Running on port ${PORT}`);
    console.log("");

});