# Pendências de ativos e autorizações

| Item | Situação | Ação necessária |
|---|---|---|
| Download dos 37 ativos | Bloqueado: host `www.gelateriafilodilatte.com.br` não liberado na sandbox (o usuário negou a liberação) | Rodar `npm run assets:fetch` em máquina com acesso |
| Autorização de uso comercial das fotos/logo | Pendente | Confirmação escrita do cliente; só então atualizar `authorization` |
| Logo oficial | Identificado, não integrado; wordmark neutro provisório | Baixar `/logo.png`, validar versão vetorial |
| Fotos adicionais da galeria | Carregamento dinâmico ("Carregando mais fotos…") | Enumerar com navegador completo |
| Vídeos (café, gelateria, cascão) | Só miniaturas | Obter fontes/autorização |
| Fotos por produto | Não existem fotos individuais confirmadas por produto | Fotografar ou autorizar; até lá, placeholders |
| Itens citados sem grupo/dado confirmado: petit gâteau, panetone com gelato, brunch, croissant de farofa de bacon, torta de gelato, crepe de casquinha, affogato | Aparecem em posts/terceiros | Cliente confirma e classifica; **não** estão no catálogo |
| Preços, porções, alergênicos, disponibilidade | Nenhum confirmado | Cliente fornece; hoje `null` / "consulte a loja" |
| Avaliações de clientes | Nenhuma autorizável/verificável | Cliente autoriza trechos do Google Maps |
| Domínio definitivo e QR Code | Não definido | Definir URL; QR aponta para `?origem=qr` |
| Banco remoto | Não provisionado | Aplicar `supabase/schema.sql` só com autorização |
