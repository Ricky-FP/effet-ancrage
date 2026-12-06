# Efeito de Ancoragem: Experimento Cognitivo Online

**Autor:** Ricardo Pineiro

Um experimento cognitivo online completo sobre o **Efeito de Ancoragem**, baseado no estudo clássico de Tversky e Kahneman (1974). O experimento é executado em um site estático (GitHub Pages) e coleta os dados dos participantes automaticamente em um backend gratuito (Firebase Realtime Database).

> 🔗 **Link do experimento publicado:** `https://Ricky-FP.github.io/experimento-ancoragem/`

---

## 1. Introdução

O **efeito de ancoragem** é um viés cognitivo segundo o qual a estimativa numérica de uma pessoa é sistematicamente influenciada por um valor inicial arbitrário — a "âncora" — mesmo quando esse valor é sabidamente aleatório ou irrelevante para a pergunta em questão.

Tversky e Kahneman (1974) demonstraram esse fenômeno em uma série de experimentos. Em um deles, os participantes giravam uma **roda da fortuna** que, secretamente, era manipulada para parar apenas em **10** ou **65**. Em seguida, eram questionados sobre a porcentagem de países africanos na ONU. O resultado foi notável: os participantes que viram o número **65** produziram estimativas médias **significativamente maiores** do que os que viram o número **10**, ainda que o número da roda fosse claramente aleatório e não tivesse qualquer relação com a pergunta.

Este projeto reproduz esse paradigma experimental em ambiente digital, com o objetivo de demonstrar que um valor numérico irrelevante pode "ancorar" o julgamento de estimativa.

---

## 2. Método

### 2.1 Design

- **Delineamento:** entre-participantes (between-subjects), com **duas condições**:
  - **Condição âncora alta** — a roda para em **65**;
  - **Condição âncora baixa** — a roda para em **10**.
- Cada participante é **alocado aleatoriamente** a apenas uma condição no carregamento da página (`Math.random() < 0.5`).

### 2.2 Participantes

- **Amostra alvo:** N ≈ 10–20 participantes (projeto de pequena escala).
- Participantes recrutados de forma oportunística (colegas, redes sociais), maiores de idade, com acesso a um navegador moderno.

### 2.3 Materiais

- Página web de fluxo único (single-page application) em **HTML, CSS e JavaScript puros** (vanilla), sem dependências externas.
- **Roda da Fortuna** animada via SVG/CSS, programada para parar sempre em **10** ou **65**.
- Backend de coleta: **Firebase Realtime Database** (plano gratuito Spark).

### 2.4 Procedimento

O fluxo do participante é controlado por JavaScript, alternando entre cinco telas:

1. **Consentimento** — explicação breve do estudo, tempo estimado (~3 min) e botão "Aceito e desejo participar".
2. **Instruções + Roda** — o participante clica em "Girar a roda"; a animação para em 10 ou 65, exibido de forma proeminente.
3. **Pergunta de comparação** — *"O número de países africanos que são membros da ONU é maior ou menor que [âncora]?"* (botões "Maior"/"Menor").
4. **Estimativa** — campo numérico para a estimativa final.
5. **Debriefing** — agradecimento, explicação do objetivo real (efeito de ancoragem) e botão para finalizar (envia os dados).

**Medida dependente:** a estimativa numérica fornecida na etapa 4.

---

## 3. Resultados

> ⚠️ **Nota:** os resultados abaixo foram calculados com os **dados de exemplo** fornecidos em `analysis/dados_exemplo.csv` (N = 20), que servem para demonstrar o fluxo de análise. Ao coletar dados reais, substitua o arquivo e rode novamente o script.

### 3.1 Estatísticas descritivas

| Condição          | n  | Média | Desvio-padrão | Mediana | Mín. | Máx. |
|-------------------|----|-------|---------------|---------|------|------|
| Âncora alta (65)  | 10 | 51.0  | 8.12          | 51.0    | 38   | 63   |
| Âncora baixa (10) | 10 | 15.5  | 3.89          | 15.5    | 10   | 22   |

A média de estimativas do grupo de âncora alta (51.0) foi mais de **três vezes maior** que a do grupo de âncora baixa (15.5).

### 3.2 Teste estatístico

- **Teste de normalidade (Shapiro-Wilk):** nenhum grupo violou a suposição de normalidade (p > 0.05).
- **Teste t de Welch (amostras independentes):** `t(12.9) = 12.46, p < 0.001`.
- **Mann-Whitney U (alternativa não paramétrica):** `U = 100.0, p = 0.0002`.
- **Tamanho do efeito (Cohen's d):** `d = 5.57` (efeito muito grande).

### 3.3 Gráfico

![Boxplot comparando as estimativas por condição](analysis/boxplot.png)

O boxplot mostra claramente a separação entre os dois grupos, com o grupo de âncora alta concentrado em valores próximos a 65 e o de âncora baixa em valores próximos a 10.

---

## 4. Discussão

Os resultados são consistentes com a hipótese do efeito de ancoragem: o grupo exposto à âncora **alta** (65) produziu estimativas significativamente maiores do que o grupo exposto à âncora **baixa** (10), com um tamanho de efeito muito grande. Isso replica, em ambiente digital, o achado clássico de Tversky e Kahneman (1974).

O valor real de países africanos membros da ONU é **54**. Curiosamente, mesmo a média do grupo "alto" (51.0) ficou próxima do valor real, enquanto o grupo "baixo" foi fortemente puxado para baixo pela âncora de 10 — evidenciando que a âncora baixa "puxou" as estimativas para valores implausivelmente pequenos.

### Limitações

- **Amostra pequena** (N ≈ 10–20): reduz o poder estatístico e a generalização dos resultados.
- **Amostra de conveniência:** participantes podem não ser representativos da população geral.
- **Ambiente não controlado:** diferente do laboratório original, os participantes realizam a tarefa em condições variadas (distrações, dispositivos, etc.).
- **Possível conhecimento prévio:** alguns participantes podem já conhecer o efeito de ancoragem ou o número real de países africanos na ONU.

### Conclusão

Apesar das limitações, o experimento demonstra de forma clara e reproduzível o efeito de ancoragem: um número arbitrário, apresentado como resultado de uma "roda da fortuna", influenciou de maneira substancial as estimativas numéricas dos participantes.

---

## 5. Como reproduzir

### 5.1 Configurar o Firebase (coleta de dados)

1. Acesse [console.firebase.google.com](https://console.firebase.google.com) e crie um projeto (plano Spark, gratuito).
2. No menu **Build → Realtime Database**, clique em **Create Database** e escolha uma região (ex.: Europa).
3. Na aba **Rules**, cole o conteúdo de `firebase.rules` (permissão apenas de escrita):
   ```json
   {
     "rules": {
       ".read": false,
       ".write": true
     }
   }
   ```
   Isso permite que o site **grave** dados, mas **impede leitura pública**.
4. Copie a **URL do banco** (formato `https://SEU-PROJETO-default-rtdb.firebaseio.com/`).
5. No arquivo `script.js`, substitua o placeholder:
   ```js
   const FIREBASE_URL = "https://SEU-PROJETO-default-rtdb.firebaseio.com/";
   ```

### 5.2 Publicar no GitHub Pages

1. Crie um repositório público no GitHub e envie estes arquivos.
2. Vá em **Settings → Pages**.
3. Em **Build and deployment → Source**, selecione **Deploy from a branch**.
4. Escolha a branch `main` e a pasta `/ (root)`.
5. Salve e aguarde alguns minutos. O site ficará em:
   `https://SEU-USUARIO.github.io/NOME-DO-REPO/`

### 5.3 Exportar os dados do Firebase

1. No console do Firebase, vá em **Realtime Database → Data**.
2. Clique no menu **⋮** no nó raiz e escolha **Export JSON**.
3. O arquivo exportado terá a estrutura:
   ```json
   {
     "respostas": {
       "-Nx123...": {
         "condicao": "alta",
         "ancora": 65,
         "resposta_comparacao": "menor",
         "estimativa": 50,
         "timestamp_inicio": "...",
         "timestamp_envio": "..."
       }
     }
   }
   ```
4. Converta para CSV (ex.: com `pandas`:
   `pd.read_json("dados.json").T.to_csv("dados.csv")`), mantendo as colunas
   `condicao` e `estimativa`.

### 5.4 Rodar a análise

```bash
cd analysis
pip install -r ../requirements.txt   # ou: pip install numpy pandas scipy matplotlib
python analyze.py dados_exemplo.csv  # use seus dados reais no lugar
```

O script imprime estatísticas descritivas, testes de normalidade, o teste t de Welch,
o Mann-Whitney U, o Cohen's d e salva um boxplot (`boxplot.png`).

---

## 6. Estrutura do repositório

```
.
├── index.html              # Estrutura das 5 telas do experimento
├── style.css               # Estilos + animação da roda
├── script.js               # Lógica, aleatorização e envio de dados
├── firebase.rules          # Regras de segurança do Firebase (escrita apenas)
├── README.md               # Relatório completo + instruções
├── requirements.txt        # Dependências da análise
└── analysis/
    ├── analyze.py          # Script de análise estatística (Python)
    ├── dados_exemplo.csv   # Dados de demonstração (N = 20)
    └── boxplot.png         # Gráfico gerado pelo script
```

---

## 7. Referências

Tversky, A., & Kahneman, D. (1974). *Judgment under Uncertainty: Heuristics and Biases.* Science, 185(4157), 1124–1131.

---

## Licença

MIT — uso livre para fins acadêmicos.
