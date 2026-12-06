/* ============================================================
   Explorateurs des nombres — Effet d'Ancrage
   Expérience cognitive gamifiée — 13 questions, 3 langues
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
const TEMPO_INICIO_MS = Date.now();
const TIMESTAMP_DEBUT = new Date().toISOString();

let langue = "fr";
let nickname = "";
let ordemPerguntas = [];       // indices mélangés des questions
let sequenciaCondicoes = [];   // séquence équilibrée "haute"/"basse"
let indicePergunta = 0;
let respostas = [];            // les 13 réponses
let estadoAtual = null;        // { pergunta, ancora, condicao, tempoRevelacao }

/* ------------------------------------------------------------
 * TRADUCTIONS (fr / en / pt)
 * ---------------------------------------------------------- */
const TRADUCTIONS = {
  fr: {
    "lang.label": "Langue :",
    "welcome.title": "Salut !",
    "welcome.subtitle": "Merci beaucoup d'être là pour participer. 🙌",
    "welcome.p1": "Nous allons explorer ensemble <strong>13 questions</strong> de géographie et de science à travers une petite « roue de la fortune ». Il n'y a pas de bonnes ni de mauvaises réponses : votre première estimation est toujours la meilleure !",
    "welcome.badge.questions": "🧭 13 questions",
    "welcome.badge.time": "⏱️ ≈ 6-7 minutes",
    "welcome.nickname.label": "Choisissez un pseudo (pas besoin de votre vrai nom) :",
    "welcome.nickname.placeholder": "Votre pseudo",
    "welcome.nickname.error": "Veuillez saisir un pseudo pour commencer.",
    "welcome.button": "C'est parti !",
    "consent.title": "Étude sur les estimations numériques",
    "consent.p1": "Vous êtes invité(e) à participer à une brève étude sur la façon dont les gens font des estimations numériques.",
    "consent.list.intro": "La tâche consiste à :",
    "consent.list.1": "Faire tourner une « roue de la fortune » virtuelle ;",
    "consent.list.2": "Répondre à une question de comparaison ;",
    "consent.list.3": "Donner votre meilleure estimation.",
    "consent.duration": "Durée : environ 6-7 minutes (13 questions).",
    "consent.confidentiality": "Confidentialité : aucune donnée personnelle identifiable ne sera collectée. Les réponses sont enregistrées de manière anonyme et utilisées uniquement à des fins académiques. Votre participation est volontaire et vous pouvez interrompre à tout moment en fermant la page.",
    "consent.agree": "En cliquant sur « J'accepte et souhaite participer », vous déclarez avoir lu et accepté ces conditions.",
    "consent.button": "J'accepte et souhaite participer",
    "instructions.title": "Comment ça marche ?",
    "instructions.p1": "Pour chaque question :",
    "instructions.step1": "🎡 Faites tourner la roue et notez le nombre obtenu.",
    "instructions.step2": "Dites si la vraie valeur est supérieure ou inférieure à ce nombre.",
    "instructions.step3": "Donnez votre meilleure estimation.",
    "instructions.p2": "Fiez-vous à votre instinct — il n'y a pas de mauvaise réponse !",
    "instructions.button": "Commencer l'aventure",
    "wheel.title": "Faites tourner la roue",
    "wheel.instruction": "Cliquez sur le bouton pour faire tourner la roue de la fortune.",
    "wheel.spin": "Faire tourner la roue",
    "wheel.result": "La roue s'est arrêtée sur :",
    "wheel.continue": "Continuer →",
    "progress.text": "Question {n}/{total}",
    "comparison.greater": "Supérieur",
    "comparison.less": "Inférieur",
    "estimate.button": "Valider",
    "estimate.error": "Veuillez saisir un nombre valide (0 ou plus).",
    "debrief.reveal": "Vous avez été trompé !",
    "debrief.revealSub": "Cette expérience n'était pas vraiment une question de géographie…",
    "debrief.objective": "Objectif réel de l'étude : cette recherche étudie l'effet d'ancrage (Tversky & Kahneman, 1974) — la tendance de nos estimations numériques à être influencées par une valeur initiale arbitraire.",
    "debrief.explanation": "À chaque question, la roue était programmée pour s'arrêter sur l'un de deux nombres possibles, choisis au hasard. Si vos estimations ont été influencées par le nombre affiché, cela met en évidence l'effet d'ancrage.",
    "debrief.anonymity": "Vos réponses ont été enregistrées de manière anonyme.",
    "stats.title": "Vos statistiques",
    "stats.score": "Score",
    "stats.accuracy": "Précision moyenne",
    "stats.time": "Temps total",
    "stats.best": "Meilleure réponse",
    "stats.worst": "Question la plus difficile",
    "stats.rank.genius": "🏆 Génie des nombres",
    "stats.rank.explorer": "🧭 Grand explorateur",
    "stats.rank.traveler": "🗺️ Voyageur curieux",
    "stats.rank.apprentice": "🌱 Apprenti explorateur",
    "leaderboard.title": "Classement",
    "leaderboard.position": "Votre position",
    "leaderboard.loading": "Chargement du classement…",
    "leaderboard.empty": "Aucun joueur pour l'instant. Soyez le premier !",
    "leaderboard.demo": "Classement indisponible en mode démonstration (Firebase non configuré).",
    "review.title": "Vos réponses",
    "review.question": "Question {n}",
    "review.your": "Votre réponse",
    "review.true": "Vraie réponse",
    "review.average": "Moyenne des participants",
    "status.success": "✅ Réponse enregistrée avec succès. Vous pouvez maintenant fermer la page.",
    "status.demo": "Mode démonstration : les données n'ont pas été envoyées (Firebase non configuré).",
    "status.error": "⚠️ Impossible d'envoyer la réponse. Vérifiez votre connexion.",
  },
  en: {
    "lang.label": "Language:",
    "welcome.title": "Hi there!",
    "welcome.subtitle": "Thank you so much for joining in. 🙌",
    "welcome.p1": "Together we'll explore <strong>13 questions</strong> of geography and science through a little \"wheel of fortune\". There are no right or wrong answers: your first estimate is always the best one!",
    "welcome.badge.questions": "🧭 13 questions",
    "welcome.badge.time": "⏱️ ≈ 6-7 minutes",
    "welcome.nickname.label": "Choose a nickname (no need for your real name):",
    "welcome.nickname.placeholder": "Your nickname",
    "welcome.nickname.error": "Please enter a nickname to start.",
    "welcome.button": "Let's go!",
    "consent.title": "Study on Numerical Estimates",
    "consent.p1": "You are invited to take part in a brief study about how people make numerical estimates.",
    "consent.list.intro": "The task consists of:",
    "consent.list.1": "Spinning a virtual \"wheel of fortune\";",
    "consent.list.2": "Answering a comparison question;",
    "consent.list.3": "Giving your best estimate.",
    "consent.duration": "Duration: about 6-7 minutes (13 questions).",
    "consent.confidentiality": "Confidentiality: no personally identifiable data will be collected. Responses are recorded anonymously and used only for academic purposes. Your participation is voluntary and you may stop at any time by closing the page.",
    "consent.agree": "By clicking \"I accept and wish to participate\", you confirm that you have read and agree to these terms.",
    "consent.button": "I accept and wish to participate",
    "instructions.title": "How does it work?",
    "instructions.p1": "For each question:",
    "instructions.step1": "🎡 Spin the wheel and note the number you get.",
    "instructions.step2": "Say whether the real value is greater or less than that number.",
    "instructions.step3": "Give your best estimate.",
    "instructions.p2": "Trust your gut — there's no wrong answer!",
    "instructions.button": "Start the adventure",
    "wheel.title": "Spin the wheel",
    "wheel.instruction": "Click the button to spin the wheel of fortune.",
    "wheel.spin": "Spin the wheel",
    "wheel.result": "The wheel stopped at:",
    "wheel.continue": "Continue →",
    "progress.text": "Question {n}/{total}",
    "comparison.greater": "Greater",
    "comparison.less": "Less",
    "estimate.button": "Submit",
    "estimate.error": "Please enter a valid number (0 or more).",
    "debrief.reveal": "You've been fooled!",
    "debrief.revealSub": "This experiment wasn't really about geography…",
    "debrief.objective": "Real aim of the study: this research investigates the anchoring effect (Tversky & Kahneman, 1974) — the tendency for our numerical estimates to be influenced by an arbitrary initial value.",
    "debrief.explanation": "For each question, the wheel was programmed to stop on one of two possible numbers, chosen at random. If your estimates were influenced by the displayed number, this demonstrates the anchoring effect.",
    "debrief.anonymity": "Your responses were recorded anonymously.",
    "stats.title": "Your stats",
    "stats.score": "Score",
    "stats.accuracy": "Average accuracy",
    "stats.time": "Total time",
    "stats.best": "Best answer",
    "stats.worst": "Hardest question",
    "stats.rank.genius": "🏆 Numbers genius",
    "stats.rank.explorer": "🧭 Great explorer",
    "stats.rank.traveler": "🗺️ Curious traveler",
    "stats.rank.apprentice": "🌱 Apprentice explorer",
    "leaderboard.title": "Leaderboard",
    "leaderboard.position": "Your position",
    "leaderboard.loading": "Loading leaderboard…",
    "leaderboard.empty": "No players yet. Be the first!",
    "leaderboard.demo": "Leaderboard unavailable in demo mode (Firebase not configured).",
    "review.title": "Your answers",
    "review.question": "Question {n}",
    "review.your": "Your answer",
    "review.true": "True answer",
    "review.average": "Participants' average",
    "status.success": "✅ Response recorded successfully. You may now close the page.",
    "status.demo": "Demo mode: data was not sent (Firebase not configured).",
    "status.error": "⚠️ Could not send the response. Check your connection.",
  },
  pt: {
    "lang.label": "Idioma:",
    "welcome.title": "Oi!",
    "welcome.subtitle": "Muito obrigado por estar participando. 🙌",
    "welcome.p1": "Vamos explorar juntos <strong>13 perguntas</strong> de geografia e ciência através de uma pequena \"roda da fortuna\". Não existem respostas certas ou erradas: a sua primeira estimativa é sempre a melhor!",
    "welcome.badge.questions": "🧭 13 perguntas",
    "welcome.badge.time": "⏱️ ≈ 6-7 minutos",
    "welcome.nickname.label": "Escolha um apelido (não precisa ser o nome real):",
    "welcome.nickname.placeholder": "Seu apelido",
    "welcome.nickname.error": "Digite um apelido para começar.",
    "welcome.button": "Vamos lá!",
    "consent.title": "Estudo sobre Estimativas Numéricas",
    "consent.p1": "Você está sendo convidado(a) a participar de um breve estudo sobre como as pessoas fazem estimativas numéricas.",
    "consent.list.intro": "A tarefa consiste em:",
    "consent.list.1": "Girar uma \"roda da fortuna\" virtual;",
    "consent.list.2": "Responder a uma pergunta de comparação;",
    "consent.list.3": "Dar a sua melhor estimativa.",
    "consent.duration": "Duração: aproximadamente 6-7 minutos (13 perguntas).",
    "consent.confidentiality": "Confidencialidade: nenhum dado pessoal identificável será coletado. As respostas são registradas de forma anônima e usadas apenas para fins acadêmicos. Sua participação é voluntária e você pode interromper a qualquer momento fechando a página.",
    "consent.agree": "Ao clicar em \"Aceito e desejo participar\", você declara ter lido e concordado com estes termos.",
    "consent.button": "Aceito e desejo participar",
    "instructions.title": "Como funciona?",
    "instructions.p1": "Para cada pergunta:",
    "instructions.step1": "🎡 Gire a roda e observe o número obtido.",
    "instructions.step2": "Diga se o valor real é maior ou menor que esse número.",
    "instructions.step3": "Dê a sua melhor estimativa.",
    "instructions.p2": "Confie na sua intuição — não existe resposta errada!",
    "instructions.button": "Começar a aventura",
    "wheel.title": "Gire a roda",
    "wheel.instruction": "Clique no botão para girar a roda da fortuna.",
    "wheel.spin": "Girar a roda",
    "wheel.result": "A roda parou em:",
    "wheel.continue": "Continuar →",
    "progress.text": "Pergunta {n}/{total}",
    "comparison.greater": "Maior",
    "comparison.less": "Menor",
    "estimate.button": "Enviar",
    "estimate.error": "Por favor, digite um número válido (0 ou maior).",
    "debrief.reveal": "Você foi enganado!",
    "debrief.revealSub": "Essa experiência não era realmente sobre geografia…",
    "debrief.objective": "Objetivo real do estudo: esta pesquisa investiga o efeito de ancoragem (Tversky & Kahneman, 1974) — a tendência de nossas estimativas numéricas serem influenciadas por um valor inicial arbitrário.",
    "debrief.explanation": "Em cada pergunta, a roda foi programada para parar em um de dois números possíveis, escolhidos ao acaso. Se as suas estimativas foram influenciadas pelo número exibido, isso evidencia o efeito de ancoragem.",
    "debrief.anonymity": "Suas respostas foram registradas de forma anônima.",
    "stats.title": "Suas estatísticas",
    "stats.score": "Pontuação",
    "stats.accuracy": "Precisão média",
    "stats.time": "Tempo total",
    "stats.best": "Melhor resposta",
    "stats.worst": "Pergunta mais difícil",
    "stats.rank.genius": "🏆 Gênio dos números",
    "stats.rank.explorer": "🧭 Grande explorador",
    "stats.rank.traveler": "🗺️ Viajante curioso",
    "stats.rank.apprentice": "🌱 Aprendiz de explorador",
    "leaderboard.title": "Ranking",
    "leaderboard.position": "Sua posição",
    "leaderboard.loading": "Carregando ranking…",
    "leaderboard.empty": "Ainda não há jogadores. Seja o primeiro!",
    "leaderboard.demo": "Ranking indisponível no modo demonstração (Firebase não configurado).",
    "review.title": "Suas respostas",
    "review.question": "Pergunta {n}",
    "review.your": "Sua resposta",
    "review.true": "Resposta verdadeira",
    "review.average": "Média das pessoas",
    "status.success": "✅ Resposta registrada com sucesso. Você já pode fechar a página.",
    "status.demo": "Modo demonstração: dados não foram enviados (Firebase não configurado).",
    "status.error": "⚠️ Não foi possível enviar a resposta. Verifique sua conexão.",
  },
};

/* ------------------------------------------------------------
 * LES 13 QUESTIONS (ordre fixe ; ancres multiples de 5)
 * La « vraie » valeur ne sert qu'au score final (jamais montrée avant).
 * ---------------------------------------------------------- */
const PERGUNTAS = [
  {
    id: 1, dominio: "geographie",
    ancreBasse: 10, ancreHaute: 65, vraie: 60,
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
    id: 3, dominio: "demographie",
    ancreBasse: 30, ancreHaute: 80, vraie: 85,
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
    id: 2, dominio: "geopolitique",
    ancreBasse: 10, ancreHaute: 70, vraie: 54,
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
    id: 6, dominio: "biologie",
    ancreBasse: 25, ancreHaute: 75, vraie: 80,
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
    id: 4, dominio: "technologie",
    ancreBasse: 15, ancreHaute: 70, vraie: 60,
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
    id: 8, dominio: "geographie",
    ancreBasse: 10, ancreHaute: 60, vraie: 44,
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
    id: 7, dominio: "geographie",
    ancreBasse: 5, ancreHaute: 25, vraie: 14,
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
    id: 5, dominio: "energie",
    ancreBasse: 10, ancreHaute: 50, vraie: 30,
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
    id: 9, dominio: "linguistique",
    ancreBasse: 5, ancreHaute: 25, vraie: 20,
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
    id: 12, dominio: "sport",
    ancreBasse: 5, ancreHaute: 30, vraie: 13,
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
    id: 10, dominio: "environnement",
    ancreBasse: 5, ancreHaute: 30, vraie: 9,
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
    ancreBasse: 5, ancreHaute: 20, vraie: 11,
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
    id: 13, dominio: "biologie",
    ancreBasse: 5, ancreHaute: 25, vraie: 20,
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
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.setAttribute("placeholder", t(el.getAttribute("data-i18n-placeholder")));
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

function embaralhar(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* Séquences équilibrées sans deux ancres basses consécutives. */
function gerarSequenciaCondicoes(n) {
  const nBasse = Math.floor(n / 2); // 6
  const nHaute = n - nBasse;        // 7
  for (let tentativa = 0; tentativa < 200; tentativa++) {
    const arr = [];
    for (let i = 0; i < nBasse; i++) arr.push("basse");
    for (let i = 0; i < nHaute; i++) arr.push("haute");
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    let ok = true;
    for (let i = 0; i < arr.length - 1; i++) {
      if (arr[i] === "basse" && arr[i + 1] === "basse") { ok = false; break; }
    }
    if (ok) return arr;
  }
  return Array.from({ length: n }, (_, i) => (i % 2 === 0 ? "haute" : "basse"));
}

/* ------------------------------------------------------------
 * ROUE : 20 segments (5, 10, 15 … 100). Seules les 2 ancres
 * sont affichées sur la roue.
 * ---------------------------------------------------------- */
function construirRoda(ancreBasse, ancreHaute) {
  const grupo = document.getElementById("grupo-roda");
  grupo.innerHTML = "";
  grupo.style.transition = "none";
  grupo.style.transform = "rotate(0deg)";
  void grupo.getBoundingClientRect();
  grupo.style.transition = "transform 3s cubic-bezier(0.15, 0.9, 0.25, 1)";

  const centro = 150, raio = 140, n = 20, passo = 18;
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

  // Afficher tous les nombres (5, 10, 15 … 100)
  for (let i = 0; i < n; i++) {
    criarEtiqueta(grupo, (i + 1) * 5, i, raio, centro);
  }
}

function criarEtiqueta(grupo, valor, indice, raio, centro) {
  const anguloMedio = indice * 18 + 9;
  const rad = (anguloMedio * Math.PI) / 180;
  const x = centro + (raio - 24) * Math.cos(rad);
  const y = centro + (raio - 24) * Math.sin(rad);

  const texto = document.createElementNS("http://www.w3.org/2000/svg", "text");
  texto.setAttribute("x", x);
  texto.setAttribute("y", y);
  texto.setAttribute("text-anchor", "middle");
  texto.setAttribute("dominant-baseline", "central");
  texto.setAttribute("font-size", "12");
  texto.setAttribute("font-weight", "700");
  texto.setAttribute("fill", "#0f766e");
  texto.setAttribute("transform", `rotate(${anguloMedio + 90} ${x} ${y})`);
  texto.textContent = valor;
  grupo.appendChild(texto);
}

function rotacaoParaSegmento(indice) {
  const anguloCentro = indice * 18 + 9;
  const voltas = 4 + Math.floor(Math.random() * 3);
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

  const pergunta = PERGUNTAS[ordemPerguntas[indicePergunta]];
  const condicao = sequenciaCondicoes[indicePergunta];
  const ancora = condicao === "haute" ? pergunta.ancreHaute : pergunta.ancreBasse;

  estadoAtual = { pergunta, ancora, condicao, tempoRevelacao: null };

  construirRoda(pergunta.ancreBasse, pergunta.ancreHaute);

  alternarVisibilidade(document.getElementById("passo-roda"), true);
  alternarVisibilidade(document.getElementById("passo-comparacao"), false);
  alternarVisibilidade(document.getElementById("passo-estimativa"), false);
  alternarVisibilidade(document.getElementById("resultado-roda"), false);
  alternarVisibilidade(document.getElementById("btn-continuar-roda"), false);
  alternarVisibilidade(document.getElementById("btn-girar"), true);
  document.getElementById("campo-estimativa").value = "";

  atualizarProgresso();
}

function atualizarProgresso() {
  const total = PERGUNTAS.length;
  const n = Math.min(indicePergunta + 1, total);
  document.getElementById("barra-progresso").style.width = `${(indicePergunta / total) * 100}%`;
  document.getElementById("texto-progresso").textContent =
    t("progress.text").replace("{n}", n).replace("{total}", total);
}

/* ------------------------------------------------------------
 * ÉTAPES D'UNE QUESTION
 * ---------------------------------------------------------- */
function girarRoda() {
  if (!estadoAtual || estadoAtual.roudaGirou) return;
  estadoAtual.roudaGirou = true;

  const grupo = document.getElementById("grupo-roda");
  alternarVisibilidade(document.getElementById("btn-girar"), false);

  const idx = Math.round(estadoAtual.ancora / 5 - 1);
  grupo.style.transform = `rotate(${rotacaoParaSegmento(idx)}deg)`;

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

  alternarVisibilidade(document.getElementById("passo-roda"), false);
  alternarVisibilidade(document.getElementById("passo-comparacao"), true);
}

function registrarComparacao(resposta) {
  estadoAtual.repostaComparacao = resposta;
  document.getElementById("pergunta-estimativa").textContent =
    estadoAtual.pergunta.estimativa[langue];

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
    condition: estadoAtual.condicao,
    ancre_affichee: estadoAtual.ancora,
    reponse_comparaison: estadoAtual.repostaComparacao,
    estimation: Number(valor),
    temps_ms: tempoMs,
  });

  indicePergunta += 1;
  iniciarPergunta();
}

/* ------------------------------------------------------------
 * FIN : STATISTIQUES + CLASSEMENT + ENVOI
 * ---------------------------------------------------------- */
function terminarExperimento() {
  mostrarTela("tela-debriefing");
  exibirEstatisticas();
  finalizarEnvio();
}

function tituloParaScore(score) {
  if (score >= 80) return t("stats.rank.genius");
  if (score >= 60) return t("stats.rank.explorer");
  if (score >= 40) return t("stats.rank.traveler");
  return t("stats.rank.apprentice");
}

function formatarTempo(ms) {
  const totalSeg = Math.round(ms / 1000);
  const min = Math.floor(totalSeg / 60);
  const seg = totalSeg % 60;
  return `${min}min ${seg}s`;
}

function exibirEstatisticas() {
  let somaAcuracia = 0;
  let melhor = null, melhorErroPct = Infinity;
  let pior = null, piorErroPct = -Infinity;

  respostas.forEach((r) => {
    const vraie = PERGUNTAS.find((p) => p.id === r.question_id).vraie;
    const erroPct = Math.abs(r.estimation - vraie) / vraie * 100;
    const acuracia = Math.max(0, 100 - erroPct);
    somaAcuracia += acuracia;
    if (erroPct < melhorErroPct) { melhorErroPct = erroPct; melhor = r; }
    if (erroPct > piorErroPct) { piorErroPct = erroPct; pior = r; }
  });

  const score = Math.round(somaAcuracia / respostas.length);
  const tempoTotal = Date.now() - TEMPO_INICIO_MS;

  document.getElementById("nickname-estatisticas").textContent = nickname;
  document.getElementById("titulo-jogador").textContent = tituloParaScore(score);

  document.getElementById("stat-score").textContent = `${score} pts`;
  document.getElementById("stat-precisao").textContent = `${Math.round(somaAcuracia / respostas.length)}%`;
  document.getElementById("stat-tempo").textContent = formatarTempo(tempoTotal);
  document.getElementById("stat-melhor").textContent = melhor ? `Question ${melhor.question_id}` : "—";
  document.getElementById("stat-pior").textContent = pior ? `Question ${pior.question_id}` : "—";

  window.scoreFinal = score;
}

function exibirRespostas(medias) {
  const container = document.getElementById("lista-respostas");
  const ordenadas = [...respostas].sort((a, b) => a.question_id - b.question_id);
  container.innerHTML = ordenadas.map((r) => {
    const p = PERGUNTAS.find((q) => q.id === r.question_id);
    const texto = p ? p.estimativa[langue] : "";
    const vraie = p ? p.vraie : null;
    const media = medias && medias[r.question_id] != null ? Math.round(medias[r.question_id]) : null;

    const valores = [r.estimation, vraie, media].filter((v) => v != null && !isNaN(v));
    const maxVal = Math.max(...valores) || 1;

    const linhas = [];
    linhas.push(criarBarra(t("review.your"), r.estimation, maxVal, "voce"));
    if (vraie != null) linhas.push(criarBarra(t("review.true"), vraie, maxVal, "verdadeiro"));
    if (media != null) linhas.push(criarBarra(t("review.average"), media, maxVal, "media"));

    return `<details class="pergunta-resposta">
      <summary>
        <span class="pr-numero">${t("review.question").replace("{n}", r.question_id)}</span>
        <span class="pr-sua">${t("review.your")}: <strong>${r.estimation}</strong></span>
      </summary>
      <div class="pr-corpo">
        <p class="pr-texto">${escapeHtml(texto)}</p>
        <div class="pr-barras">${linhas.join("")}</div>
      </div>
    </details>`;
  }).join("");
}

function criarBarra(rotulo, valor, maxVal, classe) {
  const pct = Math.round((valor / maxVal) * 100);
  return `<div class="pr-linha">
    <span class="pr-rotulo">${escapeHtml(rotulo)}</span>
    <div class="pr-barra"><div class="pr-preenchimento ${classe}" style="width:${pct}%"></div></div>
    <span class="pr-valor">${valor}</span>
  </div>`;
}

async function finalizarEnvio() {
  const statut = document.getElementById("status-envio");
  const urlPrete = !FIREBASE_URL.includes("SEU-PROJET");

  const payload = {
    participant_id: PARTICIPANT_ID,
    nickname: nickname,
    langue: langue,
    score: window.scoreFinal,
    tempo_total_ms: Date.now() - TEMPO_INICIO_MS,
    timestamp_debut: TIMESTAMP_DEBUT,
    timestamp_envoi: new Date().toISOString(),
    n_questions: respostas.length,
    reponses: respostas,
  };

  if (!urlPrete) {
    alternarVisibilidade(statut, true);
    statut.textContent = t("status.demo");
    statut.style.color = "#d97706";
    exibirPlacarDemo();
    exibirRespostas(null);
    return;
  }

  try {
    // 1) Enregistrer les données complètes
    const resp1 = await fetch(`${FIREBASE_URL}/participants.json`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!resp1.ok) throw new Error(`HTTP ${resp1.status}`);

    // 2) Mettre à jour les statistiques agrégées
    await atualizarEstatisticas();

    // 3) Enregistrer l'entrée du classement
    await fetch(`${FIREBASE_URL}/placar.json`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        participant_id: PARTICIPANT_ID,
        nickname: nickname,
        score: window.scoreFinal,
        timestamp: new Date().toISOString(),
      }),
    });

    statut.textContent = t("status.success");
    statut.style.color = "#16a34a";
    alternarVisibilidade(statut, true);

    // 4) Lire le classement
    await carregarPlacar();

    // 5) Lire les moyennes et afficher les réponses
    const medias = await lerMedias();
    exibirRespostas(medias);
  } catch (err) {
    console.error("Échec de l'envoi :", err);
    statut.textContent = t("status.error");
    statut.style.color = "#dc2626";
    alternarVisibilidade(statut, true);
    exibirPlacarDemo();
    exibirRespostas(null);
  }
}

async function lerEstatisticas() {
  const resp = await fetch(`${FIREBASE_URL}/estatisticas.json`);
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  return (await resp.json()) || {};
}

async function atualizarEstatisticas() {
  try {
    const atual = await lerEstatisticas();
    respostas.forEach((r) => {
      const q = String(r.question_id);
      const prev = atual[q] || { soma: 0, n: 0 };
      atual[q] = { soma: (prev.soma || 0) + r.estimation, n: (prev.n || 0) + 1 };
    });
    await fetch(`${FIREBASE_URL}/estatisticas.json`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(atual),
    });
  } catch (e) {
    console.warn("Échec de mise à jour des statistiques :", e);
  }
}

async function lerMedias() {
  try {
    const est = await lerEstatisticas();
    const medias = {};
    Object.entries(est).forEach(([q, v]) => {
      if (v && v.n > 0) medias[q] = v.soma / v.n;
    });
    return medias;
  } catch (e) {
    console.warn("Lecture des moyennes :", e);
    return {};
  }
}

async function carregarPlacar() {
  const container = document.getElementById("top5");
  container.innerHTML = `<li class="placar-carregando">${t("leaderboard.loading")}</li>`;

  try {
    const resp = await fetch(`${FIREBASE_URL}/placar.json`);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const dados = await resp.json() || {};

    const entradas = Object.values(dados)
      .filter((e) => e && typeof e.score === "number")
      .sort((a, b) => b.score - a.score || (a.timestamp || "").localeCompare(b.timestamp || ""));

    if (entradas.length === 0) {
      container.innerHTML = `<li>${t("leaderboard.empty")}</li>`;
      return;
    }

    const minhaPosicao = entradas.findIndex((e) => e.participant_id === PARTICIPANT_ID) + 1;
    document.getElementById("sua-posicao").innerHTML =
      `${t("leaderboard.position")} : <strong>#${minhaPosicao}</strong> / ${entradas.length}`;

    const medalhas = ["🥇", "🥈", "🥉"];
    container.innerHTML = entradas.slice(0, 5).map((e, i) => {
      const medalha = medalhas[i] || `${i + 1}º`;
      const ehVoce = e.participant_id === PARTICIPANT_ID;
      return `<li class="${ehVoce ? "voce" : ""}">
        <span class="medalha">${medalha}</span>
        <span class="nome">${ehVoce ? "★ " : ""}${escapeHtml(e.nickname || "?")}</span>
        <span class="pontos">${e.score} pts</span>
      </li>`;
    }).join("");
  } catch (err) {
    console.error("Lecture du classement :", err);
    document.getElementById("sua-posicao").textContent = t("leaderboard.demo");
    container.innerHTML = "";
  }
}

function exibirPlacarDemo() {
  document.getElementById("sua-posicao").textContent = t("leaderboard.demo");
  document.getElementById("top5").innerHTML =
    `<li class="voce"><span class="medalha">🥇</span>
     <span class="nome">★ ${escapeHtml(nickname)}</span>
     <span class="pontos">${window.scoreFinal} pts</span></li>`;
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/* ------------------------------------------------------------
 * INITIALISATION
 * ---------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  aplicarLangue();

  document.querySelectorAll(".btn-idioma").forEach((btn) => {
    btn.addEventListener("click", () => {
      langue = btn.getAttribute("data-lang");
      aplicarLangue();
    });
  });

  // Accueil : pseudo requis
  document.getElementById("btn-comecar").addEventListener("click", () => {
    const campo = document.getElementById("campo-nickname");
    nickname = campo.value.trim().slice(0, 20);
    if (!nickname) {
      alternarVisibilidade(document.getElementById("erro-nickname"), true);
      campo.focus();
      return;
    }
    alternarVisibilidade(document.getElementById("erro-nickname"), false);

    // Préparer l'ordre des questions et la séquence équilibrée
    ordemPerguntas = embaralhar(PERGUNTAS.map((_, i) => i));
    sequenciaCondicoes = gerarSequenciaCondicoes(PERGUNTAS.length);

    mostrarTela("tela-consentimento");
  });

  document.getElementById("btn-consentir").addEventListener("click", () => mostrarTela("tela-instrucoes"));
  document.getElementById("btn-iniciar").addEventListener("click", () => {
    mostrarTela("tela-pergunta");
    iniciarPergunta();
  });

  document.getElementById("btn-girar").addEventListener("click", girarRoda);
  document.getElementById("btn-continuar-roda").addEventListener("click", mostrarComparacao);

  document.getElementById("btn-maior").addEventListener("click", () => registrarComparacao("superieur"));
  document.getElementById("btn-menor").addEventListener("click", () => registrarComparacao("inferieur"));

  document.getElementById("btn-enviar-estimativa").addEventListener("click", enviarEstimativa);
  document.getElementById("campo-estimativa").addEventListener("keydown", (e) => {
    if (e.key === "Enter") enviarEstimativa();
  });
});
