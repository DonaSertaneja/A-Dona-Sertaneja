/* ==========================================================================
   A Dona Sertaneja — Conexão Nuvem Gratuita (Supabase) + Links Prontos
   ==========================================================================
   Para sincronizar automaticamente o cardápio do dia no celular de TODOS os
   clientes pelo Painel da Dona (dona.html):
     1. Crie um projeto gratuito em https://supabase.com
     2. Rode o SQL de supabase/schema.sql no SQL Editor
     3. Cole abaixo sua Project URL e sua chave pública (anon / publishable)
   ========================================================================== */

window.DONA_CLOUD_CONFIG = {
  supabaseUrl: "https://hrshklsyrqowdzwocvdy.supabase.co",
  supabaseAnonKey: "sb_publishable_OiRdXvIXdMPzsSN0tGwj6g_xwIooC3X"
};

(function () {
  const LOCAL_CFG_KEY = "dona_sertaneja_live_config_v1";
  const LOCAL_PIN_KEY = "dona_sertaneja_local_pin_v1";
  const VALID_MENUS = ["feijoada", "baiao", "ambos"];

  /* ===== Preços editáveis pela Dona =====
     O data.js guarda o preço ORIGINAL de cada prato. A Dona só salva os preços
     que ela alterou ({ "feijoada-casal": 38 }); o resto continua valendo o original. */
  const BASE_PRICES = {};
  (window.MENU_ITEMS || []).concat(window.EXTRA_ADDONS || []).forEach((it) => {
    if (it && it.id && !(it.id in BASE_PRICES)) BASE_PRICES[it.id] = Number(it.price);
  });

  function sanitizePrices(raw) {
    const clean = {};
    if (!raw || typeof raw !== "object") return clean;
    Object.keys(raw).forEach((id) => {
      if (!(id in BASE_PRICES)) return;
      const n = Number(raw[id]);
      if (!isFinite(n) || n <= 0 || n > 9999) return;
      const v = Math.round(n * 100) / 100;
      if (v !== BASE_PRICES[id]) clean[id] = v;
    });
    return clean;
  }

  /* Aplica os preços alterados direto nos itens do cardápio (e nos adicionais) */
  function applyPrices(raw) {
    const overrides = sanitizePrices(raw);
    (window.MENU_ITEMS || []).concat(window.EXTRA_ADDONS || []).forEach((it) => {
      if (it && it.id in BASE_PRICES) {
        it.price = it.id in overrides ? overrides[it.id] : BASE_PRICES[it.id];
      }
    });
    return overrides;
  }

  function isCloudConfigured() {
    const c = window.DONA_CLOUD_CONFIG || {};
    return Boolean(
      c.supabaseUrl &&
        c.supabaseAnonKey &&
        c.supabaseUrl.startsWith("http") &&
        !c.supabaseUrl.includes("SEU-PROJETO")
    );
  }

  function getUrlMenuOverride() {
    try {
      const params = new URLSearchParams(window.location.search);
      const raw = (params.get("cardapio") || params.get("menu") || "")
        .toLowerCase()
        .trim();
      if (VALID_MENUS.includes(raw)) return raw;
    } catch {
      /* ignore */
    }
    return null;
  }

  function getDefaultConfig() {
    const sc = window.STORE_CONFIG || {};
    return {
      activeMenu: VALID_MENUS.includes(sc.defaultMenuMode) ? sc.defaultMenuMode : "feijoada",
      ordersOpen: true,
      weekendNote: "Pedidos limitados • Entrega fixa Praia de Pitangui R$ 5,00",
      prices: {},
      updatedAt: null,
      source: "default"
    };
  }

  function readLocalConfig() {
    try {
      const raw = localStorage.getItem(LOCAL_CFG_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && VALID_MENUS.includes(parsed.activeMenu)) {
        return Object.assign({}, getDefaultConfig(), parsed, { source: "local" });
      }
    } catch {
      /* ignore */
    }
    return null;
  }

  function saveLocalConfig(cfg) {
    try {
      const prev = readLocalConfig();
      const prices =
        cfg.prices !== undefined ? sanitizePrices(cfg.prices) : (prev && prev.prices) || {};
      localStorage.setItem(
        LOCAL_CFG_KEY,
        JSON.stringify({
          activeMenu: cfg.activeMenu,
          ordersOpen: cfg.ordersOpen !== false,
          weekendNote: cfg.weekendNote || getDefaultConfig().weekendNote,
          prices,
          updatedAt: cfg.updatedAt || new Date().toISOString()
        })
      );
    } catch {
      /* ignore */
    }
  }

  function getLocalPin() {
    try {
      return localStorage.getItem(LOCAL_PIN_KEY) || "1234";
    } catch {
      return "1234";
    }
  }

  function setLocalPin(pin) {
    try {
      localStorage.setItem(LOCAL_PIN_KEY, pin);
    } catch {
      /* ignore */
    }
  }

  async function callRpc(fnName, body = {}) {
    const c = window.DONA_CLOUD_CONFIG;
    const baseUrl = c.supabaseUrl.replace(/\/rest\/v1\/?$/i, "").replace(/\/+$/, "");
    const url = `${baseUrl}/rest/v1/rpc/${fnName}`;
    const headers = {
      "Content-Type": "application/json",
      apikey: c.supabaseAnonKey
    };
    if (c.supabaseAnonKey.split(".").length === 3) {
      headers.Authorization = `Bearer ${c.supabaseAnonKey}`;
    }
    const res = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(body)
    });

    const text = await res.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = { message: text };
    }

    if (!res.ok) {
      const msg = (data && (data.message || data.error_description || data.hint)) || "Erro na nuvem";
      throw new Error(msg);
    }
    return data;
  }

  /* Retorna imediatamente o melhor valor síncrono (URL > Local > Padrão) */
  function getInitialConfig() {
    const base = readLocalConfig() || getDefaultConfig();
    base.prices = applyPrices(base.prices);
    const urlMenu = getUrlMenuOverride();
    if (urlMenu) {
      return Object.assign({}, base, {
        activeMenu: urlMenu,
        source: "url",
        lockedByUrl: true
      });
    }
    return base;
  }

  /* Busca configuração atualizada do Supabase (se conectado) */
  async function fetchLiveConfig() {
    const urlMenu = getUrlMenuOverride();
    if (!isCloudConfigured()) {
      return getInitialConfig();
    }

    try {
      const remote = await callRpc("ds_get_public_config", {});
      if (remote && VALID_MENUS.includes(remote.activeMenu)) {
        const merged = {
          activeMenu: urlMenu || remote.activeMenu,
          cloudActiveMenu: remote.activeMenu,
          ordersOpen: remote.ordersOpen !== false,
          weekendNote: remote.weekendNote || getDefaultConfig().weekendNote,
          prices: applyPrices(remote.prices),
          updatedAt: remote.updatedAt || null,
          source: urlMenu ? "url" : "cloud",
          lockedByUrl: Boolean(urlMenu)
        };
        saveLocalConfig({
          activeMenu: remote.activeMenu,
          ordersOpen: merged.ordersOpen,
          weekendNote: merged.weekendNote,
          prices: merged.prices,
          updatedAt: merged.updatedAt
        });
        return merged;
      }
    } catch (err) {
      console.warn("[DonaCloud] Falha ao consultar nuvem, usando cache local:", err.message);
    }

    return getInitialConfig();
  }

  /* Salva alteração do Painel da Dona (nuvem se conectada, senão local) */
  async function updateConfig({ pin, activeMenu, ordersOpen, weekendNote }) {
    if (!VALID_MENUS.includes(activeMenu)) {
      throw new Error("Cardápio selecionado é inválido.");
    }

    if (isCloudConfigured()) {
      const remote = await callRpc("ds_update_config", {
        p_pin: pin,
        p_active_menu: activeMenu,
        p_orders_open: ordersOpen !== false,
        p_weekend_note: weekendNote || ""
      });
      const cfg = {
        activeMenu: remote.activeMenu,
        ordersOpen: remote.ordersOpen !== false,
        weekendNote: remote.weekendNote || getDefaultConfig().weekendNote,
        updatedAt: remote.updatedAt || new Date().toISOString(),
        source: "cloud"
      };
      saveLocalConfig(cfg);
      return cfg;
    }

    if (String(pin || "").trim() !== getLocalPin()) {
      throw new Error("PIN incorreto (padrão inicial: 1234).");
    }

    const localCfg = {
      activeMenu,
      ordersOpen: ordersOpen !== false,
      weekendNote: (weekendNote || "").trim() || getDefaultConfig().weekendNote,
      updatedAt: new Date().toISOString(),
      source: "local"
    };
    saveLocalConfig(localCfg);
    return localCfg;
  }

  /* Salva SOMENTE os preços alterados (nuvem se conectada, senão local) */
  async function updatePrices({ pin, prices }) {
    const clean = sanitizePrices(prices);

    if (isCloudConfigured()) {
      let remote;
      try {
        remote = await callRpc("ds_update_prices", {
          p_pin: String(pin || "").trim(),
          p_prices: clean
        });
      } catch (err) {
        if (/ds_update_prices|schema cache/i.test(err.message || "")) {
          throw new Error(
            "O banco de dados ainda não foi atualizado para preços. Rode o arquivo supabase/migracao-precos.sql no SQL Editor do Supabase."
          );
        }
        throw err;
      }
      const saved = applyPrices(remote && remote.prices);
      saveLocalConfig(
        Object.assign({}, readLocalConfig() || getDefaultConfig(), {
          prices: saved,
          updatedAt: (remote && remote.updatedAt) || new Date().toISOString()
        })
      );
      return { prices: saved, updatedAt: remote && remote.updatedAt, source: "cloud" };
    }

    if (String(pin || "").trim() !== getLocalPin()) {
      throw new Error("PIN incorreto (padrão inicial: 1234).");
    }
    const saved = applyPrices(clean);
    saveLocalConfig(
      Object.assign({}, readLocalConfig() || getDefaultConfig(), {
        prices: saved,
        updatedAt: new Date().toISOString()
      })
    );
    return { prices: saved, updatedAt: new Date().toISOString(), source: "local" };
  }

  async function verifyPin(pin) {
    const clean = String(pin || "").trim();
    if (!clean) throw new Error("Digite o PIN de acesso.");

    if (isCloudConfigured()) {
      const cur = await fetchLiveConfig();
      await callRpc("ds_update_config", {
        p_pin: clean,
        p_active_menu: cur.cloudActiveMenu || cur.activeMenu,
        p_orders_open: cur.ordersOpen,
        p_weekend_note: cur.weekendNote
      });
      return true;
    }

    if (clean !== getLocalPin()) {
      throw new Error("PIN incorreto (padrão inicial: 1234).");
    }
    return true;
  }

  async function changePin(currentPin, newPin) {
    const cleanNew = String(newPin || "").trim();
    if (cleanNew.length < 4 || cleanNew.length > 12) {
      throw new Error("O novo PIN deve ter entre 4 e 12 caracteres.");
    }

    if (isCloudConfigured()) {
      await callRpc("ds_change_pin", {
        p_current_pin: String(currentPin || "").trim(),
        p_new_pin: cleanNew
      });
      return true;
    }

    if (String(currentPin || "").trim() !== getLocalPin()) {
      throw new Error("PIN atual incorreto.");
    }
    setLocalPin(cleanNew);
    return true;
  }

  window.DonaCloud = {
    isCloudConfigured,
    getUrlMenuOverride,
    getInitialConfig,
    fetchLiveConfig,
    updateConfig,
    updatePrices,
    applyPrices,
    getBasePrices: () => Object.assign({}, BASE_PRICES),
    verifyPin,
    changePin
  };
})();
