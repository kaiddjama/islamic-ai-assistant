import { NextResponse } from "next/server";
import { answerQuestion, MAX_ECHANGES, type Echange } from "@/lib/answer";
import { JE_NE_SAIS_PAS } from "@/lib/verify";

export const runtime = "nodejs";
// Le livre entier est envoyé à Claude à chaque question : la réponse peut prendre plus d'une minute.
// 300 secondes est le maximum autorisé par Vercel sur l'offre gratuite (Hobby).
export const maxDuration = 300;

const MAX_QUESTION_CHARS = 1000;

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ erreur: "Requête invalide." }, { status: 400 });
  }

  const { question, historique, modele } = (body ?? {}) as {
    question?: unknown;
    historique?: unknown;
    modele?: unknown;
  };
  if (typeof question !== "string" || !question.trim()) {
    return NextResponse.json({ erreur: "Merci d'écrire une question." }, { status: 400 });
  }
  if (question.length > MAX_QUESTION_CHARS) {
    return NextResponse.json(
      { erreur: `La question est trop longue (${MAX_QUESTION_CHARS} caractères maximum).` },
      { status: 400 },
    );
  }

  // Les échanges précédents (facultatifs) : on garde seulement des paires de textes courts.
  const echanges: Echange[] = Array.isArray(historique)
    ? historique
        .filter(
          (e): e is Echange =>
            !!e && typeof e === "object" && typeof e.question === "string" && typeof e.reponse === "string",
        )
        .slice(-MAX_ECHANGES)
        .map((e) => ({ question: e.question.slice(0, MAX_QUESTION_CHARS), reponse: e.reponse.slice(0, 3000) }))
    : [];

  try {
    // « modele » ne peut être qu'un des modèles autorisés (lib/modeles.ts) ; sinon le modèle par défaut est utilisé.
    const result = await answerQuestion(question.trim(), echanges, modele);
    if (result.statut === "inconnu") {
      // La raison technique est gardée dans les journaux du serveur, pas montrée au public.
      console.info("[inconnu]", result.raison);
      return NextResponse.json({ statut: "inconnu", reponse: JE_NE_SAIS_PAS, citations: [], mesure: result.mesure });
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
