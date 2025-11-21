import { GoogleGenAI } from "@google/genai";

// Initialize Gemini client
// Note: process.env.API_KEY is automatically injected by the environment.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_NAME = 'gemini-2.5-flash';

export const explainCode = async (code: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Explain the following Python code concisely to a developer:\n\n\`\`\`python\n${code}\n\`\`\``,
    });
    return response.text || "No explanation generated.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Failed to get explanation. Please try again.";
  }
};

export const fixCode = async (code: string, errorMsg: string): Promise<string> => {
  try {
    const prompt = `The following Python code threw an error. Provide the corrected code ONLY, inside a markdown block, followed by a very brief explanation of the fix.

Code:
\`\`\`python
${code}
\`\`\`

Error:
${errorMsg}`;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });
    return response.text || "No solution generated.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Failed to find a fix.";
  }
};

export const generatePythonCode = async (request: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Write Python code to achieve the following task. Return ONLY the code inside a Python markdown block, with comments explaining key parts.\n\nTask: ${request}`,
    });
    return response.text || "# No code generated";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "# Failed to generate code.";
  }
};

export const chatWithAI = async (history: {role: string, content: string}[], newMessage: string): Promise<string> => {
    try {
        const chat = ai.chats.create({
            model: MODEL_NAME,
            history: history.map(h => ({
                role: h.role,
                parts: [{ text: h.content }]
            })),
            config: {
                systemInstruction: "You are a helpful Python expert assistant embedded in an IDE. Keep answers concise and code-focused."
            }
        });

        const result = await chat.sendMessage({ message: newMessage });
        return result.text || "I couldn't generate a response.";
    } catch (error) {
        console.error("Chat Error", error);
        return "Sorry, I encountered an error processing your request.";
    }
}
