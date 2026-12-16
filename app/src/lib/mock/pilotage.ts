import type { JournalEntry, StudioDecision, StudioProject } from "@/lib/pilotage";

/** Demo snapshot of fedelo.studio.pilotage (projets.json, 16.12.2026).
 *  Only used when NEXT_PUBLIC_DATA_MODE=mock. Live mode reads Supabase,
 *  filled by collect.mjs. Contact names are left out on purpose. */

const AT = "2026-12-16T15:53:00+01:00";

export const mockStudioProjects: StudioProject[] = [
  { id: "tax-app", name: "Tax App", client: "A-LL Creative Technology", category: "Client", status: "En cours", phase: "Offre v23 du 15.12 (16 slides), version allégée et brouillon de mail prêts, rien envoyé", nextStep: "Envoyer l’offre, puis signature et acompte de 50 %", dueDate: "2026-12-15", asanaProject: "Client · Tax App", collectedAt: AT },
  { id: "avantcha", name: "AVANTCHA", client: "AVANTCHA", category: "Client", status: "En cours", phase: "Phase 2 : PLP, Quick Add, Events et Tea Bars (Figma et démo codée)", nextStep: "Valider les textes des Private Events, les dates et l’icône de dosage", link: "https://avantcha-website.vercel.app/", asanaProject: "Client · AVANTCHA", collectedAt: AT },
  { id: "inthezone", name: "InTheZone", client: "InTheZone", category: "Client", status: "En cours", phase: "Landing en ligne, campagne Instagram et pubs Meta", nextStep: "Analyser les pubs Instagram et Facebook et ajuster", link: "https://inthezone.ch", asanaProject: "Client · InTheZone", collectedAt: AT },
  { id: "ambassade", name: "Ambassade Techno", client: "Ambassade Techno", category: "Client", status: "En cours", phase: "Site en ligne depuis le 9 novembre (FR, EN, DE), vidéos livrées", nextStep: "Ajouter un lien pour rejoindre l’asso sur le site", link: "https://ambassade-techno.com", collectedAt: AT },
  { id: "casadealix", name: "Casa de Alix", client: "Casa de Alix", category: "Client", status: "En cours", phase: "Boutique ouverte en Suisse, campagne de Noël", nextStep: "Programmer posts, stories et pub de Noël", link: "https://casadealix.ch", collectedAt: AT },
  { id: "mypecunia", name: "myPecunia", client: "myPecunia", category: "Client", status: "En cours", phase: "Design system de l’application, bibliothèque Figma publiée le 15.12", nextStep: "À définir", collectedAt: AT },
  { id: "alba-golf", name: "Alba Golf", client: "Alba Golf", category: "Client", status: "En cours", phase: "Fiche marque et bibliothèque Figma publiée le 15.12", nextStep: "À confirmer", collectedAt: AT },
  { id: "a-ll", name: "A-LL · Prism", client: "A-LL Creative Technology", category: "Client", status: "En cours", phase: "Audit des démos fait, deck d’audit à relire", nextStep: "Relire le deck et l’envoyer", collectedAt: AT },
  { id: "site", name: "Site fedelo.studio", client: "Fedelo Studio", category: "Studio", status: "En cours", phase: "Repositionnement, accessibilité, menu mobile", nextStep: "Fusionner les PR en attente et redéployer", link: "https://fedelo.studio", collectedAt: AT },
  { id: "hub", name: "Hub client", client: "Fedelo Studio", category: "Studio", status: "En cours", phase: "En ligne avec InTheZone, page admin des visites", nextStep: "Suivre les visites d’InTheZone", link: "https://hub.fedelo.studio", collectedAt: AT },
  { id: "dictionaryx", name: "Dictionaryx", client: "Fedelo Studio", category: "Produit", status: "En cours", phase: "Jeu du dictionnaire multi-écran", nextStep: "À définir", collectedAt: AT },
  { id: "secretsanta", name: "Secret Santa 2026", client: "Fedelo Studio", category: "Produit", status: "En cours", phase: "Outil de tirage gratuit, versions Feu et Glace", nextStep: "Mettre en ligne la dernière version du hero", collectedAt: AT },
  { id: "circusofsound", name: "Circus of Sound", client: "Circus of Sound", category: "Client", status: "Récurrent", phase: "Identité et communication du festival, édition annuelle", nextStep: "Préparer l’édition 2027 (à confirmer)", collectedAt: AT },
  { id: "social", name: "LinkedIn et contenus", client: "Fedelo Studio", category: "Studio", status: "Récurrent", phase: "Articles et carrousels LinkedIn", nextStep: "Publier le prochain article", collectedAt: AT },
  { id: "jordi-sa", name: "Jordi SA · Site web", client: "Jordi SA", category: "Client", status: "En veille", phase: "Mise en relation le 16.12, refonte du site évoquée", nextStep: "Attendre le contact, relancer la personne qui nous a recommandés le 23.12", dueDate: "2026-12-23", collectedAt: AT },
  { id: "visium", name: "Visium · Devin", client: "Visium", category: "Client", status: "En veille", phase: "Prototype v2 et offre Phase 1", nextStep: "", collectedAt: AT },
  { id: "diag", name: "Diagnostic", client: "Fedelo Studio", category: "Studio", status: "En veille", phase: "Offre de diagnostic", nextStep: "À préciser", collectedAt: AT },
  { id: "youmakeit", name: "youmakeit", client: "Fedelo Studio", category: "Produit", status: "En veille", phase: "Pipeline du site vers Figma", nextStep: "À préciser", collectedAt: AT },
  { id: "solopilot", name: "Pilote", client: "Fedelo Studio", category: "Produit", status: "En cours", phase: "Solo Pilot, cockpit et Fedelo Outils réunis", nextStep: "Relire la PR du rhabillage", collectedAt: AT },
  { id: "brightrise", name: "Brightrise Foundation", client: "Brightrise", category: "Client", status: "Livré", phase: "Site Framer : maquettes, illustrations, charte éditoriale", nextStep: "", collectedAt: AT },
  { id: "daero", name: "DAERO", client: "DAERO", category: "Client", status: "Livré", phase: "Audit UX de la web app, logo, icône", nextStep: "", collectedAt: AT },
  { id: "follett", name: "Follett", client: "Follett", category: "Client", status: "Livré", phase: "Design system Shopify", nextStep: "", collectedAt: AT },
  { id: "nearpay", name: "Nearpay", client: "Nearpay", category: "Client", status: "Livré", phase: "Landing page de la plateforme", nextStep: "", collectedAt: AT },
  { id: "pianeuch", name: "Pianeuch · Confuoco", client: "Confuoco", category: "Client", status: "Livré", phase: "Affiches des soirées de janvier et mars", nextStep: "", collectedAt: AT },
];

export const mockStudioDecisions: StudioDecision[] = [
  { id: "d-tax-app", projectId: "tax-app", title: "Envoyer l’offre Tax App", detail: "v23, 16 slides · échéance 15.12", dueDate: "2026-12-15" },
  { id: "d-avantcha", projectId: "avantcha", title: "Valider les textes des Private Events", detail: "AVANTCHA · phase 2, dates et icône de dosage" },
  { id: "d-jordi", projectId: "jordi-sa", title: "Relancer pour Jordi SA", detail: "Si aucun contact d’ici le 23.12", dueDate: "2026-12-23" },
];

export const mockJournal: JournalEntry[] = [
  { id: "j-itz-4", projectId: "inthezone", date: "2026-11-04", text: "Questionnaire : genre facultatif et « Non-binaire » ; vidéo signature pour les réseaux" },
  { id: "j-itz-3", projectId: "inthezone", date: "2026-11-03", text: "E-mail du code finalisé avec lien de confirmation, stories préparées" },
  { id: "j-itz-2", projectId: "inthezone", date: "2026-10-30", text: "Médias du lieu, du casting et des objets ajoutés au projet" },
  { id: "j-itz-1", projectId: "inthezone", date: "2026-10-29", text: "Landing v41 avec les retours du 29.10 ; la v40 reste en ligne" },
  { id: "j-tax-1", projectId: "tax-app", date: "2026-12-15", text: "Offre v23 (16 slides), version allégée et brouillon de mail prêts" },
];
