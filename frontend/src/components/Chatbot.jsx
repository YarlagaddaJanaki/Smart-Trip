
import React, { useState, useEffect } from "react";
import axios from "axios";
import "./Chatbot.css";

function Chatbot({ tripContext = null }) {
    const tripKey = JSON.stringify(tripContext);
    const [isOpen, setIsOpen] = useState(false);
    const [message, setMessage] = useState("");

    const [messages, setMessages] = useState([
        {
            sender: "assistant",
            text: "Hello! Welcome to SmartTrip AI. Where would you like to travel?"
        }
    ]);
    useEffect(() => {
    // Reset chatbot whenever the current trip changes
    setMessages([
        {
            sender: "assistant",
            text: "Hello! Welcome to SmartTrip AI. Where would you like to travel?"
        }
    ]);

    setMessage("");
    setLoading(false);

}, [tripKey]);

    const [loading, setLoading] = useState(false);

    const handleSend = async () => {
        if (!message.trim() || loading) return;

        const userMessage = message.trim();

        const updatedMessages = [
            ...messages,
            {
                sender: "user",
                text: userMessage
            }
        ];

        setMessages(updatedMessages);
        setMessage("");
        setLoading(true);

        try {
            const response = await axios.post(
                "http://localhost:5000/api/chat",
                {
                    messages: updatedMessages,
                    tripContext: tripContext
                }
            );

            setMessages([
                ...updatedMessages,
                {
                    sender: "assistant",
                    text: response.data.reply
                }
            ]);

        } catch (error) {
            console.error(
                "Chatbot error:",
                error.response?.data || error.message
            );

            setMessages([
                ...updatedMessages,
                {
                    sender: "assistant",
                    text: "Sorry! Something went wrong. Please try again."
                }
            ]);

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="chatbot-container">

            <button
                className="chatbot-toggle"
                onClick={() => setIsOpen(!isOpen)}
            >
                {isOpen ? "✕" : "💬"}
            </button>

            {isOpen && (
                <div className="chatbot-window">

                    <div className="chatbot-header">
                        <h3>SmartTrip AI</h3>
                        <p>Your travel assistant</p>
                    </div>

                    <div className="chatbot-messages">
                        {messages.map((msg, index) => (
                            <div
                                key={index}
                                className={`message ${msg.sender}`}
                            >
                                {msg.text}
                            </div>
                        ))}

                        {loading && (
                            <div className="message assistant">
                                Thinking...
                            </div>
                        )}
                    </div>

                    <div className="chatbot-input">
                        <input
                            type="text"
                            value={message}
                            placeholder="Ask me about travel..."
                            onChange={(e) => setMessage(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") handleSend();
                            }}
                        />

                        <button
                            onClick={handleSend}
                            disabled={loading || !message.trim()}
                        >
                            Send
                        </button>
                    </div>

                </div>
            )}

        </div>
    );
}

export default Chatbot;
