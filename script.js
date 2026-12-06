/* ============================================================
   Estudo sobre Estimativas Numéricas — Efeito de Ancoragem
   Lógica do experimento (single-page) + envio de dados
   Baseado em Tversky & Kahneman (1974)
   ============================================================ */

/* ------------------------------------------------------------
 * CONFIGURAÇÃO — SUBSTITUA pela URL do seu Firebase Realtime DB
 * Formato: "https://SEU-PROJETO-default-rtdb.firebaseio.com/"
 * ---------------------------------------------------------- */
const FIREBASE_URL = "https://SEU-PROJETO-default-rtdb.firebaseio.com/";

/* ------------------------------------------------------------
 * ESTADO DA SESSÃO
 * ---------------------------------------------------------- */
const CONDICAO_ALTA = Math.random() < 0.5;          // true = âncora alta
const ANCORA = CONDICAO_ALTA ? 65 : 10;
const CONDICAO = CONDICAO_ALTA ? "alta" : "baixa";
const TIMESTAMP_INICIO = new Date().toISOString();

let respostaComparacao = null;   // "maior" | "menor"
let estimativa = null;           // número inteiro
let rodaGirou = false;

/* ------------------------------------------------------------
 * HELPERS
 * ---------------------------------------------------------- */
function mostrarTela(id) {
  document.querySelectorAll(".tela").forEach((t) => t.classList.remove("ativa"));
  document.getElementById(id).classList.add("ativa");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function alternarVisibilidade(el, visivel) {
  el.classList.toggle("oculto", !visivel);
}

/* ------------------------------------------------------------
 * CONSTRUÇÃO DA RODA (20 segmentos, passos de 5: 0 a 95)
 * ---------------------------------------------------------- */
const ROTULOS = [
  "0", "5", "10", "15", "20", "25", "30", "35", "40", "45",
  "50", "55", "60", "65", "70", "75", "80", "85", "90", "95",
];

function construirRoda() {
  const grupo = document.getElementById("grupo-roda");
  const raio = 140;
  const centro = 150;
  const numSegmentos = ROTULOS.length; // 20
  const passo = 360 / numSegmentos;    // 18°

  for (let i = 0; i < numSegmentos; i++) {
    const a0 = i * passo;
    const a1 = (i + 1) * passo;

    const rad0 = (a0 * Math.PI) / 180;
    const rad1 = (a1 * Math.PI) / 180;

    const x0 = centro + raio * Math.cos(rad0);
    const y0 = centro + raio * Math.sin(rad0);
    const x1 = centro + raio * Math.cos(rad1);
    const y1 = centro + raio * Math.sin(rad1);

    // Fatia (wedge) do segmento
    const caminho = document.createElementNS("http://www.w3.org/2000/svg", "path");
    caminho.setAttribute(
      "d",
      `M ${centro} ${centro} L ${x0} ${y0} A ${raio} ${raio} 0 0 1 ${x1} ${y1} Z`
    );
    caminho.setAttribute("fill", i % 2 === 0 ? "#ffffff" : "#dbeafe");
    caminho.setAttribute("stroke", "#bfdbfe");
    caminho.setAttribute("stroke-width", "1");
    grupo.appendChild(caminho);

    // Rótulo numérico (orientação tangencial)
    const anguloMedio = a0 + passo / 2;
    const radMedio = (anguloMedio * Math.PI) / 180;
    const rx = centro + (raio - 28) * Math.cos(radMedio);
    const ry = centro + (raio - 28) * Math.sin(radMedio);

    const texto = document.createElementNS("http://www.w3.org/2000/svg", "text");
    texto.setAttribute("x", rx);
    texto.setAttribute("y", ry);
    texto.setAttribute("text-anchor", "middle");
    texto.setAttribute("dominant-baseline", "central");
    texto.setAttribute("font-size", "15");
    texto.setAttribute("font-weight", "600");
    texto.setAttribute("fill", "#1f2937");
    texto.setAttribute("transform", `rotate(${anguloMedio + 90} ${rx} ${ry})`);
    texto.textContent = ROTULOS[i];
    grupo.appendChild(texto);
  }
}

/* Calcula a rotação final para que o segmento do âncora fique
   sob o ponteiro (topo da roda). O ponteiro está a 270° (topo). */
function rotacaoParaAncora() {
  const indice = ROTULOS.indexOf(String(ANCORA));
  const anguloCentro = indice * (360 / ROTULOS.length) + 360 / ROTULOS.length / 2;
  const voltas = 5; // número de voltas completas para dar realismo
  return 270 - anguloCentro + 360 * voltas;
}

/* ------------------------------------------------------------
 * LÓGICA DA RODA
 * ---------------------------------------------------------- */
function girarRoda() {
  if (rodaGirou) return;
  rodaGirou = true;

  const grupo = document.getElementById("grupo-roda");
  const btnGirar = document.getElementById("btn-girar");
  alternarVisibilidade(btnGirar, false);

  grupo.style.transform = `rotate(${rotacaoParaAncora()}deg)`;

  // Fallback: garante a revelação mesmo se "transitionend" não disparar
  setTimeout(revelarResultado, 3100);
  grupo.addEventListener("transitionend", revelarResultado, { once: true });
}

function revelarResultado() {
  const resultado = document.getElementById("resultado-roda");
  const btnContinuar = document.getElementById("btn-continuar-roda");
  document.getElementById("valor-ancora").textContent = ANCORA;
  alternarVisibilidade(resultado, true);
  alternarVisibilidade(btnContinuar, true);
}

/* ------------------------------------------------------------
 * PERGUNTA DE COMPARAÇÃO
 * ---------------------------------------------------------- */
function registrarComparacao(resposta) {
  respostaComparacao = resposta;
  mostrarTela("tela-estimativa");
  document.getElementById("campo-estimativa").focus();
}

/* ------------------------------------------------------------
 * ESTIMATIVA
 * ---------------------------------------------------------- */
function enviarEstimativa() {
  const campo = document.getElementById("campo-estimativa");
  const erro = document.getElementById("erro-estimativa");
  const valor = campo.value.trim();

  if (valor === "" || !Number.isInteger(Number(valor)) || Number(valor) < 0) {
    alternarVisibilidade(erro, true);
    campo.focus();
    return;
  }

  estimativa = Number(valor);
  alternarVisibilidade(erro, false);
  mostrarTela("tela-debriefing");
}

/* ------------------------------------------------------------
 * ENVIO DOS DADOS (Firebase Realtime Database via REST)
 * ---------------------------------------------------------- */
async function enviarDados() {
  const btn = document.getElementById("btn-finalizar");
  const status = document.getElementById("status-envio");
  btn.disabled = true;
  btn.textContent = "Enviando...";

  const payload = {
    condicao: CONDICAO,
    ancora: ANCORA,
    resposta_comparacao: respostaComparacao,
    estimativa: estimativa,
    timestamp_inicio: TIMESTAMP_INICIO,
    timestamp_envio: new Date().toISOString(),
  };

  const urlPronta = !FIREBASE_URL.includes("SEU-PROJETO");

  try {
    if (urlPronta) {
      const resp = await fetch(`${FIREBASE_URL}/respostas.json`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      alternarVisibilidade(status, true);
      status.textContent = "✅ Resposta registrada com sucesso. Você já pode fechar a página.";
      status.style.color = "#16a34a";
    } else {
      // Modo demonstração: URL do Firebase ainda não configurada
      console.warn("Firebase não configurado. Dados NÃO enviados:", payload);
      alternarVisibilidade(status, true);
      status.textContent = "Modo demonstração: dados não foram enviados (Firebase não configurado).";
      status.style.color = "#d97706";
    }
  } catch (err) {
    console.error("Falha ao enviar dados:", err);
    alternarVisibilidade(status, true);
    status.textContent = "⚠️ Não foi possível enviar a resposta. Verifique sua conexão.";
    status.style.color = "#dc2626";
  } finally {
    btn.textContent = "Finalizar";
  }
}

/* ------------------------------------------------------------
 * INICIALIZAÇÃO
 * ---------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  construirRoda();

  // Tela 1 → Tela 2
  document.getElementById("btn-consentir").addEventListener("click", () => {
    mostrarTela("tela-roda");
  });

  // Tela 2: girar e continuar
  document.getElementById("btn-girar").addEventListener("click", girarRoda);
  document.getElementById("btn-continuar-roda").addEventListener("click", () => {
    document.getElementById("ancora-comparacao").textContent = ANCORA;
    mostrarTela("tela-comparacao");
  });

  // Tela 3: comparação
  document.getElementById("btn-maior").addEventListener("click", () => registrarComparacao("maior"));
  document.getElementById("btn-menor").addEventListener("click", () => registrarComparacao("menor"));

  // Tela 4: estimativa (botão + tecla Enter)
  document.getElementById("btn-enviar-estimativa").addEventListener("click", enviarEstimativa);
  document.getElementById("campo-estimativa").addEventListener("keydown", (e) => {
    if (e.key === "Enter") enviarEstimativa();
  });

  // Tela 5: debriefing → envia dados
  document.getElementById("btn-finalizar").addEventListener("click", enviarDados);
});
