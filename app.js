let progress = {};
let currentPage = "overview";

try {
  progress = JSON.parse(localStorage.getItem("aranha-academy-progress") || "{}");
} catch (error) {
  console.warn("Não foi possível ler o progresso salvo.", error);
  progress = {};
}
if (!progress || typeof progress !== "object" || Array.isArray(progress)) {
  console.warn("Formato de progresso inválido. Iniciando com progresso vazio.");
  progress = {};
}

function setProgress(section, completed) {
  progress[section] = completed;
  try {
    localStorage.setItem("aranha-academy-progress", JSON.stringify(progress));
  } catch (error) {
    alert("Não foi possível salvar neste navegador.");
  }
  renderPage(currentPage);
}

document.querySelectorAll(".nav-item").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    renderPage(button.dataset.page);
    document.querySelector("#sidebar").classList.remove("sidebar-open");
  });
});
document.querySelector("#mobile-menu").addEventListener("click", () => {
  document.querySelector("#sidebar").classList.toggle("sidebar-open");
});

const lessons = [
  { id:"fundamentos", title:"Fundamentos da computação", desc:"Como computadores, sistemas e software se conectam.", tag:"BASE" },
  { id:"logica", title:"Lógica de programação", desc:"Algoritmos, condições, repetições e resolução de problemas.", tag:"FUNDAMENTOS" },
  { id:"python", title:"Python: do básico à prática", desc:"Sintaxe, estruturas de dados, funções e pequenos programas.", tag:"PRIORIDADE" },
  { id:"oop", title:"Programação orientada a objetos", desc:"Classes, objetos, encapsulamento e organização de código.", tag:"PYTHON" },
  { id:"git", title:"Git e GitHub", desc:"Versionamento, commits, branches e portfólio.", tag:"FERRAMENTAS" },
  { id:"web", title:"Desenvolvimento web", desc:"HTML, CSS, JavaScript e integração de interfaces.", tag:"COMPLEMENTAR" },
  { id:"database", title:"Banco de dados", desc:"Modelagem, SQL, relacionamentos e persistência.", tag:"BACK-END" },
  { id:"engineering", title:"Engenharia de Software", desc:"Requisitos, arquitetura, testes e qualidade.", tag:"AVANÇADO" }
];

const pageNames = {
  overview:"VISÃO GERAL", today:"AULA DE HOJE", curriculum:"MINHA FORMAÇÃO", python:"LABORATÓRIO PYTHON", editor:"ESCREVER CÓDIGO",
  projects:"PROJETOS", assessments:"AVALIAÇÕES", english:"INGLÊS", enem:"PREPARAÇÃO ENEM"
};

function completedCount() { return Object.values(progress).filter(Boolean).length; }
function progressPercent() { return Math.round(completedCount() / lessons.length * 100); }
function renderPage(page) {
  currentPage = page;
  document.querySelector("#breadcrumb-current").textContent = pageNames[page] || "VISÃO GERAL";
  const content = document.querySelector("#page-content");
  const views = {
    overview: overviewView, today: todayView, flashcards: flashcardsView, curriculum: curriculumView, python: pythonView, editor: editorView,
    projects: projectsView, assessments: assessmentsView, english: englishView, enem: enemView
  };
  try {
    content.innerHTML = (views[page] || overviewView)();
  } catch (error) {
    console.error("Falha ao renderizar a página " + page, error);
    content.innerHTML = `<section style="max-width:760px;margin:48px auto;padding:28px;border:1px solid #744;background:#211719;border-radius:14px;color:#fff;font:14px/1.6 Arial,sans-serif"><h1 style="margin-top:0">A tela encontrou um erro</h1><p>A Aranha Academy conseguiu abrir, mas ocorreu uma falha ao montar este conteúdo.</p><pre style="white-space:pre-wrap;color:#ffb4b4">${String(error && error.stack || error)}</pre><button onclick="location.reload()" style="padding:10px 16px;border:0;border-radius:8px;cursor:pointer">Recarregar página</button></section>`;
    return;
  }
  content.querySelectorAll(".challenge-answer").forEach(answer => {
    const key = "aranha-" + answer.dataset.answerKey;
    answer.value = localStorage.getItem(key) || "";
    answer.addEventListener("input", () => {
      try { localStorage.setItem(key, answer.value); } catch (error) {}
    });
  });
  if (page === "editor") {
    const editor = content.querySelector("#code-editor");
    const status = content.querySelector("#code-save-status");
    const resetButton = content.querySelector("#code-reset");
    const clearButton = content.querySelector("#code-clear");
    const runButton = content.querySelector("#code-run");
    const output = content.querySelector("#code-output");
    const runStatus = content.querySelector("#code-run-status");
    const savedCode = localStorage.getItem("aranha-code-draft");
    editor.value = savedCode === null ? starterPythonCode : savedCode;
    editor.addEventListener("input", () => {
      try {
        localStorage.setItem("aranha-code-draft", editor.value);
        status.textContent = "Salvo automaticamente";
      } catch (error) {
        status.textContent = "Não foi possível salvar neste navegador";
      }
    });
    resetButton.addEventListener("click", () => {
      editor.value = starterPythonCode;
      editor.dispatchEvent(new Event("input"));
      editor.focus();
    });
    clearButton.addEventListener("click", () => {
      editor.value = "";
      editor.dispatchEvent(new Event("input"));
      editor.focus();
    });
    runButton.addEventListener("click", async () => {
      runButton.disabled = true;
      runButton.textContent = "Executando...";
      runStatus.textContent = "Carregando Python...";
      output.textContent = "";
      output.classList.remove("output-error");
      try {
        const pyodide = await loadPythonRuntime();
        let printed = "";
        pyodide.setStdout({ batched: value => { printed += value + "\\n"; } });
        pyodide.setStderr({ batched: value => { printed += value + "\\n"; } });
        pyodide.setStdin({ stdin: () => window.prompt("Digite um valor para o programa:") ?? "" });
        await pyodide.runPythonAsync(editor.value);
        output.textContent = printed || "Programa executado. Nenhuma saída foi exibida.";
        runStatus.textContent = "Execução concluída";
      } catch (error) {
        output.textContent = String(error && error.message || error);
        output.classList.add("output-error");
        runStatus.textContent = "Ocorreu um erro";
      } finally {
        runButton.disabled = false;
        runButton.textContent = "▶ Executar código";
      }
    });
  }
  content.querySelectorAll("[data-toggle-progress]").forEach(button => {
    button.addEventListener("click", () => setProgress(button.dataset.toggleProgress, !progress[button.dataset.toggleProgress]));
  });
}

function overviewView() {
  const pct = progressPercent();
  const next = lessons.find(item => !progress[item.id]) || lessons[0];
  return `
    <div class="welcome-row"><div><div class="eyebrow">SEU ESPAÇO DE DESENVOLVIMENTO</div><h1>Henrique, bem-vindo<span class="purple-dot">.</span></h1><p class="muted">Sua formação continua. A próxima etapa é aprender a organizar programas com objetos.</p></div><div class="date-chip">✦ &nbsp; PLANO DE FORMAÇÃO</div></div>
    <section class="hero-card"><div class="hero-copy"><div class="eyebrow light">ARANHA ACADEMY · FORMAÇÃO CONTÍNUA</div><h2>Aprender a pensar.<br><span>Construir melhor.</span></h2><p>Uma formação prática em Engenharia de Software, com Python como linguagem principal e evolução passo a passo.</p><button class="hero-btn" data-goto="today">Abrir aula de hoje <b>↗</b></button></div><div class="hero-graphic"><div class="hero-grid"></div><div class="code-window"><div class="window-dots"><i></i><i></i><i></i></div><code><span>def</span> construir_futuro():<br>&nbsp;&nbsp; conhecimento = <em>"constante"</em><br>&nbsp;&nbsp; prática = <em>True</em><br>&nbsp;&nbsp; <span>return</span> evolução</code></div><div class="graphic-orbit"></div></div></section>
    <section class="today-preview"><div><span class="eyebrow">AULA DE HOJE</span><h2>Aula 5 · Programação Orientada a Objetos</h2><p>Classes, objetos, atributos e métodos em Python. Sua próxima etapa da formação.</p></div><button class="hero-btn" data-goto="today">Começar aula →</button></section>
    <div class="section-heading"><div><div class="eyebrow">ACOMPANHAMENTO</div><h2>Seu painel</h2></div><span class="muted tiny">PROGRESSO PESSOAL</span></div>
    <div class="stats-grid">
      <article class="stat-card"><div class="stat-icon violet">▤</div><span class="stat-label">MÓDULOS CONCLUÍDOS</span><strong>${completedCount()}<small> / ${lessons.length}</small></strong><div class="stat-foot">Etapas da formação</div></article>
      <article class="stat-card"><div class="stat-icon blue">⌘</div><span class="stat-label">PROGRESSO GERAL</span><strong>${pct}<small>%</small></strong><div class="mini-track"><i style="width:${pct}%"></i></div></article>
      <article class="stat-card"><div class="stat-icon pink">◈</div><span class="stat-label">PROJETOS</span><strong>0<small> publicados</small></strong><div class="stat-foot">Seu portfólio começa aqui</div></article>
    </div>
    <div class="dashboard-grid"><section class="panel next-panel"><div class="panel-top"><div><div class="eyebrow">PRÓXIMA ETAPA</div><h3>Continue aprendendo</h3></div><span class="panel-symbol">↗</span></div><div class="next-lesson"><div class="lesson-symbol">⌘</div><div><span class="tag">${next.tag}</span><h4>${next.title}</h4><p>${next.desc}</p></div></div><button class="text-btn" data-goto="curriculum">Abrir trilha de formação <span>→</span></button></section>
    <section class="panel focus-panel"><div class="eyebrow">FOCO PRINCIPAL</div><div class="focus-icon">Py</div><h3>Python primeiro.</h3><p>Vamos aprofundar sua base em Python antes de avançar para outras linguagens.</p><button class="text-btn" data-goto="python">Ir ao laboratório <span>→</span></button></section></div>
    <div class="section-heading lower"><div><div class="eyebrow">MAPA DA JORNADA</div><h2>Áreas da formação</h2></div></div>
    <div class="area-grid"><button class="area-card" data-goto="python"><span>⌘</span><b>Programação</b><small>Python e lógica</small></button><button class="area-card" data-goto="projects"><span>◈</span><b>Prática</b><small>Projetos e portfólio</small></button><button class="area-card" data-goto="english"><span>文</span><b>Inglês</b><small>Idioma para tecnologia</small></button><button class="area-card" data-goto="enem"><span>✳</span><b>ENEM</b><small>Preparação acadêmica</small></button></div>`;
}


function todayView(){return `
<div class="lesson-hero lesson-hero-wide">
 <div><div class="eyebrow">FORMAÇÃO EM ENGENHARIA DE SOFTWARE · AULA 05</div><h1>Programação Orientada a Objetos<span class="purple-dot">.</span></h1><p>Da lógica procedural à modelagem de sistemas: você vai construir soluções usando classes e objetos, sem receber o código pronto.</p><div class="lesson-meta"><span>PYTHON</span><span>NÍVEL: INTERMEDIÁRIO INICIAL</span><span>SESSÃO ESTIMADA: 3H15</span></div></div><div class="lesson-number">05</div>
</div>
 <section class="lesson-reader" aria-label="Leitor da aula">
  <div class="reader-copy"><span class="reader-icon" aria-hidden="true">♫</span><div><b>Ouvir conteúdo da aula</b><small>Leitura em voz alta do texto e das explicações desta página.</small></div></div>
  <div class="reader-controls">
   <button type="button" class="reader-btn reader-play" onclick="startLessonReader()">▶ Ouvir aula</button>
   <button type="button" class="reader-btn" onclick="pauseLessonReader()">Ⅱ Pausar</button>
   <button type="button" class="reader-btn" onclick="resumeLessonReader()">▶ Continuar</button>
   <button type="button" class="reader-btn reader-stop" onclick="stopLessonReader()">■ Parar</button>
  </div>
  <div class="reader-settings"><label for="reader-voice">Voz</label><select id="reader-voice" aria-label="Escolher voz da leitura"><option value="">Carregando vozes disponíveis...</option></select><label for="reader-rate">Velocidade</label><div class="reader-rate-controls"><button type="button" class="reader-btn" onclick="changeLessonRate(-0.1)" aria-label="Diminuir velocidade">−</button><select id="reader-rate" aria-label="Velocidade da leitura"><option value="0.7">0,7×</option><option value="0.8">0,8×</option><option value="0.9">0,9×</option><option value="1" selected>1× · Normal</option><option value="1.1">1,1×</option><option value="1.2">1,2×</option><option value="1.3">1,3×</option><option value="1.4">1,4×</option><option value="1.5">1,5×</option><option value="1.6">1,6×</option></select><button type="button" class="reader-btn" onclick="changeLessonRate(0.1)" aria-label="Aumentar velocidade">+</button></div><span id="reader-status" role="status" aria-live="polite">Pronto para ler.</span></div>
 </section>
<section class="session-plan">
 <div class="session-plan-head"><div><div class="section-kicker">PLANO DA SESSÃO</div><h2>O percurso de hoje</h2><p>Tempo estimado de trabalho ativo. Faça uma pausa curta quando precisar.</p></div><span class="session-total">195 min</span></div>
 <div class="session-timeline">
  <div><i>01</i><b>Recuperação da Aula 4</b><span>10 min</span><small>Relembrar conceitos sem consultar anotações.</small></div>
  <div><i>02</i><b>Revisão aplicada</b><span>15 min</span><small>Interpretar um problema e identificar dados e comportamentos.</small></div>
  <div><i>03</i><b>Reforço completo da Aula 4</b><span>35 min</span><small>Revisar variáveis, tipos, entradas, conversões, operadores, condições e porcentagem.</small></div>
  <div><i>04</i><b>Conteúdo novo</b><span>25 min</span><small>Classes, instâncias, atributos, métodos, self e __init__.</small></div>
  <div><i>05</i><b>Estudo em vídeo</b><span>20 min</span><small>Assistir a um trecho selecionado e registrar dúvidas.</small></div>
  <div><i>06</i><b>Laboratório de implementação</b><span>40 min</span><small>Resolver tarefas sem código inicial nem passo a passo.</small></div>
  <div><i>07</i><b>Desafio de projeto</b><span>30 min</span><small>Construir uma solução completa com critérios de aceitação.</small></div>
  <div><i>08</i><b>Avaliação</b><span>10 min</span><small>Questões de interpretação e análise de código.</small></div>
  <div><i>09</i><b>Fechamento e registro</b><span>10 min</span><small>Explicar decisões e anotar o que precisa de revisão.</small></div>
 </div>
</section>


<div class="lesson-main lesson-main-wide">
 <section class="lesson-section chat-message teacher-message"><div class="message-head"><span class="message-avatar">A</span><div><b>Professor</b><small>ABERTURA DA AULA</small></div></div><h2>Objetivo de aprendizagem</h2><p>Ao final, você deverá conseguir modelar um problema simples com classes, criar objetos independentes, definir estado e comportamento, e explicar por que escolheu essa estrutura.</p><div class="outcome-grid"><div><b>Você precisa compreender</b><small>Classe, objeto, instância, atributo, método, construtor e self.</small></div><div><b>Você precisa demonstrar</b><small>Conseguir projetar e implementar uma solução sem copiar um exemplo.</small></div><div><b>Você precisa justificar</b><small>Explicar como os objetos colaboram e por que a modelagem faz sentido.</small></div></div></section>
 <section class="lesson-section"><div class="section-kicker">01 · RECUPERAÇÃO DA AULA 4</div><h2>O que ficou da última aula?</h2><p>Na Aula 4, o conteúdo originalmente planejado em Java foi adaptado para Python, conforme sua preferência. O foco foi consolidar fundamentos: variáveis e tipos, <code>type()</code>, entrada e saída com <code>input()</code> e <code>print()</code>, conversões, operadores, condicionais, indentação e cálculo de porcentagem. A aplicação foi um sistema de compras com desconto de 10%.</p><div class="recap-grid"><div><b>Dados</b><small>int, float, str, bool e atribuição de valores.</small></div><div><b>Entrada e saída</b><small>Receber informações, converter tipos e exibir resultados.</small></div><div><b>Decisão</b><small>Operadores relacionais e lógicos, if/else.</small></div><div><b>Aplicação</b><small>Regra de negócio simples: calcular desconto e total.</small></div></div><div class="teacher-note"><b>Recuperação ativa · 10 minutos</b><p>Sem abrir a aula anterior, escreva em papel ou no campo de notas três coisas: como converter uma entrada em número, como uma condição decide um caminho e como calcular um desconto percentual. Depois confira suas anotações. Não é para decorar, é para descobrir o que você realmente lembra.</p></div></section>
 
 <section class="lesson-section aula4-review-section">
  <div class="section-kicker">02 · REFORÇO COMPLETO DA AULA 4</div>
  <h2>Vamos reconstruir a base, sem pular etapas.</h2>
  <p>Esta parte é uma revisão de verdade, não um resumo de cinco linhas. Vamos retomar os mesmos assuntos da Aula 4 com explicações novas, exemplos diferentes e exercícios que exigem mais raciocínio. A POO continua sendo o próximo assunto, mas primeiro vamos deixar os fundamentos firmes.</p>
  <div class="review-callout"><b>Meta desta revisão</b><span>Conseguir receber dados, escolher os tipos corretos, fazer cálculos, comparar valores e construir decisões com segurança.</span></div>

  <div class="review-topic">
   <span class="review-topic-number">01</span><div><h3>Variáveis: guardar informações</h3>
   <p>Uma variável é um nome associado a um valor. Pense nela como uma etiqueta em uma caixa: o nome ajuda a identificar o que está guardado. O sinal <code>=</code> atribui um valor, não compara dois valores.</p>
   <pre class="review-code"><code>nome_livro = "O Hobbit"
quantidade = 3
preco = 42.90
disponivel = True</code></pre>
   <p>O valor pode ser atualizado durante o programa. Escolha nomes que expliquem o conteúdo, como <code>preco_total</code>, em vez de nomes vagos como <code>x</code>.</p></div>
  </div>
  <div class="review-topic">
   <span class="review-topic-number">02</span><div><h3>Tipos de dados e <code>type()</code></h3>
   <p>O tipo indica que espécie de informação está sendo armazenada. Os quatro tipos fundamentais desta revisão são:</p>
   <div class="review-type-grid"><div><b>int</b><span>Número inteiro</span><code>idade = 16</code></div><div><b>float</b><span>Número decimal</span><code>preco = 19.90</code></div><div><b>str</b><span>Texto</span><code>nome = "Ana"</code></div><div><b>bool</b><span>Verdadeiro ou falso</span><code>ativo = True</code></div></div>
   <p>Use <code>type(valor)</code> para descobrir o tipo. Isso é útil quando o resultado não se comporta como você esperava.</p>
   <pre class="review-code"><code>preco = 19.90
print(type(preco))</code></pre>
   <p>A saída será <code>&lt;class 'float'&gt;</code>, porque o valor tem parte decimal.</p></div>
  </div>
  <div class="review-topic">
   <span class="review-topic-number">03</span><div><h3>Entrada e saída: <code>input()</code> e <code>print()</code></h3>
   <p><code>input()</code> recebe o que a pessoa digita. Um detalhe que costuma causar confusão: o resultado de <code>input()</code> é texto (<code>str</code>), mesmo quando a pessoa digita números.</p>
   <pre class="review-code"><code>nome = input("Nome do cliente: ")
print("Bem-vindo,", nome)</code></pre>
   <p>Para mostrar resultados, use <code>print()</code>. Você também pode organizar mensagens com f-strings:</p>
   <pre class="review-code"><code>produto = "Caderno"
preco = 12.5
print(f"{produto}: R$ {preco:.2f}")</code></pre>
  </div></div>
  <div class="review-topic">
   <span class="review-topic-number">04</span><div><h3>Conversão de tipos</h3>
   <p>Se precisar fazer contas com algo recebido por <code>input()</code>, converta o texto para número. Use <code>int()</code> para inteiros e <code>float()</code> para valores decimais.</p>
   <pre class="review-code"><code>quantidade = int(input("Quantidade: "))
preco = float(input("Preço unitário: "))
total = quantidade * preco
print(f"Total: R$ {total:.2f}")</code></pre>
   <p>Sem a conversão, o sinal <code>+</code> pode juntar textos em vez de somar números. Por exemplo, juntar <code>"2"</code> com <code>"3"</code> produz <code>"23"</code>, não <code>5</code>.</p>
  </div></div>
  <div class="review-topic">
   <span class="review-topic-number">05</span><div><h3>Operadores: fazer contas e comparações</h3>
   <div class="review-operator-grid"><div><b>Aritméticos</b><span><code>+</code> soma · <code>-</code> subtração · <code>*</code> multiplicação · <code>/</code> divisão · <code>%</code> resto</span></div><div><b>Comparação</b><span><code>==</code> igual · <code>!=</code> diferente · <code>&gt;</code> maior · <code>&lt;</code> menor · <code>&gt;=</code> maior ou igual</span></div><div><b>Lógicos</b><span><code>and</code> exige as duas condições · <code>or</code> aceita pelo menos uma · <code>not</code> inverte o resultado</span></div></div>
   <p>Atenção à diferença: <code>=</code> guarda um valor; <code>==</code> pergunta se dois valores são iguais. O operador <code>%</code> devolve o resto da divisão e pode ajudar a identificar números pares.</p>
  </div></div>
  <div class="review-topic">
   <span class="review-topic-number">06</span><div><h3>Decisões com <code>if</code>, <code>elif</code> e <code>else</code></h3>
   <p>Uma condição permite que o programa escolha o que fazer. O <code>if</code> testa uma condição; o <code>elif</code> testa outra possibilidade; o <code>else</code> cobre os casos restantes.</p>
   <pre class="review-code"><code>estoque = 4

if estoque > 5:
    print("Estoque suficiente")
elif estoque > 0:
    print("Estoque baixo")
else:
    print("Produto indisponível")</code></pre>
   <p><b>Indentação importa:</b> os espaços antes de <code>print()</code> indicam que a linha pertence à condição. Em Python, isso faz parte da estrutura do programa, não é decoração.</p>
  </div></div>
  <div class="review-topic">
   <span class="review-topic-number">07</span><div><h3>Porcentagem aplicada a uma compra</h3>
   <p>Para calcular 10% de um valor, multiplique o valor por <code>0.10</code>. Para descobrir o preço com desconto, subtraia o desconto do preço original.</p>
   <pre class="review-code"><code>preco = 150.00
desconto = preco * 0.10
total = preco - desconto
print(f"Desconto: R$ {desconto:.2f}")
print(f"Total: R$ {total:.2f}")</code></pre>
   <p>Neste exemplo, o desconto é R$ 15,00 e o total fica R$ 135,00. O programa precisa separar as etapas para não confundir o valor do desconto com o preço final.</p>
  </div></div>

  <section class="review-videos">
   <div class="section-kicker">VÍDEOS NOVOS · EXPLICAÇÕES ALTERNATIVAS</div><h3>Assista para reforçar cada parte</h3>
   <p>Separei aulas diferentes do vídeo de POO que aparece mais abaixo. Assista na ordem e pause quando o professor apresentar um exemplo para tentar prever o resultado.</p>
   <a class="review-video-card" href="https://www.youtube.com/watch?v=dfwA6Zj1LB4" target="_blank" rel="noopener"><img src="https://img.youtube.com/vi/dfwA6Zj1LB4/hqdefault.jpg" alt="Miniatura do vídeo sobre variáveis, tipos de dados e operadores"><span><small>HASHTAG PROGRAMAÇÃO · FUNDAMENTOS</small><b>Variáveis, tipos de dados e operadores</b><em>Assista ao vídeo ↗</em></span></a>
   <a class="review-video-card" href="https://www.youtube.com/watch?v=hdDHg1p3YVc" target="_blank" rel="noopener"><img src="https://img.youtube.com/vi/hdDHg1p3YVc/hqdefault.jpg" alt="Miniatura do Curso em Vídeo sobre tipos primitivos e soma em Python"><span><small>CURSO EM VÍDEO · TIPOS PRIMITIVOS</small><b>Tipos primitivos, entrada e soma em Python</b><em>Assista ao vídeo ↗</em></span></a>
   <a class="review-video-card" href="https://www.youtube.com/watch?v=t72JckahXfk" target="_blank" rel="noopener"><img src="https://img.youtube.com/vi/t72JckahXfk/hqdefault.jpg" alt="Miniatura da aula sobre if, else e comparações"><span><small>HASHTAG PROGRAMAÇÃO · DECISÕES</small><b>Condições, comparações, if, else e elif</b><em>Assista ao vídeo ↗</em></span></a>
  </section>

  <section class="review-practice">
   <div class="section-kicker">EXERCÍCIOS · REVISÃO COM NÍVEL MAIS ALTO</div><h3>Parte A · Interpretação e raciocínio</h3>
   <p>São oito questões de múltipla escolha. Leia o enunciado com atenção: algumas exigem acompanhar mais de uma operação.</p>
   <div class="quiz-question"><b>1. O programa recebe dois valores com input(): "12" e "8". Depois executa resultado = primeiro + segundo, sem conversão. O que acontece?</b>${quiz("r4q1",["O resultado será 20","O resultado será 128, pois os textos são concatenados","O Python converte automaticamente para float","O programa sempre apresenta erro de sintaxe","O resultado será 12.8"])}</div>
   <div class="quiz-question"><b>2. Uma loja recebe o preço como texto e precisa calcular 3 unidades. Qual linha converte corretamente o preço para decimal?</b>${quiz("r4q2",["preco = str(input())","preco = bool(input())","preco = float(input())","preco = type(input())","preco = input(float)"])}</div>
   <div class="quiz-question"><b>3. Considere: valor = 17; resultado = valor // 5. Qual será o resultado?</b>${quiz("r4q3",["2","3","3.4","4","5"])}</div>
   <div class="quiz-question"><b>4. Qual expressão verifica se estoque é maior que zero E se ativo é verdadeiro?</b>${quiz("r4q4",["estoque > 0 or ativo == True","estoque = 0 and ativo","estoque > 0 and ativo == True","estoque < 0 and ativo == False","estoque == ativo"])}</div>
   <div class="quiz-question"><b>5. Um produto custa R$ 240. O desconto é de 15%. Qual é o preço final?</b>${quiz("r4q5",["R$ 36,00","R$ 204,00","R$ 215,00","R$ 225,00","R$ 276,00"])}</div>
   <div class="quiz-question"><b>6. Um programa deve mostrar "Aprovado" quando nota for maior ou igual a 7. Qual condição representa exatamente essa regra?</b>${quiz("r4q6",["nota > 7","nota == 7","nota <= 7","nota >= 7","nota != 7"])}</div>
   <div class="quiz-question"><b>7. Observe: saldo = 100; compra = 130. A condição if compra <= saldo: será verdadeira?</b>${quiz("r4q7",["Sim, porque 130 é maior que 100","Sim, porque os dois valores são positivos","Não, porque 130 é maior que o saldo de 100","Não, porque o operador <= compara textos","Não, porque saldo deveria ser float"])}</div>
   <div class="quiz-question"><b>8. Em Python, por que o bloco de comandos de um if precisa estar indentado?</b>${quiz("r4q8",["Para o programa executar mais rápido","Para indicar quais instruções pertencem ao bloco condicional","Para transformar int em float","Para declarar uma variável global","Para substituir os dois-pontos"])}</div>
   <button class="hero-btn" onclick="gradeAula4ReviewQuiz()">Corrigir revisão da Aula 4</button><div id="aula4-review-result" class="feedback" aria-live="polite"></div>
  </section>

  <section class="review-practice">
   <div class="section-kicker">PARTE B · DESAFIOS DE CÓDIGO</div><h3>Agora resolva sem alternativas</h3>
   <p>Não há código inicial nem solução escondida. Você precisa planejar, escrever, executar e testar. Os desafios começam com aplicação e terminam com uma regra de negócio mais trabalhosa.</p>
   <article class="review-challenge"><span>DESAFIO 01 · INTERMEDIÁRIO</span><h4>Resumo de compra</h4><p>Peça o nome de um produto, seu preço unitário e a quantidade comprada. Calcule o subtotal. Se o subtotal for igual ou superior a R$ 200, aplique 12% de desconto; caso contrário, não aplique desconto. Exiba nome, quantidade, subtotal, desconto e total final, com duas casas decimais.</p><small>Teste também uma compra abaixo de R$ 200 e outra exatamente em R$ 200.</small><label class="challenge-answer-label" for="review-answer-1">Sua resolução em Python</label><textarea id="review-answer-1" class="challenge-answer" data-answer-key="aula5-review-1" spellcheck="false" placeholder="Escreva seu código para resolver este desafio..."></textarea></article>
   <article class="review-challenge"><span>DESAFIO 02 · INTERMEDIÁRIO AVANÇADO</span><h4>Classificador de desempenho</h4><p>Receba três notas de um estudante, calcule a média e classifique: média a partir de 7 = "Aprovado"; de 5 até abaixo de 7 = "Recuperação"; abaixo de 5 = "Reprovado". Se alguma nota estiver abaixo de 0 ou acima de 10, informe que os dados são inválidos e não classifique.</p><small>Teste limites: 0, 5, 7 e 10. Pense na ordem das condições.</small><label class="challenge-answer-label" for="review-answer-2">Sua resolução em Python</label><textarea id="review-answer-2" class="challenge-answer" data-answer-key="aula5-review-2" spellcheck="false" placeholder="Escreva seu código para resolver este desafio..."></textarea></article>
   <article class="review-challenge"><span>DESAFIO 03 · DESAFIO DE LÓGICA</span><h4>Caixa de livraria com regras combinadas</h4><p>Receba o preço de um livro e a quantidade. Calcule o subtotal. A livraria oferece 5% de desconto para subtotal a partir de R$ 100 e 10% a partir de R$ 250. Clientes cadastrados recebem mais 3 pontos percentuais de desconto, mas o desconto total nunca pode passar de 15%. Se a quantidade ou o preço forem menores ou iguais a zero, rejeite a operação. Mostre o subtotal, percentual aplicado, valor descontado e total final.</p><small>Você precisará combinar entrada, conversão, operadores, condições e porcentagem. Teste valores nos limites de R$ 100 e R$ 250.</small><label class="challenge-answer-label" for="review-answer-3">Sua resolução em Python</label><textarea id="review-answer-3" class="challenge-answer" data-answer-key="aula5-review-3" spellcheck="false" placeholder="Escreva seu código para resolver este desafio..."></textarea></article>
  </section>
 </section>
<section class="lesson-section"><div class="section-kicker">02 · CONCEITOS E MODELO MENTAL</div><h2>Por que existe orientação a objetos?</h2><p>Em programas pequenos, variáveis e funções isoladas podem bastar. Quando o sistema cresce, dados relacionados e operações sobre esses dados precisam de organização. A orientação a objetos permite agrupar estado e comportamento em unidades chamadas objetos.</p><div class="concept-pair"><div><span>CLASSE</span><b>Modelo</b><small>Define estrutura e comportamento possíveis.</small></div><div class="concept-arrow">→</div><div><span>OBJETO</span><b>Instância</b><small>Uma entidade criada a partir da classe, com seu próprio estado.</small></div></div><p><b>Atributo</b> é um dado associado ao objeto. <b>Método</b> é uma função definida na classe que descreve um comportamento. <code>self</code> referencia a instância que está executando o método. <code>__init__</code> inicializa o estado quando uma instância é criada.</p><div class="teacher-note"><b>Distinção importante</b><p>A classe não é o objeto. A classe define como objetos daquele tipo podem ser estruturados. Duas instâncias da mesma classe podem manter dados diferentes.</p></div></section>
 <section class="lesson-section"><div class="section-kicker">03 · LEITURA TÉCNICA</div><h2>Analise antes de escrever.</h2><p>Considere uma aplicação de biblioteca. O sistema precisa representar livros, leitores e empréstimos. Antes de programar, pense quais informações pertencem a cada entidade e quais ações o sistema precisa oferecer. Essa etapa de modelagem evita transformar todo problema em uma coleção desorganizada de variáveis.</p><div class="analysis-table"><div><b>Elemento</b><b>Pergunta de projeto</b></div><div><span>Estado</span><span>Quais dados precisam continuar associados à entidade?</span></div><div><span>Comportamento</span><span>Quais operações fazem sentido para essa entidade?</span></div><div><span>Responsabilidade</span><span>O que essa classe deve fazer e o que pertence a outra?</span></div></div></section>
 <section class="lesson-section"><div class="section-kicker">04 · VÍDEO DE ESTUDO</div><h2>Aprofundamento em classes e objetos</h2><p>Use o vídeo como apoio para consolidar os conceitos. Não copie o código durante a explicação: pause e tente prever o resultado antes de continuar.</p><a class="video-feature" href="https://www.youtube.com/watch?v=97A_Cyyh-eU" target="_blank" rel="noopener"><img src="https://img.youtube.com/vi/97A_Cyyh-eU/hqdefault.jpg" alt="Miniatura da aula em português sobre classes e orientação a objetos em Python"><div class="video-feature-info"><span class="section-kicker">HASHTAG PROGRAMAÇÃO · EM PORTUGUÊS</span><b>Como Funcionam Classes e Programação Orientada a Objetos em Python</b><small>Explicação em português com exemplo prático · cerca de 10 minutos</small><em>Assistir aula em português ↗</em></div></a><p class="muted-note">Para aprofundar depois, consulte também a <a href="https://www.youtube.com/playlist?list=PLHz_AreHm4dn_RXXoa3Ameh77f95Hgwv3" target="_blank" rel="noopener">playlist de POO em Python do Curso em Vídeo</a>, também em português.</p></section>
 <section class="lesson-section"><div class="section-kicker">05 · LABORATÓRIO AUTÔNOMO</div><h2>Agora você implementa. Sem molde.</h2><p>Não há código inicial, pseudocódigo ou sequência de comandos. Leia os requisitos, planeje a solução e escreva do zero. Se travar, descreva primeiro o problema com suas palavras; peça uma pista conceitual, não a resposta pronta.</p><div class="challenge-brief"><div class="challenge-level">DESAFIO 01 · MODELAGEM</div><h3>Cadastro de biblioteca</h3><p>Implemente um pequeno domínio de biblioteca com as seguintes regras:</p><ul><li>Deve existir uma classe que represente um livro e mantenha título, autor e disponibilidade.</li><li>O sistema deve permitir consultar os dados de um livro sem acessar diretamente a representação interna do objeto.</li><li>Deve ser possível registrar empréstimo e devolução, respeitando o estado atual de disponibilidade.</li><li>Uma operação inválida não pode alterar o estado do objeto.</li><li>Crie pelo menos três instâncias e demonstre cenários diferentes.</li><li>O programa deve apresentar mensagens compreensíveis para cada operação.</li></ul><h4>Critérios de aceitação</h4><ol><li>O mesmo livro não pode ser emprestado duas vezes seguidas.</li><li>Não deve ser possível devolver um livro que já está disponível.</li><li>O estado de uma instância não pode alterar o estado das outras.</li><li>O código deve ter nomes claros e responsabilidades coerentes.</li><li>Você deve explicar em texto como cada requisito foi atendido.</li></ol><p class="no-hints">Não há exemplo pronto nesta atividade. A solução é sua.</p></div><textarea id="code-editor" class="code-editor code-editor-large" spellcheck="false" placeholder="Escreva sua solução completa aqui, começando do zero..."></textarea><div class="editor-actions"><button class="subtle-btn" onclick="copyCode()">Copiar código</button><a class="resource-link" target="_blank" rel="noopener" href="https://colab.research.google.com/#create=true">Executar no Google Colab ↗</a><button type="button" class="hero-btn" id="grade-code-button" onclick="gradeLessonCode()">Corrigir meu código</button></div><div id="code-grade-result" class="code-grade-result" aria-live="polite"></div><p class="muted-note">A correção verifica sintaxe e critérios estruturais do exercício. Ela ajuda a encontrar pontos faltando, mas a análise final também considera se as regras funcionam corretamente.</p></section>
 <section class="lesson-section"><div class="section-kicker">06 · AVALIAÇÃO DE RACIOCÍNIO</div><h2>Questões de análise</h2><p>Escolha uma alternativa por questão. As perguntas avaliam interpretação e aplicação, não apenas memorização.</p>
 <div class="quiz-question"><b>1. Duas instâncias de uma mesma classe possuem valores diferentes em um atributo de instância. Qual explicação é a mais adequada?</b>${quiz("q1",["A classe é duplicada automaticamente para cada objeto","Cada instância mantém seu próprio estado","Atributos de instância são sempre globais","O método __init__ é executado apenas uma vez","Python impede valores diferentes em instâncias da mesma classe"])}</div>
 <div class="quiz-question"><b>2. Qual é a responsabilidade mais adequada do método __init__?</b>${quiz("q2",["Destruir a classe depois do uso","Inicializar o estado de uma nova instância","Executar todos os métodos automaticamente","Criar uma cópia da classe","Impedir que atributos sejam alterados"])}</div>
 <div class="quiz-question"><b>3. Em um método de instância, o que self representa?</b>${quiz("q3",["A classe base","Uma variável global","A instância que recebeu a chamada do método","O módulo atual","O retorno automático do método"])}</div>
 <div class="quiz-question"><b>4. Um método de empréstimo recebe uma solicitação quando o livro já está emprestado. Qual comportamento preserva melhor a consistência do objeto?</b>${quiz("q4",["Alterar disponibilidade e depois avisar","Criar outra instância do livro","Não alterar o estado e informar que a operação não é válida","Apagar o atributo disponibilidade","Reinicializar o objeto"])}</div>
 <div class="quiz-question"><b>5. Qual cenário demonstra melhor o motivo de encapsular uma regra de negócio em um método?</b>${quiz("q5",["Cada parte do programa altera diretamente todos os atributos","A regra de empréstimo fica centralizada no objeto responsável","O programa usa mais variáveis globais","Todos os métodos são colocados em uma única função externa","Os objetos não possuem estado"])}</div>
 <div class="quiz-question"><b>6. O que tende a acontecer quando dois objetos são criados separadamente a partir da mesma classe e cada um recebe seu próprio atributo de instância?</b>${quiz("q6",["Alterar um atributo em um objeto altera sempre o outro","Os dois objetos compartilham obrigatoriamente a mesma identidade","Cada objeto mantém seu próprio valor para aquele atributo","A classe deixa de existir depois da primeira instância","Os objetos passam a ter tipos diferentes"])}</div>
 <div class="quiz-question"><b>7. Qual afirmação sobre métodos é correta?</b>${quiz("q7",["Todo método precisa retornar um número","Métodos descrevem comportamentos associados à classe ou aos objetos","Métodos só podem receber um parâmetro","Métodos não podem acessar atributos","Métodos são iguais a módulos"])}</div>
 <div class="quiz-question"><b>8. Por que a modelagem de responsabilidades é importante?</b>${quiz("q8",["Para aumentar o número de classes sem motivo","Para concentrar toda a lógica em um único objeto","Para manter cada parte do sistema responsável por tarefas coerentes","Para evitar nomes descritivos","Para eliminar testes"])}</div>
 <button class="hero-btn" onclick="gradeQuiz()">Corrigir avaliação</button><p id="quiz-result" class="feedback"></p><p class="muted-note">Depois de corrigir, explique por escrito por que as alternativas erradas não atendem ao problema.</p></section>
 <section class="lesson-section"><div class="section-kicker">07 · ENTREGA E REFLEXÃO</div><h2>Não conclua só porque o código roda.</h2><p>Antes de marcar a aula, verifique os critérios de aceitação, teste os casos inválidos e escreva uma breve explicação das decisões de projeto. A conclusão depende da qualidade da solução, não apenas de apertar um botão.</p><textarea id="reflection-answer" class="reflection-box" placeholder="Registre: qual foi sua decisão mais importante? Que erro encontrou? Como testou os casos inválidos?"></textarea><button class="complete-btn" data-toggle-progress="aula-5-poo">Registrar Aula 5 como concluída</button></section>
</div>
<section class="tutor-section lesson-section"><div class="tutor-header"><div class="message-avatar">A</div><div><div class="section-kicker">CONVERSA DE APOIO</div><h2>Converse com o professor</h2><p>Traga uma dúvida específica, um trecho do seu código ou o erro que apareceu. A orientação começa pelo raciocínio, não pela entrega da resposta pronta.</p></div></div><textarea id="tutor-question" placeholder="Descreva o que tentou fazer, o que esperava que acontecesse e o que aconteceu de verdade..."></textarea><div class="tutor-actions"><span>O envio abre o ChatGPT com sua pergunta preparada. Esta página ainda não possui IA integrada.</span><button class="hero-btn" onclick="sendTutorQuestion()">Preparar pergunta ↗</button></div></section>
`; }
function quiz(name,opts){return opts.map((v,i)=>`<label class="quiz-option"><input type="radio" name="${name}" value="${String.fromCharCode(97+i)}">${String.fromCharCode(65+i)}) ${v}</label>`).join("");}
window.copyCode=async()=>{const el=document.querySelector("#code-editor");try{await navigator.clipboard.writeText(el.value);alert("Código copiado.");}catch(e){el.select();document.execCommand("copy");}};
window.gradeCustomQuiz=(resultId,answers)=>{const result=document.getElementById(resultId);let score=0,items=[];for(const [name,data] of Object.entries(answers)){const selected=document.querySelector('input[name="'+name+'"]:checked');if(selected&&selected.value===data[0]){score++;items.push('<div class="quiz-feedback-row correct"><b>'+name.toUpperCase()+': correta ✓</b><small>'+data[1]+'</small></div>');}else{items.push('<div class="quiz-feedback-row incorrect"><b>'+name.toUpperCase()+': '+(selected?'incorreta (marcada '+selected.value.toUpperCase()+')':'não respondida')+'. Resposta: '+data[0].toUpperCase()+'.</b><small>'+data[1]+'</small></div>');}}result.innerHTML='<strong>Resultado: '+score+'/'+Object.keys(answers).length+' acertos</strong><div class="quiz-feedback-list">'+items.join('')+'</div>';result.scrollIntoView({behavior:'smooth',block:'nearest'});};
window.gradeEnglishQuiz=()=>gradeCustomQuiz("english-quiz-result",{en1:["b","“File” significa arquivo."],en2:["c","“Bug” é um erro ou defeito em um programa."],en3:["b","“Output” é a saída ou resultado produzido."],en4:["a","Com “I”, usamos “study”: I study Python."],en5:["c","“Folder” significa pasta."]});
window.gradeEnemQuiz=()=>gradeCustomQuiz("enem-quiz-result",{em1:["c","25% de 200 é 0,25 × 200 = 50."],em2:["b","Título, unidades, legenda e eixos dão contexto aos dados."],em3:["c","Reutilização e separação correta ajudam a reduzir impactos ambientais."],em4:["b","Fato é verificável; opinião expressa avaliação ou julgamento."],em5:["c","10% de R$ 80 é R$ 8; R$ 80 − R$ 8 = R$ 72."]});
window.gradeAula4ReviewQuiz=()=>gradeCustomQuiz("aula4-review-result",{
 r4q1:["b","input() devolve texto. Sem conversão, o operador + concatena os caracteres: \"12\" + \"8\" resulta em \"128\"."],
 r4q2:["c","float(input()) recebe o texto digitado e converte o valor para número decimal."],
 r4q3:["b","17 // 5 faz a divisão inteira: 5 cabe três vezes em 17."],
 r4q4:["c","and exige que as duas condições sejam verdadeiras: estoque maior que zero e ativo verdadeiro."],
 r4q5:["b","15% de 240 é 36. Subtraindo o desconto: 240 − 36 = 204."],
 r4q6:["d","A expressão >= inclui tanto valores maiores que 7 quanto o próprio 7."],
 r4q7:["c","130 <= 100 é falso, pois 130 ultrapassa o saldo disponível de 100."],
 r4q8:["b","A indentação delimita quais linhas pertencem ao bloco do if em Python."]
});
window.gradeQuiz=()=>{
 const answers={q1:"b",q2:"b",q3:"c",q4:"c",q5:"b",q6:"c",q7:"b",q8:"c"};
 const explanations={
  q1:"Cada objeto tem seus próprios atributos de instância.",
  q2:"__init__ inicializa os dados quando o objeto é criado.",
  q3:"self representa a instância que recebeu a chamada.",
  q4:"Uma operação inválida deve preservar o estado do livro.",
  q5:"A regra fica centralizada no objeto responsável por ela.",
  q6:"Atributos de instância mantêm valores independentes.",
  q7:"Métodos representam comportamentos definidos na classe.",
  q8:"Responsabilidades coerentes deixam o sistema mais organizado."
 };
 let correct=0, unanswered=0;
 const rows=[];
 for(const [key,right] of Object.entries(answers)){
  const selected=document.querySelector(`input[name="${key}"]:checked`);
  const number=key.slice(1);
  if(!selected){unanswered++;rows.push(`<div class="quiz-feedback-row unanswered"><b>Questão ${number}: não respondida.</b><small>Resposta correta: ${right.toUpperCase()}. ${explanations[key]}</small></div>`);}
  else if(selected.value===right){correct++;rows.push(`<div class="quiz-feedback-row correct"><b>Questão ${number}: correta ✓</b><small>${explanations[key]}</small></div>`);}
  else{rows.push(`<div class="quiz-feedback-row incorrect"><b>Questão ${number}: incorreta. Você marcou ${selected.value.toUpperCase()}.</b><small>Resposta correta: ${right.toUpperCase()}. ${explanations[key]}</small></div>`);}
 }
 const result=document.querySelector("#quiz-result");
 result.innerHTML=`<strong>Resultado: ${correct}/8 acertos</strong><p>${unanswered?unanswered+" questão(ões) ficaram sem resposta. ":""}Confira a correção individual abaixo.</p><div class="quiz-feedback-list">${rows.join("")}</div>`;
 result.scrollIntoView({behavior:"smooth",block:"nearest"});
};
window.gradeLessonCode=async()=>{
 const editor=document.querySelector("#code-editor");
 const result=document.querySelector("#code-grade-result");
 const button=document.querySelector("#grade-code-button");
 const source=editor?.value||"";
 if(!source.trim()){result.innerHTML="<p>Escreva sua solução antes de pedir a correção.</p>";return;}
 button.disabled=true;button.textContent="Analisando código...";
 result.textContent="Verificando sintaxe e estrutura Python...";
 try{
  const pyodide=await loadPythonRuntime();
  pyodide.globals.set("student_source",source);
  await pyodide.runPythonAsync(`
import ast, json
source = student_source
checks = []
try:
    tree = ast.parse(source)
    syntax_ok = True
    syntax_message = "Sintaxe Python válida."
except SyntaxError as error:
    tree = None
    syntax_ok = False
    syntax_message = f"Erro na linha {error.lineno}: {error.msg}"
if tree is not None:
    classes = [node for node in ast.walk(tree) if isinstance(node, ast.ClassDef)]
    methods = [node for cls in classes for node in cls.body if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef))]
    init_ok = any(method.name == "__init__" for method in methods)
    self_attributes = [node for node in ast.walk(tree) if isinstance(node, ast.Assign) and any(isinstance(target, ast.Attribute) and isinstance(target.value, ast.Name) and target.value.id == "self" for target in node.targets)]
    behavior_methods = [method for method in methods if method.name != "__init__"]
    conditions = [node for node in ast.walk(tree) if isinstance(node, (ast.If, ast.IfExp))]
    class_names = {cls.name for cls in classes}
    instances = [node for node in ast.walk(tree) if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id in class_names]
    print_calls = [node for node in ast.walk(tree) if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id == "print"]
    checks = [
      ("Classe definida", len(classes) > 0, "Crie uma classe para representar o livro."),
      ("Construtor __init__", init_ok, "Inicialize os dados do objeto no construtor."),
      ("Atributos de instância", len(self_attributes) >= 2, "Associe os dados ao objeto usando atributos como self.titulo."),
      ("Métodos de comportamento", len(behavior_methods) >= 2, "Implemente operações, por exemplo emprestar e devolver."),
      ("Validação com condição", len(conditions) >= 1, "Use uma condição para impedir operações inválidas."),
      ("Criação de objetos", len(instances) >= 2, "Demonstre o funcionamento com pelo menos duas instâncias."),
      ("Mensagens de saída", len(print_calls) >= 1, "Apresente mensagens para explicar o resultado das operações.")
    ]
else:
    checks = [("Sintaxe Python", False, syntax_message)]
analysis_json = json.dumps({"syntax_ok": syntax_ok, "syntax_message": syntax_message, "checks": checks}, ensure_ascii=False)
`);
  const analysis=JSON.parse(pyodide.globals.get("analysis_json").toString());
  const passed=analysis.checks.filter(item=>item[1]).length;
  const total=analysis.checks.length;
  const items=analysis.checks.map(item=>`<div class="code-check-row ${item[1]?"passed":"pending"}"><b>${item[1]?"✓":"○"} ${item[0]}</b><small>${item[1]?"Critério identificado no código.":item[2]}</small></div>`).join("");
  result.innerHTML=`<div class="code-grade-summary"><strong>${analysis.syntax_ok?passed+" de "+total+" critérios identificados":"Não foi possível analisar a estrutura"}</strong><p>${analysis.syntax_message}</p></div><div class="code-check-list">${items}</div><p class="muted-note">Esta é uma análise automática de estrutura, não uma prova completa de comportamento. Execute o programa e teste empréstimo, devolução e tentativas inválidas.</p>`;
 }catch(error){result.textContent="Não foi possível concluir a correção: "+String(error.message||error);}
 finally{button.disabled=false;button.textContent="Corrigir meu código";}
};
window.sendTutorQuestion=()=>{const field=document.querySelector("#tutor-question");const question=field?.value.trim();if(!question){alert("Escreva sua dúvida primeiro.");return;}const prompt="Estou estudando Engenharia de Software na minha formação. Estamos na Aula 5, Programação Orientada a Objetos com Python. Minha dúvida é: "+question+" Explique em português, passo a passo, considerando que estou aprendendo.";navigator.clipboard?.writeText(prompt).catch(()=>{});window.open("https://chatgpt.com/","_blank","noopener");alert("Mensagem copiada. Cole na conversa do ChatGPT que abriu.");};

function flashcardsView(){
 const cards=[
  ["O que é uma classe em Python?","É um modelo que define dados e comportamentos dos objetos."],
  ["O que é um objeto?","É uma instância criada a partir de uma classe."],
  ["Para que serve __init__?","Para inicializar os atributos quando o objeto é criado."],
  ["O que significa self?","É a referência à instância que está usando o método."],
  ["O que é um atributo?","É um dado armazenado no objeto, como título ou autor."],
  ["O que é um método?","É uma função definida na classe que representa um comportamento."],
  ["Dois objetos da mesma classe são iguais?","Não necessariamente. Cada um pode ter seu próprio estado."],
  ["Por que validar antes de alterar o estado?","Para impedir operações inválidas e manter os dados consistentes."]
 ];
 const cardsHtml=cards.map(function(card,i){return '<button type="button" class="study-flashcard" aria-label="Virar flashcard" onclick="this.classList.toggle(\'flipped\')"><span class="flashcard-inner"><span class="flashcard-face flashcard-front"><small>PERGUNTA · '+String(i+1).padStart(2,"0")+'</small><b>'+card[0]+'</b><em>Toque para revelar ↻</em></span><span class="flashcard-face flashcard-back"><small>RESPOSTA · '+String(i+1).padStart(2,"0")+'</small><b>'+card[1]+'</b><em>Toque para voltar ↻</em></span></span></button>';}).join("");
 return '<div class="page-intro"><div class="eyebrow">REVISÃO RÁPIDA · AULA 05</div><h1>Flashcards da aula do dia<span class="purple-dot">.</span></h1><p class="muted">Perguntas de nível médio-fácil sobre Programação Orientada a Objetos. Toque em um cartão para virar e conferir a resposta.</p></div><div class="flashcard-grid">'+cardsHtml+'</div><p class="muted-note flashcard-tip">Tente responder mentalmente antes de virar cada cartão. A ideia é treinar a lembrança, não apenas reler o conteúdo.</p>';
}
function curriculumView() {
  return `<div class="page-intro"><div class="eyebrow">TRILHA DE APRENDIZAGEM</div><h1>Minha formação<span class="purple-dot">.</span></h1><p class="muted">Uma sequência progressiva: da lógica aos sistemas completos.</p></div>
  <div class="curriculum-summary"><div><span class="eyebrow">PROGRESSO DA TRILHA</span><h3>${completedCount()} de ${lessons.length} etapas concluídas</h3></div><div class="big-progress">${progressPercent()}%</div></div>
  <div class="lesson-list">${lessons.map((l,i)=>`<article class="module-card"><div class="module-number">${String(i+1).padStart(2,"0")}</div><div class="module-info"><span class="tag">${l.tag}</span><h3>${l.title}</h3><p>${l.desc}</p></div><button class="complete-btn ${progress[l.id]?"done":""}" data-toggle-progress="${l.id}">${progress[l.id]?"✓ Concluído":"+ Marcar conclusão"}</button></article>`).join("")}</div>`;
}
function pythonView() {
  return `<div class="page-intro"><div class="eyebrow">ÁREA DE PRÁTICA</div><h1>Laboratório Python<span class="purple-dot">.</span></h1><p class="muted">Sua linguagem principal. Entenda, pratique, erre, corrija e construa.</p></div>
  <section class="python-banner"><div><span class="eyebrow light">TRILHA PRIORITÁRIA</span><h2>Python, linha por linha.</h2><p>Exercícios graduais e projetos que acompanham sua evolução.</p></div><div class="python-logo">Py</div></section>
  <div class="section-heading"><div><div class="eyebrow">ETAPAS DE APRENDIZAGEM</div><h2>Roteiro Python</h2></div></div>
  <div class="python-steps">${["Variáveis, tipos e entrada de dados","Operadores e expressões","Condicionais: if, elif e else","Laços: for e while","Listas, tuplas e dicionários","Funções e organização do código","Arquivos, erros e tratamento de exceções","Programação orientada a objetos"].map((x,i)=>`<div class="python-step"><span class="step-index">${String(i+1).padStart(2,"0")}</span><div><b>${x}</b><small>${i<2?"Fundamentos iniciais":i<5?"Estruturas de programação":"Construção de programas"}</small></div><span class="step-status">${i===0?"INÍCIO":"BLOQUEIO NÃO APLICADO"}</span></div>`).join("")}</div>
  <div class="tip-box"><span>✦</span><div><b>Regra do laboratório</b><p>Não vamos pular fundamentos. Cada conceito será acompanhado de exemplos, exercícios e pequenos programas.</p></div></div>`;
}

const starterPythonCode = `# Meu primeiro programa em Python
nome = input("Qual é o seu nome? ")
print("Olá,", nome)`;

let pyodidePromise = null;
function loadPythonRuntime() {
  if (!pyodidePromise) {
    pyodidePromise = new Promise((resolve, reject) => {
      const start = async () => {
        try {
          if (typeof loadPyodide !== "function") throw new Error("A biblioteca Python não foi carregada.");
          resolve(await loadPyodide({ indexURL: "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/" }));
        } catch (error) {
          pyodidePromise = null;
          reject(error);
        }
      };
      let script = document.querySelector("#pyodide-script");
      if (typeof loadPyodide === "function") {
        start();
      } else if (script) {
        script.addEventListener("load", start, { once: true });
        script.addEventListener("error", () => { pyodidePromise = null; reject(new Error("Falha ao carregar Python. Verifique sua conexão.")); }, { once: true });
      } else {
        script = document.createElement("script");
        script.id = "pyodide-script";
        script.src = "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js";
        script.onload = start;
        script.onerror = () => { pyodidePromise = null; reject(new Error("Falha ao carregar Python. Verifique sua conexão.")); };
        document.head.appendChild(script);
      }
    });
  }
  return pyodidePromise;
}

function editorView() {
  return `<div class="page-intro"><div class="eyebrow">ÁREA DE ESCRITA</div><h1>Escrever código<span class="purple-dot">.</span></h1><p class="muted">Escreva, execute e veja o resultado do seu Python aqui mesmo.</p></div>
  <section class="simple-editor-panel">
    <div class="simple-editor-heading"><div><span class="eyebrow">SEU ESPAÇO DE CÓDIGO</span><h2>Editor Python</h2></div><span class="editor-language">PYTHON</span></div>
    <p class="simple-editor-help">Escreva seu programa e clique em executar. Na primeira vez, o Python será carregado pela internet e pode levar alguns segundos.</p>
    <textarea id="code-editor" class="simple-code-editor" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Editor para escrever código Python"></textarea>
    <div class="simple-editor-footer"><span id="code-save-status" role="status">Salvo neste navegador</span><div><button type="button" class="subtle-btn" id="code-reset">Restaurar exemplo</button><button type="button" class="subtle-btn" id="code-clear">Limpar</button><button type="button" class="primary-btn" id="code-run">▶ Executar código</button></div></div>
    <div class="code-output-panel"><div class="output-heading"><b>Resultado</b><span id="code-run-status" role="status">Aguardando execução</span></div><pre id="code-output" class="code-output" aria-live="polite">O resultado do seu programa aparecerá aqui.</pre></div>
  </section>`;
}
function projectsView() {
  return `<div class="page-intro"><div class="eyebrow">APRENDER FAZENDO</div><h1>Meus projetos<span class="purple-dot">.</span></h1><p class="muted">Seu portfólio de desenvolvimento será construído etapa por etapa.</p></div>
  <div class="empty-project"><div class="empty-graphic">◈</div><h2>Seu portfólio está começando.</h2><p>Os primeiros projetos serão pequenos programas em Python. Depois, avançaremos para aplicações mais completas.</p><div class="project-roadmap"><span>01 · Exercícios guiados</span><span>02 · Projetos de fundamentos</span><span>03 · Aplicações completas</span></div></div>`;
}
function assessmentsView() {
  return `<div class="page-intro"><div class="eyebrow">VERIFICAÇÃO DE APRENDIZAGEM</div><h1>Avaliações<span class="purple-dot">.</span></h1><p class="muted">Questões para testar compreensão, raciocínio e aplicação prática.</p></div>
  <div class="assessment-card"><div class="assessment-icon">▣</div><div><span class="tag">MODELO DE AVALIAÇÃO</span><h2>Provas por módulo</h2><p>As avaliações terão questões de múltipla escolha (A, B, C, D e E), incluindo problemas de interpretação e desafios mais difíceis.</p><span class="muted tiny">As provas serão liberadas conforme o conteúdo estudado.</span></div></div>
  <div class="assessment-grid"><div class="panel"><span class="eyebrow">CRITÉRIOS</span><h3>Compreensão</h3><p>Explicar por que uma resposta está correta, não apenas decorar.</p></div><div class="panel"><span class="eyebrow">CRITÉRIOS</span><h3>Aplicação</h3><p>Usar o conteúdo para resolver situações e escrever código.</p></div></div>`;
}
function englishView() {
 return `<div class="page-intro"><div class="eyebrow">IDIOMA PARA TECNOLOGIA</div><h1>English for Software<span class="purple-dot">.</span></h1><p class="muted">Inglês geral aplicado ao contexto real de desenvolvimento de software.</p></div>
 <div class="language-card"><div><span class="eyebrow light">TRILHA A2 → B1 → B2</span><h2>Inglês para trabalhar com tecnologia.</h2><p>Leitura de documentação, vocabulário de programação, escrita técnica, reuniões, bugs e entrevistas. A progressão começa pelo nível básico e aumenta com sua evolução.</p></div><div class="language-orb">EN</div></div>
 <section class="lesson-section"><div class="section-kicker">COMO VAMOS ESTUDAR</div><h2>Quatro habilidades, contexto técnico.</h2><div class="outcome-grid"><div><b>Reading</b><small>Ler documentação, README, mensagens de erro e requisitos.</small></div><div><b>Listening</b><small>Entender explicações, vídeos técnicos e conversas de equipe.</small></div><div><b>Writing</b><small>Escrever comentários, mensagens, documentação e bug reports.</small></div><div><b>Speaking</b><small>Explicar projetos, pedir ajuda e apresentar decisões técnicas.</small></div></div></section>
 <section class="lesson-section"><div class="section-kicker">PLANO DE 4 SEMANAS · CICLO INICIAL</div><h2>Inglês para tecnologia: primeiros 28 dias</h2><div class="english-week-grid"><div><b>Semana 1 · Vocabulário e leitura</b><small>Hardware, software, files, folders, data, application, network. Ler textos curtos e identificar palavras pelo contexto.</small></div><div><b>Semana 2 · Instruções e documentação</b><small>Commands, install, run, update, error, output, input. Seguir tutoriais e resumir instruções simples.</small></div><div><b>Semana 3 · Comunicação de problemas</b><small>Bug, issue, expected result, actual result, steps to reproduce. Escrever um relato técnico curto.</small></div><div><b>Semana 4 · Projetos e colaboração</b><small>Feature, task, commit, branch, pull request, feedback. Apresentar um pequeno projeto em inglês simples.</small></div></div></section>
 <section class="lesson-section"><div class="section-kicker">RECURSOS DE ESTUDO</div><h2>Materiais com prática real</h2><div class="resource-list"><a href="https://www.english4it.com/" target="_blank" rel="noopener"><b>English4IT</b><small>Curso específico de inglês para TI, com vocabulário, leitura, áudio e atividades. Tem demonstração gratuita e módulos completos.</small><span>Visitar ↗</span></a><a href="https://englishforit.org/" target="_blank" rel="noopener"><b>English for IT · OpenEDG</b><small>Trilhas A2, B1 e B2 com situações de trabalho, instruções e conversas técnicas. Algumas unidades de demonstração são gratuitas.</small><span>Visitar ↗</span></a><a href="https://learnenglish.britishcouncil.org/" target="_blank" rel="noopener"><b>British Council · LearnEnglish</b><small>Base de gramática, vocabulário, leitura e listening para fortalecer o inglês geral.</small><span>Visitar ↗</span></a><a href="https://docs.python.org/3/tutorial/" target="_blank" rel="noopener"><b>Python Documentation</b><small>Leitura progressiva de documentação real. Começaremos por títulos, exemplos e palavras recorrentes.</small><span>Visitar ↗</span></a></div></section>
 <section class="lesson-section"><div class="section-kicker">ATIVIDADE DA SEMANA</div><h2>Technical vocabulary · Set 01</h2><p>Traduza e use cada termo em uma frase curta em inglês. Não basta copiar a tradução: tente construir uma frase que demonstre o significado.</p><div class="vocab-grid"><span>variable</span><span>function</span><span>class</span><span>object</span><span>file</span><span>folder</span><span>error</span><span>output</span><span>input</span><span>database</span><span>request</span><span>response</span></div><textarea class="reflection-box" placeholder="Escreva aqui suas frases em inglês..."></textarea></section>
  <section class="lesson-section"><div class="section-kicker">PRÁTICA · CORREÇÃO AUTOMÁTICA</div><h2>English check · A2</h2><p>Escolha uma alternativa por questão e confira o resultado comentado.</p>
   <div class="quiz-question"><b>1. What does “file” mean?</b>${quiz("en1",["Pasta","Arquivo","Janela","Teclado","Rede"])}</div>
   <div class="quiz-question"><b>2. In programming, a “bug” is...</b>${quiz("en2",["Uma atualização","Um recurso novo","Um erro ou defeito no programa","Uma pasta","Um usuário"])}</div>
   <div class="quiz-question"><b>3. Choose the correct meaning of “output”.</b>${quiz("en3",["Entrada de dados","Saída ou resultado produzido","Código-fonte","Banco de dados","Comando de instalação"])}</div>
   <div class="quiz-question"><b>4. Complete: “I ___ Python every day.”</b>${quiz("en4",["study","studies","studying","to study","studied"])}</div>
   <div class="quiz-question"><b>5. What does “folder” mean?</b>${quiz("en5",["Arquivo","Programa","Pasta","Tela","Resposta"])}</div>
   <button class="hero-btn" onclick="gradeEnglishQuiz()">Corrigir inglês</button><div id="english-quiz-result" class="feedback"></div>
  </section>`;
}
function enemView() {
 return `<div class="page-intro"><div class="eyebrow">PREPARAÇÃO ACADÊMICA</div><h1>Preparação ENEM<span class="purple-dot">.</span></h1><p class="muted">Plano de preparação contínuo: ENEM 2027 como experiência e 2028 como prova principal.</p></div>
 <div class="enem-banner"><div class="eyebrow light">OBJETIVO DE LONGO PRAZO</div><h2>Construir base agora.<br><span>Ganhar consistência até 2028.</span></h2><p>O plano trabalha conteúdo, interpretação, resolução de questões, redação e análise de erros. A meta de 700+ é referência, não promessa.</p></div>
 <section class="lesson-section"><div class="section-kicker">ROTINA DIÁRIA · 60 MINUTOS</div><h2>O que fazer em cada sessão</h2><div class="session-timeline"><div><i>01</i><b>Revisão ativa</b><span>10 min</span><small>Recuperar de memória o conteúdo estudado anteriormente.</small></div><div><i>02</i><b>Conteúdo do dia</b><span>20 min</span><small>Estudar um tópico delimitado, usando material confiável.</small></div><div><i>03</i><b>Questões ENEM</b><span>20 min</span><small>Resolver questões oficiais sem consultar o gabarito.</small></div><div><i>04</i><b>Correção e caderno de erros</b><span>10 min</span><small>Registrar por que errou, qual habilidade estava sendo cobrada e como resolveria novamente.</small></div></div></section>
 <section class="lesson-section"><div class="section-kicker">CICLO SEMANAL</div><h2>Distribuição equilibrada</h2><div class="enem-week-grid"><div><b>Segunda</b><small>Matemática + interpretação de gráficos.</small></div><div><b>Terça</b><small>Linguagens + leitura e interpretação textual.</small></div><div><b>Quarta</b><small>Ciências da Natureza: Física, Química e Biologia em rodízio.</small></div><div><b>Quinta</b><small>Ciências Humanas: História, Geografia, Filosofia e Sociologia em rodízio.</small></div><div><b>Sexta</b><small>Redação: repertório, tese, desenvolvimento ou proposta de intervenção.</small></div><div><b>Sábado</b><small>Bloco misto de questões e revisão dos erros da semana.</small></div><div><b>Domingo</b><small>Descanso ou revisão leve opcional. Não transformar a rotina em maratona diária.</small></div></div></section>
 <section class="lesson-section"><div class="section-kicker">PROVAS · QUESTÕES INTERATIVAS</div><h2>Escolha uma prova para resolver</h2><p>Toque na edição para abrir a lista. As alternativas podem ser marcadas diretamente no site e a correção aparece no final.</p>
  <details class="exam-accordion">
   <summary><span><b>ENEM 2025 · Treino interativo</b><small>5 questões autorais no formato de múltipla escolha</small></span><span class="exam-chevron" aria-hidden="true">⌄</span></summary>
   <div class="exam-questions">
    <p class="exam-note">Este bloco é um treino criado para a Aranha Academy, não uma reprodução literal do caderno oficial do Inep.</p>
    <div class="quiz-question"><b>Questão 1. Uma escola tinha 200 estudantes. Se 25% participaram de uma atividade, quantos participaram?</b>${quiz("em1",["25","40","50","75","100"])}</div>
    <div class="quiz-question"><b>Questão 2. Um texto apresenta dados em um gráfico. Qual é o primeiro cuidado ao interpretá-lo?</b>${quiz("em2",["Ignorar o título","Observar título, unidades, legenda e eixos","Ler apenas a maior barra","Somar todos os valores sem contexto","Considerar que todo gráfico começa em zero"])}</div>
    <div class="quiz-question"><b>Questão 3. Qual alternativa apresenta uma atitude sustentável?</b>${quiz("em3",["Descartar pilhas no lixo comum","Aumentar o desperdício de água","Reutilizar materiais e separar resíduos corretamente","Queimar resíduos domésticos","Desperdiçar alimentos"])}</div>
    <div class="quiz-question"><b>Questão 4. Em uma notícia, diferenciar fato de opinião significa...</b>${quiz("em4",["Aceitar toda frase como comprovada","Identificar informação verificável e julgamento do autor","Ignorar a fonte","Escolher a frase mais longa","Considerar opinião sempre falsa"])}</div>
    <div class="quiz-question"><b>Questão 5. Um produto custa R$ 80 e recebe desconto de 10%. Qual é o preço final?</b>${quiz("em5",["R$ 8","R$ 70","R$ 72","R$ 78","R$ 90"])}</div>
    <button class="hero-btn" onclick="gradeEnemQuiz()">Corrigir prova</button><div id="enem-quiz-result" class="feedback"></div>
   </div>
  </details>
 </section>
 <section class="lesson-section"><div class="section-kicker">PRÓXIMA ETAPA</div><h2>Registre seu desempenho</h2><p>Anote quais assuntos causaram mais dúvida e o que precisa revisar na próxima sessão.</p><textarea class="reflection-box" placeholder="Questões que achei difíceis / conteúdo para revisar / dúvidas..."></textarea></section>`;
}
document.querySelector("#page-content").addEventListener("click", event => {
  const target = event.target.closest("[data-goto]");
  if (!target) return;
  const page = target.dataset.goto;
  document.querySelectorAll(".nav-item").forEach(item => item.classList.toggle("active", item.dataset.page === page));
  renderPage(page);
});



// Leitor de voz: aparece somente na página da aula (todayView).
let lessonReaderChunks = [];
let lessonReaderIndex = 0;
let lessonReaderActive = false;
let lessonReaderVoices = [];

function populateReaderVoices() {
  const select = document.querySelector("#reader-voice");
  if (!select || !("speechSynthesis" in window)) return;
  const previous = select.value || localStorage.getItem("aranha-reader-voice") || "";
  lessonReaderVoices = window.speechSynthesis.getVoices();
  select.innerHTML = "";
  const preferred = lessonReaderVoices.filter(voice => /^pt[-_]BR$/i.test(voice.lang));
  const otherPortuguese = lessonReaderVoices.filter(voice => /^pt/i.test(voice.lang) && !preferred.includes(voice));
  const remaining = lessonReaderVoices.filter(voice => !preferred.includes(voice) && !otherPortuguese.includes(voice));
  const ordered = [...preferred, ...otherPortuguese, ...remaining];
  if (!ordered.length) {
    select.add(new Option("Voz padrão do navegador", ""));
    return;
  }
  ordered.forEach((voice, index) => {
    const language = voice.lang || "idioma não informado";
    const option = new Option((/^pt/i.test(language) ? "🇧🇷 " : "") + voice.name + " · " + language, voice.voiceURI);
    select.add(option);
  });
  const saved = ordered.find(voice => voice.voiceURI === previous);
  const brazilian = preferred[0] || otherPortuguese[0];
  select.value = (saved || brazilian || ordered[0]).voiceURI;
  select.onchange = () => {
    localStorage.setItem("aranha-reader-voice", select.value);
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    lessonReaderActive = false;
    setReaderStatus("Voz selecionada. Clique em Ouvir aula para começar.");
  };
}
if ("speechSynthesis" in window) {
  populateReaderVoices();
  window.speechSynthesis.onvoiceschanged = populateReaderVoices;
  window.addEventListener("load", populateReaderVoices);
}

window.changeLessonRate = (delta) => {
  const select = document.querySelector("#reader-rate");
  if (!select) return;
  const current = Number(select.value || 1);
  const next = Math.max(0.7, Math.min(1.6, Math.round((current + delta) * 10) / 10));
  select.value = String(next);
  if (select.value !== String(next)) {
    const option = new Option(next.toFixed(1).replace(".", ",") + "×", String(next), true, true);
    select.add(option);
  }
  if ("speechSynthesis" in window && lessonReaderActive && window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
    window.speechSynthesis.cancel();
    speakNextLessonChunk();
  }
  setReaderStatus("Velocidade ajustada para " + next.toFixed(1).replace(".", ",") + "×.");
};

function setReaderStatus(message) {
  const status = document.querySelector("#reader-status");
  if (status) status.textContent = message;
}
window.startLessonReader = () => {
  if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
    setReaderStatus("Este navegador não oferece leitura em voz alta. Tente uma versão atualizada do Chrome ou Edge.");
    return;
  }
  window.speechSynthesis.cancel();
  const lesson = document.querySelector(".lesson-main");
  if (!lesson) return;
  const clone = lesson.cloneNode(true);
  clone.querySelectorAll("button, textarea, input, a, .muted-note").forEach(el => el.remove());
  const text = (clone.innerText || clone.textContent || "").replace(/\s+/g, " ").trim();
  if (!text) {
    setReaderStatus("Não encontrei texto da aula para ler.");
    return;
  }
  // Divide em trechos curtos para evitar limites de leitura do navegador.
  const sentences = text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [text];
  lessonReaderChunks = [];
  let chunk = "";
  for (const sentence of sentences) {
    if ((chunk + " " + sentence).length > 850 && chunk) {
      lessonReaderChunks.push(chunk.trim());
      chunk = sentence;
    } else {
      chunk += " " + sentence;
    }
  }
  if (chunk.trim()) lessonReaderChunks.push(chunk.trim());
  lessonReaderIndex = 0;
  lessonReaderActive = true;
  speakNextLessonChunk();
};
function speakNextLessonChunk() {
  if (!lessonReaderActive || lessonReaderIndex >= lessonReaderChunks.length) {
    lessonReaderActive = false;
    setReaderStatus("Leitura concluída.");
    return;
  }
  const utterance = new SpeechSynthesisUtterance(lessonReaderChunks[lessonReaderIndex]);
  utterance.lang = "pt-BR";
  const selectedVoiceURI = document.querySelector("#reader-voice")?.value;
  const selectedVoice = lessonReaderVoices.find(voice => voice.voiceURI === selectedVoiceURI);
  if (selectedVoice) {
    utterance.voice = selectedVoice;
    utterance.lang = selectedVoice.lang || "pt-BR";
  }
  utterance.rate = Number(document.querySelector("#reader-rate")?.value || 1);
  utterance.onstart = () => setReaderStatus("Lendo trecho " + (lessonReaderIndex + 1) + " de " + lessonReaderChunks.length + "…");
  utterance.onend = () => {
    lessonReaderIndex += 1;
    speakNextLessonChunk();
  };
  utterance.onerror = event => {
    if (event.error !== "canceled" && event.error !== "interrupted") setReaderStatus("A leitura foi interrompida pelo navegador.");
  };
  window.speechSynthesis.speak(utterance);
}
window.pauseLessonReader = () => {
  if ("speechSynthesis" in window && window.speechSynthesis.speaking) {
    window.speechSynthesis.pause();
    setReaderStatus("Leitura pausada.");
  }
};
window.resumeLessonReader = () => {
  if ("speechSynthesis" in window && window.speechSynthesis.paused) {
    window.speechSynthesis.resume();
    setReaderStatus("Leitura retomada.");
  }
};
window.stopLessonReader = () => {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  lessonReaderActive = false;
  lessonReaderChunks = [];
  lessonReaderIndex = 0;
  setReaderStatus("Leitura parada.");
};

renderPage("overview");