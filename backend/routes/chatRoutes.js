
const express = require("express");
const router = express.Router();

const {
    generateChatResponse
} = require("../services/aiService"); // Use your actual folder name

router.post("/chat", async (req, res) => {
    try {
        const { messages, tripContext } = req.body;

        if (!Array.isArray(messages) || messages.length === 0) {
            return res.status(400).json({
                error: "Conversation messages are required"
            });
        }

        const reply = await generateChatResponse(messages, tripContext);

        res.status(200).json({
            success: true,
            reply: reply
        });

    } catch (error) {
        console.error("Chatbot error:", error.message);

        res.status(500).json({
            success: false,
            error: "Failed to generate chatbot response"
        });
    }
});

module.exports = router;
