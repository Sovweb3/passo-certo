# Passo Certo

Calculadora mobile-first (PWA instalável e offline) de gasto em **Real (R$)** para cartões em dólar/cripto, conversor de moedas estilo Wise, cashback e maquininhas no Brasil.

## Funcionalidades

- **Cotação ao vivo (160+ moedas)**: `open.er-api.com` como fonte principal (com mapa completo `data.rates` salvo em `localStorage` para uso offline e conversão cruzada via USD), fallback para `economia.awesomeapi.com.br` e edição manual pelo lápis.
- **4 abas enxutas na barra inferior**:
  1. **Cartão** (`Zerar Saldo` | `Bater Meta`): campos iniciam vazios (`0,00`), Bloco 1 (**Passe no cartão**) + Bloco 2 (**Cai líquido na sua conta** quando a maquininha está ligada) e recomendação contextual de margem no modo **Bater Meta** (bruto, Dia útil `+1,5%`, Fim de semana `+2,5%` e saldo mínimo necessário em USD).
  2. **Converter**: conversor bidirecional estilo Wise (sem anúncios nem comparativos externos), inversão rápida (`⇅`), seletor pesquisável de moedas com populares e lista **A–Z** em português (`Intl.DisplayNames`), **Copiar** / **Limpar** e **Pares favoritos** salvos em `localStorage`.
  3. **Cashback**: calculadora estilo Quanto Volta em **R$ ou US$** com equivalência automática pela cotação ao vivo, grade `2×4` (`1%` a `100%`), campo `Outra %`, teto máximo recolhido por padrão e **Histórico** local.
  4. **Ajustes**: temas **Escuro / Claro / Sépia**, perfis de cartão com **Cashback (%)** e **Bandeira opcional**, **Importação via IA / Arquivo**, **7 maquininhas editáveis** (`Mercado Pago`, `Ton`, `PagSeguro / PagBank`, `InfinitePay`, `SumUp`, `Inter Pag` e `Stone`) e **`+ Nova maquininha`**.

## Publicação

Arquivos estáticos puros (`index.html`, `manifest.webmanifest`, `sw.js` e `icons/`), hospedados no GitHub Pages em https://sovweb3.github.io/passo-certo/.
