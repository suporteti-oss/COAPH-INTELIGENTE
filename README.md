# Cooperadinho | Cooperadinhos
Protótipo funcional para a gincana Ideia que Transforma 2027.

## Executar
Abra `index.html` no navegador ou use a extensão Live Server no VS Code. Não é necessário instalar dependências.

## Arquivos
- `index.html`: estrutura do chatbot.
- `style.css`: interface responsiva.
- `base.js`: 28 registros de uma base de conhecimento simulada, estruturada como objetos JSON. Edite títulos, aliases (variações da pergunta), respostas, categoria e fonte.
- `app.js`: busca textual, seleção de respostas cadastradas, interface e fallback para perguntas sem resposta.

Não é um banco SQL nem usa IA generativa. É uma demonstração estática que simula uma base de dados. Não há backend, API externa ou dependências de CDN. O histórico de conversas fica salvo apenas no navegador de cada colaborador (localStorage), sem envio a servidores; pode ser apagado pelo menu. O arquivo base.js é público quando publicado. NÃO coloque dados internos reais, informações pessoais, senhas ou documentos sigilosos nele. As respostas internas são fictícias e identificadas como tal. Dados institucionais públicos consultados em https://coaph.com.br/ em 11/12/2026.

## Publicar no GitHub Pages
1. Crie um repositório público chamado `coaph-inteligente` (ou outro nome).
2. Coloque os arquivos deste diretório na raiz do repositório e faça o commit/push na branch `main`.
3. Em Settings > Pages, escolha Deploy from a branch; branch main e /(root); salve.
4. Abra o endereço que o GitHub mostrar. Exemplo de formato: `https://SEU-USUARIO.github.io/coaph-inteligente/`.
5. Gere um QR Code com o endereço definitivo e teste pelo celular antes de divulgar.

## Publicar na Vercel
Importe o repositório e use a configuração de site estático (Framework Preset: Other). Sem comando de build; saída na raiz do projeto. Use a URL fornecida para criar o QR Code. A disponibilidade gratuita depende dos termos do serviço; para uso empresarial, confirme o plano aplicável. Para a demonstração, prefira GitHub Pages.

## Evolução futura
Após aprovação, validar as informações com cada setor, implementar banco de dados real e backend autenticado, permissões e administração dos registros. Uma eventual IA via API ou modelo local é opcional e exige avaliação técnica, segurança, LGPD e custos. A hospedagem estática é suficiente apenas para a demonstração pública sem dados confidenciais.

- `chatbot-icon.png`: novo mascote usado no cabeçalho e nas mensagens.

## Como os colaboradores usam (3 formas)
1. **Online (link):** abra o endereço publicado (Vercel ou GitHub Pages) no computador ou no celular.
2. **App instalado (PWA):**
   - Computador (Chrome/Edge): botão **Instalar app** no topo do chat, ou ícone de instalar na barra de endereço. O Cooperadinho ganha janela própria e atalho na área de trabalho/menu Iniciar.
   - Android (Chrome): botão **Instalar app** ou menu ⋮ > *Instalar app / Adicionar à tela inicial*.
   - iPhone (Safari): Compartilhar > *Adicionar à Tela de Início*.
3. **Widget no cantinho da intranet:** uma linha antes de `</body>` em qualquer página:
   ```html
   <script src="https://SEU-ENDERECO/widget.js" defer></script>
   ```
   Aparece um botão flutuante com o mascote; no computador abre uma janela de chat no canto; no celular abre em tela cheia. Use `data-position="left"` para o canto esquerdo. Veja `demo.html`.

Arquivos novos: `widget.js` (botão flutuante), `manifest.webmanifest` + `sw.js` + `icons/` (app instalável e funcionamento offline), `demo.html` (intranet de exemplo), `vercel.json` (cabeçalhos para o service worker e o widget). Ao alterar o chatbot, aumente a versão `CACHE` em `sw.js`.

## Publicar na Vercel
Importe o repositório do GitHub em vercel.com > Add New > Project. Framework Preset: **Other**, sem build command, output = raiz. Cada `git push` publica uma nova versão automaticamente. O app instalável exige HTTPS, que a Vercel e o GitHub Pages já fornecem.
