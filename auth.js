// ===================================================================
// NEXORIA ONE — Authentification
// ===================================================================

document.querySelectorAll(".tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
    document.querySelectorAll("form").forEach(f => f.classList.remove("active"));
    tab.classList.add("active");
    document.getElementById(`${tab.dataset.tab}-form`).classList.add("active");
  });
});

function setStatus(elId, message, ok) {
  const el = document.getElementById(elId);
  el.textContent = message;
  el.className = "status-msg " + (ok ? "ok" : "err");
}

// Redirige déjà connecté vers le tableau de bord
(async () => {
  if (!supabaseClient) return;
  const { data: { session } } = await supabaseClient.auth.getSession();
  if (session) window.location.href = "../dashboard/index.html";
})();

// ---------- Connexion ----------
document.getElementById("login-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("login-email").value.trim();
  const password = document.getElementById("login-password").value;

  setStatus("login-status", "Connexion en cours…", true);
  const { error } = await supabaseClient.auth.signInWithPassword({ email, password });

  if (error) {
    setStatus("login-status", "E-mail ou mot de passe incorrect.", false);
    return;
  }
  window.location.href = "../dashboard/index.html";
});

// ---------- Inscription ----------
document.getElementById("signup-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const fullName = document.getElementById("signup-name").value.trim();
  const email = document.getElementById("signup-email").value.trim();
  const password = document.getElementById("signup-password").value;
  const consentAI = document.getElementById("consent-ai").checked;

  setStatus("signup-status", "Création du compte…", true);

  const { data, error } = await supabaseClient.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName } },
  });

  if (error) {
    setStatus("signup-status", "Impossible de créer le compte : " + error.message, false);
    return;
  }

  // Enregistrer les consentements (traçabilité — voir section 10 du PRD)
  const userId = data.user?.id;
  if (userId) {
    await supabaseClient.from("consents").insert([
      { user_id: userId, consent_type: "terms", granted: true },
      { user_id: userId, consent_type: "ai_memory", granted: consentAI },
    ]);
  }

  setStatus("signup-status", "Compte créé ! Vérifie ta boîte e-mail pour confirmer ton adresse.", true);
});
