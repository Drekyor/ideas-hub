const {setGlobalOptions} = require("firebase-functions");
const {onCall, HttpsError} = require("firebase-functions/v2/https");
const {defineSecret} = require("firebase-functions/params");
const logger = require("firebase-functions/logger");
const admin = require("firebase-admin");

admin.initializeApp();

setGlobalOptions({
  maxInstances: 10,
  region: "europe-west1",
});

const anthropicApiKey = defineSecret("ANTHROPIC_API_KEY");
const DAILY_ANALYSIS_LIMIT = 2;
const MAX_PROBLEM_LENGTH = 1000;

const allowedAudiences = new Set([
  "studenti",
  "persone",
  "professionisti",
  "attivita",
  "non-so",
]);

function cleanText(value, maxLength) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function parseModelJson(text) {
  const cleaned = String(text || "")
    .trim()
    .replace(/^\x60{3}(?:json)?\s*/i, "")
    .replace(/\s*\x60{3}$/i, "");
  const parsed = JSON.parse(cleaned);

  const asString = (value, fallback) =>
    typeof value === "string" && value.trim()
      ? value.trim().slice(0, 1200)
      : fallback;

  const asList = (value) =>
    Array.isArray(value)
      ? value.filter((item) => typeof item === "string")
        .slice(0, 5)
        .map((item) => item.trim().slice(0, 350))
      : [];

  return {
    problem: asString(parsed.problem, "Problema da approfondire"),
    audience: asString(parsed.audience, "Pubblico da verificare"),
    solution: asString(parsed.solution, "Soluzione da esplorare"),
    mvp: asList(parsed.mvp),
    nextSteps: asList(parsed.nextSteps),
    risks: asList(parsed.risks),
  };
}

exports.analyzeProblem = onCall(
  {
    region: "europe-west1",
    secrets: [anthropicApiKey],
    enforceAppCheck: true,
    maxInstances: 1,
    concurrency: 1,
    timeoutSeconds: 45,
    memory: "256MiB",
  },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError(
        "unauthenticated",
        "Accedi con Google per usare l'AI Lab."
      );
    }

    const submittedProblem = request.data?.problem;
    const problem = cleanText(submittedProblem, MAX_PROBLEM_LENGTH);
    const audience = cleanText(request.data?.audience, 40);

    if (
      typeof submittedProblem !== "string" ||
      submittedProblem.trim().length > MAX_PROBLEM_LENGTH
    ) {
      throw new HttpsError(
        "invalid-argument",
        "La descrizione non può superare 1000 caratteri."
      );
    }

    if (problem.length < 25) {
      throw new HttpsError(
        "invalid-argument",
        "Descrivi il problema con almeno 25 caratteri."
      );
    }

    if (!allowedAudiences.has(audience)) {
      throw new HttpsError("invalid-argument", "Pubblico non valido.");
    }

    const apiKey = anthropicApiKey.value();
    if (!apiKey) {
      logger.error("ANTHROPIC_API_KEY secret is not configured.");
      throw new HttpsError(
        "failed-precondition",
        "Il servizio AI non è ancora configurato."
      );
    }

    const uid = request.auth.uid;
    const day = new Date().toISOString().slice(0, 10);
    const usageRef = admin.firestore().collection("aiUsage").doc(uid);

    await admin.firestore().runTransaction(async (transaction) => {
      const usageDoc = await transaction.get(usageRef);
      const usage = usageDoc.exists ? usageDoc.data() : {};
      const count = usage.day === day ? (usage.count || 0) : 0;
      const lastRequestAt = usage.day === day ? usage.lastRequestAt : null;
      const lastRequestMs = lastRequestAt?.toMillis?.() || 0;

      if (lastRequestMs && Date.now() - lastRequestMs < 30000) {
        throw new HttpsError(
          "resource-exhausted",
          "Attendi 30 secondi prima di richiedere un'altra analisi."
        );
      }

      if (count >= DAILY_ANALYSIS_LIMIT) {
        throw new HttpsError(
          "resource-exhausted",
          "Hai raggiunto il limite di 2 analisi al giorno. Riprova domani."
        );
      }

      transaction.set(
        usageRef,
        {
          day,
          count: count + 1,
          lastRequestAt: admin.firestore.FieldValue.serverTimestamp(),
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        },
        {merge: true}
      );
    });

    const systemPrompt = [
      "Sei l'assistente di progettazione di Ideas Hub.",
      "Aiuta a trasformare un problema quotidiano in una proposta digitale concreta e verificabile.",
      "Non inventare dati di mercato, statistiche, costi certi o garanzie di successo.",
      "Se mancano informazioni, esplicita le ipotesi e suggerisci come verificarle.",
      "Non chiedere né ripetere dati personali, contatti, credenziali o informazioni sensibili.",
      "Restituisci esclusivamente un oggetto JSON valido, senza markdown, con queste chiavi:",
      "problem (string), audience (string), solution (string), mvp (array di 3 stringhe), nextSteps (array di 3 stringhe), risks (array di 2 o 3 stringhe).",
      "Scrivi in italiano, con linguaggio chiaro e adatto a un pubblico generale.",
    ].join(" ");

    const userPrompt =
      "Pubblico indicato: " + audience + "\nProblema descritto:\n" + problem;

    async function releaseUsageSlot() {
      try {
        await admin.firestore().runTransaction(async (transaction) => {
          const usageDoc = await transaction.get(usageRef);
          if (!usageDoc.exists) return;
          const usage = usageDoc.data();
          if (usage.day !== day || !usage.count) return;
          transaction.set(
            usageRef,
            {
              count: Math.max(0, usage.count - 1),
              updatedAt: admin.firestore.FieldValue.serverTimestamp(),
            },
            {merge: true}
          );
        });
      } catch (error) {
        logger.error("Could not release AI usage reservation.", {
          message: error.message,
        });
      }
    }

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: "claude-haiku-5-5",
          max_tokens: 750,
          system: systemPrompt,
          messages: [{role: "user", content: userPrompt}],
        }),
        signal: AbortSignal.timeout(30000),
      });

      if (!response.ok) {
        const errorText = await response.text();
        logger.error("Anthropic API returned an error.", {
          status: response.status,
          response: errorText.slice(0, 500),
        });
        throw new HttpsError(
          "unavailable",
          "Il servizio AI ha restituito un errore. Riprova più tardi."
        );
      }

      const payload = await response.json();
      const textBlock = Array.isArray(payload.content)
        ? payload.content.find((block) => block.type === "text")
        : null;

      if (!textBlock?.text) {
        throw new HttpsError(
          "internal",
          "Non è stato possibile leggere la risposta AI."
        );
      }

      return {
        analysis: parseModelJson(textBlock.text),
        model: "claude-haiku-5-5",
      };
    } catch (error) {
      await releaseUsageSlot();

      if (error instanceof HttpsError) throw error;

      logger.error("AI analysis request failed.", {message: error.message});
      throw new HttpsError(
        "unavailable",
        "Non è stato possibile completare l'analisi. Riprova più tardi."
      );
    }
  }
);
