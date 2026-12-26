import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./supabase-config.js";

const configured = SUPABASE_URL.startsWith("https://") &&
  !SUPABASE_URL.includes("COLE_AQUI") &&
  SUPABASE_ANON_KEY.length > 20 &&
  !SUPABASE_ANON_KEY.includes("COLE_AQUI");

const authScreen = document.querySelector("#auth-screen");
const appScreen = document.querySelector("#app-screen");
const authForm = document.querySelector("#auth-form");
const authMessage = document.querySelector("#auth-message");
const setupNote = document.querySelector("#setup-note");
const authTitle = document.querySelector("#auth-title");
const authSubtitle = document.querySelector("#auth-subtitle");
const authSubmit = document.querySelector("#auth-submit");
const authSwitch = document.querySelector("#auth-switch");
const toggleAuth = document.querySelector("#toggle-auth");

let supabase = null;
let signUpMode = false;
let currentUser = null;
let progress = {};
let currentPage = "overview";

if (configured) {
  supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  setupNote.classList.add("hidden");
} else {
  authSubmit.disabled = true;
  authSubmit.textContent = "Configure o acesso no README";
  setupNote.classList.remove("hidden");
}

toggleAuth.addEventListener("click", () => {
  signUpMode = !signUpMode;
  authTitle.textContent = signUpMode ? "Crie seu acesso." : "Bem-vindo de volta.";
  authSubtitle.textContent = signUpMode ? "Sua conta pessoal começa aqui." : "Entre para continuar sua formação.";
  authSubmit.innerHTML = signUpMode ? 'Criar conta <span>↗</span>' : 'Entrar na plataforma <span>↗</span>';
  authSwitch.innerHTML = signUpMode
    ? 'Já possui uma conta? <button type="button" id="toggle-auth">Entrar</button>'
    : 'Primeiro acesso? <button type="button" id="toggle-auth">Criar minha conta</button>';
  document.querySelector("#toggle-auth").addEventListener("click", () => toggleAuth.click());
  authMessage.textContent = "";
});

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!supabase) return;
  authSubmit.disabled = true;
  authMessage.textContent = "Verificando acesso...";
  const email = document.querySelector("#email").value.trim();
  const password = document.querySelector("#password").value;
  const result = signUpMode
    ? await supabase.auth.signUp({ email, password })
    : await supabase.auth.signInWithPassword({ email, password });
  authSubmit.disabled = false;
  if (result.error) {
    authMessage.textContent = friendlyError(result.error.message);
    return;
  }
  if (signUpMode && !result.data.session) {
    authMessage.textContent = "Conta criada. Confirme seu e-mail e depois entre na plataforma.";
    return;
  }
  if (result.data.user) await enterApp(result.data.user);
});

function friendlyError(message) {
  if (message.includes("Invalid login credentials")) return "E-mail ou senha incorretos.";
  if (message.toLowerCase().includes("already registered")) return "Este e-mail já possui uma conta.";
  if (message.toLowerCase().includes("password")) return "A senha precisa ter pelo menos 8 caracteres.";
  return message;
}

async function enterApp(user) {
  currentUser = user;
  authScreen.classList.add("hidden");
  appScreen.classList.remove("hidden");
  const email = user.email || "Estudante";
  document.querySelector("#user-email").textContent = email;
  document.querySelector("#user-avatar").textContent = email[0].toUpperCase();
  document.querySelector("#top-avatar").textContent = email[0].toUpperCase();
  await loadProgress();
  renderPage("overview");
}

async function loadProgress() {
  const { data, error } = await supabase.from("academy_progress")
    .select("section, completed").eq("user_id", currentUser.id);
  if (error) {
    console.error(error);
    progress = {};
    return;
  }
  progress = Object.fromEntries((data || []).map(item => [item.section, item.completed]));
}

async function setProgress(section, completed) {
  const { error } = await supabase.from("academy_progress").upsert({
    user_id: currentUser.id, section, completed, updated_at: new Date().toISOString()
  }, { onConflict: "user_id,section" });
  if (error) {
    alert("Não foi possível salvar seu progresso. Confira a configuração do banco.");
    return;
  }
  progress[section] = completed;
  renderPage(currentPage);
}

document.querySelector("#logout-btn").addEventListener("click", async () => {
  await supabase.auth.signOut();
  currentUser = null;
  progress = {};
  appScreen.classList.add("hidden");
  authScreen.classList.remove("hidden");
  document.querySelector("#password").value = "";
});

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
  overview:"VISÃO GERAL", curriculum:"MINHA FORMAÇÃO", python:"LABORATÓRIO PYTHON",
  projects:"PROJETOS", assessments:"AVALIAÇÕES", english:"INGLÊS", enem:"PREPARAÇÃO ENEM"
};

function completedCount() { return Object.values(progress).filter(Boolean).length; }
function progressPercent() { return Math.round(completedCount() / lessons.length * 100); }
function renderPage(page) {
  currentPage = page;
  document.querySelector("#breadcrumb-current").textContent = pageNames[page] || "VISÃO GERAL";
  const content = document.querySelector("#page-content");
  const views = {
    overview: overviewView, curriculum: curriculumView, python: pythonView,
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
    <div class="welcome-row"><div><div class="eyebrow">SEU ESPAÇO DE DESENVOLVIMENTO</div><h1>Olá, estudante<span class="purple-dot">.</span></h1><p class="muted">Sua jornada em Engenharia de Software continua de onde você parou.</p></div><div class="date-chip">✦ &nbsp; PLANO DE FORMAÇÃO</div></div>
    <section class="hero-card"><div class="hero-copy"><div class="eyebrow light">ARANHA ACADEMY · FORMAÇÃO CONTÍNUA</div><h2>Transforme curiosidade<br>em <span>competência.</span></h2><p>Aprenda os fundamentos, pratique com projetos reais e desenvolva seu raciocínio como engenheiro de software.</p><button class="hero-btn" data-goto="curriculum">Explorar formação <b>↗</b></button></div><div class="hero-graphic"><div class="hero-grid"></div><div class="code-window"><div class="window-dots"><i></i><i></i><i></i></div><code><span>def</span> construir_futuro():<br>&nbsp;&nbsp; conhecimento = <em>"constante"</em><br>&nbsp;&nbsp; prática = <em>True</em><br>&nbsp;&nbsp; <span>return</span> evolução</code></div><div class="graphic-orbit"></div></div></section>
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

if (configured) {
  const { data } = await supabase.auth.getSession();
  if (data.session?.user) await enterApp(data.session.user);
}
