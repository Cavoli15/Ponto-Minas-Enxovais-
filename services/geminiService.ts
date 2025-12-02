import { GoogleGenAI, Type } from "@google/genai";
import { PunchRecord, User, AnalysisResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeCompliance = async (
  user: User,
  punches: PunchRecord[]
): Promise<AnalysisResult> => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const todaysPunches = punches.filter(p => p.timestamp.startsWith(today));

    // Prepare context for Gemini
    const context = {
      employee: user.name,
      position: user.position,
      date: today,
      records: todaysPunches.map(p => ({
        type: p.type,
        time: new Date(p.timestamp).toLocaleTimeString(),
        location: `${p.location.latitude}, ${p.location.longitude}`
      }))
    };

    const prompt = `
      Você é um assistente de RH (Inteligência Artificial) especialista em legislação trabalhista brasileira (CLT e Portaria 671).
      Analise os registros de ponto abaixo para o dia de hoje.
      
      Regras a verificar:
      1. Intervalo intrajornada deve ser de no mínimo 1 hora se a jornada for superior a 6h.
      2. Jornada normal não deve exceder 8 horas diárias (salvo acordo).
      3. Horas extras não devem exceder 2 horas.
      4. Intervalo interjornada de 11h (verifique se a primeira batida do dia é muito cedo comparada a ontem - assuma saída ontem às 18h se não tiver dados).
      
      Dados:
      ${JSON.stringify(context)}
      
      Retorne um JSON estrito.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            status: {
              type: Type.STRING,
              enum: ['compliant', 'warning', 'violation'],
              description: "Status geral da conformidade"
            },
            message: {
              type: Type.STRING,
              description: "Resumo executivo para o gestor"
            },
            details: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Lista de observações ou infrações específicas"
            }
          },
          required: ['status', 'message', 'details']
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as AnalysisResult;
    }

    throw new Error("No response from AI");

  } catch (error) {
    console.error("Gemini Error:", error);
    return {
      status: 'warning',
      message: 'Não foi possível analisar os dados no momento.',
      details: ['Erro de conexão com o serviço de IA.']
    };
  }
};
