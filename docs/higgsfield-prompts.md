# Assets de imagem

O que o site precisa de imagem, de onde cada peça vem e o que ainda falta. Duas fontes
diferentes, e confundir as duas já custou um doc inteiro errado:

- **Capas dos cases** são **geradas por código** (`scripts/covers/render.mjs`), não por IA.
- **Fotos** — retrato, capturas de produto, fotos dos experimentos — vêm do Higgsfield.

O design system é o **Editorial** (`CLAUDE.md`, seção "Regras de UI"), não o "Raw Folio" que
este doc descrevia antes: monocromático, Jost, raio zero, sombra zero. Cores: `ink` #111,
`paper` #f4f3f1, `mist` #e4e2de.

Toda foto passa pelo utilitário `bw` (`app/globals.css`: `grayscale(1) contrast(1.15)`), então
pode gerar colorido — o que importa é a imagem sobreviver em P&B: luz dura, sombra fechada,
separação de tom sem depender de cor.

Enquanto o arquivo não existe, o `Photo` mostra o slot vazio (retângulo `mist` com a legenda),
que é um estado previsto do design. Dá pra publicar sem todos.

## Estado hoje

| Asset                | Arquivo                               | Existe                      |
| -------------------- | ------------------------------------- | --------------------------- |
| Capas 4:5            | `public/media/covers/<slug>.png`      | 6 de 6, 1200×1500, 33–50 KB |
| Capas 16:9           | `public/media/covers/<slug>-wide.png` | 6 de 6, 1920×1080, 28–40 KB |
| Recorte do hero      | `public/media/hero-cutout.png`        | 883×1855, 904 KB            |
| Retrato              | `media.portrait`                      | **não** — `null`            |
| Capturas de produto  | `covers/<slug>-shot.png`              | **não** — 0 de 6            |
| og:image e ícones    | `app/opengraph-image.*`, `app/icon.*` | **não** — só `favicon.ico`  |
| Fotos de experimento | `public/experiments/<slug>/photo.jpg` | 15 arquivos, 14 iguais      |

## 1. Capas dos cases — código, não prompt

`scripts/covers/README.md` tem o passo a passo. Resumo: `projects.json` é a fonte (slug, nome,
tag, stack, ano, número do case), `cover.html` é o gabarito, `render.mjs` abre no Chrome via
Playwright e tira o screenshot nos dois tamanhos.

```bash
cd scripts/covers
node render.mjs ../../public/media/covers
```

A arte é tipográfica: fundo `mist`, filete fino na borda, "CASE 01" no canto superior esquerdo,
a categoria no direito, o número gigante no meio, nome do projeto embaixo com a régua curta
acima, stack em micro e ano no canto. Quem tem SVG de marca (`mark` no `projects.json`) usa a
marca no lugar do número; hoje só a Aetherion tem.

**Não gerar capa por IA.** Uma foto no meio de seis placas tipográficas quebra a série.

Pendência conhecida: a categoria sai em PT ("IDENTIDADE") nas duas versões do site, inclusive
para quem lê em EN.

## 2. Retrato

| Campo   | Valor                                                   |
| ------- | ------------------------------------------------------- |
| Arquivo | `public/media/portrait.webp`                            |
| Formato | **3:4**, 1200×1600, abaixo de 250 KB                    |
| Depois  | apontar `media.portrait` em `content/media.ts` pra ele  |
| Input   | foto real como referência (image-to-image), traços seus |

Aparece em dois lugares: painel 7 da home, dentro de um contêiner `aspect-[3/4]`, e a coluna
esquerda de `/about`, em `fill` com `object-cover`. O 3:4 vem do painel; em `/about` o recorte
se vira.

> Three-quarter portrait, looking slightly off-camera, dark plain background, single hard key
> light from the upper left, black clothing, calm and direct expression. Documentary black and
> white, grain, high contrast. 3:4.

## 3. Capturas de produto

| Campo    | Valor                                                    |
| -------- | -------------------------------------------------------- |
| Arquivos | `public/media/covers/<slug>-shot.png`, os mesmos 6 slugs |
| Formato  | **16:9**, 1920×1080                                      |
| Origem   | captura de tela real do produto, não imagem gerada       |

**Colocar o arquivo não basta.** O loop de `content/media.ts` só monta as chaves `<slug>` e
`<slug>-wide`; a chave `<slug>-shot`, que `app/[locale]/(pages)/work/[slug]/page.tsx:42` lê,
não existe. Sem acrescentar a linha no loop, o arquivo fica no bundle e invisível. E o
contrário também vale: acrescentar a linha antes de ter os seis arquivos troca o slot vazio
por um 404.

## 4. og:image e ícones

| Arquivo                   | Formato  |
| ------------------------- | -------- |
| `app/opengraph-image.png` | 1200×630 |
| `app/icon.png`            | 512×512  |
| `app/apple-icon.png`      | 180×180  |

O Next detecta esses nomes em `app/` e injeta as tags sozinho — vale a convenção de arquivo
(`node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/01-metadata/`), que
soma ao `openGraph` já declarado em `app/[locale]/layout.tsx`. Hoje nenhum dos três existe, e
o `openGraph` do layout não declara `images` nem há bloco `twitter`: link compartilhado sai sem
imagem nenhuma. Junto do og:image cabe um `opengraph-image.alt.txt` com o texto alternativo.

Arte no Editorial, feita como as capas e não por IA: fundo `paper`, texto `ink`, Jost, sem
foto. No og:image cabe o nome e uma linha; nos ícones, só a marca.

## 5. Recorte do hero

`public/media/hero-cutout.png` é a figura do primeiro painel, carregada com `priority` — é o
LCP da home. 904 KB em PNG com alpha é caro demais: reexportar em WebP ou AVIF com
transparência, alvo abaixo de 250 KB, mantendo 883×1855.

`hero-cutout-color.png` (1,4 MB) é a mesma imagem colorida e não é referenciada em lugar
nenhum. Vai pro worker sem uso.

## 6. Fotos dos experimentos

Cada demo lê `public/experiments/<slug>/photo.jpg`; é arquivo estático, nenhum código muda.
O Negative Poster também lê `front.png` (recorte com fundo transparente) e cai no `photo.jpg`
quando ele não existe — hoje não existe.

**Hoje 14 das 15 fotos são o mesmo arquivo**, um placeholder 800×1000 de 66 KB; só o
`gaze-poster` tem foto própria (900×1600). O formato de fato é 4:5, 800×1000, e as direções
abaixo dizem o que cada efeito precisa da foto. Gerar limpo: sem texto, sem logo, sem filtro,
porque o efeito entra por cima.

| Slug                                                                       | O que o efeito precisa                                                                         |
| -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `frosted-reveal`                                                           | Retrato em close, olhar direto, fundo neutro. O vidro fosco borra: o rosto tem que sobreviver. |
| `gaze-poster`                                                              | Retrato vertical 9:16, P&B, contraste alto, muito vazio de um lado (a palavra vertical entra). |
| `halftone-poster`                                                          | Rosto com luz lateral dura e sombra fechada. Meios-tons variados viram pontos de tamanhos.     |
| `split-tone-duotone`                                                       | Cena com grande variação de luz: contraluz, cidade à noite, névoa.                             |
| `liquid-distortion`                                                        | Superfície com linhas retas e repetição: fachada, grade, azulejo. A onda deforma as linhas.    |
| `scanline-reveal`                                                          | Cena escura e técnica: corredor de servidores, painel. Fica em P&B escuro atrás do feixe.      |
| `knockout-marquee`                                                         | Paisagem com cor e gradiente. Aparece só dentro das letras: cor conta mais que detalhe.        |
| `torn-edge-collage`                                                        | Rua, muro grafitado, textura urbana. Vira P&B; o papel rasgado colorido entra por cima.        |
| `pixel-sort`                                                               | Céu em gradiente, skyline com luzes, água refletindo. O sort ordena as áreas claras.           |
| `negative-poster`                                                          | Retrato metade claro, metade escuro. O texto inverte contra cada lado.                         |
| `dither`, `pan-zoom`, `image-cropper`, `image-compressor`, `color-palette` | Foto qualquer com detalhe e faixa tonal larga; são demos de ferramenta, não de efeito.         |

## Antes de subir

- [ ] Sobrevive em P&B: o site aplica `grayscale(1) contrast(1.15)` por cima.
- [ ] Sem texto, logo ou watermark dentro da imagem.
- [ ] Dentro do orçamento de peso (250 KB para retrato e hero; capas ficam em 30–50 KB).
- [ ] `public/media/*` é servido `immutable` por um ano (`public/_headers`), e os nomes não têm
      hash: **trocar uma imagem mantendo o nome não atualiza para quem já visitou**. Ao
      substituir, usar nome novo (`portrait-v2.webp`) e apontar o código pra ele.
- [ ] Apontar `content/media.ts` para o arquivo novo — nenhum asset entra só por existir.
