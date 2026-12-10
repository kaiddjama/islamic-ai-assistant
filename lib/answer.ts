import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { MODE_INSTRUCTIONS, SYSTEM_PROMPT, type Mode } from "./prompt";
import { selectPassages } from "./search";
import { loadPassages, passageLabel, type Passage } from "./sources";
import { unknown, verifyAnswer, type VerifiedAnswer } from "./verify";

const MODEL = process.env.CLAUDE_MODEL || "claude-opus-5-5";

const AnswerSchema = z.object({
  statut: z.enum(["repondu", "inconnu"]),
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

export async function answerQuestion(question: string, mode: Mode): Promise<VerifiedAnswer> {
  const all = loadPassages();
  if (all.length === 0) return unknown("aucune source n'a encore été ajoutée");

  const passages = selectPassages(question, all);
  if (passages.length === 0) return unknown("aucun passage en lien avec la question");

  const response = await getClient().messages.parse({
    model: MODEL,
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
            text: `${MODE_INSTRUCTIONS[mode]}\n\n<question>\n${escapeXml(question)}\n</question>`,
          },
        ],
      },
    ],
  });

  // Si le modèle refuse ou est coupé, on ne montre rien de risqué.
  if (response.stop_reason === "refusal") return unknown("le modèle a refusé de répondre");
  if (response.stop_reason === "max_tokens") return unknown("réponse incomplète");

  return verifyAnswer(response.parsed_output, passages, passageLabel);
}
