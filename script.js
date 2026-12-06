/* ============================================================
   Explorateurs des nombres — Effet d'Ancrage
   Expérience cognitive (single-page) — 14 questions, 3 langues
   Basé sur Tversky & Kahneman (1974)
   ============================================================ */

/* ------------------------------------------------------------
 * CONFIGURATION — REMPLACEZ par l'URL de votre Firebase RTDB
 * ---------------------------------------------------------- */
const FIREBASE_URL = "https://effet-ancrage-default-rtdb.europe-west1.firebasedatabase.app/";

/* ------------------------------------------------------------
 * ÉTAT DE LA SESSION
 * ---------------------------------------------------------- */
const PARTICIPANT_ID = "P" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const TIMESTAMP_DEBUT = new Date().toISOString();

let langue = "fr";
let indicePergunta = 0;
let respostas = [];          // les 14 réponses enregistrées
let estadoAtual = null;      // { pergunta, ancora, condicao, tempoRevelacao }
let timerId = null;
let segundosRestantes = 30;
const TEMPO_MAX_PERGUNTA = 30;

/* ------------------------------------------------------------
 * TRADUCTIONS (fr / en / pt)
 * ---------------------------------------------------------- */
const TRADUCTIONS = {
  fr: {
    "lang.label": "Langue :",
    "welcome.title": "Salut !",
    "welcome.subtitle": "Merci beaucoup d'être là pour participer. 🙌",
    "welcome.p1": "Nous allons explorer ensemble <strong>14 questions</strong> de géographie et de science à travers une petite « roue de la fortune ». Il n'y a pas de bonnes ni de mauvaises réponses : votre première estimation est toujours la meilleure !",
    "welcome.badge.questions": "🧭 14 questions",
    "welcome.badge.time": "⏱️ ≈ 7 minutes",
    "welcome.button": "C'est parti !",
    "consent.title": "Étude sur les estimations numériques",
    "consent.p1": "Vous êtes invité(e) à participer à une brève étude sur la façon dont les gens font des estimations numériques.",
    "consent.list.intro": "La tâche consiste à :",
    "consent.list.1": "Faire tourner une « roue de la fortune » virtuelle ;",
    "consent.list.2": "Répondre à une question de comparaison ;",
    "consent.list.3": "Donner votre meilleure estimation.",
    "consent.duration": "Durée : environ 7 minutes (14 questions).",
    "consent.confidentiality": "Confidentialité : aucune donnée personnelle identifiable ne sera collectée. Les réponses sont enregistrées de manière anonyme et utilisées uniquement à des fins académiques. Votre participation est volontaire et vous pouvez interrompre à tout moment en fermant la page.",
    "consent.agree": "En cliquant sur « J'accepte et souhaite participer », vous déclarez avoir lu et accepté ces conditions.",
    "consent.button": "J'accepte et souhaite participer",
    "instructions.title": "Comment ça marche ?",
    "instructions.p1": "Pour chaque question :",
    "instructions.step1": "🎡 Faites tourner la roue et notez le nombre obtenu.",
    "instructions.step2": "Dites si la vraie valeur est supérieure ou inférieure à ce nombre.",
    "instructions.step3": "Donnez votre meilleure estimation (vous avez ≈ 30 secondes).",
    "instructions.p2": "Fiez-vous à votre instinct — il n'y a pas de mauvaise réponse !",
    "instructions.button": "Commencer l'aventure",
    "wheel.title": "Faites tourner la roue",
    "wheel.instruction": "Cliquez sur le bouton pour faire tourner la roue de la fortune.",
    "wheel.spin": "Faire tourner la roue",
    "wheel.result": "La roue s'est arrêtée sur :",
    "wheel.continue": "Continuer →",
    "progress.text": "Question {n}/14",
    "comparison.greater": "Supérieur",
    "comparison.less": "Inférieur",
    "estimate.button": "Valider",
    "estimate.error": "Veuillez saisir un nombre valide (0 ou plus).",
    "timer.expired": "⏱️ Temps écoulé !",
    "debrief.title": "Merci beaucoup ! 🎉",
    "debrief.objective": "Objectif réel de l'étude : cette recherche étudie l'effet d'ancrage (Tversky & Kahneman, 1974) — la tendance de nos estimations numériques à être influencées par une valeur initiale arbitraire.",
    "debrief.explanation": "En réalité, à chaque question, la roue était programmée pour s'arrêter sur l'un de deux nombres possibles, choisis au hasard. Si les estimations sont influencées par le nombre affiché, cela met en évidence l'effet d'ancrage.",
    "debrief.anonymity": "Vos réponses ont été enregistrées de manière anonyme.",
    "debrief.finish": "Terminer",
    "status.success": "✅ Réponse enregistrée avec succès. Vous pouvez maintenant fermer la page.",
    "status.demo": "Mode démonstration : les données n'ont pas été envoyées (Firebase non configuré).",
    "status.error": "⚠️ Impossible d'envoyer la réponse. Vérifiez votre connexion.",
  },
  en: {
    "lang.label": "Language:",
    "welcome.title": "Hi there!",
    "welcome.subtitle": "Thank you so much for joining in. 🙌",
    "welcome.p1": "Together we'll explore <strong>14 questions</strong> of geography and science through a little \"wheel of fortune\". There are no right or wrong answers: your first estimate is always the best one!",
    "welcome.badge.questions": "🧭 14 questions",
    "welcome.badge.time": "⏱️ ≈ 7 minutes",
    "welcome.button": "Let's go!",
    "consent.title": "Study on Numerical Estimates",
    "consent.p1": "You are invited to take part in a brief study about how people make numerical estimates.",
    "consent.list.intro": "The task consists of:",
    "consent.list.1": "Spinning a virtual \"wheel of fortune\";",
    "consent.list.2": "Answering a comparison question;",
    "consent.list.3": "Giving your best estimate.",
    "consent.duration": "Duration: about 7 minutes (14 questions).",
    "consent.confidentiality": "Confidentiality: no personally identifiable data will be collected. Responses are recorded anonymously and used only for academic purposes. Your participation is voluntary and you may stop at any time by closing the page.",
    "consent.agree": "By clicking \"I accept and wish to participate\", you confirm that you have read and agree to these terms.",
    "consent.button": "I accept and wish to participate",
    "instructions.title": "How does it work?",
    "instructions.p1": "For each question:",
    "instructions.step1": "🎡 Spin the wheel and note the number you get.",
    "instructions.step2": "Say whether the real value is greater or less than that number.",
    "instructions.step3": "Give your best estimate (you have ≈ 30 seconds).",
    "instructions.p2": "Trust your gut — there's no wrong answer!",
    "instructions.button": "Start the adventure",
    "wheel.title": "Spin the wheel",
    "wheel.instruction": "Click the button to spin the wheel of fortune.",
    "wheel.spin": "Spin the wheel",
    "wheel.result": "The wheel stopped at:",
    "wheel.continue": "Continue →",
    "progress.text": "Question {n}/14",
    "comparison.greater": "Greater",
    "comparison.less": "Less",
    "estimate.button": "Submit",
    "estimate.error": "Please enter a valid number (0 or more).",
    "timer.expired": "⏱️ Time's up!",
    "debrief.title": "Thank you so much! 🎉",
    "debrief.objective": "Real aim of the study: this research investigates the anchoring effect (Tversky & Kahneman, 1974) — the tendency for our numerical estimates to be influenced by an arbitrary initial value.",
    "debrief.explanation": "In fact, for each question, the wheel was programmed to stop on one of two possible numbers, chosen at random. If the estimates are influenced by the displayed number, this demonstrates the anchoring effect.",
    "debrief.anonymity": "Your responses were recorded anonymously.",
    "debrief.finish": "Finish",
    "status.success": "✅ Response recorded successfully. You may now close the page.",
    "status.demo": "Demo mode: data was not sent (Firebase not configured).",
    "status.error": "⚠️ Could not send the response. Check your connection.",
  },
  pt: {
    "lang.label": "Idioma:",
    "welcome.title": "Oi!",
    "welcome.subtitle": "Muito obrigado por estar participando. 🙌",
    "welcome.p1": "Vamos explorar juntos <strong>14 perguntas</strong> de geografia e ciência através de uma pequena \"roda da fortuna\". Não existem respostas certas ou erradas: a sua primeira estimativa é sempre a melhor!",
    "welcome.badge.questions": "🧭 14 perguntas",
    "welcome.badge.time": "⏱️ ≈ 7 minutos",
    "welcome.button": "Vamos lá!",
    "consent.title": "Estudo sobre Estimativas Numéricas",
    "consent.p1": "Você está sendo convidado(a) a participar de um breve estudo sobre como as pessoas fazem estimativas numéricas.",
    "consent.list.intro": "A tarefa consiste em:",
    "consent.list.1": "Girar uma \"roda da fortuna\" virtual;",
    "consent.list.2": "Responder a uma pergunta de comparação;",
    "consent.list.3": "Dar a sua melhor estimativa.",
    "consent.duration": "Duração: aproximadamente 7 minutos (14 perguntas).",
    "consent.confidentiality": "Confidencialidade: nenhum dado pessoal identificável será coletado. As respostas são registradas de forma anônima e usadas apenas para fins acadêmicos. Sua participação é voluntária e você pode interromper a qualquer momento fechando a página.",
    "consent.agree": "Ao clicar em \"Aceito e desejo participar\", você declara ter lido e concordado com estes termos.",
    "consent.button": "Aceito e desejo participar",
    "instructions.title": "Como funciona?",
    "instructions.p1": "Para cada pergunta:",
    "instructions.step1": "🎡 Gire a roda e observe o número obtido.",
    "instructions.step2": "Diga se o valor real é maior ou menor que esse número.",
    "instructions.step3": "Dê a sua melhor estimativa (você tem ≈ 30 segundos).",
    "instructions.p2": "Confie na sua intuição — não existe resposta errada!",
    "instructions.button": "Começar a aventura",
    "wheel.title": "Gire a roda",
    "wheel.instruction": "Clique no botão para girar a roda da fortuna.",
    "wheel.spin": "Girar a roda",
    "wheel.result": "A roda parou em:",
    "wheel.continue": "Continuar →",
    "progress.text": "Pergunta {n}/14",
    "comparison.greater": "Maior",
    "comparison.less": "Menor",
    "estimate.button": "Enviar",
    "estimate.error": "Por favor, digite um número válido (0 ou maior).",
    "timer.expired": "⏱️ Tempo esgotado!",
    "debrief.title": "Muito obrigado! 🎉",
    "debrief.objective": "Objetivo real do estudo: esta pesquisa investiga o efeito de ancoragem (Tversky & Kahneman, 1974) — a tendência de nossas estimativas numéricas serem influenciadas por um valor inicial arbitrário.",
    "debrief.explanation": "Na verdade, em cada pergunta, a roda foi programada para parar em um de dois números possíveis, escolhidos ao acaso. Se as estimativas forem influenciadas pelo número exibido, isso evidencia o efeito de ancoragem.",
    "debrief.anonymity": "Suas respostas foram registradas de forma anônima.",
    "debrief.finish": "Finalizar",
    "status.success": "✅ Resposta registrada com sucesso. Você já pode fechar a página.",
    "status.demo": "Modo demonstração: dados não foram enviados (Firebase não configurado).",
    "status.error": "⚠️ Não foi possível enviar a resposta. Verifique sua conexão.",
  },
};

/* ------------------------------------------------------------
 * LES 14 QUESTIONS
 * Chaque question a deux ancres possibles (basse / haute).
 * ---------------------------------------------------------- */
const PERGUNTAS = [
  {
    id: 1, dominio: "geographie",
    ancreBasse: 10, ancreHaute: 65,
    comparacao: {
      fr: "La part de la population mondiale qui vit en Asie est-elle supérieure ou inférieure à {ancora} % ?",
      en: "Is the percentage of the world's population living in Asia greater or less than {ancora}%?",
      pt: "A porcentagem da população mundial que vive na Ásia é maior ou menor que {ancora}%?",
    },
    estimativa: {
      fr: "Selon vous, quel pourcentage de la population mondiale vit en Asie ?",
      en: "In your opinion, what percentage of the world's population lives in Asia?",
      pt: "Na sua opinião, qual a porcentagem da população mundial que vive na Ásia?",
    },
  },
  {
    id: 2, dominio: "geopolitique",
    ancreBasse: 10, ancreHaute: 70,
    comparacao: {
      fr: "Le nombre de pays africains membres de l'ONU est-il supérieur ou inférieur à {ancora} ?",
      en: "Is the number of African countries that are members of the UN greater or less than {ancora}?",
      pt: "O número de países africanos que são membros da ONU é maior ou menor que {ancora}?",
    },
    estimativa: {
      fr: "Selon vous, combien de pays africains sont membres de l'ONU ?",
      en: "In your opinion, how many African countries are members of the UN?",
      pt: "Na sua opinião, qual é o número de países africanos que são membros da ONU?",
    },
  },
  {
    id: 3, dominio: "demographie",
    ancreBasse: 30, ancreHaute: 80,
    comparacao: {
      fr: "La population de la Turquie est-elle supérieure ou inférieure à {ancora} millions ?",
      en: "Is the population of Turkey greater or less than {ancora} million?",
      pt: "A população da Turquia é maior ou menor que {ancora} milhões?",
    },
    estimativa: {
      fr: "Selon vous, quelle est la population de la Turquie, en millions ?",
      en: "In your opinion, what is the population of Turkey, in millions?",
      pt: "Na sua opinião, qual é a população da Turquia, em milhões?",
    },
  },
  {
    id: 4, dominio: "technologie",
    ancreBasse: 15, ancreHaute: 70,
    comparacao: {
      fr: "Le pourcentage de personnes dans le monde ayant accès à Internet est-il supérieur ou inférieur à {ancora} % ?",
      en: "Is the percentage of people in the world with Internet access greater or less than {ancora}%?",
      pt: "A porcentagem de pessoas no mundo que têm acesso à internet é maior ou menor que {ancora}%?",
    },
    estimativa: {
      fr: "Selon vous, quel pourcentage de personnes dans le monde ont accès à Internet ?",
      en: "In your opinion, what percentage of people in the world have Internet access?",
      pt: "Na sua opinião, qual a porcentagem de pessoas no mundo que têm acesso à internet?",
    },
  },
  {
    id: 5, dominio: "energie",
    ancreBasse: 10, ancreHaute: 50,
    comparacao: {
      fr: "Le pourcentage de l'électricité mondiale produite à partir de sources renouvelables est-il supérieur ou inférieur à {ancora} % ?",
      en: "Is the percentage of the world's electricity generated from renewable sources greater or less than {ancora}%?",
      pt: "A porcentagem da energia elétrica mundial gerada por fontes renováveis é maior ou menor que {ancora}%?",
    },
    estimativa: {
      fr: "Selon vous, quel pourcentage de l'électricité mondiale est produit par des sources renouvelables ?",
      en: "In your opinion, what percentage of the world's electricity is generated from renewable sources?",
      pt: "Na sua opinião, qual a porcentagem da energia elétrica mundial gerada por fontes renováveis?",
    },
  },
  {
    id: 6, dominio: "biologie",
    ancreBasse: 25, ancreHaute: 75,
    comparacao: {
      fr: "Le pourcentage de toutes les espèces animales qui sont des insectes est-il supérieur ou inférieur à {ancora} % ?",
      en: "Is the percentage of all animal species that are insects greater or less than {ancora}%?",
      pt: "A porcentagem de todas as espécies animais que são insetos é maior ou menor que {ancora}%?",
    },
    estimativa: {
      fr: "Selon vous, quel pourcentage de toutes les espèces animales sont des insectes ?",
      en: "In your opinion, what percentage of all animal species are insects?",
      pt: "Na sua opinião, qual a porcentagem de todas as espécies animais que são insetos?",
    },
  },
  {
    id: 7, dominio: "geographie",
    ancreBasse: 3, ancreHaute: 25,
    comparacao: {
      fr: "Le nombre de pays frontaliers de la Russie est-il supérieur ou inférieur à {ancora} ?",
      en: "Is the number of countries bordering Russia greater or less than {ancora}?",
      pt: "O número de países que fazem fronteira com a Rússia é maior ou menor que {ancora}?",
    },
    estimativa: {
      fr: "Selon vous, combien de pays ont une frontière avec la Russie ?",
      en: "In your opinion, how many countries border Russia?",
      pt: "Na sua opinião, quantos países fazem fronteira com a Rússia?",
    },
  },
  {
    id: 8, dominio: "geographie",
    ancreBasse: 10, ancreHaute: 60,
    comparacao: {
      fr: "Le nombre de pays sans accès à la mer (enclavés) est-il supérieur ou inférieur à {ancora} ?",
      en: "Is the number of landlocked countries greater or less than {ancora}?",
      pt: "O número de países sem acesso ao mar (sem litoral) é maior ou menor que {ancora}?",
    },
    estimativa: {
      fr: "Selon vous, combien de pays n'ont pas d'accès à la mer (pays enclavés) ?",
      en: "In your opinion, how many countries are landlocked (no coastline)?",
      pt: "Na sua opinião, quantos países não têm acesso ao mar (sem litoral)?",
    },
  },
  {
    id: 9, dominio: "linguistique",
    ancreBasse: 3, ancreHaute: 25,
    comparacao: {
      fr: "Le nombre de pays ayant l'espagnol comme langue officielle est-il supérieur ou inférieur à {ancora} ?",
      en: "Is the number of countries where Spanish is an official language greater or less than {ancora}?",
      pt: "O número de países que têm o espanhol como língua oficial é maior ou menor que {ancora}?",
    },
    estimativa: {
      fr: "Selon vous, combien de pays ont l'espagnol comme langue officielle ?",
      en: "In your opinion, how many countries have Spanish as an official language?",
      pt: "Na sua opinião, quantos países têm o espanhol como língua oficial?",
    },
  },
  {
    id: 10, dominio: "environnement",
    ancreBasse: 5, ancreHaute: 30,
    comparacao: {
      fr: "Le pourcentage de tout le plastique jamais produit qui a été recyclé est-il supérieur ou inférieur à {ancora} % ?",
      en: "Is the percentage of all plastic ever produced that has been recycled greater or less than {ancora}%?",
      pt: "A porcentagem de todo o plástico já produzido no mundo que foi reciclado é maior ou menor que {ancora}%?",
    },
    estimativa: {
      fr: "Selon vous, quel pourcentage de tout le plastique produit dans le monde a été recyclé ?",
      en: "In your opinion, what percentage of all plastic ever produced has been recycled?",
      pt: "Na sua opinião, qual a porcentagem de todo o plástico já produzido que foi reciclado?",
    },
  },
  {
    id: 11, dominio: "geographie",
    ancreBasse: 3, ancreHaute: 20,
    comparacao: {
      fr: "Le nombre de fuseaux horaires en Russie est-il supérieur ou inférieur à {ancora} ?",
      en: "Is the number of time zones in Russia greater or less than {ancora}?",
      pt: "O número de fusos horários que a Rússia possui é maior ou menor que {ancora}?",
    },
    estimativa: {
      fr: "Selon vous, combien de fuseaux horaires la Russie possède-t-elle ?",
      en: "In your opinion, how many time zones does Russia have?",
      pt: "Na sua opinião, quantos fusos horários a Rússia possui?",
    },
  },
  {
    id: 12, dominio: "economie",
    ancreBasse: 3, ancreHaute: 20,
    info: {
      fr: "OPEP = Organisation des pays exportateurs de pétrole",
      en: "OPEC = Organization of the Petroleum Exporting Countries",
      pt: "OPEP = Organização dos Países Exportadores de Petróleo",
    },
    comparacao: {
      fr: "Le nombre de pays membres de l'OPEP est-il supérieur ou inférieur à {ancora} ?",
      en: "Is the number of OPEC member countries greater or less than {ancora}?",
      pt: "O número de países membros da OPEP é maior ou menor que {ancora}?",
    },
    estimativa: {
      fr: "Selon vous, combien de pays sont membres de l'OPEP ?",
      en: "In your opinion, how many countries are members of OPEC?",
      pt: "Na sua opinião, quantos países são membros da OPEP?",
    },
  },
  {
    id: 13, dominio: "sport",
    ancreBasse: 3, ancreHaute: 30,
    comparacao: {
      fr: "Le nombre de pays ayant participé à la première Coupe du Monde de la FIFA en 1930 est-il supérieur ou inférieur à {ancora} ?",
      en: "Is the number of countries that participated in the first FIFA World Cup in 1930 greater or less than {ancora}?",
      pt: "O número de países que participaram da primeira Copa do Mundo FIFA, em 1930, é maior ou menor que {ancora}?",
    },
    estimativa: {
      fr: "Selon vous, combien de pays ont participé à la première Coupe du Monde de la FIFA, en 1930 ?",
      en: "In your opinion, how many countries participated in the first FIFA World Cup in 1930?",
      pt: "Na sua opinião, quantos países participaram da primeira Copa do Mundo FIFA, em 1930?",
    },
  },
  {
    id: 14, dominio: "biologie",
    ancreBasse: 5, ancreHaute: 25,
    comparacao: {
      fr: "Le pourcentage d'espèces de plantes comestibles pour l'humain est-il supérieur ou inférieur à {ancora} % ?",
      en: "Is the percentage of plant species that are edible for humans greater or less than {ancora}%?",
      pt: "A porcentagem de espécies de plantas que são comestíveis para humanos é maior ou menor que {ancora}%?",
    },
    estimativa: {
      fr: "Selon vous, quel pourcentage des espèces de plantes sont comestibles pour les humains ?",
      en: "In your opinion, what percentage of plant species are edible for humans?",
      pt: "Na sua opinião, qual a porcentagem de espécies de plantas que são comestíveis para humanos?",
    },
  },
];

/* ------------------------------------------------------------
 * INTERNACIONALISATION
 * ---------------------------------------------------------- */
function t(cle) {
  return (TRADUCTIONS[langue] && TRADUCTIONS[langue][cle]) || TRADUCTIONS.fr[cle] || cle;
}

function aplicarLangue() {
  document.documentElement.lang = langue;
  document.title = t("welcome.title");

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.innerHTML = t(el.getAttribute("data-i18n"));
  });

  document.querySelectorAll(".btn-idioma").forEach((btn) => {
    btn.classList.toggle("ativo", btn.getAttribute("data-lang") === langue);
  });

  atualizarProgresso();
}

/* ------------------------------------------------------------
 * HELPERS
 * ---------------------------------------------------------- */
function mostrarTela(id) {
  document.querySelectorAll(".tela").forEach((el) => el.classList.remove("ativa"));
  document.getElementById(id).classList.add("ativa");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function alternarVisibilidade(el, visivel) {
  el.classList.toggle("oculto", !visivel);
}

/* ------------------------------------------------------------
 * CONSTRUCTION DE LA ROUE (8 segments, les 2 ancres opposées)
 * ---------------------------------------------------------- */
function construirRoda(ancreBasse, ancreHaute) {
  const grupo = document.getElementById("grupo-roda");
  grupo.innerHTML = "";
  grupo.style.transition = "none";
  grupo.style.transform = "rotate(0deg)";
  void grupo.getBoundingClientRect(); // force le reflow
  grupo.style.transition = "transform 3s cubic-bezier(0.15, 0.9, 0.25, 1)";

  const centro = 150, raio = 140, n = 8, passo = 45;

  for (let i = 0; i < n; i++) {
    const a0 = i * passo, a1 = (i + 1) * passo;
    const r0 = (a0 * Math.PI) / 180, r1 = (a1 * Math.PI) / 180;
    const x0 = centro + raio * Math.cos(r0), y0 = centro + raio * Math.sin(r0);
    const x1 = centro + raio * Math.cos(r1), y1 = centro + raio * Math.sin(r1);

    const fatia = document.createElementNS("http://www.w3.org/2000/svg", "path");
    fatia.setAttribute("d", `M ${centro} ${centro} L ${x0} ${y0} A ${raio} ${raio} 0 0 1 ${x1} ${y1} Z`);
    fatia.setAttribute("fill", i % 2 === 0 ? "#ffffff" : "#d1fae5");
    fatia.setAttribute("stroke", "#a7f3d0");
    fatia.setAttribute("stroke-width", "1");
    grupo.appendChild(fatia);
  }

  // Deux étiquettes : ancre basse (segment 0) et ancre haute (segment 4, opposé)
  criarEtiqueta(grupo, ancreBasse, 0, raio, centro);
  criarEtiqueta(grupo, ancreHaute, 4, raio, centro);
}

function criarEtiqueta(grupo, valor, indiceSegmento, raio, centro) {
  const anguloMedio = indiceSegmento * 45 + 22.5;
  const rad = (anguloMedio * Math.PI) / 180;
  const x = centro + (raio - 30) * Math.cos(rad);
  const y = centro + (raio - 30) * Math.sin(rad);

  const texto = document.createElementNS("http://www.w3.org/2000/svg", "text");
  texto.setAttribute("x", x);
  texto.setAttribute("y", y);
  texto.setAttribute("text-anchor", "middle");
  texto.setAttribute("dominant-baseline", "central");
  texto.setAttribute("font-size", "22");
  texto.setAttribute("font-weight", "800");
  texto.setAttribute("fill", "#0f766e");
  texto.setAttribute("transform", `rotate(${anguloMedio + 90} ${x} ${y})`);
  texto.textContent = valor;
  grupo.appendChild(texto);
}

/* Rotation pour que le segment de l'ancre s'arrête sous l'aiguille (270°). */
function rotacaoParaSegmento(indiceSegmento) {
  const anguloCentro = indiceSegmento * 45 + 22.5;
  const voltas = 4 + Math.floor(Math.random() * 3); // 4 à 6 tours
  return 270 - anguloCentro + 360 * voltas;
}

/* ------------------------------------------------------------
 * BOUCLE DES QUESTIONS
 * ---------------------------------------------------------- */
function iniciarPergunta() {
  if (indicePergunta >= PERGUNTAS.length) {
    terminarExperimento();
    return;
  }

  const pergunta = PERGUNTAS[indicePergunta];
  const alta = Math.random() < 0.5;
  const ancora = alta ? pergunta.ancreHaute : pergunta.ancreBasse;

  estadoAtual = {
    pergunta,
    ancora,
    condicao: alta ? "haute" : "basse",
    tempoRevelacao: null,
    tempoInicioPergunta: Date.now(),
  };

  construirRoda(pergunta.ancreBasse, pergunta.ancreHaute);

  // Réinitialiser les sous-pas
  alternarVisibilidade(document.getElementById("passo-roda"), true);
  alternarVisibilidade(document.getElementById("passo-comparacao"), false);
  alternarVisibilidade(document.getElementById("passo-estimativa"), false);
  alternarVisibilidade(document.getElementById("resultado-roda"), false);
  alternarVisibilidade(document.getElementById("btn-continuar-roda"), false);
  alternarVisibilidade(document.getElementById("btn-girar"), true);
  document.getElementById("campo-estimativa").value = "";

  atualizarProgresso();
  iniciarTimer();
}

function atualizarProgresso() {
  const n = Math.min(indicePergunta + 1, PERGUNTAS.length);
  document.getElementById("barra-progresso").style.width = `${(indicePergunta / PERGUNTAS.length) * 100}%`;
  document.getElementById("texto-progresso").textContent = t("progress.text").replace("{n}", n);
}

/* ------------------------------------------------------------
 * CRONOMÈTRE (30 s par question, non bloquant)
 * ---------------------------------------------------------- */
function iniciarTimer() {
  pararTimer();
  segundosRestantes = TEMPO_MAX_PERGUNTA;
  const el = document.getElementById("cronometro");
  el.textContent = `⏱️ ${segundosRestantes}s`;
  el.classList.remove("urgente");

  timerId = setInterval(() => {
    segundosRestantes -= 1;
    el.textContent = `⏱️ ${segundosRestantes}s`;
    if (segundosRestantes <= 10) el.classList.add("urgente");
    if (segundosRestantes <= 0) {
      el.textContent = t("timer.expired");
      pararTimer();
    }
  }, 1000);
}

function pararTimer() {
  if (timerId) { clearInterval(timerId); timerId = null; }
}

/* ------------------------------------------------------------
 * ÉTAPES D'UNE QUESTION
 * ---------------------------------------------------------- */
function girarRoda() {
  if (!estadoAtual || estadoAtual.roudaGirou) return;
  estadoAtual.roudaGirou = true;

  const grupo = document.getElementById("grupo-roda");
  const btnGirar = document.getElementById("btn-girar");
  alternarVisibilidade(btnGirar, false);

  const indiceSegmento = estadoAtual.condicao === "haute" ? 4 : 0;
  grupo.style.transform = `rotate(${rotacaoParaSegmento(indiceSegmento)}deg)`;

  setTimeout(revelarResultado, 3100);
  grupo.addEventListener("transitionend", revelarResultado, { once: true });
}

function revelarResultado() {
  if (!estadoAtual || estadoAtual.resultadoRevelado) return;
  estadoAtual.resultadoRevelado = true;
  estadoAtual.tempoRevelacao = Date.now();

  document.getElementById("valor-ancora").textContent = estadoAtual.ancora;
  alternarVisibilidade(document.getElementById("resultado-roda"), true);
  alternarVisibilidade(document.getElementById("btn-continuar-roda"), true);
}

function mostrarComparacao() {
  const p = estadoAtual.pergunta;
  document.getElementById("pergunta-comparacao").textContent =
    p.comparacao[langue].replace("{ancora}", estadoAtual.ancora);

  const info = document.getElementById("info-pergunta");
  if (p.info) {
    info.textContent = p.info[langue];
    alternarVisibilidade(info, true);
  } else {
    alternarVisibilidade(info, false);
  }

  alternarVisibilidade(document.getElementById("passo-roda"), false);
  alternarVisibilidade(document.getElementById("passo-comparacao"), true);
}

function registrarComparacao(resposta) {
  estadoAtual.repostaComparacao = resposta; // "superieur" | "inferieur"
  const p = estadoAtual.pergunta;
  document.getElementById("pergunta-estimativa").textContent = p.estimativa[langue];

  const info = document.getElementById("info-pergunta-estimativa");
  if (p.info) {
    info.textContent = p.info[langue];
    alternarVisibilidade(info, true);
  } else {
    alternarVisibilidade(info, false);
  }

  alternarVisibilidade(document.getElementById("passo-comparacao"), false);
  alternarVisibilidade(document.getElementById("passo-estimativa"), true);
  document.getElementById("campo-estimativa").focus();
}

function enviarEstimativa() {
  const campo = document.getElementById("campo-estimativa");
  const erro = document.getElementById("erro-estimativa");
  const valor = campo.value.trim();

  if (valor === "" || isNaN(Number(valor)) || Number(valor) < 0) {
    alternarVisibilidade(erro, true);
    campo.focus();
    return;
  }

  alternarVisibilidade(erro, false);

  const tempoMs = estadoAtual.tempoRevelacao ? Date.now() - estadoAtual.tempoRevelacao : null;

  respostas.push({
    question_id: estadoAtual.pergunta.id,
    dominio: estadoAtual.pergunta.dominio,
    ancre_basse: estadoAtual.pergunta.ancreBasse,
    ancre_haute: estadoAtual.pergunta.ancreHaute,
    condition: estadoAtual.condicao,          // "haute" | "basse"
    ancre_affichee: estadoAtual.ancora,
    reponse_comparaison: estadoAtual.repostaComparacao,
    estimation: Number(valor),
    temps_ms: tempoMs,
  });

  indicePergunta += 1;
  iniciarPergunta();
}

/* ------------------------------------------------------------
 * FIN + ENVOI DES DONNÉES
 * ---------------------------------------------------------- */
function terminarExperimento() {
  pararTimer();
  mostrarTela("tela-debriefing");
}

async function enviarDados() {
  const btn = document.getElementById("btn-finalizar");
  const statut = document.getElementById("status-envio");
  btn.disabled = true;
  btn.textContent = "…";

  const payload = {
    participant_id: PARTICIPANT_ID,
    langue: langue,
    timestamp_debut: TIMESTAMP_DEBUT,
    timestamp_envoi: new Date().toISOString(),
    n_questions: respostas.length,
    reponses: respostas,
  };

  const urlPrete = !FIREBASE_URL.includes("SEU-PROJET");

  try {
    if (urlPrete) {
      const rep = await fetch(`${FIREBASE_URL}/participants.json`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!rep.ok) throw new Error(`HTTP ${rep.status}`);
      statut.textContent = t("status.success");
      statut.style.color = "#16a34a";
    } else {
      console.warn("Firebase non configuré. Données NON envoyées :", payload);
      statut.textContent = t("status.demo");
      statut.style.color = "#d97706";
    }
  } catch (err) {
    console.error("Échec de l'envoi :", err);
    statut.textContent = t("status.error");
    statut.style.color = "#dc2626";
  } finally {
    btn.textContent = t("debrief.finish");
    alternarVisibilidade(statut, true);
  }
}

/* ------------------------------------------------------------
 * INITIALISATION
 * ---------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  aplicarLangue();

  // Sélecteur de langue
  document.querySelectorAll(".btn-idioma").forEach((btn) => {
    btn.addEventListener("click", () => {
      langue = btn.getAttribute("data-lang");
      aplicarLangue();
      if (estadoAtual && estadoAtual.pergunta) {
        // met à jour les textes de la question en cours si nécessaire
        if (document.getElementById("passo-comparacao").classList.contains("ativa")) mostrarComparacao();
      }
    });
  });

  // Navigation
  document.getElementById("btn-comecar").addEventListener("click", () => mostrarTela("tela-consentimento"));
  document.getElementById("btn-consentir").addEventListener("click", () => mostrarTela("tela-instrucoes"));
  document.getElementById("btn-iniciar").addEventListener("click", () => {
    mostrarTela("tela-pergunta");
    iniciarPergunta();
  });

  // Roue
  document.getElementById("btn-girar").addEventListener("click", girarRoda);
  document.getElementById("btn-continuar-roda").addEventListener("click", mostrarComparacao);

  // Comparaison
  document.getElementById("btn-maior").addEventListener("click", () => registrarComparacao("superieur"));
  document.getElementById("btn-menor").addEventListener("click", () => registrarComparacao("inferieur"));

  // Estimation
  document.getElementById("btn-enviar-estimativa").addEventListener("click", enviarEstimativa);
  document.getElementById("campo-estimativa").addEventListener("keydown", (e) => {
    if (e.key === "Enter") enviarEstimativa();
  });

  // Debriefing → envoi
  document.getElementById("btn-finalizar").addEventListener("click", enviarDados);
});
