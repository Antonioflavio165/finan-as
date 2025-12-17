import { GoogleGenAI, Type } from "@google/genai";
import { Category, Expense } from "../types";

const apiKey = process.env.API_KEY || '';

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey });

/**
 * Parses natural language text into structured expense data using Gemini.
 */
export const parseExpenseFromText = async (text: string): Promise<Partial<Expense> | null> => {
  if (!apiKey) {
    console.error("API Key is missing");
    return null;
  }

  const model = "gemini-2.5-flash";
  const categories = Object.values(Category).join(", ");
  
  const prompt = `
    Analise o seguinte texto e extraia os dados da despesa: "${text}".
    As categorias permitidas são estritamente: ${categories}.
    Se a data não for mencionada, use a data de hoje (${new Date().toISOString().split('T')[0]}).
    Retorne um objeto JSON.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            description: { type: Type.STRING, description: "Uma descrição curta da despesa" },
            amount: { type: Type.NUMBER, description: "O valor numérico da despesa" },
            category: { type: Type.STRING, description: "A categoria da despesa", enum: Object.values(Category) },
            date: { type: Type.STRING, description: "Data no formato YYYY-MM-DD" },
          },
          required: ["description", "amount", "category", "date"],
        },
      },
    });

    const jsonText = response.text;
    if (!jsonText) return null;
    
    return JSON.parse(jsonText);
  } catch (error) {
    console.error("Error parsing expense with Gemini:", error);
    return null;
  }
};

/**
 * Generates financial insights based on the list of expenses.
 */
export const generateInsights = async (expenses: Expense[]): Promise<string> => {
  if (!apiKey || expenses.length === 0) return "Adicione despesas para receber insights da IA.";

  const model = "gemini-2.5-flash";
  const expensesSummary = expenses.map(e => `- ${e.date}: ${e.description} (${e.category}) - R$ ${e.amount.toFixed(2)}`).join("\n");

  const prompt = `
    Aja como um consultor financeiro pessoal. Analise os seguintes gastos e forneça um resumo curto e 2 dicas práticas para economizar.
    Seja amigável e direto. Use formatação Markdown simples (negrito, listas).

    Gastos:
    ${expensesSummary}
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });

    return response.text || "Não foi possível gerar insights no momento.";
  } catch (error) {
    console.error("Error generating insights:", error);
    return "Erro ao conectar com a IA para gerar insights.";
  }
};
