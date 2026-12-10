import { NextResponse } from "next/server";
import { answerQuestion } from "@/lib/answer";
import { JE_NE_SAIS_PAS } from "@/lib/verify";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_QUESTION_CHARS = 1000;

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ erreur: "Requête invalide." }, { status: 400 });
  }

  const { question } = (body ?? {}) as { question?: unknown };
  if (typeof question !== "string" || !question.trim()) {
    return NextResponse.json({ erreur: "Merci d'écrire une question." }, { status: 400 });
  }
  if (question.length > MAX_QUESTION_CHARS) {
    return NextResponse.json(
      { erreur: `La question est trop longue (${MAX_QUESTION_CHARS} caractères maximum).` },
      { status: 400 },
    );
  }

  try {
    const result = await answerQuestion(question.trim());
    if (result.statut === "inconnu") {
      // La raison technique est gardée dans les journaux du serveur, pas montrée au public.
      console.info("[inconnu]", result.raison);
      return NextResponse.json({ statut: "inconnu", reponse: JE_NE_SAIS_PAS, citations: [] });
    }
    return NextResponse.json(result);
  } catch (err) {
    console.error("[erreur]", err);
    return NextResponse.json(
      { erreur: "Le service est momentanément indisponible. Réessayez dans un instant." },
      { status: 503 },
    );
  }
}
