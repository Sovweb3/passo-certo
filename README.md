# Passo Certo

Calculadora mobile-first (PWA instalável e offline) de gasto em **Real (R$)** para cartões em dólar/cripto e maquininhas no Brasil, com cotação USD → BRL ao vivo.

## Funcionalidades

- **Cotação USD → BRL ao vivo**: busca automática em `open.er-api.com` (com fallback para `economia.awesomeapi.com.br`), cache offline em `localStorage` e opção de edição manual.
- **Zerar Saldo**: calcula o valor máximo seguro em R$ para passar sem dar recusado, com folga de segurança (`0,5%`, `1%`, `2%`), resumo da sobra estimada e simulação opcional na maquininha.
- **Bater Meta**: calcula o valor mínimo em R$ (arredondado para cima) para atingir uma meta em USD, exibindo o débito estimado no cartão e o custo líquido real na maquininha.
- **Cartões & Taxas**: 3 perfis prontos e editáveis, criação/edição/exclusão de cartões próprios e presets editáveis de maquininhas (Mercado Pago, Ton, PagSeguro, InfinitePay e SumUp).

## Publicação

Arquivos estáticos puros (`index.html`, `manifest.webmanifest`, `sw.js` e `icons/`), prontos para hospedagem via HTTPS (ex.: GitHub Pages).
