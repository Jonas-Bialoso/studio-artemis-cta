# Studio Artemis — Componente de CTA

`[ARTEMIS]` Seção de call-to-action "Próximo passo", com padrão gráfico animado em canvas.

## O que é

Componente isolado e autocontido: uma seção de CTA implementada pixel-perfect a partir do Figma, incluindo o padrão de traços do fundo desenhado programaticamente em `<canvas>`.

Sem build, sem dependências. Três arquivos.

## Estrutura

```
index.html    marcação da seção
styles.css    estilo
pattern.js    desenha o padrão de fundo no canvas
```

## O padrão de fundo

O `pattern.js` reproduz o padrão do Figma com as coordenadas extraídas do arquivo original — seção de 1440 × 594, traços de 24 × 1.6 px, espaçamento de linha 39 px. As posições e contagens de cada linha vêm dos metadados do Figma, não de aproximação visual.

## Como visualizar

```bash
npx serve .
```

## Como reaproveitar

Copiar o bloco `<section class="cta">` do `index.html`, mais `styles.css` e `pattern.js`. O script procura o canvas por `id="cta-pattern"` e dimensiona pelo elemento pai.

**Fontes usadas:** Cabin e Instrument Serif (Google Fonts, carregadas no `<head>`).
