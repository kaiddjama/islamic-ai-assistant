import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { QUESTION_INSTRUCTION, SYSTEM_PROMPT } from "./prompt";
import { selectPassages } from "./search";
import { loadPassages, passageLabel, type Passage } from "./sources";
import { unknown, verifyAnswer, type VerifiedAnswer } from "./verify";

import { choisirModele, coutDollars, MODELES } from "./modeles";
import { AVERTISSEMENT_SENSIBLE, estSensible } from "./validations";

const AnswerSchema = z.object({
  statut: z.enum(["repondu", "inconnu", "enseignement", "precision"]),
  reponse: z.string(),
  citations: z.array(z.object({ passage_id: z.string(), extrait: z.string() })),
});

let client: Anthropic | null = null;
function getClient(): Anthropic {
  // Lit ANTHROPIC_API_KEY dans les variables d'environnement (Vercel ou .env.local).
  client ??= new Anthropic();
  return client;
}

function escapeXml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function formatSources(passages: Passage[]): string {
  const blocks = passages.map(
    (p) =>
      `<passage id="${escapeXml(p.id)}" source="${escapeXml(passageLabel(p))}">\n${escapeXml(p.texte)}\n</passage>`,
  );
  return `<sources>\n${blocks.join("\n")}\n</sources>`;
}

/** Un échange précédent de la conversation, tel qu'il a été affiché. */
export interface Echange {
  question: string;
  reponse: string;
}

/** Nombre maximum d'échanges précédents envoyés avec une nouvelle question. */
export const MAX_ECHANGES = 6;

export function formatConversation(historique: Echange[]): string {
  if (historique.length === 0) return "";
  const lignes = historique.map(
    (e) =>
      `<echange>\n<question>${escapeXml(e.question)}</question>\n<reponse_affichee>${escapeXml(e.reponse)}</reponse_affichee>\n</echange>`,
  );
  return `<conversation>\n${lignes.join("\n")}\n</conversation>\n\n`;
}

/** Informations pour comparer les modèles : lequel a répondu, combien de temps, combien ça a coûté. */
export interface Mesure {
  modele: string;
  nom: string;
  secondes: number;
  cout_dollars: number | null;
}

export type Resultat = VerifiedAnswer & { mesure?: Mesure; avertissement?: string };

export async function answerQuestion(
  question: string,
  historique: Echange[] = [],
  modeleDemande?: unknown,
): Promise<Resultat> {
  const model = choisirModele(modeleDemande);
  const debut = Date.now();
  const all = loadPassages();
  if (all.length === 0) return unknown("aucune source n'a encore été ajoutée");

  const recent = historique.slice(-MAX_ECHANGES);
  // Pour un très grand corpus, la recherche tient compte aussi des questions précédentes.
  const passages = selectPassages([...recent.map((e) => e.question), question].join("\n"), all);
  if (passages.length === 0) return unknown("aucun passage en lien avec la question");

  const response = await getClient().messages.parse({
    model,
    max_tokens: 16000,
    // "medium" : bon équilibre qualité / coût pour des questions-réponses.
    output_config: { effort: "medium", format: zodOutputFormat(AnswerSchema) },
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: [
          // Les sources sont placées en premier et mises en cache :
          // quand on envoie toutes les sources, les questions suivantes coûtent beaucoup moins cher.
          { type: "text", text: formatSources(passages), cache_control: { type: "ephemeral" } },
          {
            type: "text",
            text: `${formatConversation(recent)}${QUESTION_INSTRUCTION}\n\n<question>\n${escapeXml(question)}\n</question>`,
          },
        ],
      },
    ],
  });

  const mesure: Mesure = {
    modele: model,
    nom: MODELES[model]?.nom ?? model,
    secondes: Math.round((Date.now() - debut) / 100) / 10,
    cout_dollars: coutDollars(model, response.usage),
  };

  // Si le modèle refuse ou est coupé, on ne montre rien de risqué.
  if (response.stop_reason === "refusal") return { ...unknown("le modèle a refusé de répondre"), mesure };
  if (response.stop_reason === "max_tokens") return { ...unknown("réponse incomplète"), mesure };

  const verifie = verifyAnswer(response.parsed_output, passages, passageLabel);
  if (verifie.statut === "repondu") {
    const fichiers = new Map(passages.map((p) => [p.id, p.source.fichier]));
    const sensible = estSensible(
      verifie.citations.map((c) => ({ fichier: fichiers.get(c.passage_id) ?? "", pages: c.pages })),
    );
    if (sensible) return { ...verifie, mesure, avertissement: AVERTISSEMENT_SENSIBLE };
  }
  return { ...verifie, mesure };
}
