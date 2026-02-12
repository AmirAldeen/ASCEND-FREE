
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { Level, Question } from '../types';

const MAX_QUESTIONS = 30;

const getPrompt = (level: Level): string => {
  return `
    Generate exactly ${MAX_QUESTIONS} unique multiple-choice English proficiency questions for an ${level}-level adult learner, following CEFR standards (A1-C2).
    The questions must cover a mix of grammar, vocabulary, reading comprehension, and listening comprehension.
    For each question, provide a questionType ('grammar', 'vocabulary', 'reading', 'listening').
    
    - For 'grammar' and 'vocabulary', the questionText should be a sentence with a blank or a direct question.
    - For 'reading', provide a short context paragraph (2-3 sentences) in the questionText, followed by a specific question.
    - For 'listening', the questionText MUST contain an instruction, followed by "The audio will say: '...'".
    
    Ensure difficulty is strictly matched to ${level}.
    Options must be plausible distractors.
  `;
};

const questionSchema = {
  type: Type.OBJECT,
  properties: {
    questionText: { type: Type.STRING, description: "The content of the question." },
    questionType: { type: Type.STRING, enum: ['grammar', 'vocabulary', 'reading', 'listening'] },
    options: { type: Type.ARRAY, items: { type: Type.STRING }, minItems: 4, maxItems: 4 },
    correctAnswer: { type: Type.STRING },
  },
  required: ["questionText", "questionType", "options", "correctAnswer"],
};

const schema = {
  type: Type.OBJECT,
  properties: {
    questions: { type: Type.ARRAY, items: questionSchema }
  },
  required: ["questions"]
};

const generateAudio = async (textToSpeak: string, level: Level): Promise<string | null> => {
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        let speed = 'clearly';
        if (level === Level.Beginner) speed = 'slowly and very clearly';
        
        const response = await ai.models.generateContent({
          model: "gemini-2.5-flash-preview-tts",
          contents: [{ parts: [{ text: `Say ${speed}: ${textToSpeak}` }] }],
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
          },
        });
        return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || null;
    } catch (error) {
        console.error("Audio generation error:", error);
        return null;
    }
};

export const generateQuestions = async (level: Level): Promise<Question[]> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: getPrompt(level),
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
        temperature: 0.7,
      },
    });

    const result = JSON.parse(response.text);
    const questions: Question[] = result.questions;
    
    const audioPromises = questions.map(async (q) => {
      if (q.questionType === 'listening' && q.questionText.includes("The audio will say: '")) {
        const script = q.questionText.split("'")[1];
        if (script) {
          const audio = await generateAudio(script, level);
          if (audio) {
            return {
              ...q,
              audioBase64: audio,
              questionText: q.questionText.split("The audio will say:")[0].trim() + " Listen and choose the best option."
            };
          }
        }
      }
      return q;
    });

    return Promise.all(audioPromises);
  } catch (error) {
    console.error("Question generation failed:", error);
    throw new Error("We couldn't generate your test right now. Please check your connection.");
  }
};
