import { GoogleGenAI } from "@google/genai";
import { connection } from "next/server";

export async function GET() {
  await connection();

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  const jawaban = await ai.models.generateContent({
    model: "gemini-3.1-flash-lite",
    contents: "Sapa pemilik warung dalam satu kalimat.",
  });

  return Response.json({ pesan: jawaban.text });
}