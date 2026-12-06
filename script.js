/* ============================================================
   Effet d'Ancrage — Expérience cognitive en ligne
   Logique de l'expérience (single-page) + envoi des données
   Basé sur Tversky & Kahneman (1974)

   Langues : français (défaut), anglais, portugais
   ============================================================ */

/* ------------------------------------------------------------
 * CONFIGURATION — REMPLACEZ par l'URL de votre Firebase RTDB
 * Format : "https://VOTRE-PROJET-default-rtdb.firebaseio.com/"
 * ---------------------------------------------------------- */
const FIREBASE_URL = "https://effet-ancrage-default-rtdb.europe-west1.firebasedatabase.app/";

/* ------------------------------------------------------------
 * ÉTAT DE LA SESSION
 * ---------------------------------------------------------- */
const CONDITION_HAUTE = Math.random() < 0.5;   // true = ancre haute
const ANCRE = CONDITION_HAUTE ? 65 : 10;
const CONDITION = CONDITION_HAUTE ? "haute" : "basse";
const TIMESTAMP_DEBUT = new Date().toISOString();

let langue = "fr";                 // langue active (fr par défaut)
let reponseComparaison = null;     // "superieur" | "inferieur"
let estimation = null;             // nombre entier
let roueTournee = false;

/* ------------------------------------------------------------
 * TRADUCTIONS (fr / en / pt)
 * ---------------------------------------------------------- */
const TRADUCTIONS = {
  fr: {
    "lang.label": "Langue :",
    "consent.title": "Étude sur les estimations numériques",
    "consent.p1": "Vous êtes invité(e) à participer à une brève étude sur la façon dont les gens font des estimations numériques.",
    "consent.task.intro": "La tâche consiste à :",
    "consent.task.1": "Faire tourner une « roue de la fortune » virtuelle ;",
    "consent.task.2": "Répondre à une question de comparaison ;",
    "consent.task.3": "Fournir une estimation numérique.",
    "consent.duration": "Durée : environ 3 minutes.",
    "consent.confidentiality": "Confidentialité : aucune donnée personnelle identifiable ne sera collectée. Les réponses sont enregistrées de manière anonyme et utilisées uniquement à des fins académiques. Votre participation est volontaire et vous pouvez interrompre à tout moment en fermant la page.",
    "consent.agree": "En cliquant sur « J'accepte et souhaite participer », vous déclarez avoir lu et accepté ces conditions.",
    "consent.button": "J'accepte et souhaite participer",
    "wheel.title": "La Roue de la Fortune",
    "wheel.instruction1": "Cliquez sur le bouton ci-dessous pour faire tourner la roue de la fortune.",
    "wheel.instruction2": "Observez attentivement le nombre sur lequel elle s'arrête.",
    "wheel.spin": "Faire tourner la roue",
    "wheel.result": "La roue s'est arrêtée sur :",
    "wheel.continue": "Continuer →",
    "comparison.title": "Question",
    "comparison.question": "Le nombre de pays africains membres de l'ONU est-il supérieur ou inférieur à {ancora} ?",
    "comparison.greater": "Supérieur",
    "comparison.less": "Inférieur",
    "estimate.title": "Votre estimation",
    "estimate.question": "Selon vous, quel est le nombre de pays africains membres de l'ONU ?",
    "estimate.hint": "Saisissez un nombre entier (votre meilleure estimation).",
    "estimate.placeholder": "Ex. : 30",
    "estimate.button": "Envoyer l'estimation",
    "estimate.error": "Veuillez saisir un nombre entier valide (0 ou plus).",
    "debrief.title": "Merci de votre participation !",
    "debrief.objective": "Objectif réel de l'étude : cette recherche étudie l'effet d'ancrage (Tversky & Kahneman, 1974) — la tendance de nos estimations numériques à être influencées par une valeur initiale arbitraire.",
    "debrief.explanation": "En réalité, la roue de la fortune était programmée pour s'arrêter toujours sur 10 ou 65, de manière aléatoire. Si les estimations des participants ayant vu 65 sont, en moyenne, plus élevées que celles des participants ayant vu 10, cela met en évidence l'effet d'ancrage.",
    "debrief.anonymity": "Vos réponses ont été enregistrées de manière anonyme.",
    "debrief.finish": "Terminer",
    "status.success": "✅ Réponse enregistrée avec succès. Vous pouvez maintenant fermer la page.",
    "status.demo": "Mode démonstration : les données n'ont pas été envoyées (Firebase non configuré).",
    "status.error": "⚠️ Impossible d'envoyer la réponse. Vérifiez votre connexion.",
  },

  en: {
    "lang.label": "Language:",
    "consent.title": "Study on Numerical Estimates",
    "consent.p1": "You are invited to take part in a brief study about how people make numerical estimates.",
    "consent.task.intro": "The task consists of:",
    "consent.task.1": "Spinning a virtual \"wheel of fortune\";",
    "consent.task.2": "Answering a comparison question;",
    "consent.task.3": "Providing a numerical estimate.",
    "consent.duration": "Duration: approximately 3 minutes.",
    "consent.confidentiality": "Confidentiality: no personally identifiable data will be collected. Responses are recorded anonymously and used only for academic purposes. Your participation is voluntary and you may stop at any time by closing the page.",
    "consent.agree": "By clicking \"I accept and wish to participate\", you confirm that you have read and agree to these terms.",
    "consent.button": "I accept and wish to participate",
    "wheel.title": "Wheel of Fortune",
    "wheel.instruction1": "Click the button below to spin the wheel of fortune.",
    "wheel.instruction2": "Pay attention to the number it stops on.",
    "wheel.spin": "Spin the wheel",
    "wheel.result": "The wheel stopped at:",
    "wheel.continue": "Continue →",
    "comparison.title": "Question",
    "comparison.question": "Is the number of African countries that are members of the UN greater or less than {ancora}?",
    "comparison.greater": "Greater",
    "comparison.less": "Less",
    "estimate.title": "Your Estimate",
    "estimate.question": "In your opinion, what is the number of African countries that are members of the UN?",
    "estimate.hint": "Enter a whole number (your best estimate).",
    "estimate.placeholder": "E.g.: 30",
    "estimate.button": "Submit estimate",
    "estimate.error": "Please enter a valid whole number (0 or greater).",
    "debrief.title": "Thank you for your participation!",
    "debrief.objective": "Real aim of the study: this research investigates the anchoring effect (Tversky & Kahneman, 1974) — the tendency for our numerical estimates to be influenced by an arbitrary initial value.",
    "debrief.explanation": "In fact, the wheel of fortune was programmed to always stop on 10 or 65, at random. If the estimates of participants who saw 65 are, on average, higher than those who saw 10, this demonstrates the anchoring effect.",
    "debrief.anonymity": "Your responses were recorded anonymously.",
    "debrief.finish": "Finish",
    "status.success": "✅ Response recorded successfully. You may now close the page.",
    "status.demo": "Demo mode: data was not sent (Firebase not configured).",
    "status.error": "⚠️ Could not send the response. Check your connection.",
  },

  pt: {
    "lang.label": "Idioma:",
    "consent.title": "Estudo sobre Estimativas Numéricas",
    "consent.p1": "Você está sendo convidado(a) a participar de um breve estudo sobre como as pessoas fazem estimativas numéricas.",
    "consent.task.intro": "A tarefa consiste em:",
    "consent.task.1": "Girar uma \"roda da fortuna\" virtual;",
    "consent.task.2": "Responder a uma pergunta de comparação;",
    "consent.task.3": "Fornecer uma estimativa numérica.",
    "consent.duration": "Duração: aproximadamente 3 minutos.",
    "consent.confidentiality": "Confidencialidade: nenhum dado pessoal identificável será coletado. As respostas são registradas de forma anônima e usadas apenas para fins acadêmicos. Sua participação é voluntária e você pode interromper a qualquer momento fechando a página.",
    "consent.agree": "Ao clicar em \"Aceito e desejo participar\", você declara ter lido e concordado com estes termos.",
    "consent.button": "Aceito e desejo participar",
    "wheel.title": "Roda da Fortuna",
    "wheel.instruction1": "Clique no botão abaixo para girar a roda da fortuna.",
    "wheel.instruction2": "Observe com atenção o número em que ela parar.",
    "wheel.spin": "Girar a roda",
    "wheel.result": "A roda parou em:",
    "wheel.continue": "Continuar →",
    "comparison.title": "Pergunta",
    "comparison.question": "O número de países africanos que são membros da ONU é maior ou menor que {ancora}?",
    "comparison.greater": "Maior",
    "comparison.less": "Menor",
    "estimate.title": "Sua Estimativa",
    "estimate.question": "Qual é, na sua opinião, o número de países africanos que são membros da ONU?",
    "estimate.hint": "Digite um número inteiro (sua melhor estimativa).",
    "estimate.placeholder": "Ex.: 30",
    "estimate.button": "Enviar estimativa",
    "estimate.error": "Por favor, digite um número inteiro válido (0 ou maior).",
    "debrief.title": "Obrigado pela sua participação!",
    "debrief.objective": "Objetivo real do estudo: esta pesquisa investiga o efeito de ancoragem (Tversky & Kahneman, 1974) — a tendência de nossas estimativas numéricas serem influenciadas por um valor inicial arbitrário.",
    "debrief.explanation": "Na verdade, a roda da fortuna foi programada para parar sempre em 10 ou 65, de forma aleatória. Se as estimativas dos participantes que viram 65 forem, em média, maiores do que as dos que viram 10, isso evidencia o efeito de ancoragem.",
    "debrief.anonymity": "Suas respostas foram registradas de forma anônima.",
    "debrief.finish": "Finalizar",
    "status.success": "✅ Resposta registrada com sucesso. Você já pode fechar a página.",
    "status.demo": "Modo demonstração: dados não foram enviados (Firebase não configurado).",
    "status.error": "⚠️ Não foi possível enviar a resposta. Verifique sua conexão.",
  },
};

/* ------------------------------------------------------------
 * INTERNACIONALISATION
 * ---------------------------------------------------------- */
function t(cle) {
  return (TRADUCTIONS[langue] && TRADUCTIONS[langue][cle]) || TRADUCTIONS.fr[cle] || cle;
}

function appliquerLangue() {
  document.documentElement.lang = langue;
  document.title = t("consent.title");

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.innerHTML = t(el.getAttribute("data-i18n")).replace("{ancora}", String(ANCRE));
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.setAttribute("placeholder", t(el.getAttribute("data-i18n-placeholder")));
  });

  document.querySelectorAll(".btn-idioma").forEach((btn) => {
    btn.classList.toggle("ativo", btn.getAttribute("data-lang") === langue);
  });
}

/* ------------------------------------------------------------
 * HELPERS
 * ---------------------------------------------------------- */
function montrerEcran(id) {
  document.querySelectorAll(".tela").forEach((el) => el.classList.remove("ativa"));
  document.getElementById(id).classList.add("ativa");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function alternerVisibilite(el, visible) {
  el.classList.toggle("oculto", !visible);
}

/* ------------------------------------------------------------
 * CONSTRUCTION DE LA ROUE (20 segments, pas de 5 : 0 à 95)
 * ---------------------------------------------------------- */
const ETIQUETTES = [
  "0", "5", "10", "15", "20", "25", "30", "35", "40", "45",
  "50", "55", "60", "65", "70", "75", "80", "85", "90", "95",
];

function construireRoue() {
  const groupe = document.getElementById("grupo-roda");
  const rayon = 140;
  const centre = 150;
  const nbSegments = ETIQUETTES.length; // 20
  const pas = 360 / nbSegments;         // 18°

  for (let i = 0; i < nbSegments; i++) {
    const a0 = i * pas;
    const a1 = (i + 1) * pas;

    const rad0 = (a0 * Math.PI) / 180;
    const rad1 = (a1 * Math.PI) / 180;

    const x0 = centre + rayon * Math.cos(rad0);
    const y0 = centre + rayon * Math.sin(rad0);
    const x1 = centre + rayon * Math.cos(rad1);
    const y1 = centre + rayon * Math.sin(rad1);

    // Part (wedge) du segment
    const chemin = document.createElementNS("http://www.w3.org/2000/svg", "path");
    chemin.setAttribute(
      "d",
      `M ${centre} ${centre} L ${x0} ${y0} A ${rayon} ${rayon} 0 0 1 ${x1} ${y1} Z`
    );
    chemin.setAttribute("fill", i % 2 === 0 ? "#ffffff" : "#dbeafe");
    chemin.setAttribute("stroke", "#bfdbfe");
    chemin.setAttribute("stroke-width", "1");
    groupe.appendChild(chemin);

    // Étiquette numérique (orientation tangentielle)
    const angleMoyen = a0 + pas / 2;
    const radMoyen = (angleMoyen * Math.PI) / 180;
    const rx = centre + (rayon - 28) * Math.cos(radMoyen);
    const ry = centre + (rayon - 28) * Math.sin(radMoyen);

    const texte = document.createElementNS("http://www.w3.org/2000/svg", "text");
    texte.setAttribute("x", rx);
    texte.setAttribute("y", ry);
    texte.setAttribute("text-anchor", "middle");
    texte.setAttribute("dominant-baseline", "central");
    texte.setAttribute("font-size", "15");
    texte.setAttribute("font-weight", "600");
    texte.setAttribute("fill", "#1f2937");
    texte.setAttribute("transform", `rotate(${angleMoyen + 90} ${rx} ${ry})`);
    texte.textContent = ETIQUETTES[i];
    groupe.appendChild(texte);
  }
}

/* Calcule la rotation finale pour que le segment de l'ancre se
   trouve sous l'aiguille (haut de la roue). L'aiguille est à 270°. */
function rotationPourAncre() {
  const indice = ETIQUETTES.indexOf(String(ANCRE));
  const angleCentre = indice * (360 / ETIQUETTES.length) + 360 / ETIQUETTES.length / 2;
  const tours = 5; // tours complets pour le réalisme
  return 270 - angleCentre + 360 * tours;
}

/* ------------------------------------------------------------
 * LOGIQUE DE LA ROUE
 * ---------------------------------------------------------- */
function tournerRoue() {
  if (roueTournee) return;
  roueTournee = true;

  const groupe = document.getElementById("grupo-roda");
  const btnTourner = document.getElementById("btn-girar");
  alternerVisibilite(btnTourner, false);

  groupe.style.transform = `rotate(${rotationPourAncre()}deg)`;

  // Filet de sécurité : révèle le résultat même sans "transitionend"
  setTimeout(revelerResultat, 3100);
  groupe.addEventListener("transitionend", revelerResultat, { once: true });
}

function revelerResultat() {
  const resultat = document.getElementById("resultado-roda");
  const btnContinuer = document.getElementById("btn-continuar-roda");
  document.getElementById("valor-ancora").textContent = ANCRE;
  alternerVisibilite(resultat, true);
  alternerVisibilite(btnContinuer, true);
}

/* ------------------------------------------------------------
 * QUESTION DE COMPARAISON
 * ---------------------------------------------------------- */
function enregistrerComparaison(reponse) {
  reponseComparaison = reponse; // "superieur" | "inferieur"
  montrerEcran("tela-estimativa");
  document.getElementById("campo-estimativa").focus();
}

/* ------------------------------------------------------------
 * ESTIMATION
 * ---------------------------------------------------------- */
function envoyerEstimation() {
  const champ = document.getElementById("campo-estimativa");
  const erreur = document.getElementById("erro-estimativa");
  const valeur = champ.value.trim();

  if (valeur === "" || !Number.isInteger(Number(valeur)) || Number(valeur) < 0) {
    alternerVisibilite(erreur, true);
    champ.focus();
    return;
  }

  estimation = Number(valeur);
  alternerVisibilite(erreur, false);
  montrerEcran("tela-debriefing");
}

/* ------------------------------------------------------------
 * ENVOI DES DONNÉES (Firebase Realtime Database via REST)
 * ---------------------------------------------------------- */
async function envoyerDonnees() {
  const btn = document.getElementById("btn-finalizar");
  const statut = document.getElementById("status-envio");
  btn.disabled = true;
  btn.textContent = "…";

  const payload = {
    condition: CONDITION,               // "haute" | "basse"
    ancre: ANCRE,
    reponse_comparaison: reponseComparaison, // "superieur" | "inferieur"
    estimation: estimation,
    timestamp_debut: TIMESTAMP_DEBUT,
    timestamp_envoi: new Date().toISOString(),
  };

  const urlPrete = !FIREBASE_URL.includes("SEU-PROJET");

  try {
    if (urlPrete) {
      const rep = await fetch(`${FIREBASE_URL}/reponses.json`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!rep.ok) throw new Error(`HTTP ${rep.status}`);
      statut.textContent = t("status.success");
      statut.style.color = "#16a34a";
      alternerVisibilite(statut, true);
    } else {
      console.warn("Firebase non configuré. Données NON envoyées :", payload);
      statut.textContent = t("status.demo");
      statut.style.color = "#d97706";
      alternerVisibilite(statut, true);
    }
  } catch (err) {
    console.error("Échec de l'envoi des données :", err);
    statut.textContent = t("status.error");
    statut.style.color = "#dc2626";
    alternerVisibilite(statut, true);
  } finally {
    btn.textContent = t("debrief.finish");
  }
}

/* ------------------------------------------------------------
 * INITIALISATION
 * ---------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  construireRoue();
  appliquerLangue();

  // Sélecteur de langue
  document.querySelectorAll(".btn-idioma").forEach((btn) => {
    btn.addEventListener("click", () => {
      langue = btn.getAttribute("data-lang");
      appliquerLangue();
    });
  });

  // Écran 1 → Écran 2
  document.getElementById("btn-consentir").addEventListener("click", () => {
    montrerEcran("tela-roda");
  });

  // Écran 2 : tourner et continuer
  document.getElementById("btn-girar").addEventListener("click", tournerRoue);
  document.getElementById("btn-continuar-roda").addEventListener("click", () => {
    montrerEcran("tela-comparacao");
  });

  // Écran 3 : comparaison
  document.getElementById("btn-maior").addEventListener("click", () => enregistrerComparaison("superieur"));
  document.getElementById("btn-menor").addEventListener("click", () => enregistrerComparaison("inferieur"));

  // Écran 4 : estimation (bouton + touche Entrée)
  document.getElementById("btn-enviar-estimativa").addEventListener("click", envoyerEstimation);
  document.getElementById("campo-estimativa").addEventListener("keydown", (e) => {
    if (e.key === "Enter") envoyerEstimation();
  });

  // Écran 5 : debriefing → envoie les données
  document.getElementById("btn-finalizar").addEventListener("click", envoyerDonnees);
});
