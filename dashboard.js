// ===================================================================
// NEXORIA ONE — Tableau de bord
// ===================================================================

(async () => {
  if (!supabaseClient) return;

  const { data: { session } } = await supabaseClient.auth.getSession();
  if (!session) {
    window.location.href = "../auth/index.html";
    return;
  }

  const { data: profile } = await supabaseClient
    .from("nexoria_profiles")
    .select("full_name, discovery_completed")
    .eq("id", session.user.id)
    .single();

  const name = profile?.full_name || session.user.email.split("@")[0];
  document.getElementById("user-name").textContent = name;
  document.getElementById("avatar-initials").textContent = name.slice(0, 2).toUpperCase();
  document.getElementById("greeting-title").textContent = `Bienvenue, ${name}.`;

  // Si Discovery déjà complété, on adapte la prochaine action affichée
  if (profile?.discovery_completed) {
    const card = document.getElementById("next-action-card");
    card.querySelector(".eyebrow").textContent = "Continue sur ta lancée";
    card.querySelector("h2").textContent = "Explore les recommandations issues de ton profil";
    card.querySelector("p").textContent = "Ton profil Discovery est prêt. Les prochains modules à connecter apparaîtront ici.";
  }
})();

document.getElementById("logout-btn").addEventListener("click", async () => {
  await supabaseClient.auth.signOut();
  window.location.href = "../auth/index.html";
});
