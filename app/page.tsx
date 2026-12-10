"use client";

import { useEffect, useRef, useState } from "react";

type Citation = {
  passage_id: string;
  extrait: string;
  label: string;
  pages?: number[];
  arabe?: { image: string; page: number }[]; // arabe imprimé, en image découpée du livre
};
type Mesure = { modele: string; nom: string; secondes: number; cout_dollars: number | null };

// Mode test réservé à Kaid (adresse terminée par ?test=<code secret CODE_TEST réglé dans Vercel>) : choisir le modèle, ou poser la question aux deux, et voir le coût.
const CHOIX_TEST = [
  { valeur: "claude-opus-5-5", nom: "Opus 5.5" },
  { valeur: "claude-sonnet-5-5", nom: "Sonnet 5.5" },
  { valeur: "les-deux", nom: "Les deux (comparer)" },
];
type Message =
  | { id: number; role: "user"; text: string; time: string }
  | {
      id: number;
      role: "assistant";
      time: string;
      pending?: boolean;
      statut?: "repondu" | "inconnu" | "enseignement" | "precision";
      reponse?: string;
      citations?: Citation[];
      erreur?: string;
      mesure?: Mesure;
      modeleDemande?: string;
      avertissement?: string;
    };

// Message d'accueil fixe (écrit à l'avance, pas produit par l'IA).
const ACCUEIL =
  "Assalamou ^alaykoum. Cet assistant n'enseigne pas la religion : c'est une passerelle vers un savant. " +
  "Posez une question précise : il répond avec les mots du livre et le numéro de page. " +
  "Quand le livre ne répond pas, il le dit.";

function heure() {
  return new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [codeTest, setCodeTest] = useState("");
  const modeTest = codeTest !== "";
  const [choix, setChoix] = useState("les-deux");

  useEffect(() => {
    setCodeTest(new URLSearchParams(window.location.search).get("test") ?? "");
  }, []);
  const nextId = useRef(1);
  const bottom = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function send() {
    const q = question.trim();
    if (!q || loading) return;
    const userId = nextId.current++;
    // Hors mode test : le modèle par défaut du serveur. En mode test : un modèle, ou les deux.
    const modeles: (string | undefined)[] = !modeTest
      ? [undefined]
      : choix === "les-deux"
        ? ["claude-opus-5-5", "claude-sonnet-5-5"]
        : [choix];
    const bots = modeles.map((modele) => ({ id: nextId.current++, modele }));
    setLoading(true);
    setQuestion("");
    setMessages((prev) => [
      ...prev,
      { id: userId, role: "user", text: q, time: heure() },
      ...bots.map(
        (b): Message => ({ id: b.id, role: "assistant", time: heure(), pending: true, modeleDemande: b.modele }),
      ),
    ]);
    // La conversation précédente sert seulement à comprendre une question de suite (« et pour la femme ? »).
    const historique: { question: string; reponse: string }[] = [];
    for (let i = 0; i + 1 < messages.length; i++) {
      const a = messages[i];
      const b = messages[i + 1];
      if (a.role === "user" && b.role === "assistant" && b.reponse) {
        historique.push({ question: a.text, reponse: b.reponse });
      }
    }
    await Promise.all(
      bots.map(async (b) => {
        let update: Partial<Extract<Message, { role: "assistant" }>>;
        try {
          const res = await fetch("/api/ask", {
            method: "POST",
            headers: { "Content-Type": "application/json", ...(modeTest ? { "x-code-test": codeTest } : {}) },
            body: JSON.stringify({ question: q, historique, ...(modeTest ? { modele: b.modele } : {}) }),
          });
          const data = await res.json();
          update = res.ok ? data : { erreur: data.erreur ?? "Une erreur est survenue." };
        } catch {
          update = { erreur: "Impossible de joindre le serveur." };
        }
        setMessages((prev) =>
          prev.map((m) => (m.id === b.id ? ({ ...m, ...update, pending: false, time: heure() } as Message) : m)),
        );
      }),
    );
    setLoading(false);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    // Entrée envoie, Maj + Entrée passe à la ligne (comme dans une messagerie).
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send();
    }
  }

  return (
    <div className="chat">
      <header className="top">
        <div>
          <div className="title">Questions sur l&apos;islam</div>
          <div className="status">Passerelle vers un savant · réponses tirées du livre</div>
        </div>
        {modeTest && (
          <select className="modele" value={choix} onChange={(e) => setChoix(e.target.value)} disabled={loading}>
            {CHOIX_TEST.map((c) => (
              <option key={c.valeur} value={c.valeur}>
                {c.nom}
              </option>
            ))}
          </select>
        )}
        <button
          type="button"
          className="reset"
          onClick={() => setMessages([])}
          disabled={loading || messages.length === 0}
        >
          Nouvelle conversation
        </button>
      </header>

      {modeTest && (
        <div className="testbar">
          Mode test · coût total de cette conversation :{" "}
          {messages
            .reduce((t, m) => t + (m.role === "assistant" ? (m.mesure?.cout_dollars ?? 0) : 0), 0)
            .toLocaleString("fr-FR", { maximumFractionDigits: 4 })}{" "}
          $
        </div>
      )}

      <div className="thread">
        <div className="row bot">
          <div className="bubble">
            <div className="text">{ACCUEIL}</div>
          </div>
        </div>

        {messages.map((m) =>
          m.role === "user" ? (
            <div key={m.id} className="row me">
              <div className="bubble">
                <div className="text">{m.text}</div>
                <div className="time">{m.time}</div>
              </div>
            </div>
          ) : (
            <div key={m.id} className="row bot">
              <div className={m.statut && m.statut !== "repondu" ? "bubble unknown" : "bubble"}>
                {m.pending && (
                  <div className="typing" aria-label="Recherche dans le livre">
                    <span />
                    <span />
                    <span />
                  </div>
                )}
                {m.erreur && <div className="text err">{m.erreur}</div>}
                {m.reponse && <div className="text">{m.reponse}</div>}
                {m.citations && m.citations.length > 0 && (
                  <details className="refs">
                    <summary>
                      Sources dans le livre ({m.citations.length})
                    </summary>
                    <ol>
                      {m.citations.map((c, j) => (
                        <li key={j}>
                          <blockquote>« {c.arabe?.length ? c.extrait.replaceAll("[arabe]", "[arabe ↓]") : c.extrait} »</blockquote>
                          {c.arabe?.map((a) => (
                            <figure key={a.image} className="arabe">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={a.image} alt={`Texte arabe imprimé dans le livre, page ${a.page}`} loading="lazy" />
                              <figcaption>Arabe tel qu&apos;imprimé dans le livre, p. {a.page}</figcaption>
                            </figure>
                          ))}
                          <cite>
                            {c.label}
                            {c.pages && c.pages.length > 0 && ` — p. ${c.pages.join("-")}`}
                          </cite>
                        </li>
                      ))}
                    </ol>
                  </details>
                )}
                {m.avertissement && <div className="sensible">{m.avertissement}</div>}
                {m.statut === "repondu" && !m.avertissement && (
                  <div className="scholar">
                    Pour apprendre ce sujet, ou pour votre situation personnelle, adressez-vous à un savant.
                  </div>
                )}
                {modeTest && m.mesure && (
                  <div className="mesure">
                    {m.mesure.nom} · {m.mesure.secondes.toLocaleString("fr-FR")} s
                    {m.mesure.cout_dollars !== null &&
                      ` · ${m.mesure.cout_dollars.toLocaleString("fr-FR", { maximumFractionDigits: 4 })} $`}
                    {m.statut && ` · statut : ${m.statut}`}
                  </div>
                )}
                {modeTest && m.pending && m.modeleDemande && (
                  <div className="mesure">{CHOIX_TEST.find((c) => c.valeur === m.modeleDemande)?.nom}…</div>
                )}
                {!m.pending && <div className="time">{m.time}</div>}
              </div>
            </div>
          ),
        )}
        <div ref={bottom} />
      </div>

      <form
        className="composer"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Écrivez votre question…"
          rows={1}
          maxLength={1000}
        />
        <button type="submit" disabled={loading || !question.trim()} aria-label="Envoyer">
          ➤
        </button>
      </form>
      <div className="notice">
        Programme automatique : il peut se tromper. Il n&apos;enseigne pas et ne remplace pas un savant. Apprenez la
        religion auprès d&apos;un savant de confiance.
      </div>
    </div>
  );
}
