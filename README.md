# Passo Certo

Calculadora mobile-first (PWA instalável e offline) de gasto em **Real (R$)** para cartões em dólar/cripto, cashback e maquininhas no Brasil, com cotação USD → BRL ao vivo e fusão limpa da calculadora de **Cashback** do Quanto Volta.

## Funcionalidades

- **Cotação USD → BRL ao vivo**: `open.er-api.com` como fonte principal (fallback para `economia.awesomeapi.com.br`), cache offline em `localStorage` e edição manual pelo lápis.
- **3 abas enxutas na barra inferior**:
  1. **Cartão** (`Zerar Saldo` | `Bater Meta`): campos iniciam vazios (`0,00`), resultado em até 3 blocos claros (**Passe no cartão**, **Cai líquido na conta** e **Volta de cashback / Resultado líquido real**) e recomendação contextual de margem no modo **Bater Meta** (bruto, Dia útil `+1,5%`, Fim de semana `+2,5%` e saldo mínimo necessário em USD).
  2. **Cashback**: calculadora estilo Quanto Volta em **R$ ou US$** com equivalência automática pela cotação ao vivo, grade `2×4` (`1%` a `100%`), campo `Outra %`, teto máximo recolhido por padrão e **Histórico** local.
  3. **Cartões**: perfis com **Cashback (%)** e **Bandeira opcional**, **Importação via IA / Arquivo** (prompt pronto + colar JSON + `.json`/`.txt`), **7 maquininhas editáveis** (`Mercado Pago`, `Ton`, `PagSeguro / PagBank`, `InfinitePay`, `SumUp`, `Inter Pag` e `Stone`) + **`+ Nova maquininha`** e temas **Escuro / Claro / Sépia**.
- **Temas visuais**: alternância rápida no cabeçalho e na aba **Cartões** com atualização dinâmica de `theme-color`.

## Publicação

Arquivos estáticos puros (`index.html`, `manifest.webmanifest`, `sw.js` e `icons/`), hospedados no GitHub Pages em https://sovweb3.github.io/passo-certo/.
