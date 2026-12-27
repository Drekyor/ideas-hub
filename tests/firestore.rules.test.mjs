import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { after, before, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";

import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from "@firebase/rules-unit-testing";

import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from "firebase/firestore";

const here = dirname(fileURLToPath(import.meta.url));
const rules = await readFile(resolve(here, "../firestore.rules"), "utf8");

let testEnv;

const ideaData = (overrides = {}) => ({
  title: "Un'app per studiare",
  description: "Uno spazio per organizzare lo studio e condividere idee.",
  category: "app",
  votes: 0,
  likes: 0,
  dislikes: 0,
  date: "27/12/2026, 12:00:00",
  createdAt: serverTimestamp(),
  authorUid: "alice",
  ...overrides,
});

async function seedIdea(id = "idea-1", data = ideaData()) {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), "ideas", id), data);
  });
}

async function seedComment(ideaId, commentId, userId = "alice") {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    await setDoc(
      doc(context.firestore(), "ideas", ideaId, "comments", commentId),
      {
        text: "Un contributo utile",
        userId,
        userName: "Utente",
        createdAt: serverTimestamp(),
      },
    );
  });
}

before(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: "demo-ideas-hub-rules",
    firestore: {
      host: "127.0.0.1",
      port: 8080,
      rules,
    },
  });
});

beforeEach(async () => {
  await testEnv.clearFirestore();
});

after(async () => {
  await testEnv?.cleanup();
});

describe("lettura e pubblicazione idee", () => {
  it("consente la lettura pubblica delle idee", async () => {
    await seedIdea();
    const db = testEnv.unauthenticatedContext().firestore();
    await assertSucceeds(getDocs(collection(db, "ideas")));
  });

  it("nega la creazione di idee agli utenti non autenticati", async () => {
    const db = testEnv.unauthenticatedContext().firestore();
    await assertFails(setDoc(doc(db, "ideas", "new-idea"), ideaData()));
  });

  it("consente a un utente autenticato di pubblicare un'idea valida", async () => {
    const db = testEnv.authenticatedContext("alice").firestore();
    await assertSucceeds(setDoc(doc(db, "ideas", "new-idea"), ideaData()));
  });

  it("impedisce di pubblicare idee attribuite a un altro account", async () => {
    const db = testEnv.authenticatedContext("alice").firestore();
    await assertFails(setDoc(
      doc(db, "ideas", "impersonated-idea"),
      ideaData({ authorUid: "bob" }),
    ));
  });

  it("rifiuta categorie non previste e campi aggiuntivi", async () => {
    const db = testEnv.authenticatedContext("alice").firestore();
    await assertFails(
      setDoc(doc(db, "ideas", "bad-category"), ideaData({ category: "other" })),
    );
    await assertFails(
      setDoc(doc(db, "ideas", "extra-field"), ideaData({ ownerId: "alice" })),
    );
  });

  it("consente al proprietario di modificare titolo e descrizione", async () => {
    await seedIdea();
    const db = testEnv.authenticatedContext("alice").firestore();
    await assertSucceeds(updateDoc(doc(db, "ideas", "idea-1"), {
      title: "Un'app per organizzare lo studio",
      description: "Una piattaforma per organizzare lo studio e condividere risorse.",
    }));
  });

  it("impedisce a un altro utente di modificare un'idea", async () => {
    await seedIdea();
    const db = testEnv.authenticatedContext("bob").firestore();
    await assertFails(updateDoc(doc(db, "ideas", "idea-1"), {
      title: "Titolo modificato da un altro utente",
    }));
  });

  it("impedisce al proprietario di cambiare categoria o contatori", async () => {
    await seedIdea();
    const db = testEnv.authenticatedContext("alice").firestore();
    const ref = doc(db, "ideas", "idea-1");
    await assertFails(updateDoc(ref, { category: "web" }));
    await assertFails(updateDoc(ref, { likes: 10 }));
    await assertFails(updateDoc(ref, { title: "x" }));
  });

  it("nega modifiche arbitrarie ai contatori e la cancellazione delle idee", async () => {
    await seedIdea();
    const db = testEnv.authenticatedContext("alice").firestore();
    const ref = doc(db, "ideas", "idea-1");
    await assertFails(updateDoc(ref, { likes: 500 }));
    await assertFails(deleteDoc(ref));
  });
});

describe("commenti", () => {
  it("consente la lettura pubblica e nega la creazione anonima", async () => {
    await seedIdea();
    const db = testEnv.unauthenticatedContext().firestore();
    const comments = collection(db, "ideas", "idea-1", "comments");
    await assertSucceeds(getDocs(comments));
    await assertFails(
      setDoc(doc(comments, "anonymous"), {
        text: "Ciao",
        userId: "anonymous",
        userName: "Anonimo",
        createdAt: serverTimestamp(),
      }),
    );
  });

  it("consente commenti validi e impedisce di impersonare un altro utente", async () => {
    await seedIdea();
    const db = testEnv.authenticatedContext("alice").firestore();
    const comments = collection(db, "ideas", "idea-1", "comments");
    await assertSucceeds(
      setDoc(doc(comments, "alice-comment"), {
        text: "Un commento valido",
        userId: "alice",
        userName: "Alice",
        createdAt: serverTimestamp(),
      }),
    );
    await assertFails(
      setDoc(doc(comments, "fake-comment"), {
        text: "Un commento valido",
        userId: "bob",
        userName: "Bob",
        createdAt: serverTimestamp(),
      }),
    );
  });

  it("consente di eliminare solo i propri commenti", async () => {
    await seedIdea();
    await seedComment("idea-1", "alice-comment", "alice");
    const aliceDb = testEnv.authenticatedContext("alice").firestore();
    const bobDb = testEnv.authenticatedContext("bob").firestore();

    await assertFails(deleteDoc(doc(bobDb, "ideas", "idea-1", "comments", "alice-comment")));
    await assertSucceeds(deleteDoc(doc(aliceDb, "ideas", "idea-1", "comments", "alice-comment")));
  });
});

describe("reazioni e contatori", () => {
  it("consente like e aggiornamento atomico del contatore", async () => {
    await seedIdea();
    const db = testEnv.authenticatedContext("alice").firestore();
    const batch = writeBatch(db);
    batch.set(doc(db, "ideas", "idea-1", "reactions", "alice"), { type: "like" });
    batch.update(doc(db, "ideas", "idea-1"), { likes: 1 });
    await assertSucceeds(batch.commit());
  });

  it("consente il cambio da like a dislike con contatori coerenti", async () => {
    await seedIdea();
    const db = testEnv.authenticatedContext("alice").firestore();
    const first = writeBatch(db);
    first.set(doc(db, "ideas", "idea-1", "reactions", "alice"), { type: "like" });
    first.update(doc(db, "ideas", "idea-1"), { likes: 1 });
    await assertSucceeds(first.commit());

    const second = writeBatch(db);
    second.set(doc(db, "ideas", "idea-1", "reactions", "alice"), { type: "dislike" });
    second.update(doc(db, "ideas", "idea-1"), { likes: 0, dislikes: 1 });
    await assertSucceeds(second.commit());
  });

  it("nega una reazione senza aggiornamento coerente del documento idea", async () => {
    await seedIdea();
    const db = testEnv.authenticatedContext("alice").firestore();
    await assertFails(
      setDoc(doc(db, "ideas", "idea-1", "reactions", "alice"), { type: "like" }),
    );
  });

  it("impedisce a un utente di leggere le reazioni private di un altro", async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await setDoc(doc(context.firestore(), "ideas", "idea-1"), ideaData());
      await setDoc(doc(context.firestore(), "ideas", "idea-1", "reactions", "alice"), { type: "like" });
    });
    const bobDb = testEnv.authenticatedContext("bob").firestore();
    await assertFails(getDoc(doc(bobDb, "ideas", "idea-1", "reactions", "alice")));
  });
});

describe("segnalazioni community", () => {
  const reportData = (reporterUid = "alice", overrides = {}) => ({
    targetType: "idea",
    ideaId: "idea-1",
    targetId: "idea-1",
    reason: "spam",
    reporterUid,
    status: "pending",
    createdAt: serverTimestamp(),
    ...overrides,
  });

  it("consente a un utente autenticato di segnalare un contenuto una sola volta", async () => {
    await seedIdea("idea-1");
    const db = testEnv.authenticatedContext("alice").firestore();
    const report = doc(db, "reports", "alice_idea_idea-1_idea-1");
    await assertSucceeds(setDoc(report, reportData()));
    await assertFails(setDoc(report, reportData()));
  });

  it("nega segnalazioni anonime e tentativi di impersonare un altro utente", async () => {
    const anonymousDb = testEnv.unauthenticatedContext().firestore();
    await assertFails(setDoc(
      doc(anonymousDb, "reports", "anon_idea_idea-1_idea-1"),
      reportData("anonymous"),
    ));
    const aliceDb = testEnv.authenticatedContext("alice").firestore();
    await assertFails(setDoc(
      doc(aliceDb, "reports", "alice_idea_idea-1_idea-1"),
      reportData("bob"),
    ));
  });

  it("impedisce ai client di leggere, modificare o cancellare le segnalazioni", async () => {
    await seedIdea("idea-1");
    const aliceDb = testEnv.authenticatedContext("alice").firestore();
    const report = doc(aliceDb, "reports", "alice_idea_idea-1_idea-1");
    await assertSucceeds(setDoc(report, reportData()));
    await assertFails(getDoc(report));
    await assertFails(updateDoc(report, { status: "reviewed" }));
    await assertFails(deleteDoc(report));
  });

  it("accetta segnalazioni soltanto per contenuti esistenti", async () => {
    await seedIdea("idea-1");
    await seedComment("idea-1", "comment-1", "bob");
    const db = testEnv.authenticatedContext("alice").firestore();

    await assertSucceeds(setDoc(
      doc(db, "reports", "alice_idea_idea-1_idea-1"),
      reportData(),
    ));
    await assertSucceeds(setDoc(
      doc(db, "reports", "alice_comment_idea-1_comment-1"),
      reportData("alice", {
        targetType: "comment",
        targetId: "comment-1",
      }),
    ));
    await assertFails(setDoc(
      doc(db, "reports", "alice_idea_missing_missing"),
      reportData("alice", {
        ideaId: "missing",
        targetId: "missing",
      }),
    ));
    await assertFails(setDoc(
      doc(db, "reports", "alice_comment_idea-1_missing"),
      reportData("alice", {
        targetType: "comment",
        targetId: "missing",
      }),
    ));
  });

  it("consente la lettura delle segnalazioni soltanto ai moderatori con custom claim", async () => {
    await seedIdea("idea-1");
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await setDoc(doc(context.firestore(), "reports", "alice_idea_idea-1_idea-1"), {
        targetType: "idea", ideaId: "idea-1", targetId: "idea-1",
        reason: "spam", reporterUid: "alice", status: "pending",
        createdAt: serverTimestamp(),
      });
    });
    const ordinaryDb = testEnv.authenticatedContext("bob").firestore();
    const moderatorDb = testEnv.authenticatedContext("mod", { moderator: true }).firestore();
    await assertFails(getDoc(doc(ordinaryDb, "reports", "alice_idea_idea-1_idea-1")));
    await assertSucceeds(getDoc(doc(moderatorDb, "reports", "alice_idea_idea-1_idea-1")));
  });

  it("consente ai moderatori di aggiornare soltanto stato e metadati di revisione", async () => {
    await seedIdea("idea-1");
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await setDoc(doc(context.firestore(), "reports", "alice_idea_idea-1_idea-1"), {
        targetType: "idea", ideaId: "idea-1", targetId: "idea-1",
        reason: "spam", reporterUid: "alice", status: "pending",
        createdAt: serverTimestamp(),
      });
    });
    const moderatorDb = testEnv.authenticatedContext("mod", { moderator: true }).firestore();
    const report = doc(moderatorDb, "reports", "alice_idea_idea-1_idea-1");
    await assertFails(updateDoc(report, { reason: "other" }));
    await assertFails(updateDoc(report, {
      status: "pending", reviewedBy: "mod", reviewedAt: serverTimestamp(),
    }));
    await assertSucceeds(updateDoc(report, {
      status: "reviewed", reviewedBy: "mod", reviewedAt: serverTimestamp(),
    }));
    await assertFails(updateDoc(report, {
      status: "dismissed", reviewedBy: "mod", reviewedAt: serverTimestamp(),
    }));
  });

  it("nega agli utenti normali qualsiasi modifica delle segnalazioni", async () => {
    await seedIdea("idea-1");
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await setDoc(doc(context.firestore(), "reports", "alice_idea_idea-1_idea-1"), {
        targetType: "idea", ideaId: "idea-1", targetId: "idea-1",
        reason: "spam", reporterUid: "alice", status: "pending",
        createdAt: serverTimestamp(),
      });
    });
    const ordinaryDb = testEnv.authenticatedContext("bob").firestore();
    await assertFails(updateDoc(doc(ordinaryDb, "reports", "alice_idea_idea-1_idea-1"), {
      status: "reviewed", reviewedBy: "bob", reviewedAt: serverTimestamp(),
    }));
  });

  it("rifiuta motivazioni e stati non previsti", async () => {
    const db = testEnv.authenticatedContext("alice").firestore();
    await assertFails(setDoc(
      doc(db, "reports", "alice_idea_idea-1_idea-1"),
      reportData("alice", { reason: "custom text" }),
    ));
    await assertFails(setDoc(
      doc(db, "reports", "alice_idea_idea-1_idea-1"),
      reportData("alice", { status: "approved" }),
    ));
  });
});

describe("contatori AI", () => {
  it("consente a un utente di creare e leggere i propri progetti", async () => {
    const db = testEnv.authenticatedContext("alice").firestore();
    const project = doc(db, "users", "alice", "projects", "project-1");
    await assertSucceeds(setDoc(project, {
      title: "Organizzare lo studio",
      problem: "Gli studenti faticano a organizzare materiali e scadenze.",
      audience: "studenti",
      analysis: {
        problem: "Organizzazione frammentata", audience: "Studenti",
        solution: "Uno spazio unico per materiali e scadenze",
        mvp: ["Calendario"], nextSteps: ["Intervistare studenti"],
        risks: ["Verificare la domanda"],
      },
      createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
    }));
    await assertSucceeds(getDoc(project));
  });

  it("impedisce a un altro utente di leggere, creare o cancellare progetti altrui", async () => {
    const bobDb = testEnv.authenticatedContext("bob").firestore();
    const aliceDb = testEnv.authenticatedContext("alice").firestore();
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await setDoc(doc(context.firestore(), "users", "alice", "projects", "project-1"), {
        title: "Progetto privato",
        problem: "Una descrizione privata sufficientemente lunga.",
        audience: "studenti",
        analysis: {
          problem: "Problema", audience: "Studenti", solution: "Soluzione",
          mvp: [], nextSteps: [], risks: [],
        },
        createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
      });
    });
    await assertFails(getDoc(doc(bobDb, "users", "alice", "projects", "project-1")));
    await assertFails(deleteDoc(doc(bobDb, "users", "alice", "projects", "project-1")));
    await assertSucceeds(deleteDoc(doc(aliceDb, "users", "alice", "projects", "project-1")));
  });

  it("nega lettura e scrittura client su aiUsage anche per utenti autenticati", async () => {
    const db = testEnv.authenticatedContext("alice").firestore();
    const usage = doc(db, "aiUsage", "alice");
    await assertFails(getDoc(usage));
    await assertFails(setDoc(usage, { count: 1 }));
  });
});
