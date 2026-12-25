(function () {
  'use strict';

  const STORAGE_KEY = 'passo_certo_cards_v1';
  const LEGACY_STORAGE_KEY = 'passo_certo_unified_v2';
  const FX_STORAGE_KEY = 'passo_certo_cards_fx_v1';
  const LEGACY_FX_STORAGE_KEY = 'passo_certo_fx_rates_v1';
  const MAX_HISTORY = 50;

  const DEFAULT_CARDS = [
    { id: 'startale', name: 'Startale Card', brand: 'Visa', fxPct: 3, iofPct: 0, cashbackPct: 1, notes: 'Cartão Visa internacional com 3% FX e 1% cashback.' },
    { id: 'okx-card', name: 'OKX Card', brand: 'Mastercard', fxPct: 0, iofPct: 0, cashbackPct: 2, notes: '0% IOF, 0% FX declarado no BR, 2% cashback em USDG.' },
    { id: 'bullswipe', name: 'BullSwipe', brand: 'Visa', fxPct: 3.5, iofPct: 0, cashbackPct: 2, notes: '3,5% FX, 0% IOF e 2% cashback.' },
    { id: 'tria-lite', name: 'Tria Card (Lite)', brand: 'Visa', fxPct: 1.5, iofPct: 0, cashbackPct: 1.5, notes: '1,5% FX (termos citam até 3%), 0% IOF, 1,5% cashback.' },
    { id: 'kast-std', name: 'KAST Card (Standard)', brand: 'Visa', fxPct: 1.75, iofPct: 0, cashbackPct: 1.5, notes: '1,75% FX, 0% IOF, 1,5% cashback (abaixo de $25 soma $0,10).' },
    { id: 'peanut', name: 'Peanut Card', brand: 'Visa', fxPct: 2, iofPct: 0, cashbackPct: 0, notes: '2% FX (docs citam 1% Visa ISA), 0% IOF.' },
    { id: 'arq', name: 'ARQ Card (ex-DolarApp)', brand: 'Mastercard', fxPct: 0, iofPct: 0, cashbackPct: 0, notes: '0% FX e 0% IOF.' },
    { id: 'redotpay', name: 'RedotPay', brand: 'Visa', fxPct: 2.2, iofPct: 0, cashbackPct: 0, notes: '2,2% FX total (1% conversão + 1,2% cross-border), 0% IOF.' },
    { id: 'uno-global', name: 'Uno Card (Global)', brand: 'Visa', fxPct: 0, iofPct: 0, cashbackPct: 0, notes: '0% FX e 0% IOF.' },
    { id: 'solid', name: 'Solid Card', brand: 'Visa', fxPct: 2, iofPct: 0, cashbackPct: 3, notes: '2% FX, 0% IOF e 3% cashback.' },
    { id: 'plasma-one', name: 'Plasma One Premium', brand: 'Visa', fxPct: 0, iofPct: 0, cashbackPct: 3, notes: '0% FX, 0% IOF e 3% cashback.' },
    { id: 'revolut-br', name: 'Revolut Brasil (Global)', brand: 'Visa', fxPct: 0, iofPct: 0, cashbackPct: 0, notes: 'Conta global em USD, 0% FX na conversão em dias úteis.' },
    { id: 'us-no-iof', name: 'Cartão EUA / Sem IOF', brand: 'Visa', fxPct: 0, iofPct: 0, cashbackPct: 0, notes: 'Perfil limpo 0% FX e 0% IOF.' },
    { id: 'crypto-std', name: 'Cartão Cripto Padrão', brand: '', fxPct: 1.5, iofPct: 0, cashbackPct: 1, notes: 'Perfil genérico 1,5% FX, 0% IOF, 1% cashback.' },
    { id: 'br-intl', name: 'Cartão BR Internacional', brand: 'Mastercard', fxPct: 4, iofPct: 3.5, cashbackPct: 1, notes: 'Emissor brasileiro (4% spread + 3,5% IOF).' }
  ];

  const DEFAULT_POS = [
    { id: 'mp-tap', name: 'Mercado Pago Point Tap', ratePct: 3.09 },
    { id: 'ton', name: 'Ton', ratePct: 3.08 },
    { id: 'infinitepay', name: 'InfinitePay / Tap', ratePct: 3.15 },
    { id: 'inter-pag', name: 'Inter Pag (Crédito)', ratePct: 3.27 },
    { id: 'inter-pag-debito', name: 'Inter Pag (Débito)', ratePct: 1.10 },
    { id: 'sumup', name: 'SumUp', ratePct: 3.99 },
    { id: 'mp-link', name: 'Mercado Pago Link', ratePct: 4.98 },
    { id: 'pagbank', name: 'PagBank / PagSeguro', ratePct: 4.99 }
  ];

  const state = {
    theme: 'dark',
    cards: [cloneCard(DEFAULT_CARDS[0])],
    posList: cloneArray(DEFAULT_POS),
    selectedCardId: 'startale',
    selectedPosId: 'ton',
    cardInputCurrency: 'USD',
    cardAmountRaw: '',
    marginPct: 2,
    posEnabled: true,
    cardHistory: [],
    fxRate: 5.6525,
    fxUpdatedAt: null,
    fxManual: false,
    isOffline: navigator.onLine === false,
    editingCardId: null,
    editingPosId: null
  };

  let lastCardOp = null;
  let pendingCardImports = [];
  let importPreviewHasErrors = false;
  let toastTimer = null;
  let migratedFromLegacy = false;

  function cloneCard(card) {
    return JSON.parse(JSON.stringify(card));
  }

  function cloneArray(items) {
    return JSON.parse(JSON.stringify(items));
  }

  function $(id) {
    return document.getElementById(id);
  }

  function parseNum(value) {
    if (typeof value === 'number') return Number.isFinite(value) ? Math.max(0, value) : 0;
    let text = String(value == null ? '' : value).trim().replace(/\s+/g, '');
    if (!text) return 0;
    const comma = text.includes(',');
    const dot = text.includes('.');
    if (comma && dot) {
      text = text.lastIndexOf(',') > text.lastIndexOf('.') ? text.replace(/\./g, '').replace(',', '.') : text.replace(/,/g, '');
    } else if (comma) {
      text = text.replace(',', '.');
    }
    text = text.replace(/[^0-9.-]/g, '');
    const number = parseFloat(text);
    return Number.isFinite(number) ? Math.max(0, number) : 0;
  }

  function parseImportedPercent(value) {
    if (typeof value === 'number') return Number.isFinite(value) ? value : null;
    if (typeof value !== 'string') return null;
    const normalized = value.trim().replace(',', '.');
    if (!/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(normalized)) return null;
    const number = Number(normalized);
    return Number.isFinite(number) ? number : null;
  }

  function normalizeName(value) {
    return String(value || '').trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');
  }

  function round2(value) {
    return Math.round((Number(value) || 0) * 100) / 100;
  }

  function fmtBrl(value) {
    return 'R$ ' + round2(value).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function fmtUsd(value) {
    return 'US$ ' + round2(value).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function fmtPct(value) {
    return Number(value || 0).toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + '%';
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function getEffectiveFxPct(card) {
    if (!card) return 0;
    if (typeof card.calibratedFxPct === 'number' && Number.isFinite(card.calibratedFxPct)) {
      return card.calibratedFxPct;
    }
    return Number(card.fxPct) || 0;
  }

  function getSelectedCard() {
    return state.cards.find(function (card) { return card.id === state.selectedCardId; }) || state.cards[0];
  }

  function getSelectedPos() {
    return state.posList.find(function (pos) { return pos.id === state.selectedPosId; }) || state.posList[0];
  }

  function formatAgeLabel(timestamp) {
    if (!timestamp) return '';
    const minutes = Math.floor((Date.now() - timestamp) / 60000);
    if (minutes < 1) return 'agora';
    if (minutes < 60) return 'há ' + minutes + ' min';
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return 'há ' + hours + 'h';
    return 'há ' + Math.floor(hours / 24) + 'd';
  }

  function isCustomizedCatalogCard(card, preset) {
    const coreKeys = ['name', 'brand', 'fxPct', 'iofPct', 'cashbackPct', 'notes'];
    const changedCore = coreKeys.some(function (key) {
      return String(card[key] == null ? '' : card[key]) !== String(preset[key] == null ? '' : preset[key]);
    });
    const hasUserMetadata = Object.keys(card).some(function (key) {
      return ['id'].concat(coreKeys).indexOf(key) === -1;
    });
    return changedCore || hasUserMetadata;
  }

  function ensureMinimumData() {
    if (!Array.isArray(state.cards) || !state.cards.length) state.cards = [cloneCard(DEFAULT_CARDS[0])];
    if (!Array.isArray(state.posList) || !state.posList.length) state.posList = cloneArray(DEFAULT_POS);
    DEFAULT_POS.forEach(function (preset) {
      if (!state.posList.some(function (pos) { return pos.id === preset.id; })) {
        state.posList.push(cloneCard(preset));
      }
    });
    if (!state.cards.some(function (card) { return card.id === state.selectedCardId; })) state.selectedCardId = state.cards[0].id;
    if (!state.posList.some(function (pos) { return pos.id === state.selectedPosId; })) state.selectedPosId = state.posList[0].id;
  }

  function safeParseStorage(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return null;
    }
  }

  function importLegacyData() {
    const legacy = safeParseStorage(LEGACY_STORAGE_KEY);
    if (!legacy || typeof legacy !== 'object') return false;

    const savedCards = Array.isArray(legacy.cards)
      ? legacy.cards.filter(function (card) { return card && typeof card === 'object' && card.id; })
      : [];

    if (legacy.cardModelVersion === 2) {
      state.cards = savedCards.length ? cloneArray(savedCards) : [cloneCard(DEFAULT_CARDS[0])];
    } else if (savedCards.length) {
      const personalCards = savedCards.filter(function (card) {
        const preset = DEFAULT_CARDS.find(function (item) { return item.id === card.id; });
        return !preset || isCustomizedCatalogCard(card, preset);
      });
      const selectedSavedCard = savedCards.find(function (card) { return card.id === legacy.selectedCardId; });
      const selectedCatalogCard = DEFAULT_CARDS.find(function (card) { return card.id === legacy.selectedCardId; });
      const selectedCard = selectedSavedCard || selectedCatalogCard || DEFAULT_CARDS[0];
      if (selectedCard && !personalCards.some(function (card) { return card.id === selectedCard.id; })) {
        personalCards.unshift(cloneCard(selectedCard));
      }
      state.cards = personalCards.length ? cloneArray(personalCards) : [cloneCard(DEFAULT_CARDS[0])];
    }

    if (Array.isArray(legacy.posList) && legacy.posList.length) {
      state.posList = legacy.posList
        .filter(function (pos) {
          return !(pos.id === 'stone' && !pos.custom &&
            (Math.abs(Number(pos.ratePct) - 2.99) < 0.001 || Math.abs(Number(pos.ratePct) - 3.49) < 0.001));
        })
        .map(function (pos) {
          return pos.id === 'inter-pag' && pos.name === 'Inter Pag'
            ? Object.assign({}, pos, { name: 'Inter Pag (Crédito)' })
            : cloneCard(pos);
        });
    }

    if (legacy.selectedCardId) state.selectedCardId = legacy.selectedCardId;
    if (legacy.selectedPosId) state.selectedPosId = legacy.selectedPosId;
    if (typeof legacy.marginPct === 'number' && Number.isFinite(legacy.marginPct)) state.marginPct = Math.min(50, Math.max(0, legacy.marginPct));
    if (typeof legacy.posEnabled === 'boolean') state.posEnabled = legacy.posEnabled;
    if (legacy.cardInputCurrency === 'USD' || legacy.cardInputCurrency === 'BRL') state.cardInputCurrency = legacy.cardInputCurrency;
    if (legacy.theme === 'dark' || legacy.theme === 'light' || legacy.theme === 'sepia') state.theme = legacy.theme;
    if (Array.isArray(legacy.cardHistory)) state.cardHistory = cloneArray(legacy.cardHistory).slice(0, MAX_HISTORY);

    ensureMinimumData();
    return true;
  }

  function loadState() {
    const saved = safeParseStorage(STORAGE_KEY);
    if (saved && saved.version === 1) {
      if (saved.theme === 'dark' || saved.theme === 'light' || saved.theme === 'sepia') state.theme = saved.theme;
      if (Array.isArray(saved.cards) && saved.cards.length) state.cards = cloneArray(saved.cards);
      if (Array.isArray(saved.posList) && saved.posList.length) state.posList = cloneArray(saved.posList);
      if (saved.selectedCardId) state.selectedCardId = saved.selectedCardId;
      if (saved.selectedPosId) state.selectedPosId = saved.selectedPosId;
      if (saved.cardInputCurrency === 'USD' || saved.cardInputCurrency === 'BRL') state.cardInputCurrency = saved.cardInputCurrency;
      if (typeof saved.marginPct === 'number') state.marginPct = Math.min(50, Math.max(0, saved.marginPct));
      if (typeof saved.posEnabled === 'boolean') state.posEnabled = saved.posEnabled;
      if (Array.isArray(saved.cardHistory)) state.cardHistory = cloneArray(saved.cardHistory).slice(0, MAX_HISTORY);
    } else {
      migratedFromLegacy = importLegacyData();
      saveState();
    }
    ensureMinimumData();
    if (migratedFromLegacy) saveState();
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        version: 1,
        theme: state.theme,
        cards: state.cards,
        posList: state.posList,
        selectedCardId: state.selectedCardId,
        selectedPosId: state.selectedPosId,
        cardInputCurrency: state.cardInputCurrency,
        marginPct: state.marginPct,
        posEnabled: state.posEnabled,
        cardHistory: state.cardHistory.slice(0, MAX_HISTORY)
      }));
    } catch (error) {
      showToast('Não foi possível salvar. Exporte um backup e confira o espaço do aparelho.');
    }
  }

  function loadFxCache() {
    let cached = safeParseStorage(FX_STORAGE_KEY);
    if (!cached) cached = safeParseStorage(LEGACY_FX_STORAGE_KEY);
    if (cached) {
      const rate = Number(cached.fxRate || (cached.rates && cached.rates.BRL));
      if (Number.isFinite(rate) && rate > 0) state.fxRate = rate;
      if (typeof cached.fxUpdatedAt === 'number') state.fxUpdatedAt = cached.fxUpdatedAt;
      if (typeof cached.fxManual === 'boolean') state.fxManual = cached.fxManual;
      saveFxCache();
    }
  }

  function saveFxCache() {
    try {
      localStorage.setItem(FX_STORAGE_KEY, JSON.stringify({
        fxRate: state.fxRate,
        fxUpdatedAt: state.fxUpdatedAt,
        fxManual: state.fxManual
      }));
    } catch (error) {
      // FX remains available in memory even if the browser refuses cache storage.
    }
  }

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    $('themeColor').setAttribute('content', state.theme === 'dark' ? '#10150e' : (state.theme === 'light' ? '#f5f7f2' : '#f3ede2'));
    $('themeToggle').textContent = state.theme === 'dark' ? '☼' : (state.theme === 'light' ? '◐' : '▤');
    document.querySelectorAll('[data-theme-choice]').forEach(function (button) {
      button.classList.toggle('active', button.dataset.themeChoice === state.theme);
    });
  }

  function showToast(message) {
    const toast = $('toast');
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2300);
  }

  function updateFxHeader() {
    $('fxRateDisplay').textContent = state.fxRate.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 4 });
    const age = formatAgeLabel(state.fxUpdatedAt);
    if (state.fxManual) $('fxStatus').textContent = age ? 'Manual · ' + age : 'Taxa manual';
    else if (state.isOffline) $('fxStatus').textContent = age ? 'Offline · ' + age : 'Offline · referência';
    else $('fxStatus').textContent = age ? 'Atualizada ' + age : 'Cotação de referência';
    $('fxSettingsHint').textContent = state.fxManual
      ? 'A taxa manual está ativa. Use “Usar cotação ao vivo” para voltar à atualização automática.'
      : 'A cotação automática é obtida de uma fonte externa e fica salva para uso offline.';
    $('manualFxInput').value = state.fxRate.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 4 });
  }

  async function fetchLiveFx(silent) {
    $('refreshFxBtn').classList.add('spinning');
    try {
      const response = await fetch('https://open.er-api.com/v6/latest/USD', { cache: 'no-store' });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const data = await response.json();
      if (!data || !data.rates || !(Number(data.rates.BRL) > 0)) throw new Error('Cotação indisponível');
      if (!state.fxManual) {
        state.fxRate = Number(data.rates.BRL);
        state.fxUpdatedAt = Date.now();
      }
      state.isOffline = false;
      saveFxCache();
      renderAll();
      if (!silent) showToast('Cotação atualizada.');
    } catch (error) {
      state.isOffline = true;
      updateFxHeader();
      if (!silent) showToast('Sem conexão. Usando a última cotação salva.');
    } finally {
      $('refreshFxBtn').classList.remove('spinning');
    }
  }

  function calcEstimateLeftover(usdTotal, card, marginPct) {
    const effFxPct = getEffectiveFxPct(card);
    if (usdTotal <= 0 || marginPct <= 0) return 0;
    const baseFee = effFxPct + (card.iofPct || 0);
    const factor = 1 + (baseFee + marginPct) / 100;
    const base = factor > 0 ? usdTotal / factor : 0;
    return Math.max(0, usdTotal - base * (1 + baseFee / 100));
  }

  function calculateCardOperation(options) {
    const card = options.card;
    const pos = options.pos;
    const raw = parseNum(options.amount);
    const inputCurrency = options.currency === 'BRL' ? 'BRL' : 'USD';
    const fxRate = Number(options.fxRate);
    const usdTotal = inputCurrency === 'USD' ? raw : (fxRate > 0 ? raw / fxRate : 0);
    const effFxPct = getEffectiveFxPct(card);
    const iofPct = Number(card.iofPct) || 0;
    const cashbackPct = Number(card.cashbackPct) || 0;
    const marginPct = Number(options.marginPct) || 0;
    const totalFeePct = effFxPct + iofPct + marginPct;
    const factor = 1 + totalFeePct / 100;
    const baseUsd = factor > 0 ? usdTotal / factor : 0;
    const brlToType = round2(baseUsd * fxRate);
    const posFee = options.posEnabled ? brlToType * ((Number(pos.ratePct) || 0) / 100) : 0;
    const netBrl = Math.max(0, brlToType - posFee);
    const cashbackBrl = brlToType * (cashbackPct / 100);
    const finalGain = netBrl + cashbackBrl;
    const fxUsd = baseUsd * (effFxPct / 100);
    const iofUsd = baseUsd * (iofPct / 100);
    const marginUsd = baseUsd * (marginPct / 100);
    const leftoverUsd = Math.max(0, usdTotal - (baseUsd + fxUsd + iofUsd));

    if (raw <= 0 || !(fxRate > 0)) return { valid: false, raw: raw, usdTotal: usdTotal };
    return {
      valid: true,
      cardName: card.name,
      cardBrand: card.brand || '',
      fxPct: round2(effFxPct),
      iofPct: iofPct,
      cashbackPct: cashbackPct,
      marginPct: marginPct,
      posEnabled: !!options.posEnabled,
      posName: options.posEnabled ? pos.name : 'Sem maquininha',
      posRatePct: options.posEnabled ? Number(pos.ratePct) || 0 : 0,
      inputCurrency: inputCurrency,
      inputAmount: raw,
      usdTotal: round2(usdTotal),
      fxRate: fxRate,
      baseUsd: round2(baseUsd),
      fxUsd: round2(fxUsd),
      iofUsd: round2(iofUsd),
      marginUsd: round2(marginUsd),
      brlToType: brlToType,
      posFee: round2(posFee),
      netBrl: round2(netBrl),
      cbBrl: round2(cashbackBrl),
      finalGain: round2(finalGain),
      leftoverUsd: round2(leftoverUsd),
      leftoverBrl: round2(leftoverUsd * fxRate)
    };
  }

  function renderCardSelects() {
    const cardSelect = $('cardSelect');
    const settingsSelect = $('settingsCardSelect');
    [cardSelect, settingsSelect].forEach(function (select) {
      select.innerHTML = '';
      state.cards.forEach(function (card) {
        const option = document.createElement('option');
        option.value = card.id;
        option.textContent = card.name +
          (typeof card.calibratedFxPct === 'number' ? ' ★' : '') +
          (card.verificationStatus === 'needs_verification' ? ' · conferir' : '');
        option.selected = card.id === state.selectedCardId;
        select.appendChild(option);
      });
    });

    const posSelect = $('posSelect');
    posSelect.innerHTML = '';
    state.posList.forEach(function (pos) {
      const option = document.createElement('option');
      option.value = pos.id;
      option.textContent = pos.name + ' (' + fmtPct(pos.ratePct) + ')';
      option.selected = pos.id === state.selectedPosId;
      posSelect.appendChild(option);
    });
  }

  function renderProfileStats() {
    const card = getSelectedCard();
    if (!card) return;
    $('profileFx').textContent = fmtPct(getEffectiveFxPct(card)) + (typeof card.calibratedFxPct === 'number' ? ' ★' : '');
    $('profileIof').textContent = fmtPct(card.iofPct);
    $('profileCashback').textContent = fmtPct(card.cashbackPct);
    $('cardVerificationBadge').classList.toggle('hidden', card.verificationStatus !== 'needs_verification');
  }

  function renderMarginControls() {
    $('customMarginInput').value = String(state.marginPct).replace('.', ',');
    document.querySelectorAll('[data-margin]').forEach(function (button) {
      button.classList.toggle('active', Math.abs(Number(button.dataset.margin) - state.marginPct) < 0.001);
    });
  }

  function renderCalibrationHistory(card) {
    const target = $('calHistoryMini');
    const items = Array.isArray(card.calibrations) ? card.calibrations : [];
    if (!items.length) {
      target.innerHTML = '<p class="helper-text">Nenhuma calibração salva para este cartão.</p>';
      return;
    }
    target.innerHTML = '<strong class="field-label">Últimas calibrações (' + items.length + '/3)</strong>' +
      items.map(function (item, index) {
        const date = new Date(item.ts || Date.now()).toLocaleDateString('pt-BR');
        return '<div class="cal-history-row"><span>' + (index === 0 ? '★ ' : '') +
          escapeHtml(fmtPct(item.spreadPct)) + ' · ' + escapeHtml(fmtBrl(item.brl)) +
          ' → ' + escapeHtml(fmtUsd(item.usd)) + '</span><span>' + date + '</span></div>';
      }).join('');
  }

  function renderCard() {
    const card = getSelectedCard();
    const pos = getSelectedPos();
    if (!card || !pos) return;

    $('amountPrefix').textContent = state.cardInputCurrency === 'USD' ? '$' : 'R$';
    document.querySelectorAll('[data-currency]').forEach(function (button) {
      button.classList.toggle('active', button.dataset.currency === state.cardInputCurrency);
    });
    if (document.activeElement !== $('amountInput')) $('amountInput').value = state.cardAmountRaw;
    $('clearAmountBtn').classList.toggle('hidden', !String(state.cardAmountRaw).trim());

    const raw = parseNum(state.cardAmountRaw);
    const usdTotal = state.cardInputCurrency === 'USD' ? raw : (state.fxRate > 0 ? raw / state.fxRate : 0);
    $('amountHint').textContent = raw > 0
      ? (state.cardInputCurrency === 'USD'
        ? 'Equivale a ' + fmtBrl(raw * state.fxRate) + ' no câmbio usado pelo cálculo.'
        : 'Equivale a ' + fmtUsd(usdTotal) + ' no câmbio usado pelo cálculo.')
      : 'Digite o saldo disponível para calcular.';

    $('posEnabled').checked = state.posEnabled;
    $('posSelectBlock').classList.toggle('hidden', !state.posEnabled);
    $('posRateHint').textContent = 'Taxa cadastrada: ' + fmtPct(pos.ratePct) + '.';
    $('marginHint').textContent = state.marginPct <= 0
      ? 'Folga zerada. O valor usa todo o saldo calculado e pode deixar pouca margem para variação cambial.'
      : 'Com folga de ' + fmtPct(state.marginPct) + ', o cálculo reserva uma margem para variação cambial.';
    renderMarginControls();

    const result = calculateCardOperation({
      card: card,
      pos: pos,
      amount: state.cardAmountRaw,
      currency: state.cardInputCurrency,
      fxRate: state.fxRate,
      marginPct: state.marginPct,
      posEnabled: state.posEnabled
    });
    lastCardOp = result.valid ? result : null;

    $('brlToType').textContent = result.valid ? fmtBrl(result.brlToType) : 'R$ 0,00';
    $('copyBrlResultBtn').disabled = !result.valid;
    $('resultHint').textContent = result.valid
      ? 'Este é o valor para digitar na maquininha selecionada.'
      : 'Preencha o saldo do cartão para calcular.';
    $('posFeeValue').textContent = result.valid ? '− ' + fmtBrl(result.posFee) : 'R$ 0,00';
    $('netBrlValue').textContent = result.valid ? fmtBrl(result.netBrl) : 'R$ 0,00';
    $('cashbackValue').textContent = result.valid ? '+ ' + fmtBrl(result.cbBrl) : '+ R$ 0,00';
    $('cashbackMetric').classList.toggle('hidden', !(Number(card.cashbackPct) > 0));
    $('finalGainValue').textContent = result.valid ? fmtBrl(result.finalGain) : 'R$ 0,00';

    $('detailUsdTotal').textContent = fmtUsd(usdTotal);
    $('detailBaseUsd').textContent = result.valid ? fmtUsd(result.baseUsd) : 'US$ 0,00';
    $('detailFxUsd').textContent = result.valid ? fmtUsd(result.fxUsd) + ' (' + fmtPct(result.fxPct) + ')' : 'US$ 0,00';
    $('detailIofUsd').textContent = result.valid ? fmtUsd(result.iofUsd) + ' (' + fmtPct(result.iofPct) + ')' : 'US$ 0,00';
    $('detailMarginUsd').textContent = result.valid ? fmtUsd(result.marginUsd) + ' (' + fmtPct(result.marginPct) + ')' : 'US$ 0,00';
    $('detailLeftoverUsd').textContent = result.valid ? fmtUsd(result.leftoverUsd) + ' · ' + fmtBrl(result.leftoverBrl) : 'US$ 0,00';
    $('detailPosPct').textContent = state.posEnabled ? fmtPct(pos.ratePct) : 'Desativada';

    $('calibrationTag').textContent = typeof card.calibratedFxPct === 'number'
      ? 'FX calibrado: ' + fmtPct(card.calibratedFxPct)
      : 'Ajuste opcional';
    $('restoreCalibrationBtn').classList.toggle('hidden', typeof card.calibratedFxPct !== 'number');
    renderCalibrationHistory(card);
    renderProfileStats();
    renderRoutes();
  }

  function renderRoutes() {
    const card = getSelectedCard();
    const target = $('routeRanking');
    const base = lastCardOp && lastCardOp.valid ? lastCardOp.brlToType : 0;
    const cashback = lastCardOp && lastCardOp.valid ? lastCardOp.cbBrl : 0;
    $('routeBaseValue').textContent = base > 0 ? 'Valor para cobrar: ' + fmtBrl(base) : 'Digite um saldo na aba Cartão.';
    $('routeBaseHint').textContent = base > 0
      ? 'Cartão: ' + card.name + ' · Cashback estimado: ' + fmtBrl(cashback) + '. Selecione uma opção para ativá-la no cálculo.'
      : 'Sem valor preenchido, exibimos apenas as taxas cadastradas. A melhor rota aparece depois que você informar o saldo.';
    const ranking = state.posList.map(function (pos) {
      const fee = base > 0 ? base * ((Number(pos.ratePct) || 0) / 100) : 0;
      const net = Math.max(0, base - fee);
      const total = net + cashback;
      return { pos: pos, fee: fee, net: net, total: total };
    }).sort(function (a, b) {
      if (base <= 0) return Number(a.pos.ratePct) - Number(b.pos.ratePct);
      return b.total - a.total;
    });
    if (!ranking.length) {
      target.innerHTML = '<div class="empty-state">Cadastre uma maquininha nos Ajustes.</div>';
      return;
    }
    const best = ranking[0];
    $('bestRouteSummary').textContent = base > 0
      ? 'Melhor hoje: ' + best.pos.name + ' · ' + fmtBrl(best.total) + ' com cashback.'
      : 'Informe um valor para comparar o líquido de cada opção.';
    target.innerHTML = '';
    ranking.forEach(function (entry, index) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'route-item' + (index === 0 && base > 0 ? ' best' : '');
      const active = entry.pos.id === state.selectedPosId;
      button.innerHTML =
        '<div class="route-item-main"><strong>' + (base > 0 ? (index + 1) + 'º · ' : '') + escapeHtml(entry.pos.name) +
        (active ? ' <span class="status-badge">Ativa</span>' : '') + '</strong><span>Taxa ' + fmtPct(entry.pos.ratePct) +
        (base > 0 ? ' · desconto ' + fmtBrl(entry.fee) + ' · líquido ' + fmtBrl(entry.net) : '') +
        '</span></div><div class="route-item-side"><strong>' +
        (base > 0 ? fmtBrl(entry.total) : fmtPct(entry.pos.ratePct)) +
        '</strong><span>' + (base > 0 ? (index === 0 ? 'Melhor resultado' : 'Líquido + cashback') : 'Taxa cadastrada') + '</span></div>';
      button.addEventListener('click', function () {
        state.selectedPosId = entry.pos.id;
        state.posEnabled = true;
        saveState();
        renderAll();
        showToast(entry.pos.name + ' selecionada.');
      });
      target.appendChild(button);
    });

    $('posQuickList').innerHTML = '';
    state.posList.forEach(function (pos) {
      const row = document.createElement('div');
      row.className = 'simple-item';
      row.innerHTML = '<div class="simple-item-main"><strong>' + escapeHtml(pos.name) + '</strong><span>' +
        (pos.id === state.selectedPosId ? 'Maquininha ativa' : 'Taxa cadastrada') + '</span></div>' +
        '<button class="mini-action" type="button">' + fmtPct(pos.ratePct) + '</button>';
      row.querySelector('button').addEventListener('click', function () {
        state.selectedPosId = pos.id;
        state.posEnabled = true;
        saveState();
        renderAll();
        showToast(pos.name + ' selecionada.');
      });
      $('posQuickList').appendChild(row);
    });
  }

  function renderCatalog() {
    const select = $('catalogSelect');
    const available = DEFAULT_CARDS.filter(function (preset) {
      return !state.cards.some(function (card) {
        return card.id === preset.id || normalizeName(card.name) === normalizeName(preset.name);
      });
    });
    select.innerHTML = '';
    available.forEach(function (card) {
      const option = document.createElement('option');
      option.value = card.id;
      option.textContent = card.name + ' · FX ' + fmtPct(card.fxPct);
      select.appendChild(option);
    });
    if (!available.length) {
      const option = document.createElement('option');
      option.value = '';
      option.textContent = 'Todos os perfis já foram adicionados';
      option.disabled = true;
      option.selected = true;
      select.appendChild(option);
    }
    $('catalogCount').textContent = available.length + ' de ' + DEFAULT_CARDS.length + ' disponíveis';
    $('addCatalogBtn').disabled = available.length === 0;
  }

  function renderSelectedCardDetails() {
    const card = getSelectedCard();
    if (!card) return;
    const notes = card.notes ? '<p>' + escapeHtml(card.notes) + '</p>' : '';
    const source = card.sourceName ? '<p>Fonte informada: ' + escapeHtml(card.sourceName) + '</p>' : '';
    const link = card.sourceUrl ? '<p><a href="' + escapeHtml(card.sourceUrl) + '" target="_blank" rel="noopener noreferrer">Abrir fonte informada ↗</a></p>' : '';
    const ai = card.verificationStatus === 'needs_verification'
      ? '<p class="warning-copy">Importado com IA. Confira taxas, limites e condições na fonte oficial antes de usar.</p>'
      : '';
    const calibration = typeof card.calibratedFxPct === 'number'
      ? '<p>FX calibrado: <strong>' + fmtPct(card.calibratedFxPct) + '</strong></p>'
      : '<p>FX padrão: <strong>' + fmtPct(card.fxPct) + '</strong></p>';
    $('selectedCardDetails').innerHTML =
      '<h4>' + escapeHtml(card.name) + ' · ' + escapeHtml(card.brand || 'Bandeira não informada') + '</h4>' +
      '<p>FX: ' + fmtPct(card.fxPct) + ' · IOF: ' + fmtPct(card.iofPct) + ' · Cashback: ' + fmtPct(card.cashbackPct) + '</p>' +
      calibration + ai + source + link + notes +
      '<div class="managed-card-actions"><button id="editSelectedCardBtn" class="mini-action" type="button">Editar cartão</button>' +
      '<button id="deleteSelectedCardBtn" class="mini-action danger-text" type="button">Excluir</button></div>';
    $('editSelectedCardBtn').addEventListener('click', function () { openCardModal(card); });
    $('deleteSelectedCardBtn').addEventListener('click', deleteSelectedCard);
  }

  function renderPosSettings() {
    const target = $('posSettingsList');
    target.innerHTML = '';
    state.posList.forEach(function (pos) {
      const row = document.createElement('div');
      row.className = 'managed-item';
      row.innerHTML =
        '<div class="managed-item-main"><strong>' + escapeHtml(pos.name) + '</strong><span>' +
        fmtPct(pos.ratePct) + (pos.id === state.selectedPosId ? ' · ativa no cálculo' : '') + '</span></div>' +
        '<div class="managed-item-actions"><button class="mini-action" data-action="select" type="button">Usar</button>' +
        '<button class="mini-action" data-action="edit" type="button">Editar</button>' +
        '<button class="mini-action danger-text" data-action="delete" type="button">Excluir</button></div>';
      row.querySelector('[data-action="select"]').addEventListener('click', function () {
        state.selectedPosId = pos.id;
        state.posEnabled = true;
        saveState();
        renderAll();
        showToast(pos.name + ' selecionada.');
      });
      row.querySelector('[data-action="edit"]').addEventListener('click', function () { openPosModal(pos); });
      row.querySelector('[data-action="delete"]').addEventListener('click', function () { deletePos(pos.id); });
      target.appendChild(row);
    });
    $('posSettingsCount').textContent = state.posList.length + ' maquininhas';
  }

  function renderSettings() {
    $('myCardsCount').textContent = state.cards.length + ' em Meus cartões';
    renderCatalog();
    renderSelectedCardDetails();
    renderPosSettings();
  }

  function renderHistory() {
    const target = $('historyList');
    const count = state.cardHistory.length;
    $('historyCount').textContent = count ? count + ' operação(ões) salva(s).' : 'Nenhuma operação salva.';
    target.innerHTML = '';
    if (!count) {
      target.innerHTML = '<div class="empty-state">Quando você salvar uma operação, ela aparecerá aqui.</div>';
      return;
    }
    state.cardHistory.slice(0, 30).forEach(function (operation) {
      const row = document.createElement('article');
      row.className = 'history-item';
      const date = operation.dateShort || new Date(operation.ts || operation.id || Date.now()).toLocaleString('pt-BR');
      row.innerHTML =
        '<div class="history-item-head"><div><strong>' + escapeHtml(operation.cardName || 'Cartão') + '</strong><br><small>' +
        escapeHtml(date) + ' · ' + escapeHtml(operation.posName || 'Maquininha') + '</small></div>' +
        '<strong>' + escapeHtml(fmtBrl(operation.brlToType)) + '</strong></div>' +
        '<div class="history-item-values"><span>Líquido + cashback: ' + escapeHtml(fmtBrl(operation.finalGain)) +
        '</span><span>Folga: ' + escapeHtml(fmtPct(operation.marginPct)) + '</span></div>' +
        '<div class="history-item-actions"><button class="mini-action" data-action="copy" type="button">Copiar</button><button class="mini-action danger-text" data-action="delete" type="button">Remover</button></div>';
      row.querySelector('[data-action="copy"]').addEventListener('click', function () {
        copyText(buildOperationText(operation), 'Resumo copiado.');
      });
      row.querySelector('[data-action="delete"]').addEventListener('click', function () {
        state.cardHistory = state.cardHistory.filter(function (item) { return item.id !== operation.id; });
        saveState();
        renderHistory();
      });
      target.appendChild(row);
    });
  }

  function renderAll() {
    renderCardSelects();
    renderCard();
    renderRoutes();
    renderSettings();
    renderHistory();
    renderMarginControls();
    updateFxHeader();
    applyTheme();
  }

  function openView(name) {
    document.querySelectorAll('.view').forEach(function (view) {
      view.classList.toggle('active', view.id === 'view-' + name);
    });
    document.querySelectorAll('.nav-item').forEach(function (button) {
      button.classList.toggle('active', button.dataset.view === name);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (name === 'pos') renderRoutes();
    if (name === 'settings') renderSettings();
  }

  function openCardModal(card) {
    state.editingCardId = card ? card.id : null;
    $('cardModalTitle').textContent = card ? 'Editar cartão' : 'Novo cartão';
    $('cardNameInput').value = card ? card.name : '';
    $('cardBrandInput').value = card ? (card.brand || '') : 'Visa';
    $('cardFxInput').value = card ? String(card.fxPct).replace('.', ',') : '0';
    $('cardIofInput').value = card ? String(card.iofPct).replace('.', ',') : '0';
    $('cardCashbackInput').value = card ? String(card.cashbackPct).replace('.', ',') : '0';
    $('cardNotesInput').value = card ? (card.notes || '') : '';
    $('cardModal').classList.remove('hidden');
    $('cardNameInput').focus();
  }

  function closeModal(id) {
    $(id).classList.add('hidden');
  }

  function saveCardFromModal() {
    const name = $('cardNameInput').value.trim();
    const brand = $('cardBrandInput').value;
    const fxPct = parseImportedPercent($('cardFxInput').value);
    const iofPct = parseImportedPercent($('cardIofInput').value);
    const cashbackPct = parseImportedPercent($('cardCashbackInput').value);
    const notes = $('cardNotesInput').value.trim();
    if (!name || name.length > 60) return showToast('Informe um nome de até 60 caracteres.');
    if (![fxPct, iofPct, cashbackPct].every(function (value) { return value !== null && value >= 0 && value <= 50; })) {
      return showToast('FX, IOF e cashback devem estar entre 0 e 50%.');
    }
    if (notes.length > 600) return showToast('As observações podem ter até 600 caracteres.');

    const existing = state.cards.find(function (card) { return card.id === state.editingCardId; }) || {};
    const duplicate = state.cards.find(function (card) {
      return card.id !== state.editingCardId && normalizeName(card.name) === normalizeName(name);
    });
    if (duplicate) return showToast('Já existe um cartão com esse nome.');

    const data = Object.assign({}, existing, {
      id: state.editingCardId || ('custom-' + Date.now()),
      name: name,
      brand: brand,
      fxPct: fxPct,
      iofPct: iofPct,
      cashbackPct: cashbackPct,
      notes: notes
    });
    if (state.editingCardId) {
      state.cards = state.cards.map(function (card) { return card.id === state.editingCardId ? data : card; });
    } else {
      state.cards.unshift(data);
      state.selectedCardId = data.id;
    }
    saveState();
    closeModal('cardModal');
    renderAll();
    showToast('Cartão salvo.');
  }

  function deleteSelectedCard() {
    const card = getSelectedCard();
    if (!card || state.cards.length <= 1) return showToast('Mantenha pelo menos um cartão em Meus cartões.');
    if (!window.confirm('Excluir "' + card.name + '" de Meus cartões? O perfil predefinido continuará no catálogo.')) return;
    state.cards = state.cards.filter(function (item) { return item.id !== card.id; });
    state.selectedCardId = state.cards[0].id;
    saveState();
    renderAll();
    showToast('Cartão removido de Meus cartões.');
  }

  function addCatalogCard() {
    const preset = DEFAULT_CARDS.find(function (card) { return card.id === $('catalogSelect').value; });
    if (!preset) return showToast('Selecione um perfil disponível.');
    if (state.cards.some(function (card) { return card.id === preset.id || normalizeName(card.name) === normalizeName(preset.name); })) {
      return showToast('Esse perfil já está em Meus cartões.');
    }
    state.cards.unshift(cloneCard(preset));
    state.selectedCardId = preset.id;
    saveState();
    renderAll();
    showToast(preset.name + ' adicionado a Meus cartões.');
  }

  function openPosModal(pos) {
    state.editingPosId = pos ? pos.id : null;
    $('posModalTitle').textContent = pos ? 'Editar maquininha' : 'Nova maquininha';
    $('posNameInput').value = pos ? pos.name : '';
    $('posRateInput').value = pos ? String(pos.ratePct).replace('.', ',') : '3,08';
    $('posModal').classList.remove('hidden');
    $('posNameInput').focus();
  }

  function savePosFromModal() {
    const name = $('posNameInput').value.trim();
    const ratePct = parseImportedPercent($('posRateInput').value);
    if (!name || name.length > 60) return showToast('Informe um nome de até 60 caracteres.');
    if (ratePct === null || ratePct < 0 || ratePct > 50) return showToast('A taxa deve estar entre 0 e 50%.');
    const duplicate = state.posList.find(function (pos) {
      return pos.id !== state.editingPosId && normalizeName(pos.name) === normalizeName(name);
    });
    if (duplicate) return showToast('Já existe uma maquininha com esse nome.');
    const data = { id: state.editingPosId || ('pos-' + Date.now()), name: name, ratePct: ratePct };
    if (state.editingPosId) {
      state.posList = state.posList.map(function (pos) { return pos.id === state.editingPosId ? data : pos; });
    } else {
      state.posList.unshift(data);
      state.selectedPosId = data.id;
      state.posEnabled = true;
    }
    saveState();
    closeModal('posModal');
    renderAll();
    showToast('Maquininha salva.');
  }

  function deletePos(id) {
    const pos = state.posList.find(function (item) { return item.id === id; });
    if (!pos || state.posList.length <= 1) return showToast('Mantenha pelo menos uma maquininha.');
    if (!window.confirm('Excluir "' + pos.name + '" da sua lista de maquininhas?')) return;
    state.posList = state.posList.filter(function (item) { return item.id !== id; });
    if (state.selectedPosId === id) state.selectedPosId = state.posList[0].id;
    saveState();
    renderAll();
    showToast('Maquininha removida.');
  }

  function computeCalibrationPreview() {
    const brl = parseNum($('calBrlInput').value);
    const usdReal = parseNum($('calUsdInput').value);
    const box = $('calPreview');
    const card = getSelectedCard();
    if (brl <= 0 || usdReal <= 0 || !Number.isFinite(state.fxRate) || state.fxRate <= 0) {
      box.classList.add('hidden');
      return null;
    }
    const baseUsd = brl / state.fxRate;
    if (baseUsd <= 0) {
      box.classList.add('hidden');
      return null;
    }
    const iofDec = (Number(card.iofPct) || 0) / 100;
    const spread = ((usdReal / baseUsd) - 1 - iofDec) * 100;
    if (!Number.isFinite(spread)) {
      box.classList.add('hidden');
      return null;
    }
    const rounded = Math.round(spread * 100) / 100;
    box.classList.remove('hidden');
    if (rounded < -20 || rounded > 50) {
      box.style.color = 'var(--danger)';
      box.textContent = 'Valor atípico (' + fmtPct(rounded) + '). Confira BRL, USD e a cotação atual.';
      return null;
    }
    box.style.color = 'var(--accent)';
    box.textContent = 'Spread real efetivo: ' + fmtPct(rounded) + ' (padrão era ' + fmtPct(card.fxPct || 0) + ').';
    return { spreadPct: rounded, brl: round2(brl), usd: round2(usdReal), fxRate: state.fxRate };
  }

  function applyCalibration() {
    const result = computeCalibrationPreview();
    if (!result) return showToast('Informe valores válidos de BRL e USD.');
    const card = getSelectedCard();
    if (!Array.isArray(card.calibrations)) card.calibrations = [];
    card.calibrations.unshift(Object.assign({}, result, { ts: Date.now() }));
    card.calibrations = card.calibrations.slice(0, 3);
    card.calibratedFxPct = result.spreadPct;
    saveState();
    renderAll();
    $('calibrationTag').textContent = 'FX calibrado: ' + fmtPct(result.spreadPct);
    showToast('Calibração salva para ' + card.name + '.');
  }

  function restoreCalibration() {
    const card = getSelectedCard();
    if (!card || typeof card.calibratedFxPct !== 'number') return;
    if (!window.confirm('Restaurar o FX padrão deste cartão? O histórico de calibrações será mantido.')) return;
    delete card.calibratedFxPct;
    saveState();
    renderAll();
    $('calPreview').classList.add('hidden');
    showToast('FX padrão restaurado: ' + fmtPct(card.fxPct) + '.');
  }

  function fmtDateTime(timestamp) {
    const date = new Date(timestamp || Date.now());
    const dd = String(date.getDate()).padStart(2, '0');
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const yyyy = date.getFullYear();
    const hh = String(date.getHours()).padStart(2, '0');
    const mi = String(date.getMinutes()).padStart(2, '0');
    return { short: dd + '/' + mm + ' ' + hh + ':' + mi, full: dd + '/' + mm + '/' + yyyy + ' às ' + hh + ':' + mi };
  }

  function buildOperationText(operation) {
    return [
      'PASSO CERTO · CARTÕES',
      'Data: ' + (operation.dateFull || operation.dateShort || ''),
      'Cartão: ' + (operation.cardName || ''),
      'Maquininha: ' + (operation.posName || 'Sem maquininha'),
      'Saldo: ' + fmtUsd(operation.usdTotal),
      'Valor para cobrar: ' + fmtBrl(operation.brlToType),
      'Desconto da maquininha: ' + fmtBrl(operation.posFee),
      'Líquido na conta: ' + fmtBrl(operation.netBrl),
      'Cashback estimado: ' + fmtBrl(operation.cbBrl),
      'Líquido + cashback: ' + fmtBrl(operation.finalGain),
      'FX: ' + fmtPct(operation.fxPct) + ' · IOF: ' + fmtPct(operation.iofPct) + ' · Folga: ' + fmtPct(operation.marginPct)
    ].join('\n');
  }

  function addCardHistory() {
    if (!lastCardOp || !lastCardOp.valid || lastCardOp.brlToType <= 0) return showToast('Calcule uma operação primeiro.');
    const id = Date.now();
    const date = fmtDateTime(id);
    const entry = Object.assign({
      id: id,
      code: 'PC-' + String(id).slice(-5),
      ts: id,
      dateShort: date.short,
      dateFull: date.full
    }, lastCardOp);
    state.cardHistory.unshift(entry);
    state.cardHistory = state.cardHistory.slice(0, MAX_HISTORY);
    saveState();
    renderHistory();
    showToast('Operação salva no histórico.');
  }

  function exportHistoryCsv() {
    if (!state.cardHistory.length) return showToast('O histórico está vazio.');
    const headers = ['data', 'cartao', 'maquininha', 'saldo_usd', 'valor_cobrar_brl', 'taxa_pos_pct', 'desconto_pos_brl', 'liquido_brl', 'cashback_brl', 'liquido_mais_cashback_brl'];
    const rows = state.cardHistory.map(function (item) {
      return [
        item.dateFull || item.dateShort || '',
        item.cardName || '',
        item.posName || '',
        item.usdTotal || 0,
        item.brlToType || 0,
        item.posRatePct || 0,
        item.posFee || 0,
        item.netBrl || 0,
        item.cbBrl || 0,
        item.finalGain || 0
      ];
    });
    const csv = [headers].concat(rows).map(function (row) {
      return row.map(function (cell) { return '"' + String(cell == null ? '' : cell).replace(/"/g, '""') + '"'; }).join(';');
    }).join('\r\n');
    downloadFile('passo-certo-cartoes-historico.csv', '\uFEFF' + csv, 'text/csv;charset=utf-8');
  }

  function exportBackup() {
    const backup = {
      app: 'passo-certo-cartoes',
      version: 1,
      exportedAt: new Date().toISOString(),
      data: {
        theme: state.theme,
        cards: state.cards,
        posList: state.posList,
        selectedCardId: state.selectedCardId,
        selectedPosId: state.selectedPosId,
        cardInputCurrency: state.cardInputCurrency,
        marginPct: state.marginPct,
        posEnabled: state.posEnabled,
        cardHistory: state.cardHistory,
        fxRate: state.fxRate,
        fxUpdatedAt: state.fxUpdatedAt,
        fxManual: state.fxManual
      }
    };
    downloadFile('passo-certo-cartoes-backup.json', JSON.stringify(backup, null, 2), 'application/json;charset=utf-8');
  }

  function downloadFile(filename, content, mime) {
    try {
      const blob = new Blob([content], { type: mime });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1200);
      showToast('Arquivo exportado.');
    } catch (error) {
      copyText(content, 'Conteúdo copiado.');
    }
  }

  function copyText(text, message) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast(message || 'Copiado.');
      }).catch(function () {
        fallbackCopy(text, message);
      });
      return;
    }
    fallbackCopy(text, message);
  }

  function fallbackCopy(text, message) {
    const input = document.createElement('textarea');
    input.value = text;
    input.style.position = 'fixed';
    input.style.opacity = '0';
    document.body.appendChild(input);
    input.select();
    try {
      document.execCommand('copy');
      showToast(message || 'Copiado.');
    } catch (error) {
      showToast('Não foi possível copiar automaticamente.');
    }
    input.remove();
  }

  const AI_PROMPT = [
    'Organize os dados de cartões para importação no Passo Certo.',
    'Use somente informações explícitas em fontes oficiais. Não deduza taxas.',
    'Responda apenas com JSON válido, sem markdown, como um array de objetos:',
    '[{"name":"Nome","brand":"Visa","fxPct":0,"iofPct":0,"cashbackPct":0,"notes":"Condições e limites","sourceName":"Nome da fonte oficial","sourceUrl":"https://..."}]',
    'fxPct, iofPct e cashbackPct devem ser números confirmados. Se algum não for confirmado, não invente: explique que faltam dados e não produza um objeto incompleto.',
    'brand deve ser Visa, Mastercard ou string vazia. Use sourceUrl apenas se tiver uma URL oficial HTTPS confirmada.'
  ].join('\n');

  function resetAiPreview(message) {
    pendingCardImports = [];
    importPreviewHasErrors = false;
    $('aiPreview').classList.add('hidden');
    $('aiPreviewList').innerHTML = '';
    $('aiPreviewWarnings').textContent = '';
    $('aiReviewLabel').classList.add('hidden');
    $('aiReviewCheck').checked = false;
    $('confirmAiImportBtn').classList.add('hidden');
    $('confirmAiImportBtn').disabled = true;
    $('aiFeedback').textContent = message || '';
  }

  function prepareAiImport() {
    resetAiPreview('');
    const raw = $('aiJsonInput').value.trim();
    if (!raw) {
      $('aiFeedback').textContent = 'Cole o JSON retornado pela IA antes de continuar.';
      return;
    }

    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (error) {
      $('aiFeedback').textContent = 'JSON inválido. Copie a resposta completa e tente novamente.';
      return;
    }

    const items = Array.isArray(parsed) ? parsed : [parsed];
    if (!items.length || items.length > 20) {
      $('aiFeedback').textContent = 'Informe de 1 a 20 cartões por importação.';
      return;
    }

    const candidates = [];
    const duplicates = [];
    const errors = [];
    const seen = new Set();

    items.forEach(function (item, index) {
      const row = index + 1;
      if (!item || typeof item !== 'object' || Array.isArray(item)) {
        errors.push('Item ' + row + ': formato inválido.');
        return;
      }
      const name = typeof item.name === 'string' ? item.name.trim() : '';
      if (!name || name.length > 60) {
        errors.push('Item ' + row + ': informe um nome com até 60 caracteres.');
        return;
      }
      const brand = item.brand == null ? '' : String(item.brand).trim();
      if (['', 'Visa', 'Mastercard'].indexOf(brand) === -1) {
        errors.push('Item ' + row + ' (' + name + '): bandeira inválida.');
        return;
      }
      const fxPct = parseImportedPercent(item.fxPct);
      const iofPct = parseImportedPercent(item.iofPct);
      const cashbackPct = parseImportedPercent(item.cashbackPct);
      if ([fxPct, iofPct, cashbackPct].some(function (value) {
        return value === null || value < 0 || value > 50;
      })) {
        errors.push('Item ' + row + ' (' + name + '): FX, IOF e cashback precisam ser números entre 0 e 50. Não use null nem omita taxas.');
        return;
      }
      const notes = item.notes == null ? '' : String(item.notes).trim();
      const sourceName = item.sourceName == null ? '' : String(item.sourceName).trim();
      const sourceUrl = item.sourceUrl == null ? '' : String(item.sourceUrl).trim();
      if (notes.length > 600 || sourceName.length > 120) {
        errors.push('Item ' + row + ': observações ou fonte muito longas.');
        return;
      }
      if (sourceUrl) {
        try {
          const url = new URL(sourceUrl);
          if (url.protocol !== 'https:') throw new Error('URL não segura');
        } catch (error) {
          errors.push('Item ' + row + ': a fonte precisa ser uma URL HTTPS válida.');
          return;
        }
      }
      const key = normalizeName(name);
      if (seen.has(key) || state.cards.some(function (card) { return normalizeName(card.name) === key; })) {
        duplicates.push(name);
        seen.add(key);
        return;
      }
      seen.add(key);
      candidates.push({
        name: name,
        brand: brand,
        fxPct: fxPct,
        iofPct: iofPct,
        cashbackPct: cashbackPct,
        notes: notes,
        sourceName: sourceName,
        sourceUrl: sourceUrl,
        importedWithAI: true,
        verificationStatus: 'needs_verification'
      });
    });

    pendingCardImports = errors.length ? [] : candidates;
    importPreviewHasErrors = errors.length > 0;
    $('aiPreviewList').innerHTML = candidates.length
      ? candidates.map(function (card) {
        return '<div class="ai-card-row"><strong>' + escapeHtml(card.name) + '</strong><p>FX ' +
          fmtPct(card.fxPct) + ' · IOF ' + fmtPct(card.iofPct) + ' · Cashback ' + fmtPct(card.cashbackPct) +
          '</p><p>' + escapeHtml(card.sourceName || 'Fonte oficial não informada') + '</p></div>';
      }).join('')
      : '<p class="helper-text">Nenhum cartão novo e válido para importar.</p>';

    const warningParts = [];
    if (duplicates.length) warningParts.push('Duplicatas ignoradas: ' + duplicates.map(escapeHtml).join(', ') + '.');
    if (errors.length) warningParts.push(errors.map(escapeHtml).join(' '));
    if (candidates.length) warningParts.push('A prévia não certifica taxas. Confira termos, limites e elegibilidade na fonte oficial.');
    $('aiPreviewWarnings').innerHTML = warningParts.join('<br>');
    $('aiPreview').classList.remove('hidden');

    if (errors.length) {
      $('aiFeedback').textContent = 'Há erros. Nenhum cartão será importado enquanto houver campos inválidos.';
    } else if (candidates.length) {
      $('aiFeedback').textContent = candidates.length + ' cartão(ões) pronto(s) para revisão.';
      $('aiReviewLabel').classList.remove('hidden');
      $('confirmAiImportBtn').classList.remove('hidden');
    } else {
      $('aiFeedback').textContent = 'Não há cartões novos para importar.';
    }
  }

  function confirmAiImport() {
    if (!pendingCardImports.length || importPreviewHasErrors || !$('aiReviewCheck').checked) {
      return showToast('Revise a prévia e marque a confirmação.');
    }
    const imported = pendingCardImports.map(function (item, index) {
      return Object.assign({}, item, {
        id: 'imp-' + Date.now() + '-' + index + '-' + Math.random().toString(36).slice(2, 6),
        importedAt: Date.now()
      });
    });
    state.cards.unshift.apply(state.cards, imported);
    state.selectedCardId = imported[0].id;
    saveState();
    closeModal('aiModal');
    $('aiJsonInput').value = '';
    resetAiPreview('');
    renderAll();
    showToast(imported.length + ' cartão(ões) importado(s). Confira as fontes.');
  }

  function bindEvents() {
    document.querySelectorAll('[data-view]').forEach(function (button) {
      button.addEventListener('click', function () { openView(button.dataset.view); });
    });
    document.querySelectorAll('[data-go-settings]').forEach(function (button) {
      button.addEventListener('click', function () { openView('settings'); });
    });

    $('cardSelect').addEventListener('change', function (event) {
      state.selectedCardId = event.target.value;
      saveState();
      renderAll();
    });
    $('settingsCardSelect').addEventListener('change', function (event) {
      state.selectedCardId = event.target.value;
      saveState();
      renderAll();
    });
    $('posSelect').addEventListener('change', function (event) {
      state.selectedPosId = event.target.value;
      saveState();
      renderAll();
    });
    $('amountInput').addEventListener('input', function (event) {
      state.cardAmountRaw = event.target.value;
      renderCard();
      renderRoutes();
    });
    $('clearAmountBtn').addEventListener('click', function () {
      state.cardAmountRaw = '';
      $('amountInput').value = '';
      renderCard();
      renderRoutes();
    });
    document.querySelectorAll('[data-currency]').forEach(function (button) {
      button.addEventListener('click', function () {
        state.cardInputCurrency = button.dataset.currency;
        saveState();
        renderCard();
      });
    });

    document.querySelectorAll('[data-margin]').forEach(function (button) {
      button.addEventListener('click', function () {
        state.marginPct = Number(button.dataset.margin);
        saveState();
        renderAll();
      });
    });
    $('customMarginInput').addEventListener('change', function (event) {
      const value = parseNum(event.target.value);
      if (value > 50) return showToast('A folga máxima é 50%.');
      state.marginPct = value;
      saveState();
      renderAll();
    });
    $('posEnabled').addEventListener('change', function (event) {
      state.posEnabled = event.target.checked;
      saveState();
      renderAll();
    });

    $('calBrlInput').addEventListener('input', computeCalibrationPreview);
    $('calUsdInput').addEventListener('input', computeCalibrationPreview);
    $('applyCalibrationBtn').addEventListener('click', applyCalibration);
    $('restoreCalibrationBtn').addEventListener('click', restoreCalibration);
    $('copyBrlResultBtn').addEventListener('click', function () {
      if (!lastCardOp || !lastCardOp.valid) return showToast('Digite um saldo para calcular primeiro.');
      copyText(fmtBrl(lastCardOp.brlToType), 'Valor para cobrança copiado.');
    });
    $('saveOperationBtn').addEventListener('click', addCardHistory);
    $('clearHistoryBtn').addEventListener('click', function () {
      if (!state.cardHistory.length) return showToast('O histórico já está vazio.');
      if (!window.confirm('Limpar todo o histórico de operações deste aplicativo?')) return;
      state.cardHistory = [];
      saveState();
      renderHistory();
      showToast('Histórico limpo.');
    });
    $('exportHistoryBtn').addEventListener('click', exportHistoryCsv);

    $('newCardBtn').addEventListener('click', function () { openCardModal(null); });
    $('saveCardBtn').addEventListener('click', saveCardFromModal);
    $('addCatalogBtn').addEventListener('click', addCatalogCard);
    $('newPosBtn').addEventListener('click', function () { openPosModal(null); });
    $('savePosBtn').addEventListener('click', savePosFromModal);
    $('importAiBtn').addEventListener('click', function () {
      $('aiJsonInput').value = '';
      resetAiPreview('Copie o prompt, consulte os termos oficiais e cole o JSON.');
      $('aiModal').classList.remove('hidden');
    });
    $('copyAiPromptBtn').addEventListener('click', function () { copyText(AI_PROMPT, 'Prompt copiado.'); });
    $('previewAiBtn').addEventListener('click', prepareAiImport);
    $('confirmAiImportBtn').addEventListener('click', confirmAiImport);
    $('aiReviewCheck').addEventListener('change', function (event) {
      $('confirmAiImportBtn').disabled = !event.target.checked || !pendingCardImports.length || importPreviewHasErrors;
    });
    $('aiJsonInput').addEventListener('input', function () {
      if (pendingCardImports.length || !$('aiPreview').classList.contains('hidden')) {
        resetAiPreview('O JSON foi alterado. Gere uma nova prévia antes de importar.');
      }
    });

    document.querySelectorAll('[data-close]').forEach(function (button) {
      button.addEventListener('click', function () { closeModal(button.dataset.close); });
    });
    document.querySelectorAll('.modal').forEach(function (modal) {
      modal.addEventListener('click', function (event) {
        if (event.target === modal) modal.classList.add('hidden');
      });
    });

    $('refreshFxBtn').addEventListener('click', function () { fetchLiveFx(false); });
    $('saveManualFxBtn').addEventListener('click', function () {
      const rate = parseNum($('manualFxInput').value);
      if (!(rate > 0) || rate > 1000) return showToast('Informe uma cotação válida.');
      state.fxRate = rate;
      state.fxManual = true;
      state.fxUpdatedAt = Date.now();
      saveFxCache();
      renderAll();
      showToast('Cotação manual salva.');
    });
    $('useLiveFxBtn').addEventListener('click', function () {
      state.fxManual = false;
      saveFxCache();
      fetchLiveFx(false);
    });

    $('themeToggle').addEventListener('click', function () {
      state.theme = state.theme === 'dark' ? 'light' : (state.theme === 'light' ? 'sepia' : 'dark');
      saveState();
      applyTheme();
    });
    document.querySelectorAll('[data-theme-choice]').forEach(function (button) {
      button.addEventListener('click', function () {
        state.theme = button.dataset.themeChoice;
        saveState();
        applyTheme();
      });
    });

    $('exportBackupBtn').addEventListener('click', exportBackup);
    $('dismissLegacyNotice').addEventListener('click', function () { $('legacyNotice').classList.add('hidden'); });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') document.querySelectorAll('.modal').forEach(function (modal) { modal.classList.add('hidden'); });
    });
    window.addEventListener('online', function () {
      state.isOffline = false;
      if (!state.fxManual) fetchLiveFx(true);
      else updateFxHeader();
    });
    window.addEventListener('offline', function () {
      state.isOffline = true;
      updateFxHeader();
    });
  }

  function init() {
    loadState();
    loadFxCache();
    bindEvents();
    renderAll();
    if (migratedFromLegacy) $('legacyNotice').classList.remove('hidden');
    if (navigator.onLine) fetchLiveFx(true);
  }

  init();
})();