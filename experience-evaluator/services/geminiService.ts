
import { GoogleGenAI, Type } from "@google/genai";
import { QuestionType } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const geminiService = {
  generateFormStructure: async (topic: string) => {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a feedback form structure for: ${topic}. Include a title, description, and exactly 5 relevant questions with types (TEXT, RATING, MULTIPLE_CHOICE, YES_NO).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  label: { type: Type.STRING },
                  type: { type: Type.STRING, enum: Object.values(QuestionType) },
                  required: { type: Type.BOOLEAN },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  }
                },
                required: ["label", "type", "required"]
              }
            }
          },
          required: ["title", "description", "questions"]
        }
      }
    });

    return JSON.parse(response.text);
  },

  summarizeFeedback: async (formTitle: string, questionsAndAnswers: any[]) => {
    const content = `Summarize the following feedback for the event "${formTitle}". Identify key strengths, weaknesses, and a sentiment score (0-100).
    
    Data:
    ${JSON.stringify(questionsAndAnswers)}
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: content,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
            sentimentScore: { type: Type.NUMBER }
          },
          required: ["summary", "strengths", "weaknesses", "sentimentScore"]
        }
      }
    });

    return JSON.parse(response.text);
  }
};
