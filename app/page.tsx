"use client";

import { useState } from "react";

type Citation = { passage_id: string; extrait: string; label: string; pages?: number[] };
type Entry = {
  question: string;
  statut?: "repondu" | "inconnu" | "enseignement";
  reponse?: string;
  citations?: Citation[];
  erreur?: string;
};

export default function Home() {
  const [question, setQuestion] = useState("");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(false);

  async function ask(e: React.FormEvent) {
    e.preventDefault();
    const q = question.trim();
    if (!q || loading) return;
    setLoading(true);
    setQuestion("");
    setEntries((prev) => [{ question: q }, ...prev]);
    let update: Partial<Entry>;
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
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
          Cet assistant n&apos;enseigne pas la religion : c&apos;est une passerelle vers un savant. Il répond à
          une question précise avec les mots du livre et le numéro de page. Quand le livre ne répond pas,
          il le dit.
        </p>
      </header>

      <form onSubmit={ask}>
        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Écrivez votre question…"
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
            {entry.reponse && <div className={entry.statut === "repondu" ? "a" : "a unknown"}>{entry.reponse}</div>}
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
            {entry.statut === "repondu" && (
              <p className="scholar">
                Pour apprendre ce sujet, ou pour votre situation personnelle, adressez-vous à un savant.
              </p>
            )}
          </article>
        ))}
      </section>

      <footer>
        Cet assistant est un programme automatique : il peut se tromper. Il n&apos;enseigne pas et ne remplace
        pas un savant. Apprenez la religion auprès d&apos;un savant de confiance.
      </footer>
    </main>
  );
}
