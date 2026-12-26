let progress = {};
let currentPage = "overview";

try {
  progress = JSON.parse(localStorage.getItem("aranha-academy-progress") || "{}");
} catch (error) {
  console.warn("Não foi possível ler o progresso salvo.", error);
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
  overview:"VISÃO GERAL", today:"AULA DE HOJE", curriculum:"MINHA FORMAÇÃO", python:"LABORATÓRIO PYTHON",
  projects:"PROJETOS", assessments:"AVALIAÇÕES", english:"INGLÊS", enem:"PREPARAÇÃO ENEM"
};

function completedCount() { return Object.values(progress).filter(Boolean).length; }
function progressPercent() { return Math.round(completedCount() / lessons.length * 100); }
function renderPage(page) {
  currentPage = page;
  document.querySelector("#breadcrumb-current").textContent = pageNames[page] || "VISÃO GERAL";
  const content = document.querySelector("#page-content");
  const views = {
    overview: overviewView, today: todayView, curriculum: curriculumView, python: pythonView,
    projects: projectsView, assessments: assessmentsView, english: englishView, enem: enemView
  };
  content.innerHTML = (views[page] || overviewView)();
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
<div class="lesson-hero">
  <div><div class="eyebrow">FORMAÇÃO EM ENGENHARIA DE SOFTWARE · AULA 05</div><h1>Programação Orientada a Objetos<span class="purple-dot">.</span></h1><p>Hoje vamos sair de variáveis e comandos isolados para organizar dados e comportamentos em estruturas reutilizáveis.</p><div class="lesson-meta"><span>PYTHON</span><span>CONCEITOS + PRÁTICA</span><span>APROX. 2H30 COM PAUSAS</span></div></div>
  <div class="lesson-number">05</div>
</div>
<div class="lesson-layout">
 <div class="lesson-main">
  <section class="lesson-section chat-message teacher-message"><div class="message-head"><span class="message-avatar">A</span><div><b>Professor</b><small>ABERTURA DA AULA</small></div></div><h2>O que vamos aprender hoje?</h2><p>Vamos conhecer o paradigma de Programação Orientada a Objetos (POO) usando Python. A ideia é representar elementos do programa como objetos que guardam informações e executam ações.</p>
   <ul class="learning-list"><li>Entender a diferença entre classe e objeto.</li><li>Criar classes com a palavra-chave <code>class</code>.</li><li>Definir atributos e métodos.</li><li>Entender o papel de <code>self</code> e a inicialização com <code>__init__</code>.</li><li>Criar objetos e chamar seus métodos.</li></ul>
  </section>
  <section class="lesson-section"><div class="section-kicker">01 · REVISÃO DA AULA 4</div><h2>Antes de avançar, vamos recuperar a base.</h2><p>Na Aula 4, adaptamos o conteúdo originalmente previsto em outra linguagem para Python. Trabalhamos:</p><div class="recap-grid"><div><b>Variáveis e tipos</b><small><code>int</code>, <code>float</code>, <code>str</code>, <code>bool</code> e <code>type()</code></small></div><div><b>Entrada e saída</b><small><code>input()</code>, <code>print()</code> e conversões</small></div><div><b>Lógica</b><small>Operadores, <code>if/else</code> e indentação</small></div><div><b>Aplicação</b><small>Porcentagem e sistema de compras com 10% de desconto</small></div></div><div class="teacher-note"><b>Conexão com a aula de hoje</b><p>Até aqui, usamos variáveis e funções para trabalhar com dados. Agora vamos aprender a agrupar dados e ações em objetos, deixando programas maiores mais organizados.</p></div></section>
  <section class="lesson-section"><div class="section-kicker">02 · CONCEITO CENTRAL</div><h2>Classe não é a mesma coisa que objeto.</h2><p>Imagine um projeto de jogo. Podemos criar um modelo chamado <code>Personagem</code>. Esse modelo descreve quais informações e ações cada personagem terá.</p><div class="concept-pair"><div><span>CLASSE</span><b>Personagem</b><small>O molde que descreve a estrutura.</small></div><div class="concept-arrow">→</div><div><span>OBJETOS</span><b>mago, arqueiro</b><small>Exemplares criados a partir do molde.</small></div></div><p><b>Atributos</b> representam características, como nome e energia. <b>Métodos</b> representam ações, como apresentar-se ou receber dano.</p></section>
  <section class="lesson-section"><div class="section-kicker">03 · PRIMEIRA CLASSE</div><h2>Escrevendo uma classe em Python.</h2><p>Uma classe começa com <code>class</code>. Por convenção, usamos nomes com iniciais maiúsculas.</p><pre class="code-sample"><code>class Personagem:
    def apresentar(self):
        print("Sou um personagem!")

mago = Personagem()
mago.apresentar()</code></pre><p><code>mago</code> é um objeto criado a partir da classe <code>Personagem</code>. A chamada <code>mago.apresentar()</code> executa o método desse objeto.</p></section>
  <section class="lesson-section"><div class="section-kicker">04 · ATRIBUTOS, SELF E CONSTRUTOR</div><h2>Fazendo cada objeto ter seus próprios dados.</h2><p>O método especial <code>__init__</code> é executado durante a criação do objeto. O parâmetro <code>self</code> permite acessar o próprio objeto.</p><pre class="code-sample"><code>class Personagem:
    def __init__(self, nome, energia):
        self.nome = nome
        self.energia = energia

    def apresentar(self):
        print(f"{self.nome} tem {self.energia} de energia.")

mago = Personagem("Mago", 100)
arqueiro = Personagem("Arqueiro", 80)

mago.apresentar()
arqueiro.apresentar()</code></pre><div class="teacher-note"><b>Repare:</b><p>Os dois objetos usam a mesma classe, mas guardam valores diferentes. <code>self.nome</code> e <code>self.energia</code> pertencem a cada objeto.</p></div></section>
  <section class="lesson-section"><div class="section-kicker">05 · VÍDEO DA AULA</div><h2>Assista antes dos exercícios.</h2><p>Introdução em português a classes, objetos, atributos, métodos, <code>self</code> e <code>__init__</code>.</p><a class="video-card" href="https://www.youtube.com/watch?v=C35cqd5N0h8" target="_blank" rel="noopener"><span class="video-play">▶</span><span><b>Orientação a Objetos com Python: como criar uma classe</b><small>Bóson Treinamentos · YouTube</small></span><span class="video-open">↗</span></a></section>
  <section class="lesson-section"><div class="section-kicker">06 · PRÁTICA GUIADA</div><h2>Seu espaço de código.</h2><p>Digite e adapte o exemplo. Para executar, copie o código para o Google Colab.</p><textarea id="code-editor" class="code-editor" spellcheck="false">class Livro:
    def __init__(self, titulo, paginas):
        self.titulo = titulo
        self.paginas = paginas

    def descrever(self):
        print(f"{self.titulo} tem {self.paginas} páginas.")

livro1 = Livro("Python na prática", 120)
livro1.descrever()</textarea><div class="editor-actions"><button class="subtle-btn" onclick="copyCode()">Copiar código</button><a class="resource-link" target="_blank" rel="noopener" href="https://colab.research.google.com/#create=true">Abrir Google Colab ↗</a></div></section>
  <section class="lesson-section"><div class="section-kicker">07 · PERGUNTAS DE FIXAÇÃO</div><h2>Confira se os conceitos ficaram claros.</h2><div class="quiz-question"><b>1. O que é uma classe?</b>${quiz("q1",["Um valor guardado numa variável","Um modelo para criar objetos","Um comando que imprime texto","Um tipo de repetição"])}</div><div class="quiz-question"><b>2. Em um objeto Livro, o que seria titulo?</b>${quiz("q2",["Um atributo","Um laço","Uma condição","Uma biblioteca"])}</div><div class="quiz-question"><b>3. Para que usamos self?</b>${quiz("q3",["Para encerrar a classe","Para importar módulos","Para referenciar o próprio objeto","Para repetir um método"])}</div><div class="quiz-question"><b>4. Quando o método __init__ é chamado?</b>${quiz("q4",["Quando o objeto é criado","Apenas quando o programa termina","Quando usamos print()","Nunca automaticamente"])}</div><button class="hero-btn" onclick="gradeQuiz()">Corrigir respostas</button><p id="quiz-result" class="feedback"></p></section>
  <section class="lesson-section"><div class="section-kicker">08 · DESAFIO DA AULA</div><h2>Crie sua própria classe.</h2><p>Crie uma classe <code>Aluno</code> com os atributos <code>nome</code> e <code>curso</code>. Adicione um método chamado <code>apresentar</code> que mostre uma frase com essas informações. Depois crie dois objetos diferentes.</p><button class="complete-btn" data-toggle-progress="aula-5-poo">Marcar Aula 5 como concluída</button></section>
 </div>
 <aside class="lesson-aside"><div class="aside-card"><div class="section-kicker">ROTEIRO DA SESSÃO</div><ol class="session-list"><li>Revisão da Aula 4 <span>15 min</span></li><li>Classes e objetos <span>30 min</span></li><li>Atributos e métodos <span>30 min</span></li><li>Self e __init__ <span>25 min</span></li><li>Vídeo e prática <span>30 min</span></li><li>Questionário e desafio <span>20 min</span></li></ol><small>Faça pausas curtas entre os blocos.</small></div>
 <div class="aside-card tutor-card"><div class="section-kicker">TIRE SUAS DÚVIDAS</div><h3>Conversa com o professor</h3><p>Escreva sua dúvida. O botão prepara a mensagem e abre o ChatGPT para continuar a conversa.</p><textarea id="tutor-question" placeholder="Ex.: Ainda não entendi por que usamos self..."></textarea><button class="hero-btn" onclick="sendTutorQuestion()">Enviar pergunta ↗</button><small>O chat do site não está conectado diretamente a uma IA. A conversa continua no ChatGPT.</small></div></aside>
</div>`; }
function quiz(name,opts){return opts.map((v,i)=>`<label class="quiz-option"><input type="radio" name="${name}" value="${i}">${String.fromCharCode(65+i)}) ${v}</label>`).join("");}
window.copyCode=async()=>{const el=document.querySelector("#code-editor");try{await navigator.clipboard.writeText(el.value);alert("Código copiado.");}catch(e){el.select();document.execCommand("copy");}};
window.gradeQuiz=()=>{const a={q1:"b",q2:"a",q3:"c",q4:"a"};let n=0,missing=false;for(const [k,v] of Object.entries(a)){const x=document.querySelector(`input[name="${k}"]:checked`);if(!x)missing=true;else if(x.value===v)n++;}document.querySelector("#quiz-result").textContent=missing?"Responda às quatro questões.":`Você acertou ${n} de 4.`;};
window.sendTutorQuestion=()=>{const field=document.querySelector("#tutor-question");const question=field?.value.trim();if(!question){alert("Escreva sua dúvida primeiro.");return;}const prompt="Estou estudando Engenharia de Software na minha formação. Estamos na Aula 5, Programação Orientada a Objetos com Python. Minha dúvida é: "+question+" Explique em português, passo a passo, considerando que estou aprendendo.";navigator.clipboard?.writeText(prompt).catch(()=>{});window.open("https://chatgpt.com/","_blank","noopener");alert("Mensagem copiada. Cole na conversa do ChatGPT que abriu.");};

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
  return `<div class="page-intro"><div class="eyebrow">IDIOMA PARA TECNOLOGIA</div><h1>Inglês<span class="purple-dot">.</span></h1><p class="muted">Construção gradual de vocabulário, leitura e comunicação.</p></div>
  <div class="language-card"><div class="language-orb">A<span>↗</span></div><div><span class="eyebrow light">ENGLISH FOR DEVELOPERS</span><h2>Inglês aplicado à tecnologia.</h2><p>Vocabulário técnico, leitura de documentação, frases úteis e minicursos progressivos.</p></div></div>
  <div class="section-heading"><div><div class="eyebrow">PRIMEIRAS ÁREAS</div><h2>Trilha de inglês</h2></div></div>
  <div class="area-grid english-grid"><div class="area-card"><span>01</span><b>Vocabulário essencial</b><small>Palavras do cotidiano e tecnologia</small></div><div class="area-card"><span>02</span><b>Leitura técnica</b><small>Comandos e documentação</small></div><div class="area-card"><span>03</span><b>Conversação</b><small>Frases e situações práticas</small></div><div class="area-card"><span>04</span><b>Minicursos</b><small>Estudo com certificado quando disponível</small></div></div>`;
}
function enemView() {
  return `<div class="page-intro"><div class="eyebrow">PREPARAÇÃO ACADÊMICA</div><h1>Preparação ENEM<span class="purple-dot">.</span></h1><p class="muted">Uma rotina progressiva para construir uma boa base até a prova principal.</p></div>
  <div class="enem-banner"><div class="eyebrow light">PLANEJAMENTO DE LONGO PRAZO</div><h2>2027 como experiência.<br><span>2028 como objetivo principal.</span></h2><p>Preparação gradual, com atenção às cinco áreas e à redação.</p></div>
  <div class="assessment-grid"><div class="panel"><span class="eyebrow">ROTINA</span><h3>1 hora por dia</h3><p>Estudo distribuído ao longo da semana, com revisão e exercícios.</p></div><div class="panel"><span class="eyebrow">META</span><h3>700+ pontos</h3><p>Meta de referência para acompanhar a evolução, sem tratar a nota como garantia.</p></div></div>`;
}

document.querySelector("#page-content").addEventListener("click", event => {
  const target = event.target.closest("[data-goto]");
  if (!target) return;
  const page = target.dataset.goto;
  document.querySelectorAll(".nav-item").forEach(item => item.classList.toggle("active", item.dataset.page === page));
  renderPage(page);
});

renderPage("overview");
