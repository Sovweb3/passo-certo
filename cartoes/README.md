# Passo Certo — Cartões

Aplicativo independente para:
- Cálculo do valor a cobrar usando o saldo disponível no cartão.
- Integração com as taxas das maquininhas e comparação de rota.
- Cadastro, edição e importação assistida de cartões.
- Calibração de FX por valor realmente debitado.
- Gestão das taxas das maquininhas.
- Histórico de operações e backup JSON/CSV.

## Acesso
Após a publicação do repositório:
https://sovweb3.github.io/passo-certo/cartoes/

## Dados e migração
O app usa a chave local \`passo_certo_cards_v1\`. Na primeira abertura, procura os dados existentes em \`passo_certo_unified_v2\` e copia cartões, calibrações, maquininhas, preferências e histórico. A chave antiga é somente lida; nunca é removida nem sobrescrita.

Cotação USD/BRL é guardada separadamente em \`passo_certo_cards_fx_v1\`. A cotação automática usa a mesma API USD/BRL da versão completa, e uma taxa manual pode ser configurada.

## Fórmula
O cálculo de cartões segue a lógica da versão completa: FX efetivo (calibrado quando existente), IOF e folga determinam o valor-base em USD; esse valor é convertido para BRL; a taxa da maquininha é descontada do BRL a cobrar; o cashback do cartão é somado ao líquido da operação. A comparação de maquininhas usa líquido + cashback.

## Publicação
PWA sem build, com HTML/CSS/JS locais e Service Worker com cache próprio sob \`/cartoes/\`. O cache da versão completa não é apagado pelo Service Worker deste aplicativo.
