# Resets Informática

Site institucional da Resets Informática em Manaus. Apresenta quatro serviços e prepara pedidos de orçamento que o cliente pode enviar no WhatsApp.

## Executar localmente

Use Node.js 24. Para instalar as versões registradas no lockfile e iniciar o servidor:

```sh
npm ci
npm run dev
```

O Vite informa o endereço local, normalmente `http://localhost:5173`.

```sh
npm run typecheck
npm run build
npm run preview
```

O build gera em `dist/` os seis arquivos HTML com seus próprios títulos, descrições e conteúdo. O acesso direto a esses arquivos funciona em um servidor estático, inclusive com JavaScript desativado. O formulário usa JavaScript, com o contato direto como alternativa. A aplicação considera a raiz do domínio como base para as rotas.

## Rotas

| Endereço | Conteúdo |
| --- | --- |
| `/` e `/index.html` | Página inicial, com as âncoras `#home`, `#servicos`, `#sobre`, `#processo` e `#contato` |
| `/servicos/sistemas-e-web.html` | Sistemas & Web |
| `/servicos/manutencao-e-montagem.html` | Manutenção e Montagem |
| `/servicos/redes-e-infraestrutura.html` | Redes e Infraestrutura |
| `/servicos/seguranca-eletronica.html` | Segurança Eletrônica |
| `/orcamento.html` | Serviço, detalhes e revisão. Aceita `?servico=sistemas`, `manutencao`, `redes` ou `seguranca` como valor. |

## Estrutura

```text
public/brand/        Favicon oficial e licenças das fontes
scripts/             Escrita dos arquivos HTML no build
src/
  assets/brand/      PNG oficial e fontes WOFF2
  components/        Marca, menu, rodapé, ícones e ações compartilhadas
  design-lab/        Laboratório visual disponível em desenvolvimento
  config/            Conteúdo dos serviços, metadados e contatos
  hooks/             Menu, observação de seções e efeitos leves existentes
  layouts/           Estrutura compartilhada entre rotas
  pages/             Página inicial, modelo dos serviços e formulário
    home/            Seções da página inicial
  services/          Montagem da mensagem e URLs de contato
  styles/            Tokens Tailwind e CSS responsivo
  App.tsx            Rotas React Router
  main.tsx           Entrada React no navegador
  prerender.tsx      Entrada para renderização estática
```

A marca oficial está em `src/assets/brand/resets.png` e é usada por `BrandMark`. O favicon em `public/brand` é uma redução proporcional do PNG. O atributo `data-brand-mark` oferece um ponto de integração para futuras animações do elemento inteiro.

As perguntas e opções de orçamento vêm de `src/config/services.ts`. O formulário mantém as respostas em memória durante a visita e usa `src/services/quote.ts` para compor a mensagem. O WhatsApp recebe o texto pelo link quando o usuário decide continuar. O usuário confirma o envio no WhatsApp. O projeto não usa backend ou banco de dados.

## Design Lab

Com `npm run dev`, abra [o Design Lab](http://localhost:5173/design-lab). A rota usa uma importação condicional exclusiva de desenvolvimento. O build estático publica apenas os endereços da tabela de rotas.

**Tipografia.** Bricolage Grotesque oferece proporções expressivas para títulos e Manrope mantém a leitura confortável em texto, menu e formulário. Space Grotesk e Sora foram avaliadas pelo caráter geométrico, Syne pelo contraste em display e Inter pela clareza em interface. A dupla final equilibra expressão e leitura com dois arquivos WOFF2 variáveis, latinos e locais, com `font-display: swap` e licenças incluídas.

**Tokens.** `src/styles/tokens.css` define paleta, opacidades, escala fluida, entrelinha, tracking, espaçamento, container, colunas, breakpoints, bordas, raios, sombra, contorno de foco e transições. `system.css` reúne botões, links, cards, campos e divisores. As durações passam a zero com a preferência por movimento reduzido.

**Geometria.** `ResetGeometry` usa um arco interrompido, um recorte e um eixo sobre uma malha discreta. Essa composição é independente do logotipo oficial e pode receber futuras animações sem alterar o PNG.

**Referências de direção.** Lusion e Active Theory orientam o enquadramento e a profundidade. Cuberto e Rejouice informam a hierarquia e o espaço entre blocos. Obys orienta a relação entre escala tipográfica e grid. O catálogo do Awwwards complementou a pesquisa de experiências interativas. [Lusion](https://lusion.co/) · [Active Theory](https://www.commarts.com/webpicks/active-theory-2) · [Cuberto](https://cuberto.com/) · [Rejouice](https://www.rejouice.com/) · [Obys](https://obys.agency/about) · [Awwwards](https://www.awwwards.com/)

## Pontos de integração para as próximas etapas

- **GSAP, ScrollTrigger e SplitText.** A home concentra as animações em um contexto com limpeza ao desmontar e suporte a movimento reduzido. Flip e Motion ficam disponíveis como opções para etapas futuras.
- **Lenis.** Suaviza a rolagem da home em desktop com mouse. Âncoras e histórico usam o mesmo controle de posição durante a navegação.
- **Three.js, React Three Fiber, Drei e GLSL.** Carregar a futura cena pelo componente da seção que a usa. Inicializar WebGL no navegador, com alternativa para ausência de WebGL ou movimento reduzido, mantendo o conteúdo HTML independente.
- **Rive.** Integrar em um componente com carregamento sob demanda e manter uma versão estática da marca disponível durante o carregamento e com movimento reduzido.
- **Portfólio.** O ponto de inserção está em `HomePage.tsx`. O material depende de projetos reais autorizados.

## Restauração

O ZIP `resets-antes-etapa-02.zip` preserva os arquivos da Etapa 01 antes das alterações de identidade. O arquivo está fora da árvore de código.

A versão anterior à migração está integralmente representada pelo commit `98050e6`. O arquivo `resets-98050e6.zip` foi gerado a partir desse commit, verificado e guardado fora da árvore de código.
