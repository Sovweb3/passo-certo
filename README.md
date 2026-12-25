# Passo Certo — Suíte Completa (PWA)

Aplicativo web mobile-first (instalável e offline, pronto para GitHub Pages sem build) focado em cartões internacionais/cripto, maquininhas no Brasil, conversor de moedas, cashback e geração de prompts.

## 5 Abas
1. **Cartão** — cálculo de gasto em R$ com `0% (Raspar)`, `0,5%`, `1%`, `2%` e margem livre, **Inter Pag (Crédito 3,27%)** e **Inter Pag (Débito 1,10%)**, **Registro de operações** (PDF individual, extrato PDF via jsPDF e CSV), **Auto-Calibração real do cartão** (últimas 3 calibrações + selo + restaurar padrão) e **Rota Ótima ("Waze da Maquininha")**.
2. **Converter** — conversão comercial rápida bidirecional com histórico + card **"Quanto sai no meu cartão"** (spread calibrado/padrão + IOF + cashback + **Dólar Real efetivo**).
3. **Cashback** — subabas **Cashback** e **Porcentagem** + bloco recolhível **"Vale a pena? (Ponto de Equilíbrio)"** com semáforo verde/amarelo/vermelho, taxa máxima de maquininha e cashback mínimo para empatar.
4. **Criar** — Fábrica de Prompts visuais com modelos oficiais, voz e histórico.
5. **Ajustes** — Catálogo separado com 15 perfis de cartão + **Meus cartões** (perfis adicionados, personalizados e importados), Importar IA, maquininhas (8 presets), **Compartilhar minhas taxas (Link `#preset=...` + QR Code SVG 100% offline)**, backup CSV/TXT e suporte via WhatsApp.

## Publicação
Arquivos estáticos puros (`index.html`, `manifest.webmanifest`, `sw.js`, `icons/`). Backup da versão anterior (4 abas) preservado na tag git `backup-pre-suite-5tabs`.

## Aplicativos independentes
- **[Passo Certo · Cartões](./cartoes/)** — app independente de cartões, maquininhas, calibração e ajustes. A publicação no GitHub Pages fica em `/cartoes/`.
