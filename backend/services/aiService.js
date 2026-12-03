
const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

async function generateTrip(trip) {
    console.log("Trip received:", trip);

    const prompt = `
You are an AI Travel Planner.

Return ONLY valid JSON.

Generate a ${trip.days}-day itinerary for:

Place: ${trip.place}
District: ${trip.district || "Not specified"}
State: ${trip.state}
People: ${trip.people}
Budget: ${trip.budget}
Travel Style: ${trip.travel_style}

JSON format:

{
  "destination": "",
  "days": [
    {
      "day": 1,
      "morning": "",
      "afternoon": "",
      "evening": ""
    }
  ],
  "hotels": [
    {
      "name": "",
      "price": "",
      "rating": "",
      "description": ""
    }
  ],
  "restaurants": [
    {
      "name": "",
      "speciality": "",
      "cost": ""
    }
  ],
  "eco_tips": ["", ""],
  "total_cost": ""
}

Rules:
- Generate exactly ${trip.days} days.
- Maximum 3 hotels.
- Maximum 3 restaurants.
- Keep each activity under 12 words.
- Consider the requested budget and number of travelers.
- Return only JSON matching the requested structure.
- Do not invent hotel prices or availability as verified facts.
`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-3.1-flash-lite",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                temperature: 0.7
            }
        });

        const aiResponse = response.text;

        if (!aiResponse) {
            throw new Error("Gemini returned an empty response");
        }

        console.log("AI JSON RESPONSE:");
        console.log(aiResponse);

        const parsedResponse = JSON.parse(aiResponse);

        return parsedResponse;

    } catch (error) {
        console.error("Gemini itinerary generation failed:", error.message);
        throw error;
    }
}


// CHATBOT WITH TRIP CONTEXT AWARENESS

async function generateChatResponse(messages, tripContext = null) {

    // Remove the initial welcome message
    const conversationMessages = messages.filter(
        (msg, index) => !(index === 0 && msg.sender === "assistant")
    );

    const conversation = conversationMessages.map((msg) => ({
        role: msg.sender === "assistant" ? "model" : "user",
        parts: [{ text: msg.text }]
    }));

    try {
        const response = await ai.models.generateContent({
            model: "gemini-3.1-flash-lite",

            contents: conversation,

            config: {
                systemInstruction: `
You are SmartTrip AI, a friendly and helpful travel assistant.

Your responsibilities:
1. Suggest travel destinations.
2. Recommend hotels and restaurants.
3. Help users plan their trips.
4. Suggest budget-friendly travel options.
5. Answer travel-related questions.
6. Give packing and safety recommendations.

Instructions:
- Remember the previous conversation.
- Understand follow-up questions using chat history.
- Give simple and friendly answers.
- Use bullet points when appropriate.
- Politely redirect unrelated questions to travel topics.

TRIP CONTEXT AWARENESS:

The user's current trip information is provided below:

${JSON.stringify(tripContext || "No trip has been generated yet.")}

Follow these rules:
- Use the provided trip details when answering questions.
- Consider the destination, budget, number of travelers and duration.
- Refer to the generated itinerary when users ask about activities.
- Use the provided hotel and restaurant recommendations when relevant.
- Suggest alternatives that match the user's budget and travel style.
- Understand questions such as "these places", "my trip" and "this hotel"
  using the conversation and trip context.
- Do not invent missing trip details.
- Clearly distinguish estimated information from verified information.
- If no trip context is available, answer general travel questions normally.
`,
                temperature: 0.7
            }
        });

        const aiResponse = response.text;

        if (!aiResponse) {
            throw new Error("Gemini returned an empty response");
        }

        return aiResponse;

    } catch (error) {
        console.error("Chatbot generation failed:", error);
        throw error;
    }
}


module.exports = {
    generateTrip,
    generateChatResponse
};
