# Pendências de ativos e autorizações

| Item | Situação | Ação necessária |
|---|---|---|
| Download dos 37 ativos | Sandbox de desenvolvimento não alcança o host oficial. **Em 2026-12-17** o download passou a ocorrer no build da Vercel (`vercel.json`: `npm run assets:fetch; npm run build`); falhas de download são toleradas e viram placeholder | Conferir no log do build quantos ativos baixaram |
| Autorização de uso das fotos/logo | **Informada pela CTG em 2026-12-17** (autorização da proprietária); manifesto atualizado com essa anotação. Escopo assumido: ativos publicados no site oficial. **Não** cobre Instagram/Google/terceiros | Arquivar o comprovante (mensagem/e-mail) e confirmar o escopo, inclusive logo e uso comercial |
| Logo oficial | Identificado, não integrado; wordmark neutro provisório | Baixar `/logo.png`, validar versão vetorial |
| Fotos adicionais da galeria | Carregamento dinâmico ("Carregando mais fotos…") | Enumerar com navegador completo |
| Vídeos (café, gelateria, cascão) | Só miniaturas | Obter fontes/autorização |
| Fotos por produto | Não existem fotos individuais confirmadas por produto | Fotografar ou autorizar; até lá, placeholders |
| Itens citados sem grupo/dado confirmado: petit gâteau, panetone com gelato, brunch, croissant de farofa de bacon, torta de gelato, crepe de casquinha, affogato | Aparecem em posts/terceiros | Cliente confirma e classifica; **não** estão no catálogo |
| Preços, porções, alergênicos, disponibilidade | Nenhum confirmado | Cliente fornece; hoje `null` / "consulte a loja" |
| Avaliações de clientes | Nenhuma autorizável/verificável | Cliente autoriza trechos do Google Maps |
| Domínio definitivo e QR Code | Não definido | Definir URL; QR aponta para `?origem=qr` |
| Banco remoto | Não provisionado | Aplicar `supabase/schema.sql` só com autorização |
| Fotografias 360° do pote de gelato (turntable) | Não produzidas | Sessão de fotos pela casa; roteiro em `docs/FRAME_SEQUENCE.md`; componente pronto e desligado |
| Fotos oficiais de Affogato al caffè, Torta de gelato, Crepe de casquinha, Sorbet Natural e capa de "Gelatos de frutas" | Não existem no site oficial (2026-12-19); itens vêm de postagens da casa | Proprietária envia as fotos (ou autoriza o uso das postagens); até lá permanecem como "Fotografia oficial" |
| Conferência visual das 18 fotos adicionadas à galeria (legenda ↔ conteúdo, recorte das capas Kids/Croissants) | Mapeamento por legenda do arquivo | Revisão no preview com as fotos reais |
