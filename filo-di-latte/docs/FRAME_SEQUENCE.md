# Sequência 360° do gelato (FrameSequence)

Giro real do produto controlado pela rolagem do hero, feito com **fotografias** (turntable), sem modelo 3D. Está **pronto e desligado**: sem os quadros, o site mantém a foto estática e o giro de moeda (M19).

## Como funciona
- `src/components/frame-sequence.tsx` desenha, num `<canvas>` sobre o medalhão do hero, o quadro correspondente ao progresso do giro (`frameIndex` em `src/lib/sequence.ts`, com testes). O progresso vem do `HeroScrub` via contexto (mesma rolagem da expansão do disco).
- **Só ativa se** `enabled: true` em `src/data/sequence.json`, desktop com pin (≥861×700), sem `prefers-reduced-motion`, sem "economizar dados"/2G/3G.
- **Só começa a baixar depois do evento `load`** (não compete com o LCP) e só troca a foto estática por um crossfade de 0,5 s quando **todos** os quadros carregaram e foram decodificados. Qualquer quadro ausente/erro descarta a sequência inteira e para os downloads: o visitante continua vendo foto + giro de moeda.
- Quadro 0 = produto de frente; com `turns: 1` o último ponto da rolagem volta ao quadro 0.

## Roteiro de captura (para a proprietária/fotógrafo)
- Copo da casa com o gelato (e cerejas) sobre uma **base giratória**; câmera fixa, na altura dos olhos, logotipo visível; fundo neutro e liso (facilita recorte), luz constante.
- **36 fotos, uma a cada 10°** (uma volta completa). O gelato derrete: usar amostra firme ou fotografar rápido; o importante é todos os quadros terem a mesma aparência.
- Mesma moldura em todos os quadros (sem mover câmera/zoom). Resolução de captura ≥ 1440 px; exportar a 720×720.
- Autorização de uso comercial deste material precisa ser registrada em `src/data/sequence.json` (`authorization`) antes de habilitar.

## Conversão (vídeo → 36 quadros) — comando testado
Se o giro for gravado em vídeo (uma volta completa, velocidade constante), com `N` quadros no vídeo e `K = N/36`:
```bash
ffmpeg -i giro.mp4 -vf "select='not(mod(n,K))',scale=720:720" -frames:v 36 -vsync vfr -c:v libwebp -quality 78 %03d.webp
```
Testado aqui com um vídeo sintético de 360 quadros (K = 10) → 36 arquivos `001.webp … 036.webp`. Para recorte de fundo (transparência) usar fotos/ferramenta de recorte e exportar WebP com alfa; vídeo MP4 não tem canal alfa (nesse caso usar `"shape": "circle"`).

## Habilitar
1. Quadros nomeados conforme `pattern`/`pad` (padrão `001.webp`…`036.webp`) e `count` igual ao número de quadros.
2. Disponibilizar os arquivos (as fotos **não** são versionadas: `public/media/` está no `.gitignore`):
   - **Opção A — armazenamento externo:** subir os quadros numa URL privada/pública da CTG e definir `SEQUENCE_BASE_URL` na Vercel; o build (`npm run seq:fetch`, já no `vercel.json`) baixa para `public/media/seq/hero/` e **falha se faltar quadro** (o `;` no `buildCommand` mantém o deploy com a foto estática).
   - **Opção B — repositório privado:** com o repositório privado, `git add -f public/media/seq/hero/*.webp`.
3. `"enabled": true` em `src/data/sequence.json` (e `authorization` preenchida). `shape`: `"free"` (recorte transparente; o canvas passa 8% da borda do medalhão) ou `"circle"` (foto retangular recortada em círculo).

## Orçamento e verificação (quadros SINTÉTICOS de 720×720, 292 KB no total)
| Item | Resultado |
|---|---|
| Lighthouse desktop da home com a sequência ligada | Perf 100, LCP 0,6 s, CLS 0,001, TBT 0–10 ms; 36 requisições **depois** do load |
| Lighthouse mobile | sequência não carrega (por projeto); sem diferença |
| Sequência pronta | ~0,7 s após o load (local) |
| Quadro 20 ausente (404) | descarta tudo; foto estática + giro de moeda; 0 erros |
| Movimento reduzido / celular | 0 requisições de quadros |
| Quadro exibido × rolagem | 0°, 10°, 50°, 110°, 220° nos pontos testados (canvas sobre o disco dourado) |
- **Peso real é estimativa:** 36 quadros reais de 720 px em WebP devem ficar em ~25–40 KB cada (≈0,9–1,4 MB), acima do orçamento inicial de ~900 KB; por isso só baixam após o load e só no desktop. Memória decodificada ≈ 36 × 720² × 4 B ≈ 67 MB (estimativa); avaliar em aparelho real.
- **Não verificado:** quadros reais, Safari/Firefox, aparelho real, consumo de memória medido, alinhamento do quadro 0 com a foto estática (o crossfade pressupõe a mesma moldura).
