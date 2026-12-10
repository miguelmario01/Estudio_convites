# EVENTOS STUDIO MÁRIO — versão Cloudflare

Esta versão mantém o site público, o catálogo de 1.152 combinações de temas, animações, slider 3D, painel ADM, convites com PIN/QR, WhatsApp, scanner e galeria. O armazenamento foi preparado para ser partilhado entre dispositivos através de Cloudflare D1 (dados) e R2 (imagens).

## IMPORTANTE: ativação obrigatória no Cloudflare

O ZIP não contém palavras-passe, tokens ou credenciais. Para o backend funcionar, configure os recursos e segredos indicados abaixo. Não publique o painel antes de concluir estes passos.

### 1. Enviar os ficheiros

Extraia o ZIP e envie **todos os ficheiros diretamente para a raiz do repositório GitHub**. Não crie uma pasta adicional. O ficheiro `_worker.js` ativa o modo avançado do Cloudflare Pages.

### 2. Criar a base D1

No Cloudflare, abra **Workers & Pages → D1 SQL Database → Create database**. Crie uma base, por exemplo `eventos-studio-mario`.
Abra a consola SQL dessa base, copie todo o conteúdo de `schema.sql` e execute uma vez.

Depois, no projeto Pages: **Settings → Bindings → Add → D1 database**. Defina o nome da variável como exatamente `DB` e selecione a base criada. Guarde.

### 3. Criar o armazenamento R2

Abra **R2 Object Storage → Create bucket** e crie `eventos-studio-mario-fotos` (ou outro nome). No projeto Pages, vá a **Settings → Bindings → Add → R2 bucket**. Defina a variável como exatamente `PHOTOS` e selecione o bucket. Guarde.

### 4. Criar os segredos de administrador

No projeto Pages, abra **Settings → Variables and Secrets** e adicione estes dois valores como **Secrets / Encrypt**:

- `ADMIN_PASSWORD` — escolha uma palavra-passe forte e exclusiva para entrar no painel.
- `SESSION_SECRET` — use uma chave aleatória longa (pelo menos 32 bytes). Não reutilize a palavra-passe do administrador.

Não coloque estes valores em ficheiros, no GitHub ou em mensagens públicas. As alterações de bindings/segredos só entram em vigor após novo deployment.

### 5. Configuração de build

Em **Settings → Builds & deployments**:

- Framework preset: `None`
- Build command: deixar vazio
- Build output directory: `.`
- Root directory: `/` ou vazio (raiz do repositório)

Guarde e faça um novo deployment. O Pages deve reconhecer `_worker.js` em Advanced Mode. Não use `npm install` nem `npm run build`.

### 6. Testar

1. Abra o endereço HTTPS do site.
2. Entre em `/admin.html` com o valor configurado em `ADMIN_PASSWORD`.
3. Crie um convite e confirme que aparece na lista.
4. Abra o site público noutro telemóvel e valide o PIN.
5. No painel, faça check-in pelo PIN ou QR e confirme que o estado atualizado aparece também no primeiro dispositivo.
6. Envie uma foto e confirme que aparece na galeria pública.

## Segurança e funcionamento

- A palavra-passe não está embutida no JavaScript. A validação é feita no servidor.
- A sessão usa cookie `HttpOnly`, `Secure` e `SameSite=Strict`, com validade de 12 horas.
- As rotas de gestão exigem sessão autenticada.
- O check-in é atualizado no D1, com atualização condicional para evitar duas entradas simultâneas.
- Convites e configurações ficam no D1; imagens ficam no R2.
- O PIN é um código de acesso individual: partilhe-o apenas com o respetivo convidado.
- Limite de upload por imagem: 12 MB.

## Compatibilidade / notas

O ZIP original guardava convites, definições e fotos no navegador local. Esses registos não estão dentro do ZIP. Na primeira entrada no painel, a nova versão tenta importá-los automaticamente do navegador onde os dados antigos existem, desde que a base D1 remota ainda esteja vazia. Faça a primeira entrada no mesmo navegador usado no painel antigo. Não limpe o armazenamento do navegador antigo até confirmar a migração.

O ficheiro `schema.sql` é obrigatório. Os nomes das bindings e secrets são sensíveis a maiúsculas/minúsculas: `DB`, `PHOTOS`, `ADMIN_PASSWORD`, `SESSION_SECRET`.

## Confirmação de presença (RSVP) — atualização
A migração segura foi adicionada ao `schema.sql`: cria apenas a tabela `rsvps` e o respetivo índice com `IF NOT EXISTS`, sem apagar nem alterar convites, definições ou fotografias. Execute novamente o conteúdo atualizado de `schema.sql` na mesma base D1 antes do deployment (os comandos existentes são idempotentes).

O convidado consulta o PIN na página pública, vê o limite autorizado do convite e pode confirmar o número de pessoas (nunca acima do limite) ou informar que não comparecerá. A resposta é gravada no D1. O painel `/admin.html` tem a aba RSVP com totais de pessoas confirmadas, convites confirmados, pendentes e recusas.


## Atualização multi-eventos (base D1 já existente)

Antes de publicar esta versão, execute `migracao-multieventos.sql` UMA ÚNICA VEZ no SQL Console da mesma base D1 que o projeto já utiliza. Esta migração preserva os convites, PINs, RSVPs e fotografias existentes e associa-os ao evento principal. Não use `schema.sql` para migrar uma base existente; esse ficheiro destina-se a instalações novas.

Depois publique todos os ficheiros. No administrador, abra a aba **Eventos**, informe o nome do evento e selecione obrigatoriamente o tipo. Cada evento terá link público próprio no formato `/?evento=slug`.
