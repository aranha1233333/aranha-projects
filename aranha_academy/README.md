# Aranha Academy

Primeira versão da plataforma particular de Engenharia de Software.

## O que já está incluído
- Interface responsiva em tema escuro roxo.
- Login e criação de conta com Supabase Auth.
- Painel inicial, trilha de formação, laboratório Python, projetos, avaliações, inglês e preparação ENEM.
- Registro de conclusão de módulos no banco de dados.
- Políticas RLS para que cada conta só acesse o próprio progresso.

## 1. Criar o projeto de autenticação
1. Acesse https://supabase.com/ e crie um projeto.
2. No painel, abra **Project Settings → API**.
3. Copie a **Project URL** e a chave **anon/public**.
4. Faça uma cópia de `supabase-config.example.js` com o nome `supabase-config.js`.
5. Cole os dois valores nesse arquivo.

Use somente a chave anon/public no navegador. Nunca use a chave `service_role`.

## 2. Criar a tabela protegida
1. No Supabase, abra **SQL Editor**.
2. Cole o conteúdo de `schema.sql`.
3. Execute o script.
4. As políticas RLS fazem cada usuário acessar somente os próprios registros.

## 3. Configurar acesso individual
1. Em **Authentication → Providers → Email**, mantenha e-mail/senha habilitados.
2. Crie sua conta pela tela inicial da Aranha Academy.
3. Confirme o e-mail, se a confirmação estiver habilitada.
4. Depois de criar sua conta, volte ao Supabase em **Authentication → Settings** e desative **Allow new users to sign up** (ou a opção equivalente de novos cadastros).
5. Mantenha sua conta como único usuário autorizado. Não compartilhe as credenciais.

A desativação de novos cadastros é importante para transformar o primeiro cadastro em acesso individual. Se a opção mudar de nome no painel, procure a configuração de inscrições/cadastros.

## 4. Executar localmente
Como o projeto usa módulos JavaScript, abra a pasta com um servidor local. Uma opção simples:
- Instale o Node.js.
- Na pasta do projeto, execute `npx serve .`
- Abra o endereço local mostrado no terminal.

Também é possível publicar em um serviço de hospedagem estática (por exemplo, Netlify ou Vercel), mantendo as credenciais públicas do Supabase no arquivo de configuração. A segurança vem da autenticação e das políticas RLS, não de esconder a URL.

## Observações importantes
- Esta é a primeira versão funcional da interface e do fluxo de autenticação, mas precisa das etapas de configuração acima para ficar operacional.
- O progresso dos módulos fica no banco Supabase, associado ao usuário autenticado.
- Os projetos, avaliações e aulas estão apresentados como áreas iniciais da plataforma. Próximas versões podem adicionar editor de código, envio de tarefas, notas, calendário e materiais.
- Não coloque senhas, chaves privadas ou dados pessoais em arquivos públicos.
