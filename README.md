# NEXORIA ONE — Fondations de l'application

Ce dossier contient les **fondations réelles** de l'application (pas une maquette) :
- Inscription / connexion sécurisée
- Tableau de bord
- Parcours Discovery fonctionnel (7 étapes, sauvegarde automatique, reprise exacte)

Tout est **gratuit** : GitHub (hébergement du code), Netlify (hébergement du site), Supabase (comptes + base de données).

---

## Étape 1 — Créer le projet Supabase (5 minutes)

1. Va sur **https://supabase.com** et crée un compte gratuit (avec GitHub ou e-mail).
2. Clique sur **New project**.
3. Choisis un nom (ex. `nexoria-one`), un mot de passe de base de données (note-le quelque part), et une région proche (ex. Europe – Frankfurt).
4. Attends 1 à 2 minutes que le projet soit prêt.

## Étape 2 — Créer les tables de données

1. Dans le menu de gauche, clique sur **SQL Editor**.
2. Clique sur **New query**.
3. Ouvre le fichier `sql/schema.sql` de ce dossier, copie tout son contenu, colle-le dans l'éditeur.
4. Clique sur **Run**. Tu dois voir "Success. No rows returned."

## Étape 3 — Récupérer tes clés de connexion

1. Dans le menu de gauche, clique sur **Project Settings** (icône engrenage) → **API**.
2. Copie la valeur de **Project URL**.
3. Copie la valeur de **anon public** (sous "Project API keys").

## Étape 4 — Connecter l'application à Supabase

1. Ouvre le fichier `shared/supabase-config.js`.
2. Remplace `REMPLACE_PAR_TON_PROJECT_URL` par ton Project URL.
3. Remplace `REMPLACE_PAR_TA_ANON_KEY` par ta clé anon public.
4. Enregistre le fichier.

## Étape 5 — Activer la confirmation par e-mail (recommandé)

Par défaut Supabase envoie un e-mail de confirmation à l'inscription. Pour tester rapidement sans configurer l'envoi d'e-mails :
1. Va dans **Authentication** → **Providers** → **Email**.
2. Désactive temporairement **Confirm email** pendant tes tests, puis réactive-la avant l'ouverture au public.

## Étape 6 — Publier sur GitHub + Netlify (ta méthode habituelle)

1. Crée un nouveau dépôt GitHub (ou ajoute ces dossiers à ton dépôt `nexoria-one` existant), en gardant cette structure :
   ```
   /auth
   /dashboard
   /discovery
   /shared
   /sql        (garde ce dossier hors du site public si possible, il ne contient que la référence SQL)
   index.html  (ta landing page v3 existante)
   ```
2. Pousse le code sur GitHub.
3. Sur Netlify, connecte ce dépôt (ou republie si le site est déjà lié).
4. Une fois en ligne, teste le parcours complet :
   `tonsite.netlify.app/auth/` → créer un compte → tableau de bord → Discovery.

---

## Ce qui est fonctionnel dès maintenant

- Création de compte avec consentements tracés (conforme à la section 10 du cahier des charges)
- Connexion / déconnexion sécurisées
- Tableau de bord avec prochaine action recommandée
- Parcours Discovery : 6 questions réparties sur 5 étapes + restitution, sauvegarde immédiate à chaque réponse, reprise exacte si l'utilisateur quitte en cours de route

## Ce qui reste à construire (dans l'ordre recommandé par le cahier des charges)

1. Enrichir Discovery (questions supplémentaires, rapport complet téléchargeable, correction du profil)
2. Business léger (canevas de projet + jalons)
3. NOVA léger (check-in + rituel + journal privé)
4. Academy pilote (catalogue de 2 à 4 parcours)
5. Communauté (profil opt-in + signalement + modération)

Chaque brique se construit exactement comme celle-ci : on en discute, je code, tu publies.

## Sécurité déjà en place

- Chaque utilisateur ne peut voir **que ses propres données** (Row Level Security activée sur toutes les tables).
- Mots de passe jamais stockés en clair (gérés entièrement par Supabase).
- Toutes les connexions sont chiffrées (HTTPS via Netlify + Supabase).
