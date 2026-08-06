// ===================================================================
// NEXORIA ONE — Parcours Discovery
// Une question à la fois. Sauvegarde immédiate. Reprise exacte.
// ===================================================================

const STEPS = ["accueil", "origines", "passions", "talents", "personnalite", "opportunites", "revelation"];

const STEP_CONTENT = {
  accueil: {
    eyebrow: "Bienvenue",
    title: "Prêt·e à explorer ce qui te ressemble ?",
    sub: "Ce parcours dure environ 12 minutes. Tu peux le reprendre à tout moment exactement là où tu l'as laissé. Tes réponses restent privées.",
    type: "start",
  },
  origines: {
    eyebrow: "Monde 1 · Origines",
    title: "Quel moment a le plus marqué ton parcours jusqu'ici ?",
    sub: "Choisis ce qui résonne le plus, ou passe si rien ne te parle.",
    type: "choice",
    key: "origine_moment_marquant",
    options: [
      "Une réussite dont je suis fier·ère",
      "Un échec qui m'a appris quelque chose d'essentiel",
      "Une rencontre qui a changé ma direction",
      "Un déclic personnel, sans événement précis",
    ],
  },
  passions: {
    eyebrow: "Monde 2 · Passions",
    title: "Dans quelle activité perds-tu la notion du temps ?",
    sub: "Pense à un moment récent où tu étais pleinement absorbé·e.",
    type: "choice",
    key: "passion_flow_activite",
    options: [
      "Créer ou fabriquer quelque chose de mes mains",
      "Résoudre un problème complexe",
      "Aider ou accompagner quelqu'un",
      "Organiser, structurer, planifier",
    ],
  },
  talents: {
    eyebrow: "Monde 3 · Talents",
    title: "Qu'est-ce que les autres te demandent souvent de l'aide ?",
    sub: "Ce qui te semble naturel est souvent ta vraie force.",
    type: "choice",
    key: "talent_sollicitation",
    options: [
      "Trouver des solutions pratiques",
      "Expliquer ou transmettre",
      "Prendre des décisions rapidement",
      "Écouter et rassurer",
    ],
  },
  personnalite: {
    eyebrow: "Monde 4 · Personnalité",
    title: "Face à une décision importante, tu préfères…",
    sub: "Il n'y a pas de bonne réponse — seulement ta manière de faire.",
    type: "choice",
    key: "personnalite_decision",
    options: [
      "Réfléchir seul·e avant d'en parler",
      "Échanger avec d'autres pour affiner ma pensée",
      "Trancher vite puis ajuster en avançant",
      "Rassembler un maximum d'informations avant d'agir",
    ],
  },
  opportunites: {
    eyebrow: "Monde 5 · Opportunités & impact",
    title: "Quel type de contribution te donnerait le plus de sens ?",
    sub: "Sélectionne la piste la plus proche de ce que tu recherches en ce moment.",
    type: "choice",
    key: "opportunite_impact",
    options: [
      "Construire un projet ou une activité à moi",
      "Développer une expertise reconnue",
      "Accompagner et faire grandir les autres",
      "Je ne sais pas encore — j'ai besoin d'explorer",
    ],
  },
  revelation: {
    eyebrow: "Restitution",
    title: "Voici une première lecture de ton profil",
    sub: "",
    type: "restitution",
  },
};

let session = null;
let userId = null;

const stageCard = document.getElementById("stage-card");
const progressFill = document.getElementById("progress-fill");
const progressLabel = document.getElementById("progress-label");

function updateProgress(stepKey) {
  const idx = STEPS.indexOf(stepKey);
  progressFill.style.width = `${Math.round(((idx) / (STEPS.length - 1)) * 100)}%`;
  progressLabel.textContent = `Étape ${idx + 1}/${STEPS.length}`;
}

function flashSaved() {
  let el = document.getElementById("save-indicator");
  if (!el) {
    el = document.createElement("div");
    el.id = "save-indicator";
    stageCard.appendChild(el);
  }
  el.textContent = "✓ Réponse enregistrée";
  setTimeout(() => { if (el) el.textContent = ""; }, 1500);
}

async function goToStep(stepKey) {
  updateProgress(stepKey);
  await supabaseClient
    .from("discovery_sessions")
    .update({ current_step: stepKey })
    .eq("id", session.id);
  render(stepKey);
}

function render(stepKey) {
  const content = STEP_CONTENT[stepKey];
  stageCard.innerHTML = "";

  const eyebrow = document.createElement("div");
  eyebrow.className = "eyebrow stage-eyebrow";
  eyebrow.textContent = content.eyebrow;
  stageCard.appendChild(eyebrow);

  const title = document.createElement("h1");
  title.textContent = content.title;
  stageCard.appendChild(title);

  if (content.sub) {
    const sub = document.createElement("p");
    sub.className = "stage-sub";
    sub.textContent = content.sub;
    stageCard.appendChild(sub);
  }

  if (content.type === "start") {
    const btn = document.createElement("button");
    btn.className = "btn btn-primary";
    btn.textContent = "Commencer le parcours →";
    btn.onclick = () => goToStep("origines");
    stageCard.appendChild(btn);
  }

  if (content.type === "choice") {
    const list = document.createElement("div");
    list.className = "option-list";
    content.options.forEach(opt => {
      const b = document.createElement("button");
      b.className = "option-btn";
      b.textContent = opt;
      b.onclick = async () => {
        list.querySelectorAll(".option-btn").forEach(x => x.classList.remove("selected"));
        b.classList.add("selected");
        await saveAnswer(stepKey, content.key, opt);
        flashSaved();
        setTimeout(() => advance(stepKey), 500);
      };
      list.appendChild(b);
    });
    stageCard.appendChild(list);

    const actions = document.createElement("div");
    actions.className = "stage-actions";
    const skip = document.createElement("button");
    skip.className = "skip-btn";
    skip.textContent = "Passer cette question";
    skip.onclick = () => advance(stepKey);
    actions.appendChild(skip);
    stageCard.appendChild(actions);
  }

  if (content.type === "restitution") {
    const box = document.createElement("div");
    box.className = "restitution-box";
    box.innerHTML = `
      Ceci est une première hypothèse fondée sur tes réponses — pas une vérité définitive.
      Tu pourras la corriger à tout moment depuis ton profil.<br><br>
      <strong>Pistes à explorer :</strong> ton parcours suggère une appétence pour l'action concrète
      et l'accompagnement des autres. Le module Business ou Academy peut être un bon prochain pas.
    `;
    stageCard.appendChild(box);

    const btn = document.createElement("button");
    btn.className = "btn btn-primary";
    btn.textContent = "Voir mon tableau de bord →";
    btn.onclick = completeDiscovery;
    stageCard.appendChild(btn);
  }
}

async function saveAnswer(step, questionKey, value) {
  await supabaseClient.from("discovery_answers").insert({
    session_id: session.id,
    user_id: userId,
    step,
    question_key: questionKey,
    answer_value: value,
  });
}

function advance(currentStep) {
  const idx = STEPS.indexOf(currentStep);
  const next = STEPS[idx + 1];
  goToStep(next);
}

async function completeDiscovery() {
  await supabaseClient
    .from("discovery_sessions")
    .update({ status: "completed", completed_at: new Date().toISOString() })
    .eq("id", session.id);

  await supabaseClient
    .from("nexoria_profiles")
    .update({ discovery_completed: true })
    .eq("id", userId);

  window.location.href = "../dashboard/index.html";
}

// ---------- Initialisation : reprise exacte de la session ----------
(async () => {
  if (!supabaseClient) return;

  const { data: { session: authSession } } = await supabaseClient.auth.getSession();
  if (!authSession) {
    window.location.href = "../auth/index.html";
    return;
  }
  userId = authSession.user.id;

  const { data: existing } = await supabaseClient
    .from("discovery_sessions")
    .select("*")
    .eq("user_id", userId)
    .eq("status", "in_progress")
    .order("started_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (existing) {
    session = existing;
  } else {
    const { data: created } = await supabaseClient
      .from("discovery_sessions")
      .insert({ user_id: userId, current_step: "accueil" })
      .select()
      .single();
    session = created;
  }

  render(session.current_step);
  updateProgress(session.current_step);
})();
