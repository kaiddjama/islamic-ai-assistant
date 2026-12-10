"use client";

import { useState } from "react";

type Citation = { passage_id: string; extrait: string; label: string; pages?: number[] };
type Entry = {
  question: string;
  mode: "question" | "apprendre";
  statut?: "repondu" | "inconnu";
  reponse?: string;
  citations?: Citation[];
  erreur?: string;
};

export default function Home() {
  const [question, setQuestion] = useState("");
  const [mode, setMode] = useState<"question" | "apprendre">("question");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(false);

  async function ask(e: React.FormEvent) {
    e.preventDefault();
    const q = question.trim();
    if (!q || loading) return;
    setLoading(true);
    setQuestion("");
    setEntries((prev) => [{ question: q, mode }, ...prev]);
    let update: Partial<Entry>;
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, mode }),
      });
      const data = await res.json();
      update = res.ok ? data : { erreur: data.erreur ?? "Une erreur est survenue." };
    } catch {
      update = { erreur: "Impossible de joindre le serveur." };
    }
    setEntries((prev) => [{ ...prev[0], ...update }, ...prev.slice(1)]);
    setLoading(false);
  }

  return (
    <main>
      <header>
        <h1>Questions sur l&apos;islam</h1>
        <p className="sub">
          Les réponses viennent uniquement de sources sélectionnées, avec la référence exacte.
          Quand aucune source ne répond, l&apos;assistant le dit.
        </p>
      </header>

      <form onSubmit={ask}>
        <div className="modes" role="radiogroup" aria-label="Mode">
          <button type="button" className={mode === "question" ? "on" : ""} onClick={() => setMode("question")}>
            Poser une question
          </button>
          <button type="button" className={mode === "apprendre" ? "on" : ""} onClick={() => setMode("apprendre")}>
            Apprendre un sujet
          </button>
        </div>
        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={mode === "question" ? "Écrivez votre question…" : "Quel sujet voulez-vous apprendre ?"}
          rows={3}
          maxLength={1000}
        />
        <button type="submit" disabled={loading || !question.trim()}>
          {loading ? "Recherche dans les sources…" : "Envoyer"}
        </button>
      </form>

      <section>
        {entries.map((entry, i) => (
          <article key={entries.length - i}>
            <p className="q">{entry.question}</p>
            {!entry.statut && !entry.erreur && <p className="wait">Recherche dans les sources…</p>}
            {entry.erreur && <p className="err">{entry.erreur}</p>}
            {entry.reponse && <div className={entry.statut === "inconnu" ? "a unknown" : "a"}>{entry.reponse}</div>}
            {entry.citations && entry.citations.length > 0 && (
              <div className="refs">
                <h3>Sources</h3>
                <ol>
                  {entry.citations.map((c, j) => (
                    <li key={j}>
                      <blockquote>« {c.extrait} »</blockquote>
                      <cite>
                        {c.label}
                        {c.pages && c.pages.length > 0 && ` — p. ${c.pages.join("-")}`}
                      </cite>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </article>
        ))}
      </section>

      <footer>
        Cet assistant est un programme automatique : il peut se tromper. Il ne remplace pas un savant.
        Pour une situation personnelle, consultez un imam ou un savant de confiance.
      </footer>
    </main>
  );
}
