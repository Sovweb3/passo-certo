# Passo Certo

Calculadora mobile-first (PWA instalável e offline) de gasto em **Real (R$)** para cartões em dólar/cripto, cashback e maquininhas no Brasil, com cotação USD → BRL ao vivo e fusão das ferramentas do **Quanto Volta**.

## Funcionalidades

- **Cotação USD → BRL ao vivo**: fonte principal `open.er-api.com` (fallback para `economia.awesomeapi.com.br`), cache offline em `localStorage` e edição manual pelo lápis.
- **Temas visuais**: alternância rápida entre **Escuro** (padrão Wise), **Claro** e **Sépia**, com atualização dinâmica de `theme-color` e persistência em `localStorage`.
- **Zerar (Zerar Saldo)**: calcula o valor máximo seguro em R$ para não recusar, com folga (`0,5%`, `1%`, `2%`) e resultado em 3 blocos claros (**Passe no cartão**, **Cai líquido na conta** e **Volta de cashback / Custo líquido real**).
- **Meta (Bater Meta)**: mostra referência do dólar comercial puro, recomendado **Dia útil (+1,5%)** e **Fim de semana (+2,5%)**, margem manual, **saldo mínimo necessário no cartão (USD)** e resultado em 3 blocos claros.
- **Cashback % (Quanto Volta offline em BRL)**: calculadora rápida de cashback com teto máximo opcional (`R$`) e calculadora de **Desconto (-%) / Acréscimo (+%)**.
- **Cartões & Taxas**: perfis com **Cashback (%)** (`Plasma One Premium`, `Plasma One Standard`, `Cartão EUA / Sem IOF`, `Cartão Cripto Padrão`, `Cartão BR Internacional` + cartões próprios) e maquininhas editáveis (**Stone**, **Mercado Pago**, **Inter Pag**, **SumUp**, **Ton**, **PagSeguro** e **InfinitePay**).

## Publicação

Arquivos estáticos puros (`index.html`, `manifest.webmanifest`, `sw.js` e `icons/`), hospedados via GitHub Pages com HTTPS obrigatório em https://sovweb3.github.io/passo-certo/.
