window.tailwind = window.tailwind || {};
tailwind.config = {
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Inter",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
      },
      colors: { navy: { 850: "#0b2545", 900: "#081b33", 950: "#051122" } },
    },
  },
};
const STORAGE_KEY = "focus_monitoramento_v5_state";
const DEFAULT_LOGO_SRC = "assets/logo.jpeg";
const DEFAULT_MAP_SRC = "assets/mapa.jpeg";

// 2. DEFINIÇÕES DE DOMÍNIO: DEFESA CIVIL & CLASSES DE INCÊNDIO (NR-23)
// ----------------------------------------------------------------------------
const ALERT_LEVELS = {
  verde: {
    key: "verde",
    label: "Verde • Normalidade",
    short: "Normal",
    badgeClass: "bg-emerald-600 text-white",
    softClass:
      "bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-800/60",
    dotClass: "bg-emerald-500",
    hex: "#10b981",
    protocol:
      "Operação normal. Manter rondas preventivas, telemetria contínua e rotas de fuga desobstruídas.",
  },
  amarelo: {
    key: "amarelo",
    label: "Amarelo • Atenção",
    short: "Atenção",
    badgeClass: "bg-amber-500 text-slate-950",
    softClass:
      "bg-amber-50 text-amber-950 border-amber-300 dark:bg-amber-950/50 dark:text-amber-200 dark:border-amber-800/60",
    dotClass: "bg-amber-400",
    hex: "#f59e0b",
    protocol:
      "Elevação térmica ou fumaça inicial detectada. Verificar exaustão, carga elétrica e manter brigada em sobreaviso.",
  },
  laranja: {
    key: "laranja",
    label: "Laranja • Alerta",
    short: "Alerta",
    badgeClass: "bg-orange-600 text-white",
    softClass:
      "bg-orange-50 text-orange-950 border-orange-300 dark:bg-orange-950/50 dark:text-orange-200 dark:border-orange-800/60",
    dotClass: "bg-orange-500",
    hex: "#f97316",
    protocol:
      "Risco elevado de ignição. Deslocar brigadista ao setor com termovisor e extintor compatível imediatamente.",
  },
  vermelho: {
    key: "vermelho",
    label: "Vermelho • Emergência",
    short: "Emergência",
    badgeClass: "bg-rose-600 text-white",
    softClass:
      "bg-rose-50 text-rose-950 border-rose-300 dark:bg-rose-950/60 dark:text-rose-100 dark:border-rose-800",
    dotClass: "bg-rose-600",
    hex: "#e11d48",
    protocol:
      "EMERGÊNCIA CRÍTICA: Acionar alarme geral de abandono, cortar energia setorial, iniciar combate inicial e acionar Bombeiros (193).",
  },
};

const FIRE_CLASSES = {
  "Classe A": {
    label: "Classe A – Materiais Sólidos (Vegetação, Papel, Madeira, Tecidos)",
    recommended: "Água Pressurizada (AP) ou Pó Químico ABC",
    warning: "Resfriar profundamente para evitar reignição das brasas.",
  },
  "Classe B": {
    label: "Classe B – Líquidos e Gases Inflamáveis (Óleos, Combustíveis, GLP)",
    recommended: "Espuma Mecânica, Pó Químico BC/ABC ou CO2",
    warning: "PROIBIDO usar jato pleno de água (espalha o líquido inflamável).",
  },
  "Classe C": {
    label:
      "Classe C – Equipamentos Elétricos Energizados (Subestação, Painéis, Transformadores)",
    recommended: "Gás Carbônico (CO2) ou Pó Químico ABC",
    warning: "PROIBIDO usar água ou espuma condutora com circuito energizado.",
  },
  "Classe D": {
    label:
      "Classe D – Metais Pirofóricos (Magnésio, Titânio, Lítio / Baterias)",
    recommended:
      "Agente Extintor Especial Classe D / Areia Seca / Contenção Térmica",
    warning: "Reação violenta com água comum ou CO2.",
  },
  Preventivo: {
    label: "Preventivo / Simulado / Sem Princípio de Chama",
    recommended:
      "Inspeção Termográfica, Ventilação Mecânica e Isolamento Preventivo",
    warning: "Registrar leitura térmica antes e após estabilização.",
  },
};

const LEVEL_PRIORITY = { verde: 1, amarelo: 2, laranja: 3, vermelho: 4 };

const LOGIN_PRESETS = [
  {
    name: "Carlos Henrique Mendes",
    email: "operador@focusmonitoramento.com.br",
    badge: "MAT-1042",
    role: "Operador Sênior • Central 24h",
  },
  {
    name: "Sgt. R/R Marcos Vinícius",
    email: "brigada@focusmonitoramento.com.br",
    badge: "MAT-2089",
    role: "Líder de Brigada de Incêndio",
  },
  {
    name: "Eng.ª Camila Duarte",
    email: "engenharia@focusmonitoramento.com.br",
    badge: "MAT-3015",
    role: "Engenheiro de Segurança do Trabalho",
  },
];

// ----------------------------------------------------------------------------
// 3. DADOS INICIAIS E ESTADO GLOBAL
// ----------------------------------------------------------------------------
function getDefaultData() {
  return {
    units: [
      {
        id: "U01",
        zoneKey: "producao",
        name: "Área de Produção – Cava & Britagem (Mineração)",
        shortName: "Produção • Cava",
        area: "18,4 ha",
        brigadistas: 7,
        hydrants: 6,
        extinguishers: 24,
        avcbStatus: "Vigente até 11/2027",
        badgeColor: "#f97316",
      },
      {
        id: "U02",
        zoneKey: "producao",
        name: "Área de Produção – Usina, Subestação & Bacias",
        shortName: "Produção • Usina",
        area: "9,2 ha",
        brigadistas: 6,
        hydrants: 8,
        extinguishers: 26,
        avcbStatus: "Vigente até 08/2027",
        badgeColor: "#f97316",
      },
      {
        id: "U03",
        zoneKey: "preservacao_norte",
        name: "Área de Preservação Ambiental Norte",
        shortName: "Preservação Norte",
        area: "42,0 ha",
        brigadistas: 4,
        hydrants: 3,
        extinguishers: 12,
        avcbStatus: "Plano Brigada Florestal OK",
        badgeColor: "#22c55e",
      },
      {
        id: "U04",
        zoneKey: "preservacao_sul",
        name: "Área de Preservação Ambiental Sul",
        shortName: "Preservação Sul",
        area: "38,5 ha",
        brigadistas: 4,
        hydrants: 3,
        extinguishers: 12,
        avcbStatus: "Plano Brigada Florestal OK",
        badgeColor: "#a3e635",
      },
    ],
    sensors: [
      {
        id: "S-101",
        unitId: "U01",
        sector: "Cava Principal – Bancada Oeste",
        type: "Termográfico IR + Óptico",
        fireClass: "Classe B",
        temp: 31.4,
        smoke: 15,
        humidity: 46,
        battery: 98,
        level: "verde",
        pos: { x: 135, y: 205 },
        history: [29.8, 30.1, 30.4, 30.8, 31.0, 31.2, 31.4],
      },
      {
        id: "S-102",
        unitId: "U01",
        sector: "Britagem Primária & Correias",
        type: "Feixe Linear Fumaça",
        fireClass: "Classe A",
        temp: 33.8,
        smoke: 22,
        humidity: 43,
        battery: 95,
        level: "verde",
        pos: { x: 350, y: 155 },
        history: [31.9, 32.2, 32.5, 32.9, 33.2, 33.5, 33.8],
      },
      {
        id: "S-103",
        unitId: "U02",
        sector: "Subestação Usina • Transformador T1",
        type: "Termográfico IR Contínuo",
        fireClass: "Classe C",
        temp: 54.8,
        smoke: 68,
        humidity: 34,
        battery: 99,
        level: "laranja",
        pos: { x: 435, y: 215 },
        history: [39.5, 42.0, 45.5, 48.2, 51.0, 53.4, 54.8],
      },
      {
        id: "S-104",
        unitId: "U02",
        sector: "Pátio de Abastecimento & Oficina",
        type: "Chama UV/IR + Gás",
        fireClass: "Classe B",
        temp: 34.6,
        smoke: 24,
        humidity: 45,
        battery: 94,
        level: "verde",
        pos: { x: 472, y: 270 },
        history: [33.5, 33.8, 34.0, 34.1, 33.9, 34.4, 34.6],
      },
      {
        id: "S-105",
        unitId: "U03",
        sector: "Torre Florestal Norte – Aceiro 01",
        type: "Câmera Térmica 360°",
        fireClass: "Classe A",
        temp: 28.4,
        smoke: 12,
        humidity: 56,
        battery: 97,
        level: "verde",
        pos: { x: 565, y: 88 },
        history: [27.5, 27.8, 28.0, 28.1, 28.2, 28.3, 28.4],
      },
      {
        id: "S-106",
        unitId: "U03",
        sector: "Mata Norte • Divisa Leste",
        type: "Estação IR + Vento",
        fireClass: "Classe A",
        temp: 29.7,
        smoke: 16,
        humidity: 52,
        battery: 96,
        level: "verde",
        pos: { x: 765, y: 205 },
        history: [28.6, 28.9, 29.1, 29.3, 29.5, 29.6, 29.7],
      },
      {
        id: "S-107",
        unitId: "U04",
        sector: "Torre Florestal Sul – Encosta",
        type: "Câmera Térmica 360° + CO",
        fireClass: "Classe A",
        temp: 37.4,
        smoke: 38,
        humidity: 33,
        battery: 92,
        level: "amarelo",
        pos: { x: 365, y: 410 },
        history: [31.2, 32.4, 33.8, 34.9, 35.8, 36.7, 37.4],
      },
      {
        id: "S-108",
        unitId: "U04",
        sector: "Corredor Ecológico Sul • Leste",
        type: "Sensor Multiponto IR",
        fireClass: "Classe A",
        temp: 26.8,
        smoke: 9,
        humidity: 61,
        battery: 100,
        level: "verde",
        pos: { x: 800, y: 430 },
        history: [26.1, 26.3, 26.4, 26.5, 26.6, 26.7, 26.8],
      },
    ],
    occurrences: [
      {
        id: "OC-2026-0841",
        date: "15/12/2026 09:42",
        unitId: "U02",
        unitName: "Área de Produção – Usina, Subestação & Bacias",
        sector: "Subestação Usina • Transformador T1 (S-103)",
        level: "laranja",
        fireClass: "Classe C",
        category: "Superaquecimento Elétrico",
        status: "Em Atendimento",
        brigadista: "Sgt. R/R Marcos Vinícius",
        responseTime: "3 min",
        resources:
          "Termovisor portátil, Isolamento de área, Extintor CO2 6kg (em prontidão)",
        description:
          "Elevação térmica progressiva detectada no barramento secundário do Transformador T1 na Área de Produção (54,8 °C). Brigada posicionada no local e manutenção elétrica acionada.",
        attachments: [],
        hasSignature: true,
        signatureDataUrl: null,
        signerName: "Marcos Vinícius • Líder de Brigada",
      },
      {
        id: "OC-2026-0840",
        date: "15/12/2026 07:15",
        unitId: "U04",
        unitName: "Área de Preservação Ambiental Sul",
        sector: "Torre Florestal Sul – Encosta (S-107)",
        level: "amarelo",
        fireClass: "Classe A",
        category: "Baixa Umidade & Foco de Calor",
        status: "Controlada",
        brigadista: "Fernanda Oliveira",
        responseTime: "5 min",
        resources: "Viatura Caminhão-Pipa 4x4, Abafadores, Inspeção de Aceiro",
        description:
          "Sensor S-107 registrou elevação térmica de 37,4 °C e umidade em 33% na encosta sul. Ronda preventiva realizada e umidade do aceiro reforçada com caminhão-pipa.",
        attachments: [],
        hasSignature: true,
        signatureDataUrl: null,
        signerName: "Fernanda Oliveira • Brigadista",
      },
      {
        id: "OC-2026-0839",
        date: "14/12/2026 16:20",
        unitId: "U03",
        unitName: "Área de Preservação Ambiental Norte",
        sector: "Torre Florestal Norte – Aceiro 01 (S-105)",
        level: "verde",
        fireClass: "Preventivo",
        category: "Vistoria de Aceiros & Captação",
        status: "Encerrada",
        brigadista: "Carlos Henrique Mendes",
        responseTime: "4 min",
        resources: "Checklist NR-23, Verificação de Bacia de Captação Norte",
        description:
          "Inspeção preventiva concluída nas faixas de aceiro da Área de Preservação Ambiental Norte e teste de sucção na Bacia Norte.",
        attachments: [],
        hasSignature: true,
        signatureDataUrl: null,
        signerName: "Carlos Henrique Mendes • Operador",
      },
    ],
    checklist: [
      {
        id: "chk-1",
        title: "Central de Alarme e Torres Ópticas Norte/Sul",
        detail:
          "Telemetria das reservas ambientais e laços da usina testados às 06:00",
        checked: true,
      },
      {
        id: "chk-2",
        title: "Bacias de Captação & Pressurização de Hidrantes",
        detail:
          "Bacia Norte e Bacias Sul 01/02 com nível operacional 96% e bombas OK",
        checked: true,
      },
      {
        id: "chk-3",
        title: "Aceiros Perimetrais & Rotas de Viaturas 4x4",
        detail:
          "Limpeza de aceiros entre Área de Produção e Preservação Norte/Sul verificada",
        checked: true,
      },
      {
        id: "chk-4",
        title: "Inspeção Termográfica Subestação Usina (U02)",
        detail: "Acompanhamento de resfriamento do Transformador T1 (S-103)",
        checked: false,
      },
    ],
  };
}

function loadPersistedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultData();
    const parsed = JSON.parse(raw);
    const def = getDefaultData();
    return {
      units: parsed.units || def.units,
      sensors: parsed.sensors || def.sensors,
      occurrences: parsed.occurrences || def.occurrences,
      checklist: parsed.checklist || def.checklist,
    };
  } catch (e) {
    return getDefaultData();
  }
}

function getThemePreference() {
  try {
    const saved = localStorage.getItem("focus_theme");
    if (saved === "dark" || saved === "light")
      return { theme: saved, saved: true };
  } catch (e) {}
  return {
    theme: window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light",
    saved: false,
  };
}

const persisted = loadPersistedState();
const initialThemePreference = getThemePreference();
let hasUserThemeChoice = initialThemePreference.saved;

const state = {
  user: null,
  loginPresetIndex: 0,
  showLoginPassword: false,
  route: "dashboard",
  theme: initialThemePreference.theme,
  soundEnabled: false,
  units: persisted.units,
  sensors: persisted.sensors,
  occurrences: persisted.occurrences,
  checklist: persisted.checklist,
  selectedSensorId: "S-103",
  selectedZoneFilter: "todos",
  mapZoom: 1,
  mapImgFailed: false,
  logoImgFailed: false,
  mapLayers: {
    zones: true,
    heat: true,
    routes: true,
    hydrants: true,
  },
  fichaDraft: {
    unitId: "U02",
    sensorId: "S-103",
    level: "laranja",
    fireClass: "Classe C",
    category: "Superaquecimento Elétrico",
    brigadista: "Sgt. R/R Marcos Vinícius",
    responseTime: "3 min",
    resources: "Extintor CO2 6kg, Termovisor Portátil, Isolamento de Área",
    description: "",
    attachments: [],
    signatureDataUrl: null,
  },
  historyFilter: {
    level: "todos",
    status: "todos",
    search: "",
  },
  chatMessages: [],
  chatBusy: false,
  chatError: "",
};

function saveState() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        units: state.units,
        sensors: state.sensors,
        occurrences: state.occurrences,
        checklist: state.checklist,
      }),
    );
  } catch (e) {
    // Ignora erro caso armazenamento esteja cheio
  }
}

// ----------------------------------------------------------------------------
// 4. UTILITÁRIOS DE SEGURANÇA, TEMA, ÁUDIO E TELEMETRIA
// ----------------------------------------------------------------------------
function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function applyTheme(persistChoice) {
  const root = document.documentElement;
  root.dataset.theme = state.theme;
  if (state.theme === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
  if (persistChoice) {
    try {
      localStorage.setItem("focus_theme", state.theme);
    } catch (e) {}
  }
}

function toggleTheme() {
  state.theme = state.theme === "dark" ? "light" : "dark";
  hasUserThemeChoice = true;
  applyTheme(true);
  render();
}

const systemThemeQuery = window.matchMedia("(prefers-color-scheme: dark)");
const onSystemThemeChange = function (event) {
  if (hasUserThemeChoice) return;
  state.theme = event.matches ? "dark" : "light";
  applyTheme(false);
  render();
};
if (systemThemeQuery.addEventListener)
  systemThemeQuery.addEventListener("change", onSystemThemeChange);
else if (systemThemeQuery.addListener)
  systemThemeQuery.addListener(onSystemThemeChange);

function getGlobalAlertLevel() {
  let maxPriority = 1;
  let highestKey = "verde";
  state.sensors.forEach(function (s) {
    const p = LEVEL_PRIORITY[s.level] || 1;
    if (p > maxPriority) {
      maxPriority = p;
      highestKey = s.level;
    }
  });
  return highestKey;
}

function computeLevelFromReadings(temp, smoke) {
  if (temp >= 65 || smoke >= 80) return "vermelho";
  if (temp >= 48 || smoke >= 55) return "laranja";
  if (temp >= 35 || smoke >= 32) return "amarelo";
  return "verde";
}

function formatNowBR() {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, "0");
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const yyyy = now.getFullYear();
  const hh = String(now.getHours()).padStart(2, "0");
  const min = String(now.getMinutes()).padStart(2, "0");
  return dd + "/" + mm + "/" + yyyy + " " + hh + ":" + min;
}

function showToast(message, levelKey) {
  const container = document.getElementById("toast");
  if (!container) return;
  const lvl = ALERT_LEVELS[levelKey || "verde"] || ALERT_LEVELS.verde;
  const el = document.createElement("div");
  el.className =
    "pointer-events-auto flex items-start gap-3 p-3.5 rounded-2xl shadow-xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100";
  el.innerHTML =
    '<span class="w-3 h-3 rounded-full mt-1 shrink-0 ' +
    lvl.dotClass +
    '"></span>' +
    '<div class="text-xs leading-relaxed flex-1 font-medium">' +
    escapeHtml(message) +
    "</div>";
  container.appendChild(el);
  setTimeout(function () {
    el.classList.add("toast-out");
    setTimeout(function () {
      el.remove();
    }, 180);
  }, 4200);
}

let focusAudioContext = null;
let activeAlarmOscillators = [];
function silenceAlarmSound() {
  activeAlarmOscillators.forEach(function (oscillator) {
    try {
      oscillator.stop();
    } catch (e) {}
  });
  activeAlarmOscillators = [];
}

async function triggerSirenSound(type) {
  if (type === "emergency") type = "vermelho";
  if (!state.soundEnabled || type === "verde") return;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!focusAudioContext) focusAudioContext = new AudioContextClass();
    if (focusAudioContext.state === "suspended")
      await focusAudioContext.resume();
    if (!state.soundEnabled) return;
    silenceAlarmSound();
    const patterns = {
      test: {
        volume: 0.045,
        notes: [
          { hz: 784, at: 0 },
          { hz: 988, at: 0.17 },
        ],
      },
      amarelo: {
        volume: 0.055,
        notes: [
          { hz: 660, at: 0 },
          { hz: 784, at: 0.24 },
        ],
      },
      laranja: {
        volume: 0.065,
        notes: [
          { hz: 880, at: 0 },
          { hz: 659, at: 0.18 },
          { hz: 880, at: 0.36 },
          { hz: 659, at: 0.72 },
          { hz: 880, at: 0.9 },
          { hz: 659, at: 1.08 },
        ],
      },
      vermelho: {
        volume: 0.075,
        notes: [
          { hz: 988, at: 0 },
          { hz: 740, at: 0.17 },
          { hz: 988, at: 0.34 },
          { hz: 740, at: 0.51 },
          { hz: 988, at: 0.86 },
          { hz: 740, at: 1.03 },
          { hz: 988, at: 1.2 },
          { hz: 740, at: 1.37 },
        ],
      },
    };
    const pattern = patterns[type] || patterns.test;
    const startAt = focusAudioContext.currentTime;
    pattern.notes.forEach(function (note) {
      const oscillator = focusAudioContext.createOscillator();
      const volume = focusAudioContext.createGain();
      oscillator.type = "triangle";
      oscillator.frequency.value = note.hz;
      volume.gain.setValueAtTime(0.0001, startAt + note.at);
      volume.gain.linearRampToValueAtTime(
        pattern.volume,
        startAt + note.at + 0.025,
      );
      volume.gain.exponentialRampToValueAtTime(
        0.0001,
        startAt + note.at + 0.14,
      );
      oscillator.connect(volume);
      volume.connect(focusAudioContext.destination);
      activeAlarmOscillators.push(oscillator);
      oscillator.onended = function () {
        activeAlarmOscillators = activeAlarmOscillators.filter(
          function (active) {
            return active !== oscillator;
          },
        );
      };
      oscillator.start(startAt + note.at);
      oscillator.stop(startAt + note.at + 0.15);
    });
  } catch (e) {
    // O navegador pode bloquear áudio até uma interação do usuário.
  }
}

// ----------------------------------------------------------------------------
// 5. LOGO OFICIAL E HANDLERS DE IMAGEM
// ----------------------------------------------------------------------------
function renderLogoSVG(compact) {
  const logoSrc = !state.logoImgFailed ? DEFAULT_LOGO_SRC : null;
  const cls = compact
    ? "h-10 w-auto max-w-[180px] object-contain rounded-xl bg-black px-2 py-1 border border-purple-500/40 shadow-md"
    : "h-16 w-auto max-w-[290px] object-contain rounded-2xl bg-black px-3 py-1.5 border border-purple-500/40 shadow-lg";

  if (logoSrc) {
    return (
      '<span class="brand-logo inline-flex items-center group relative">' +
      '<img src="' +
      logoSrc +
      '" alt="Focus Monitoramento" onerror="window.handleLogoImgError()" class="' +
      cls +
      ' shrink-0">' +
      "</span>"
    );
  }

  const sizeClass = compact ? "h-10 px-3" : "h-14 px-4";
  return (
    '<span class="brand-logo ' +
    sizeClass +
    ' shrink-0 rounded-xl bg-[#050508] border border-purple-500/50 shadow-md inline-flex items-center gap-2.5">' +
    '<span class="w-4 h-4 rounded-full border-2 border-purple-500 flex items-center justify-center shrink-0">' +
    '<span class="w-1.5 h-1.5 rounded-full bg-purple-400"></span>' +
    "</span>" +
    '<span class="leading-none">' +
    '<span class="block text-white font-black italic tracking-wider text-sm">FOCUS</span>' +
    '<span class="block text-purple-300 font-bold text-[9px] tracking-[0.22em] mt-0.5">MONITORAMENTO</span>' +
    "</span>" +
    "</span>"
  );
}

window.handleLogoImgError = function () {
  state.logoImgFailed = true;
  render();
};

window.handleMapImgError = function () {
  state.mapImgFailed = true;
  render();
};

// ----------------------------------------------------------------------------
// 6. TELA DE LOGIN
// ----------------------------------------------------------------------------
function renderLoginScreen() {
  const globalKey = getGlobalAlertLevel();
  const globalLvl = ALERT_LEVELS[globalKey];
  const maxTemp = Math.max.apply(
    null,
    state.sensors.map(function (s) {
      return s.temp;
    }),
  );
  const preset = LOGIN_PRESETS[state.loginPresetIndex] || LOGIN_PRESETS[0];

  return `
        <div class="min-h-screen flex flex-col justify-between bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
          <!-- Barra superior da tela de login -->
          <header class="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 flex items-center justify-between">
            <div class="flex items-center gap-3">
              ${renderLogoSVG(true)}
            </div>
            <button id="btn-login-theme" type="button" class="px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 transition shadow-sm">
              ${state.theme === "dark" ? "☀️ Modo Claro" : "🌙 Modo Escuro"}
            </button>
          </header>

          <!-- Conteúdo Central -->
          <main class="w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 my-auto">
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">

              <!-- Painel Esquerdo: Apresentação Operacional e Status ao Vivo -->
              <section class="lg:col-span-6 rounded-3xl bg-gradient-to-br from-[#070913] via-[#0c1224] to-[#130d24] text-white p-6 sm:p-8 border border-purple-500/30 shadow-2xl flex flex-col justify-between">
                <div class="space-y-5">
                  <div>
                    ${renderLogoSVG(false)}
                    <p class="text-[11px] text-purple-300/80 mt-2">Central de prevenção e monitoramento</p>
                  </div>

                  <div class="space-y-2.5">
                    <span class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-purple-500/20 text-purple-200 border border-purple-400/30">
                      <span class="w-2 h-2 rounded-full ${globalLvl.dotClass}"></span>
                      Central de Incêndios • Conformidade NR-23
                    </span>
                    <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
                      Monitoramento Térmico, Mapa Aéreo e Brigada em Tempo Real
                    </h1>
                    <p class="text-sm text-slate-300 leading-relaxed">
                      Acompanhe os sensores da Área de Produção (Mineração) e das Áreas de Preservação Ambiental Norte e Sul com alertas no padrão Defesa Civil e ficha digital assinada.
                    </p>
                  </div>

                  <!-- Panorama Pré-Login -->
                  <div class="grid grid-cols-3 gap-3 pt-2">
                    <div class="p-3.5 rounded-2xl bg-white/5 border border-white/10">
                      <div class="text-[11px] text-slate-400">Status Global</div>
                      <div class="mt-1 inline-flex items-center gap-1.5 text-xs font-bold px-2 py-0.5 rounded-full ${globalLvl.badgeClass}">
                        ${globalLvl.short}
                      </div>
                    </div>
                    <div class="p-3.5 rounded-2xl bg-white/5 border border-white/10">
                      <div class="text-[11px] text-slate-400">Sensores Online</div>
                      <div class="mt-1 text-lg font-extrabold text-white">${state.sensors.length}/${state.sensors.length}</div>
                    </div>
                    <div class="p-3.5 rounded-2xl bg-white/5 border border-white/10">
                      <div class="text-[11px] text-slate-400">Pico Térmico</div>
                      <div class="mt-1 text-lg font-extrabold text-orange-400">${maxTemp.toFixed(1)} °C</div>
                    </div>
                  </div>
                </div>

                <div class="mt-6 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                  <span>Plantão 24h • Telemetria Redundante</span>
                  <span class="text-purple-300 font-semibold">Emergência Bombeiros: 193</span>
                </div>
              </section>

              <!-- Painel Direito: Formulário de Acesso -->
              <section class="lg:col-span-6 rounded-3xl bg-white dark:bg-slate-900 p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xl flex flex-col justify-center">
                <div class="mb-5">
                  <h2 class="text-xl sm:text-2xl font-extrabold">Acesso à Central Operacional</h2>
                  <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Selecione um perfil rápido de turno ou preencha suas credenciais abaixo.
                  </p>
                </div>

                <!-- Perfis Rápidos em 1 Clique -->
                <div class="mb-5">
                  <label class="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                    Perfis Rápidos de Plantão
                  </label>
                  <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    ${LOGIN_PRESETS.map(function (p, idx) {
                      const active = idx === state.loginPresetIndex;
                      return `
                        <button type="button" data-login-preset="${idx}" class="text-left p-2.5 rounded-2xl border transition ${active ? "border-purple-600 bg-purple-50 dark:bg-purple-950/40 dark:border-purple-500" : "border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"}">
                          <div class="text-xs font-bold truncate">${escapeHtml(p.name.split(" ")[0] + " " + (p.name.split(" ")[1] || ""))}</div>
                          <div class="text-[11px] text-slate-500 dark:text-slate-400 truncate">${escapeHtml(p.role.split("•")[0].trim())}</div>
                        </button>
                      `;
                    }).join("")}
                  </div>
                </div>

                <!-- Formulário de Login -->
                <form id="login-form" class="space-y-4">
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label for="login-name" class="block text-xs font-semibold mb-1">Nome do Operador / Brigadista</label>
                      <input id="login-name" type="text" required value="${escapeHtml(preset.name)}" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500">
                    </div>
                    <div>
                      <label for="login-badge" class="block text-xs font-semibold mb-1">Matrícula / Registro</label>
                      <input id="login-badge" type="text" required value="${escapeHtml(preset.badge)}" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500">
                    </div>
                  </div>

                  <div>
                    <label for="login-email" class="block text-xs font-semibold mb-1">E-mail Corporativo</label>
                    <input id="login-email" type="email" required value="${escapeHtml(preset.email)}" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500">
                  </div>

                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label for="login-role" class="block text-xs font-semibold mb-1">Função Operacional</label>
                      <input id="login-role" type="text" required value="${escapeHtml(preset.role)}" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500">
                    </div>
                    <div>
                      <label for="login-shift" class="block text-xs font-semibold mb-1">Turno de Serviço</label>
                      <select id="login-shift" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500">
                        <option value="Turno A • 06:00 às 14:00">Turno A • 06:00 às 14:00</option>
                        <option value="Turno B • 14:00 às 22:00">Turno B • 14:00 às 22:00</option>
                        <option value="Turno C • 22:00 às 06:00">Turno C • 22:00 às 06:00</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label for="login-password" class="block text-xs font-semibold mb-1">Senha de Acesso</label>
                    <div class="relative">
                      <input id="login-password" type="${state.showLoginPassword ? "text" : "password"}" required value="Focus@2026" class="w-full px-3.5 py-2.5 pr-20 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500">
                      <button id="btn-toggle-pass" type="button" class="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-purple-600 dark:text-purple-400 px-2 py-1 rounded-lg hover:bg-purple-50 dark:hover:bg-purple-950/50">
                        ${state.showLoginPassword ? "Ocultar" : "Mostrar"}
                      </button>
                    </div>
                  </div>

                  <button type="submit" class="w-full py-3 px-4 rounded-xl bg-purple-700 hover:bg-purple-600 text-white font-semibold text-sm transition">
                    Entrar na Central de Monitoramento →
                  </button>
                </form>
              </section>
            </div>
          </main>

          <footer class="text-center text-xs text-slate-500 dark:text-slate-400 pb-5 px-4">
            Focus Monitoramento • Sistema Integrado de Prevenção e Combate a Incêndios (NR-23)
          </footer>
        </div>
      `;
}

// ----------------------------------------------------------------------------
// 7. PAINEL GERAL (DASHBOARD)
// ----------------------------------------------------------------------------
function renderDashboard() {
  const globalKey = getGlobalAlertLevel();
  const globalLvl = ALERT_LEVELS[globalKey];
  const maxSensor = state.sensors.reduce(function (acc, s) {
    return s.temp > acc.temp ? s : acc;
  }, state.sensors[0]);
  const openOccurrences = state.occurrences.filter(function (o) {
    return o.status !== "Encerrada";
  }).length;
  const top4Sensors = state.sensors
    .slice()
    .sort(function (a, b) {
      return b.temp - a.temp;
    })
    .slice(0, 4);

  const lineColors = ["#f97316", "#f59e0b", "#8b5cf6", "#10b981"];

  return `
        <div class="space-y-5">
          <!-- Banner de Protocolo Atual -->
          <div class="rounded-3xl p-5 border ${globalLvl.softClass} flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
            <div class="flex items-start gap-3.5">
              <span class="w-4 h-4 rounded-full mt-1 shrink-0 ${globalLvl.dotClass}"></span>
              <div>
                <div class="flex flex-wrap items-center gap-2">
                  <span class="text-xs font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${globalLvl.badgeClass}">
                    ${globalLvl.label}
                  </span>
                  <span class="text-xs font-semibold opacity-80">Protocolo Vigente da Central</span>
                </div>
                <p class="text-sm font-medium mt-1.5 leading-relaxed">${escapeHtml(globalLvl.protocol)}</p>
              </div>
            </div>
            <div class="shrink-0">
              <button type="button" data-open-critical-sensor class="px-4 py-2.5 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-sm font-semibold hover:opacity-90 transition">
                Localizar sensor ${escapeHtml(maxSensor.id)} no mapa
              </button>
            </div>
          </div>

          <!-- Cards de KPIs -->
          <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div class="rounded-3xl bg-white dark:bg-slate-900 p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div class="text-xs font-semibold text-slate-500 dark:text-slate-400">Nível Geral Defesa Civil</div>
              <div class="mt-2 flex items-center justify-between">
                <span class="text-xl font-extrabold">${globalLvl.short}</span>
                <span class="px-2.5 py-1 rounded-full text-xs font-bold ${globalLvl.badgeClass}">${globalKey.toUpperCase()}</span>
              </div>
              <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-2">Atualização contínua em tempo real</div>
            </div>

            <div class="rounded-3xl bg-white dark:bg-slate-900 p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div class="text-xs font-semibold text-slate-500 dark:text-slate-400">Pico Térmico Atual</div>
              <div class="mt-2 flex items-baseline justify-between">
                <span class="text-2xl font-extrabold text-orange-600 dark:text-orange-400">${maxSensor.temp.toFixed(1)} °C</span>
                <span class="text-xs font-bold px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800">${escapeHtml(maxSensor.id)}</span>
              </div>
              <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-2 truncate">${escapeHtml(maxSensor.sector)}</div>
            </div>

            <div class="rounded-3xl bg-white dark:bg-slate-900 p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div class="text-xs font-semibold text-slate-500 dark:text-slate-400">Sensores & Torres Ativas</div>
              <div class="mt-2 flex items-baseline justify-between">
                <span class="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">${state.sensors.length} / ${state.sensors.length}</span>
                <span class="text-xs font-semibold text-emerald-600 dark:text-emerald-400">100% Online</span>
              </div>
              <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-2">4 macroáreas monitoradas (108,1 ha)</div>
            </div>

            <div class="rounded-3xl bg-white dark:bg-slate-900 p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div class="text-xs font-semibold text-slate-500 dark:text-slate-400">Ocorrências em Acompanhamento</div>
              <div class="mt-2 flex items-baseline justify-between">
                <span class="text-2xl font-extrabold">${openOccurrences}</span>
                <span class="text-xs font-semibold text-slate-500">${state.occurrences.length} no histórico</span>
              </div>
              <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-2">21 brigadistas distribuídos no turno</div>
            </div>
          </div>

          <!-- Gráfico Comparativo Multi-Sensor -->
          <div class="rounded-3xl bg-white dark:bg-slate-900 p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-sm">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h2 class="text-base font-extrabold">Curva Térmica Comparativa (Top 4 Sensores)</h2>
                <p class="text-xs text-slate-500 dark:text-slate-400">Últimas 7 leituras frente às faixas de Atenção (35 °C) e Alerta (48 °C)</p>
              </div>
              <div class="flex flex-wrap gap-3">
                ${top4Sensors
                  .map(function (s, idx) {
                    return (
                      '<span class="inline-flex items-center gap-1.5 text-xs font-semibold">' +
                      '<span class="chart-key chart-key-' +
                      idx +
                      ' w-2.5 h-2.5 rounded-full"></span>' +
                      escapeHtml(s.id) +
                      " (" +
                      s.temp.toFixed(1) +
                      "°C)" +
                      "</span>"
                    );
                  })
                  .join("")}
              </div>
            </div>

            <div class="w-full overflow-x-auto">
              <svg viewBox="0 0 760 220" class="w-full h-52 min-w-[520px]">
                <!-- Linhas de Referência -->
                <line x1="45" y1="35" x2="740" y2="35" stroke="#e11d48" stroke-dasharray="4 4" stroke-width="1" opacity="0.6" />
                <text x="48" y="30" fill="#e11d48" font-size="10" font-weight="bold">Emergência 65 °C</text>

                <line x1="45" y1="85" x2="740" y2="85" stroke="#f97316" stroke-dasharray="4 4" stroke-width="1" opacity="0.6" />
                <text x="48" y="80" fill="#f97316" font-size="10" font-weight="bold">Alerta 48 °C</text>

                <line x1="45" y1="130" x2="740" y2="130" stroke="#f59e0b" stroke-dasharray="4 4" stroke-width="1" opacity="0.6" />
                <text x="48" y="125" fill="#f59e0b" font-size="10" font-weight="bold">Atenção 35 °C</text>

                <line x1="45" y1="190" x2="740" y2="190" stroke="#64748b" stroke-width="1" opacity="0.4" />

                ${top4Sensors
                  .map(function (sensor, idx) {
                    const pts = sensor.history
                      .map(function (val, i) {
                        const x = 60 + i * 110;
                        const clamped = Math.max(20, Math.min(75, val));
                        const y = 190 - ((clamped - 20) / 55) * 165;
                        return x + "," + y.toFixed(1);
                      })
                      .join(" ");
                    const lastVal = sensor.history[sensor.history.length - 1];
                    const lastX = 60 + (sensor.history.length - 1) * 110;
                    const lastY =
                      190 -
                      ((Math.max(20, Math.min(75, lastVal)) - 20) / 55) * 165;
                    return (
                      '<polyline fill="none" stroke="' +
                      lineColors[idx] +
                      '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="' +
                      pts +
                      '" />' +
                      '<circle cx="' +
                      lastX +
                      '" cy="' +
                      lastY.toFixed(1) +
                      '" r="4.5" fill="' +
                      lineColors[idx] +
                      '" />'
                    );
                  })
                  .join("")}
              </svg>
            </div>
          </div>

          <!-- Grade de Sensores ao Vivo -->
          <div>
            <div class="flex items-center justify-between mb-3">
              <h2 class="text-base font-extrabold">Telemetria dos Sensores em Campo</h2>
              <span class="text-xs text-slate-500 dark:text-slate-400">Simule picos térmicos para testar protocolos</span>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
              ${state.sensors
                .map(function (sensor) {
                  const lvl = ALERT_LEVELS[sensor.level] || ALERT_LEVELS.verde;
                  const unit = state.units.find(function (u) {
                    return u.id === sensor.unitId;
                  });
                  return `
                  <div class="rounded-3xl bg-white dark:bg-slate-900 p-4 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between gap-3">
                    <div>
                      <div class="flex items-center justify-between gap-2">
                        <span class="text-xs font-extrabold px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800">${escapeHtml(sensor.id)}</span>
                        <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full ${lvl.badgeClass}">${lvl.short}</span>
                      </div>
                      <h3 class="text-sm font-bold mt-2.5 leading-snug">${escapeHtml(sensor.sector)}</h3>
                      <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">${escapeHtml(unit ? unit.shortName : sensor.unitId)} • ${escapeHtml(sensor.fireClass)}</p>

                      <div class="grid grid-cols-3 gap-2 mt-3 p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 text-center">
                        <div>
                          <div class="text-[10px] text-slate-500">Temp.</div>
                          <div class="text-sm font-extrabold">${sensor.temp.toFixed(1)}°C</div>
                        </div>
                        <div>
                          <div class="text-[10px] text-slate-500">Fumaça</div>
                          <div class="text-sm font-extrabold">${sensor.smoke}%</div>
                        </div>
                        <div>
                          <div class="text-[10px] text-slate-500">Umidade</div>
                          <div class="text-sm font-extrabold">${sensor.humidity}%</div>
                        </div>
                      </div>
                    </div>

                    <div class="grid grid-cols-2 gap-1.5 pt-1">
                      <button type="button" data-sensor-spike="${escapeHtml(sensor.id)}" class="px-2.5 py-2 rounded-xl text-[11px] font-bold bg-orange-50 text-orange-700 hover:bg-orange-100 dark:bg-orange-950/50 dark:text-orange-300 transition">
                        Simular Pico
                      </button>
                      <button type="button" data-sensor-reset="${escapeHtml(sensor.id)}" class="px-2.5 py-2 rounded-xl text-[11px] font-bold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:text-emerald-300 transition">
                        Normalizar
                      </button>
                      <button type="button" data-sensor-map="${escapeHtml(sensor.id)}" class="col-span-2 px-2.5 py-2 rounded-xl text-[11px] font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 transition">
                        Localizar no mapa
                      </button>
                    </div>
                  </div>
                `;
                })
                .join("")}
            </div>
          </div>
        </div>
      `;
}

// ----------------------------------------------------------------------------
// 8. MAPA TÁTICO INTERATIVO COM A IMAGEM AÉREA REAL
// ----------------------------------------------------------------------------
function renderMap() {
  const mapSrc = !state.mapImgFailed ? DEFAULT_MAP_SRC : null;
  const selectedSensor =
    state.sensors.find(function (s) {
      return s.id === state.selectedSensorId;
    }) || state.sensors[0];
  const selectedUnit = state.units.find(function (u) {
    return u.id === selectedSensor.unitId;
  });
  const selectedLvl = ALERT_LEVELS[selectedSensor.level] || ALERT_LEVELS.verde;

  const visibleSensors = state.sensors.filter(function (s) {
    if (state.selectedZoneFilter === "todos") return true;
    const u = state.units.find(function (unit) {
      return unit.id === s.unitId;
    });
    return u && u.zoneKey === state.selectedZoneFilter;
  });

  const hydrants = [
    { id: "Bacia Norte", x: 205, y: 88 },
    { id: "Bacia Sul 01", x: 300, y: 295 },
    { id: "Bacia Sul 02", x: 405, y: 308 },
    { id: "Hidrante Usina", x: 455, y: 175 },
    { id: "Aceiro Norte", x: 640, y: 155 },
    { id: "Aceiro Sul", x: 560, y: 390 },
  ];

  return `
        <div class="space-y-5">
          <!-- Barra de Controles do Mapa -->
          <div class="rounded-3xl bg-white dark:bg-slate-900 p-4 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-3">
            <!-- Filtros por Macroárea -->
            <div class="flex flex-wrap items-center gap-1.5">
              <button type="button" data-zone-filter="todos" class="px-3 py-1.5 rounded-xl text-xs font-bold transition ${state.selectedZoneFilter === "todos" ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900" : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"}">
                Todas as Áreas (${state.sensors.length})
              </button>
              <button type="button" data-zone-filter="producao" class="px-3 py-1.5 rounded-xl text-xs font-bold transition ${state.selectedZoneFilter === "producao" ? "bg-orange-600 text-white" : "bg-orange-50 text-orange-800 dark:bg-orange-950/40 dark:text-orange-200"}">
                Área de Produção
              </button>
              <button type="button" data-zone-filter="preservacao_norte" class="px-3 py-1.5 rounded-xl text-xs font-bold transition ${state.selectedZoneFilter === "preservacao_norte" ? "bg-emerald-600 text-white" : "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"}">
                Preservação Norte
              </button>
              <button type="button" data-zone-filter="preservacao_sul" class="px-3 py-1.5 rounded-xl text-xs font-bold transition ${state.selectedZoneFilter === "preservacao_sul" ? "bg-lime-600 text-white" : "bg-lime-50 text-lime-800 dark:bg-lime-950/40 dark:text-lime-200"}">
                Preservação Sul
              </button>
            </div>

            <!-- Camadas e zoom do mapa oficial -->
            <div class="flex flex-wrap items-center gap-2">
              <button type="button" data-toggle-layer="heat" class="px-2.5 py-1.5 rounded-xl text-xs font-semibold border ${state.mapLayers.heat ? "border-orange-500 bg-orange-50 text-orange-700 dark:bg-orange-950/50 dark:text-orange-300" : "border-slate-300 dark:border-slate-700"}">
                Calor
              </button>
              <button type="button" data-toggle-layer="routes" class="px-2.5 py-1.5 rounded-xl text-xs font-semibold border ${state.mapLayers.routes ? "border-cyan-500 bg-cyan-50 text-cyan-700 dark:bg-cyan-950/50 dark:text-cyan-300" : "border-slate-300 dark:border-slate-700"}">
                Rotas
              </button>
              <button type="button" data-toggle-layer="hydrants" class="px-2.5 py-1.5 rounded-xl text-xs font-semibold border ${state.mapLayers.hydrants ? "border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300" : "border-slate-300 dark:border-slate-700"}">
                Hidrantes/Bacias
              </button>

              <div class="inline-flex items-center rounded-xl border border-slate-300 dark:border-slate-700 overflow-hidden">
                <button type="button" id="btn-zoom-out" class="px-2.5 py-1.5 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800">−</button>
                <span class="px-2 text-xs font-bold">${Math.round(state.mapZoom * 100)}%</span>
                <button type="button" id="btn-zoom-in" class="px-2.5 py-1.5 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800">+</button>
              </div>

              <span class="map-source-tag inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold">
                <svg viewBox="0 0 24 24" aria-hidden="true" class="h-4 w-4"><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15m6-12v15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>
                Mapa oficial
              </span>
            </div>
          </div>

          <!-- Grid: Mapa Interativo + Painel do Sensor Selecionado -->
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <!-- Viewport da Imagem Aérea Real + Camada Tática Transparente -->
            <div class="lg:col-span-8 rounded-3xl bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
              <div class="map-viewport relative w-full aspect-[16/9] overflow-auto bg-slate-950">
                <div class="map-zoom relative w-full h-full origin-top-left" data-map-zoom="${state.mapZoom}">
                  ${
                    mapSrc
                      ? `
                    <img
                      src="${mapSrc}"
                      alt="Mapa Aéreo Oficial – Área de Produção e Preservação Ambiental"
                      onerror="window.handleMapImgError()"
                      class="w-full h-full object-cover block select-none"
                    >
                  `
                      : `
                    <div class="w-full h-full flex flex-col items-center justify-end text-center p-4 sm:p-6 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:20px_20px] bg-slate-950 text-slate-200">
                      <div class="relative z-20 max-w-lg w-full bg-slate-900/95 backdrop-blur-md border border-purple-500/40 rounded-2xl p-3.5 sm:p-4 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-3 text-left">
                        <div class="space-y-0.5">
                          <div class="text-xs font-extrabold text-white">Mapa oficial indisponível</div>
                          <p class="text-[11px] text-slate-300 leading-snug">
                            Confira se o arquivo <b>${escapeHtml(DEFAULT_MAP_SRC)}</b> está na pasta do projeto.
                          </p>
                        </div>
                      </div>
                    </div>
                  `
                  }

                  <!-- Sobreposição SVG Transparente (Sensores, Calor, Rotas e Hidrantes sobre a foto real) -->
                  <svg viewBox="0 0 960 540" class="absolute inset-0 w-full h-full">
                    <!-- Áreas Clicáveis Transparentes para Filtro Rápido -->
                    <polygon points="10,145 110,55 375,85 505,175 495,285 385,335 120,285" fill="transparent" class="cursor-pointer" data-zone-filter="producao">
                      <title>Área de Produção (Mineração)</title>
                    </polygon>
                    <polygon points="390,90 560,15 785,120 825,295 595,265 505,285" fill="transparent" class="cursor-pointer" data-zone-filter="preservacao_norte">
                      <title>Área de Preservação Ambiental Norte</title>
                    </polygon>
                    <polygon points="175,300 405,335 595,270 830,310 925,415 570,505 235,445" fill="transparent" class="cursor-pointer" data-zone-filter="preservacao_sul">
                      <title>Área de Preservação Ambiental Sul</title>
                    </polygon>

                    <!-- Camada de Rotas de Fuga / Acesso Viaturas 4x4 -->
                    ${
                      state.mapLayers.routes
                        ? `
                      <g fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-dasharray="7 5" opacity="0.9">
                        <path d="M 135 205 L 350 155 L 435 215 L 472 270" />
                        <path d="M 435 215 L 565 88 L 765 205" />
                        <path d="M 472 270 L 365 410 L 800 430" />
                      </g>
                    `
                        : ""
                    }

                    <!-- Camada de Bacias e Hidrantes -->
                    ${
                      state.mapLayers.hydrants
                        ? hydrants
                            .map(function (h) {
                              return (
                                '<g transform="translate(' +
                                h.x +
                                "," +
                                h.y +
                                ')">' +
                                '<circle r="9" fill="#0284c7" stroke="#ffffff" stroke-width="2" />' +
                                '<text y="3.5" text-anchor="middle" fill="#ffffff" font-size="9" font-weight="bold">H</text>' +
                                "<title>" +
                                escapeHtml(h.id) +
                                "</title>" +
                                "</g>"
                              );
                            })
                            .join("")
                        : ""
                    }

                    <!-- Camada de Halos de Calor -->
                    ${
                      state.mapLayers.heat
                        ? visibleSensors
                            .map(function (s) {
                              const lvl =
                                ALERT_LEVELS[s.level] || ALERT_LEVELS.verde;
                              const radius =
                                s.level === "vermelho"
                                  ? 52
                                  : s.level === "laranja"
                                    ? 42
                                    : s.level === "amarelo"
                                      ? 32
                                      : 22;
                              return (
                                '<circle cx="' +
                                s.pos.x +
                                '" cy="' +
                                s.pos.y +
                                '" r="' +
                                radius +
                                '" fill="' +
                                lvl.hex +
                                '" opacity="0.28" />'
                              );
                            })
                            .join("")
                        : ""
                    }

                    <!-- Pinos Interativos dos Sensores -->
                    ${visibleSensors
                      .map(function (s) {
                        const lvl = ALERT_LEVELS[s.level] || ALERT_LEVELS.verde;
                        const isSelected = s.id === state.selectedSensorId;
                        return (
                          '<g transform="translate(' +
                          s.pos.x +
                          "," +
                          s.pos.y +
                          ')" class="cursor-pointer" data-select-sensor="' +
                          escapeHtml(s.id) +
                          '">' +
                          (isSelected
                            ? '<circle r="22" fill="none" stroke="#ffffff" stroke-width="3" />'
                            : "") +
                          '<circle r="15" fill="' +
                          lvl.hex +
                          '" stroke="#0f172a" stroke-width="2.5" />' +
                          '<text y="4" text-anchor="middle" fill="#ffffff" font-size="9" font-weight="800">' +
                          escapeHtml(s.id.replace("S-", "")) +
                          "</text>" +
                          '<rect x="-28" y="18" width="56" height="16" rx="6" fill="#0f172a" fill-opacity="0.88" />' +
                          '<text y="29" text-anchor="middle" fill="#ffffff" font-size="9" font-weight="700">' +
                          s.temp.toFixed(1) +
                          "°C</text>" +
                          "</g>"
                        );
                      })
                      .join("")}
                  </svg>
                </div>
              </div>
            </div>

            <!-- Painel Lateral de Inspeção do Sensor Selecionado -->
            <div class="lg:col-span-4 rounded-3xl bg-white dark:bg-slate-900 p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div class="flex items-center justify-between">
                <span class="text-xs font-extrabold uppercase tracking-wider text-purple-600 dark:text-purple-400">Sensor Selecionado</span>
                <span class="text-xs font-bold px-2.5 py-0.5 rounded-full ${selectedLvl.badgeClass}">${selectedLvl.label}</span>
              </div>

              <div>
                <div class="text-lg font-extrabold">${escapeHtml(selectedSensor.id)} • ${escapeHtml(selectedSensor.sector)}</div>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">${escapeHtml(selectedUnit ? selectedUnit.name : "")}</p>
              </div>

              <div class="grid grid-cols-2 gap-2.5">
                <div class="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70">
                  <div class="text-[11px] text-slate-500">Temperatura</div>
                  <div class="text-xl font-extrabold mt-0.5">${selectedSensor.temp.toFixed(1)} °C</div>
                </div>
                <div class="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70">
                  <div class="text-[11px] text-slate-500">Fumaça / Partículas</div>
                  <div class="text-xl font-extrabold mt-0.5">${selectedSensor.smoke}%</div>
                </div>
                <div class="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70">
                  <div class="text-[11px] text-slate-500">Umidade Relativa</div>
                  <div class="text-base font-bold mt-0.5">${selectedSensor.humidity}%</div>
                </div>
                <div class="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70">
                  <div class="text-[11px] text-slate-500">Bateria / Risco</div>
                  <div class="text-base font-bold mt-0.5">${selectedSensor.battery}% • ${escapeHtml(selectedSensor.fireClass)}</div>
                </div>
              </div>

              <div class="p-3 rounded-2xl border ${selectedLvl.softClass} text-xs leading-relaxed">
                <strong>Ação Recomendada:</strong> ${escapeHtml(selectedLvl.protocol)}
              </div>

              <div class="grid grid-cols-2 gap-2 pt-1">
                <button type="button" data-sensor-spike="${escapeHtml(selectedSensor.id)}" class="py-2.5 px-3 rounded-xl text-xs font-bold bg-orange-600 hover:bg-orange-500 text-white transition">
                  Simular Elevação
                </button>
                <button type="button" data-sensor-reset="${escapeHtml(selectedSensor.id)}" class="py-2.5 px-3 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition">
                  Normalizar Ponto
                </button>
                <button type="button" data-sensor-ficha="${escapeHtml(selectedSensor.id)}" class="col-span-2 py-2.5 px-3 rounded-xl text-xs font-bold bg-slate-900 text-white dark:bg-white dark:text-slate-900 hover:opacity-90 transition">
                  Registrar Ficha de Ocorrência neste Sensor →
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
}

// ----------------------------------------------------------------------------
// 9. FICHA DIGITAL DE OCORRÊNCIA COM ASSINATURA MANUSCRITA
// ----------------------------------------------------------------------------
function renderFicha() {
  const draft = state.fichaDraft;
  const fireInfo = FIRE_CLASSES[draft.fireClass] || FIRE_CLASSES["Classe A"];

  return `
        <div class="max-w-4xl mx-auto">
          <form id="ficha-form" class="rounded-3xl bg-white dark:bg-slate-900 p-5 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <div class="border-b border-slate-200 dark:border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div class="text-sm font-semibold">Dados do atendimento</div>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Preencha os dados operacionais, anexe evidências e colete a assinatura digital do responsável.</p>
              </div>
              <span class="text-xs font-bold px-3 py-1 rounded-full bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-200 self-start">
                Protocolo Automático
              </span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold mb-1">Unidade / Macroárea</label>
                <select id="ficha-unit" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm">
                  ${state.units
                    .map(function (u) {
                      return (
                        '<option value="' +
                        escapeHtml(u.id) +
                        '" ' +
                        (u.id === draft.unitId ? "selected" : "") +
                        ">" +
                        escapeHtml(u.name) +
                        "</option>"
                      );
                    })
                    .join("")}
                </select>
              </div>

              <div>
                <label class="block text-xs font-bold mb-1">Sensor / Ponto de Referência</label>
                <select id="ficha-sensor" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm">
                  ${state.sensors
                    .map(function (s) {
                      return (
                        '<option value="' +
                        escapeHtml(s.id) +
                        '" ' +
                        (s.id === draft.sensorId ? "selected" : "") +
                        ">" +
                        escapeHtml(s.id + " – " + s.sector) +
                        "</option>"
                      );
                    })
                    .join("")}
                </select>
              </div>

              <div>
                <label class="block text-xs font-bold mb-1">Nível de Severidade (Defesa Civil)</label>
                <select id="ficha-level" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm">
                  ${Object.keys(ALERT_LEVELS)
                    .map(function (k) {
                      return (
                        '<option value="' +
                        k +
                        '" ' +
                        (k === draft.level ? "selected" : "") +
                        ">" +
                        escapeHtml(ALERT_LEVELS[k].label) +
                        "</option>"
                      );
                    })
                    .join("")}
                </select>
              </div>

              <div>
                <label class="block text-xs font-bold mb-1">Classe do Incêndio / Natureza (NR-23)</label>
                <select id="ficha-fireclass" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm">
                  ${Object.keys(FIRE_CLASSES)
                    .map(function (fc) {
                      return (
                        '<option value="' +
                        escapeHtml(fc) +
                        '" ' +
                        (fc === draft.fireClass ? "selected" : "") +
                        ">" +
                        escapeHtml(FIRE_CLASSES[fc].label) +
                        "</option>"
                      );
                    })
                    .join("")}
                </select>
              </div>
            </div>

            <!-- Orientação Automática por Classe de Fogo -->
            <div class="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs space-y-1">
              <div class="font-extrabold text-amber-900 dark:text-amber-200">Agente Extintor Recomendado: ${escapeHtml(fireInfo.recommended)}</div>
              <div class="text-amber-800 dark:text-amber-300"><strong>Atenção Tática:</strong> ${escapeHtml(fireInfo.warning)}</div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label class="block text-xs font-bold mb-1">Tipo de Ocorrência</label>
                <input id="ficha-category" type="text" required value="${escapeHtml(draft.category)}" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm">
              </div>
              <div>
                <label class="block text-xs font-bold mb-1">Brigadista / Responsável</label>
                <input id="ficha-brigadista" type="text" required value="${escapeHtml(draft.brigadista)}" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm">
              </div>
              <div>
                <label class="block text-xs font-bold mb-1">Tempo de Resposta</label>
                <input id="ficha-response" type="text" required value="${escapeHtml(draft.responseTime)}" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm">
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold mb-1">Recursos & Equipamentos Empregados</label>
              <input id="ficha-resources" type="text" value="${escapeHtml(draft.resources)}" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm">
            </div>

            <div>
              <label class="block text-xs font-bold mb-1">Relato Técnico da Ocorrência</label>
              <textarea id="ficha-description" rows="3" required placeholder="Descreva as leituras térmicas, ações de combate ou isolamento executadas e condições da área..." class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm">${escapeHtml(draft.description)}</textarea>
            </div>

            <!-- Anexos Fotográficos -->
            <div>
              <label class="block text-xs font-bold mb-1.5">Evidências Fotográficas / Termográficas (Opcional)</label>
              <div class="flex flex-wrap items-center gap-3">
                <label class="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold cursor-pointer transition">
                  📎 Anexar Imagem
                  <input id="ficha-files" type="file" accept="image/*" multiple class="hidden">
                </label>
                <span class="text-xs text-slate-500">${draft.attachments.length} arquivo(s) anexado(s)</span>
              </div>
              ${
                draft.attachments.length > 0
                  ? `
                <div class="flex flex-wrap gap-2 mt-3">
                  ${draft.attachments
                    .map(function (att) {
                      return (
                        '<div class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-medium">' +
                        escapeHtml(att.name) +
                        "</div>"
                      );
                    })
                    .join("")}
                </div>
              `
                  : ""
              }
            </div>

            <!-- Assinatura Digital em Canvas -->
            <div>
              <div class="flex items-center justify-between mb-1.5">
                <label class="text-xs font-bold">Assinatura Digital do Responsável (Toque ou Mouse)</label>
                <button type="button" id="btn-clear-signature" class="text-xs font-semibold text-rose-600 hover:underline">Limpar Assinatura</button>
              </div>
              <div class="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-white overflow-hidden">
                <canvas id="signature-canvas" class="w-full h-36 block cursor-crosshair"></canvas>
              </div>
            </div>

            <div class="flex flex-wrap justify-end gap-3 pt-2">
              <button type="button" data-nav="historico" class="px-5 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 text-xs font-bold">
                Cancelar
              </button>
              <button type="submit" class="px-6 py-2.5 rounded-2xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-extrabold shadow-lg shadow-orange-600/20 transition">
                Salvar e Emitir Ficha Oficial
              </button>
            </div>
          </form>
        </div>
      `;
}

// ----------------------------------------------------------------------------
// 10. HISTÓRICO DE OCORRÊNCIAS
// ----------------------------------------------------------------------------
function renderHistorico() {
  const f = state.historyFilter;
  const filtered = state.occurrences.filter(function (occ) {
    if (f.level !== "todos" && occ.level !== f.level) return false;
    if (f.status !== "todos" && occ.status !== f.status) return false;
    if (f.search.trim() !== "") {
      const q = f.search.toLowerCase();
      const hay = (
        occ.id +
        " " +
        occ.sector +
        " " +
        occ.unitName +
        " " +
        occ.brigadista +
        " " +
        occ.description
      ).toLowerCase();
      if (hay.indexOf(q) === -1) return false;
    }
    return true;
  });

  return `
        <div class="space-y-5">
          <!-- Filtros -->
          <div class="rounded-3xl bg-white dark:bg-slate-900 p-4 border border-slate-200 dark:border-slate-800 shadow-sm grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input id="hist-search" type="search" value="${escapeHtml(f.search)}" placeholder="Buscar protocolo, setor ou brigadista..." class="sm:col-span-2 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs">
            <select id="hist-level" class="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold">
              <option value="todos" ${f.level === "todos" ? "selected" : ""}>Todos os Níveis</option>
              <option value="verde" ${f.level === "verde" ? "selected" : ""}>Verde • Normal</option>
              <option value="amarelo" ${f.level === "amarelo" ? "selected" : ""}>Amarelo • Atenção</option>
              <option value="laranja" ${f.level === "laranja" ? "selected" : ""}>Laranja • Alerta</option>
              <option value="vermelho" ${f.level === "vermelho" ? "selected" : ""}>Vermelho • Emergência</option>
            </select>
            <select id="hist-status" class="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold">
              <option value="todos" ${f.status === "todos" ? "selected" : ""}>Todos os Status</option>
              <option value="Em Atendimento" ${f.status === "Em Atendimento" ? "selected" : ""}>Em Atendimento</option>
              <option value="Controlada" ${f.status === "Controlada" ? "selected" : ""}>Controlada</option>
              <option value="Encerrada" ${f.status === "Encerrada" ? "selected" : ""}>Encerrada</option>
            </select>
          </div>

          <!-- Lista de Ocorrências -->
          <div class="space-y-3">
            ${
              filtered.length === 0
                ? `
              <div class="rounded-3xl bg-white dark:bg-slate-900 p-8 text-center border border-slate-200 dark:border-slate-800 text-sm text-slate-500">
                Nenhuma ocorrência encontrada com os filtros selecionados.
              </div>
            `
                : filtered
                    .map(function (occ) {
                      const lvl = ALERT_LEVELS[occ.level] || ALERT_LEVELS.verde;
                      return `
                <div class="rounded-3xl bg-white dark:bg-slate-900 p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div class="space-y-1.5">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="text-xs font-extrabold px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800">${escapeHtml(occ.id)}</span>
                      <span class="text-xs font-bold px-2.5 py-0.5 rounded-full ${lvl.badgeClass}">${lvl.label}</span>
                      <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-200">${escapeHtml(occ.fireClass)}</span>
                      <span class="text-xs text-slate-500">${escapeHtml(occ.date)}</span>
                    </div>
                    <h3 class="text-base font-extrabold">${escapeHtml(occ.sector)}</h3>
                    <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">${escapeHtml(occ.description)}</p>
                    <div class="text-[11px] text-slate-500 pt-1">
                      <strong>Brigadista:</strong> ${escapeHtml(occ.brigadista)} • <strong>Resposta:</strong> ${escapeHtml(occ.responseTime)} • <strong>Status:</strong> ${escapeHtml(occ.status)}
                    </div>
                  </div>

                  <div class="flex flex-wrap items-center gap-2 shrink-0">
                    ${
                      occ.status !== "Encerrada"
                        ? `
                      <button type="button" data-advance-occ="${escapeHtml(occ.id)}" class="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:text-emerald-300 transition">
                        Avançar Status
                      </button>
                    `
                        : ""
                    }
                    <button type="button" data-view-occ="${escapeHtml(occ.id)}" class="px-4 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white dark:bg-white dark:text-slate-900 hover:opacity-90 transition">
                      Ver / Imprimir Ficha
                    </button>
                  </div>
                </div>
              `;
                    })
                    .join("")
            }
          </div>
        </div>
      `;
}

// ----------------------------------------------------------------------------
// 11. RELATÓRIOS & CONFORMIDADE NR-23
// ----------------------------------------------------------------------------
function renderRelatorios() {
  const checkedCount = state.checklist.filter(function (c) {
    return c.checked;
  }).length;
  const readinessPct = Math.round(
    (checkedCount / state.checklist.length) * 100,
  );

  return `
        <div class="space-y-6">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <!-- Prontidão NR-23 -->
            <div class="lg:col-span-5 rounded-3xl bg-white dark:bg-slate-900 p-6 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
              <div>
                <span class="text-xs font-extrabold uppercase tracking-wider text-purple-600 dark:text-purple-400">Conformidade NR-23</span>
                <h2 class="text-xl font-extrabold mt-1">Índice de Prontidão Operacional</h2>
                <div class="mt-4 flex items-baseline gap-3">
                  <span class="text-4xl font-extrabold text-emerald-600 dark:text-emerald-400">${readinessPct}%</span>
                  <span class="text-xs text-slate-500">${checkedCount} de ${state.checklist.length} itens verificados no turno</span>
                </div>
                <div class="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 mt-3 overflow-hidden">
                  <div class="progress-fill h-full bg-emerald-500" data-progress="${readinessPct}"></div>
                </div>
              </div>

              <div class="flex flex-wrap gap-2 mt-6">
                <button type="button" id="btn-export-csv" class="px-4 py-2.5 rounded-2xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-xs font-bold hover:opacity-90 transition">
                  Exportar CSV Ocorrências
                </button>
                <button type="button" id="btn-print-report" class="px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition">
                  Imprimir Relatório
                </button>
              </div>
            </div>

            <!-- Checklist Interativo do Turno -->
            <div class="lg:col-span-7 rounded-3xl bg-white dark:bg-slate-900 p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
              <h3 class="text-base font-extrabold">Checklist Preventivo de Turno</h3>
              ${state.checklist
                .map(function (item) {
                  return `
                  <label class="flex items-start gap-3 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition">
                    <input type="checkbox" data-toggle-chk="${escapeHtml(item.id)}" ${item.checked ? "checked" : ""} class="mt-1 w-4 h-4 rounded text-purple-600">
                    <div>
                      <div class="text-xs font-bold ${item.checked ? "line-through opacity-70" : ""}">${escapeHtml(item.title)}</div>
                      <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">${escapeHtml(item.detail)}</div>
                    </div>
                  </label>
                `;
                })
                .join("")}
            </div>
          </div>

          <!-- Tabela de Recursos por Macroárea -->
          <div class="rounded-3xl bg-white dark:bg-slate-900 p-6 border border-slate-200 dark:border-slate-800 shadow-sm overflow-x-auto">
            <h3 class="text-base font-extrabold mb-4">Inventário de Brigada e Combate por Unidade</h3>
            <table class="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr class="border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase text-slate-500">
                  <th class="py-2.5 px-3">Unidade</th>
                  <th class="py-2.5 px-3">Área</th>
                  <th class="py-2.5 px-3">Brigadistas</th>
                  <th class="py-2.5 px-3">Hidrantes / Bacias</th>
                  <th class="py-2.5 px-3">Extintores</th>
                  <th class="py-2.5 px-3">Situação AVCB / Plano</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                ${state.units
                  .map(function (u) {
                    return (
                      "<tr>" +
                      '<td class="py-3 px-3 font-bold">' +
                      escapeHtml(u.name) +
                      "</td>" +
                      '<td class="py-3 px-3">' +
                      escapeHtml(u.area) +
                      "</td>" +
                      '<td class="py-3 px-3">' +
                      u.brigadistas +
                      "</td>" +
                      '<td class="py-3 px-3">' +
                      u.hydrants +
                      "</td>" +
                      '<td class="py-3 px-3">' +
                      u.extinguishers +
                      "</td>" +
                      '<td class="py-3 px-3 font-semibold text-emerald-600 dark:text-emerald-400">' +
                      escapeHtml(u.avcbStatus) +
                      "</td>" +
                      "</tr>"
                    );
                  })
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>
      `;
}

// ----------------------------------------------------------------------------
// 12. ASSISTENTE TÁTICO DE ANÁLISE (IA OPERACIONAL)
// ----------------------------------------------------------------------------
function generateLocalAssistantReply(prompt) {
  const q = prompt.toLowerCase();
  const maxSensor = state.sensors.reduce(function (acc, s) {
    return s.temp > acc.temp ? s : acc;
  }, state.sensors[0]);
  const globalKey = getGlobalAlertLevel();
  const globalLvl = ALERT_LEVELS[globalKey];

  const sensorMatch = q.match(/s-?\d{3}/i);
  if (sensorMatch) {
    const sensorId = sensorMatch[0].toUpperCase().replace(/^S(?=\d)/, "S-");
    const sensor = state.sensors.find(function (item) {
      return item.id === sensorId;
    });
    if (sensor) {
      const unit = state.units.find(function (item) {
        return item.id === sensor.unitId;
      });
      const level = ALERT_LEVELS[sensor.level] || ALERT_LEVELS.verde;
      return (
        sensor.id +
        " — " +
        sensor.sector +
        ". Temperatura: " +
        sensor.temp.toFixed(1) +
        " °C; fumaça: " +
        sensor.smoke +
        "%; umidade: " +
        sensor.humidity +
        "%; bateria: " +
        sensor.battery +
        "%. Unidade: " +
        (unit ? unit.shortName : sensor.unitId) +
        ". Nível: " +
        level.label +
        ". " +
        level.protocol
      );
    }
  }

  if (
    q.indexOf("preservação") !== -1 ||
    q.indexOf("macroárea") !== -1 ||
    q.indexOf("áreas") !== -1
  ) {
    const areas = state.units.filter(function (unit) {
      return unit.zoneKey !== "producao";
    });
    return (
      "Áreas de preservação monitoradas: " +
      areas
        .map(function (unit) {
          return (
            unit.name +
            " (" +
            unit.area +
            ", " +
            unit.brigadistas +
            " brigadistas)"
          );
        })
        .join("; ") +
      ". Há " +
      state.sensors.filter(function (sensor) {
        return (
          sensor.level !== "verde" &&
          areas.some(function (unit) {
            return unit.id === sensor.unitId;
          })
        );
      }).length +
      " sensor(es) em atenção ou alerta nessas áreas."
    );
  }

  if (
    q.indexOf("risco") !== -1 ||
    q.indexOf("status") !== -1 ||
    q.indexOf("temperatura") !== -1
  ) {
    return (
      "Panorama Atual (" +
      globalLvl.label +
      "): O ponto mais crítico no momento é o sensor " +
      maxSensor.id +
      " (" +
      maxSensor.sector +
      "), registrando " +
      maxSensor.temp.toFixed(1) +
      " °C e " +
      maxSensor.smoke +
      "% de partículas. Protocolo recomendado: " +
      globalLvl.protocol
    );
  }
  if (
    q.indexOf("extintor") !== -1 ||
    q.indexOf("classe") !== -1 ||
    q.indexOf("elétric") !== -1 ||
    q.indexOf("subesta") !== -1
  ) {
    return "Para riscos elétricos energizados (Classe C, como a Subestação da Usina S-103), utilize exclusivamente Gás Carbônico (CO2) ou Pó Químico ABC após seccionamento. Nunca utilize jato de água. Para áreas florestais (Classe A), priorize caminhão-pipa, abafadores e aceiros.";
  }
  if (q.indexOf("turno") !== -1 || q.indexOf("resumo") !== -1) {
    return (
      "Resumo de Passagem de Turno: " +
      state.sensors.length +
      " sensores ativos nas 4 macroáreas (Produção, Preservação Norte e Sul). Pico térmico atual em " +
      maxSensor.id +
      " (" +
      maxSensor.temp.toFixed(1) +
      " °C). Total de " +
      state.occurrences.length +
      " registros no livro digital."
    );
  }
  return (
    "Análise concluída com base na telemetria ao vivo: o sensor " +
    maxSensor.id +
    " (" +
    maxSensor.sector +
    ") está em " +
    maxSensor.temp.toFixed(1) +
    " °C (" +
    maxSensor.fireClass +
    "). Posso detalhar o agente extintor ideal, verificar o checklist NR-23 ou gerar o boletim de troca de turno."
  );
}

function formatChatMessage(value) {
  const codeBlocks = [];
  let source = escapeHtml(value || "").replace(/\r\n?/g, "\n");
  source = source.replace(/```[^\n]*\n?([\s\S]*?)```/g, function (_, code) {
    const index =
      codeBlocks.push(
        '<pre class="chat-code"><code>' +
          code.replace(/\n$/, "") +
          "</code></pre>",
      ) - 1;
    return "\u0000CODE" + index + "\u0000";
  });
  function inline(text) {
    return text
      .replace(/`([^`]+)`/g, '<code class="chat-inline-code">$1</code>')
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  }
  const lines = source.split("\n");
  let html = "";
  let listType = "";
  lines.forEach(function (line) {
    const unordered = /^\s*[-*]\s+(.+)$/.exec(line);
    const ordered = /^\s*\d+[.)]\s+(.+)$/.exec(line);
    const type = unordered ? "ul" : ordered ? "ol" : "";
    if (type) {
      if (type !== listType) {
        if (listType) html += "</" + listType + ">";
        html += "<" + type + ' class="chat-list">';
        listType = type;
      }
      html += "<li>" + inline((unordered || ordered)[1]) + "</li>";
      return;
    }
    if (listType) {
      html += "</" + listType + ">";
      listType = "";
    }
    if (!line.trim()) {
      html += "<br>";
      return;
    }
    const codeToken = /^\u0000CODE(\d+)\u0000$/.exec(line);
    html += codeToken
      ? codeBlocks[Number(codeToken[1])]
      : inline(line) + "<br>";
  });
  if (listType) html += "</" + listType + ">";
  return html.replace(/(?:<br>)+$/, "");
}

async function submitAssistantMessage(message, appendUser) {
  const prompt = String(message || "").trim();
  if (!prompt || state.chatBusy) return;
  if (appendUser !== false) {
    state.chatMessages.push({
      role: "user",
      time: new Date().toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      text: prompt,
    });
  }
  state.chatError = "";
  state.chatBusy = true;
  render();
  await new Promise(function (resolve) {
    window.setTimeout(resolve, 260);
  });
  try {
    const reply = generateLocalAssistantReply(prompt);
    state.chatMessages.push({
      role: "assistant",
      time: new Date().toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      text: reply,
    });
  } catch (error) {
    state.chatError = "Não foi possível concluir a análise. Tente novamente.";
  } finally {
    state.chatBusy = false;
    render();
  }
}

function renderAssistente() {
  const quickPrompts = [
    "Qual o maior risco térmico agora?",
    "Detalhes do sensor S-103",
    "Qual agente usar em risco elétrico?",
    "Como estão as áreas de preservação?",
    "Gerar resumo para passagem de turno",
  ];

  return `
        <div class="chat-panel max-w-4xl mx-auto rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col h-[70vh] min-h-[480px]" aria-busy="${state.chatBusy}">
          <div class="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
            <div>
              <h3 class="text-sm font-semibold">Conversa com o assistente</h3>
              <p class="text-xs text-slate-500 dark:text-slate-400">Análise local da telemetria e dos protocolos da central</p>
            </div>
            <button type="button" id="btn-clear-chat" class="shrink-0 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800" ${state.chatBusy || !state.chatMessages.length ? "disabled" : ""}>Limpar conversa</button>
          </div>

          <div id="chat-feed" aria-live="polite" aria-relevant="additions text" class="chat-feed ${state.chatMessages.length === 0 ? "chat-feed-empty" : ""} flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 bg-slate-50/60 dark:bg-slate-950/40">
            ${state.chatMessages.length === 0 ? '<div class="chat-empty"><span class="chat-empty-mark" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Zm6 11 .9 2.1L21 17l-2.1.9L18 20l-.9-2.1L15 17l2.1-.9L18 14Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg></span><strong>Assistente tático</strong><span>Escolha uma pergunta pronta para consultar a telemetria e os protocolos locais.</span></div>' : ""}
            ${state.chatMessages
              .map(function (m) {
                const isUser = m.role === "user";
                return `
                <div class="flex ${isUser ? "justify-end" : "justify-start"}">
                  <div class="chat-bubble max-w-[90%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed ${isUser ? "chat-bubble-user bg-purple-700 text-white" : "chat-bubble-assistant bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700"}">
                    <div class="chat-message-content">${formatChatMessage(m.text)}</div>
                    <div class="chat-message-meta"><span>${escapeHtml(m.time)}</span>${!isUser ? '<button type="button" data-copy-chat="' + state.chatMessages.indexOf(m) + '" class="chat-copy" aria-label="Copiar resposta" title="Copiar resposta">Copiar</button>' : ""}</div>
                  </div>
                </div>
              `;
              })
              .join("")}
            ${state.chatBusy ? '<div class="chat-typing" role="status"><span class="typing-dots" aria-hidden="true"><i></i><i></i><i></i></span><span>Analisando os dados locais…</span></div>' : ""}
            ${state.chatError ? '<div class="chat-error" role="alert">' + escapeHtml(state.chatError) + '<button type="button" data-chat-retry> Tentar novamente</button></div>' : ""}
          </div>

          <div class="p-3 sm:p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5">
            <div class="assistant-quick-heading">Perguntas prontas <span>toque para consultar</span></div>
            <div class="assistant-quick-grid">
              ${quickPrompts
                .map(function (qp, index) {
                  return (
                    '<button type="button" data-quick-chat="' +
                    escapeHtml(qp) +
                    '" class="quick-prompt" ' +
                    (state.chatBusy ? "disabled" : "") +
                    '><span class="quick-prompt-index">0' +
                    (index + 1) +
                    "</span><span>" +
                    escapeHtml(qp) +
                    '</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>'
                  );
                })
                .join("")}
            </div>
          </div>
        </div>
      `;
}

// ----------------------------------------------------------------------------
// 13. SHELL PRINCIPAL (NAVEGAÇÃO, CABEÇALHO E CONTEÚDO)
// ----------------------------------------------------------------------------
function renderShell() {
  const globalKey = getGlobalAlertLevel();
  const globalLvl = ALERT_LEVELS[globalKey];

  const navItems = [
    {
      id: "dashboard",
      label: "Painel Geral",
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="4" rx="1.5"/><rect x="13.5" y="10.5" width="7" height="10" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/></svg>',
    },
    {
      id: "mapa",
      label: "Mapa Aéreo Interativo",
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15m6-12v15"/></svg>',
    },
    {
      id: "ficha",
      label: "Ficha Digital",
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5h7l4 4v13H7a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2Z"/><path d="M14 3.5v5h5M9 13h6m-6 3.5h6"/></svg>',
    },
    {
      id: "historico",
      label: "Histórico",
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/></svg>',
    },
    {
      id: "relatorios",
      label: "Relatórios NR-23",
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5h10a2 2 0 0 1 2 2v15H5v-15a2 2 0 0 1 2-2Z"/><path d="m8 9 1.4 1.4L12 8m1.5 1H16m-8 5 1.4 1.4L12 13m1.5 1H16"/></svg>',
    },
    {
      id: "assistente",
      label: "Assistente IA",
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5 13.8 9l5.7 1.8-5.7 1.8L12 18l-1.8-5.4L4.5 11l5.7-2L12 3.5Z"/><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"/></svg>',
    },
  ];
  const pageMeta = {
    dashboard: [
      "Painel geral",
      "Panorama da operação e leituras dos sensores em campo.",
    ],
    mapa: [
      "Mapa aéreo",
      "Áreas monitoradas, camadas táticas e situação dos sensores.",
    ],
    ficha: [
      "Registro de ocorrência",
      "Dados do atendimento, evidências e assinatura do responsável.",
    ],
    historico: [
      "Histórico de ocorrências",
      "Consulte protocolos e acompanhe a evolução de cada registro.",
    ],
    relatorios: [
      "Relatórios e conformidade",
      "Prontidão do turno, checklist e recursos por unidade.",
    ],
    assistente: [
      "Assistente tático",
      "Consulte a telemetria e os protocolos operacionais da central.",
    ],
  }[state.route];

  let contentHtml = "";
  if (state.route === "dashboard") contentHtml = renderDashboard();
  else if (state.route === "mapa") contentHtml = renderMap();
  else if (state.route === "ficha") contentHtml = renderFicha();
  else if (state.route === "historico") contentHtml = renderHistorico();
  else if (state.route === "relatorios") contentHtml = renderRelatorios();
  else if (state.route === "assistente") contentHtml = renderAssistente();

  return `
        <div class="min-h-screen flex flex-col lg:flex-row">
          <!-- Sidebar Lateral -->
          <aside class="w-full lg:w-72 bg-[#070913] text-white border-b lg:border-b-0 lg:border-r border-slate-800 p-4 flex flex-col justify-between shrink-0 print:hidden">
            <div class="space-y-5">
              <div class="flex items-center justify-between lg:justify-start">
                ${renderLogoSVG(true)}
              </div>

              <!-- Menu de Navegação -->
              <nav class="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0">
                ${navItems
                  .map(function (item) {
                    const active = state.route === item.id;
                    return `
                    <button type="button" data-nav="${item.id}" ${active ? 'aria-current="page"' : ""} class="nav-link flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap transition ${active ? "bg-purple-700 text-white shadow-lg shadow-purple-700/30" : "text-slate-300 hover:bg-white/10"}">
                      <span class="nav-icon">${item.icon}</span>
                      <span>${escapeHtml(item.label)}</span>
                    </button>
                  `;
                  })
                  .join("")}
              </nav>
            </div>

            <!-- Perfil Logado & Logout -->
            <div class="pt-3 lg:pt-4 border-t border-slate-800 space-y-3">
              <div class="p-3 rounded-2xl bg-white/5 border border-white/10">
                <div class="text-xs font-bold truncate">${escapeHtml(state.user.name)}</div>
                <div class="text-[11px] text-slate-400 truncate">${escapeHtml(state.user.role)}</div>
                <div class="text-[10px] text-purple-300 mt-1">${escapeHtml(state.user.shift)}</div>
              </div>
              <button id="btn-logout" type="button" class="hidden lg:block w-full py-2 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-slate-200 transition">
                Trocar Operador / Sair
              </button>
              <button id="btn-logout-mobile" type="button" class="lg:hidden w-full py-2 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-slate-200 transition">
                Trocar Operador / Sair
              </button>
            </div>
          </aside>

          <!-- Área Principal -->
          <div class="flex-1 flex flex-col min-w-0">
            <!-- Cabeçalho Superior -->
            <header class="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 print:hidden">
              <div class="flex items-center gap-3">
                <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold ${globalLvl.badgeClass}">
                  ${globalLvl.label}
                </span>
                <span id="live-clock" class="text-xs font-mono font-bold text-slate-500 dark:text-slate-400">
                  ${new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                </span>
              </div>

              <div class="flex flex-wrap items-center gap-2">
                <button id="btn-toggle-sound" type="button" aria-pressed="${state.soundEnabled}" class="px-3 py-1.5 rounded-xl text-xs font-bold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition">
                  ${state.soundEnabled ? "🔊 Sirene Ativa" : "🔇 Sirene Muda"}
                </button>
                <button id="btn-emergency-193" type="button" class="px-3.5 py-1.5 rounded-xl text-xs font-extrabold bg-rose-600 hover:bg-rose-500 text-white shadow-sm transition">
                  🚨 Acionar 193
                </button>
                <button id="btn-shell-theme" type="button" class="px-3 py-1.5 rounded-xl text-xs font-bold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition">
                  ${state.theme === "dark" ? "☀️" : "🌙"}
                </button>
              </div>
            </header>

            <!-- Conteúdo Dinâmico da Rota -->
            <main class="page-main flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
              <div class="mb-5">
                <h1 class="page-title font-bold">${pageMeta[0]}</h1>
                <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">${pageMeta[1]}</p>
              </div>
              ${contentHtml}
            </main>
          </div>
        </div>
      `;
}

// ----------------------------------------------------------------------------
// 14. MODAIS (FICHA OFICIAL & PROTOCOLO 193)
// ----------------------------------------------------------------------------
function openOccurrenceModal(occId) {
  const occ = state.occurrences.find(function (o) {
    return o.id === occId;
  });
  if (!occ) return;
  const lvl = ALERT_LEVELS[occ.level] || ALERT_LEVELS.verde;
  const modal = document.getElementById("modal-root");
  clearTimeout(Number(modal.dataset.closeTimer));
  modal.classList.remove("is-closing");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
  modal.innerHTML = `
        <div class="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-3xl max-w-2xl w-full p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
          <div class="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <div class="text-xs font-bold text-purple-600 dark:text-purple-400">FICHA OFICIAL DE OCORRÊNCIA • NR-23</div>
              <h3 class="text-xl font-extrabold mt-0.5">${escapeHtml(occ.id)}</h3>
              <div class="text-xs text-slate-500 mt-0.5">${escapeHtml(occ.date)} • ${escapeHtml(occ.unitName)}</div>
            </div>
            <span class="px-3 py-1 rounded-full text-xs font-extrabold ${lvl.badgeClass}">${lvl.label}</span>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div class="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70"><strong>Setor:</strong> ${escapeHtml(occ.sector)}</div>
            <div class="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70"><strong>Classe de Fogo:</strong> ${escapeHtml(occ.fireClass)}</div>
            <div class="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70"><strong>Brigadista:</strong> ${escapeHtml(occ.brigadista)}</div>
            <div class="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70"><strong>Status / Resposta:</strong> ${escapeHtml(occ.status)} (${escapeHtml(occ.responseTime)})</div>
          </div>

          <div class="text-xs space-y-2">
            <div><strong>Recursos Empregados:</strong> ${escapeHtml(occ.resources)}</div>
            <div class="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 leading-relaxed">
              <strong>Relato Técnico:</strong><br>${escapeHtml(occ.description)}
            </div>
          </div>

          ${
            occ.signatureDataUrl
              ? `
            <div>
              <div class="text-xs font-bold mb-1">Assinatura Digital Coletada:</div>
              <img src="${occ.signatureDataUrl}" alt="Assinatura" class="h-24 rounded-xl border border-slate-300 bg-white p-2">
              <div class="text-[11px] text-slate-500 mt-1">${escapeHtml(occ.signerName || occ.brigadista)}</div>
            </div>
          `
              : ""
          }

          <div class="flex justify-end gap-2 pt-2 print:hidden">
            <button type="button" id="btn-modal-print" class="px-4 py-2 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-xs font-bold">
              Imprimir Ficha
            </button>
            <button type="button" id="btn-modal-close" class="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold">
              Fechar
            </button>
          </div>
        </div>
      `;

  document.getElementById("btn-modal-close").onclick = closeModal;
  document.getElementById("btn-modal-print").onclick = function () {
    window.print();
  };
}

function openEmergency193Modal() {
  const modal = document.getElementById("modal-root");
  clearTimeout(Number(modal.dataset.closeTimer));
  modal.classList.remove("is-closing");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
  modal.innerHTML = `
        <div class="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 border-2 border-rose-600 shadow-2xl space-y-4">
          <div class="flex items-center gap-3">
            <span class="w-3 h-3 rounded-full bg-rose-600 ring-4 ring-rose-100 dark:ring-rose-950"></span>
            <h3 class="text-lg font-extrabold text-rose-600">Protocolo de Emergência • Bombeiros 193</h3>
          </div>
          <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Ao confirmar o acionamento, a central registrará o despacho oficial de emergência, liberará as rotas de acesso para viaturas e disparará o alerta sonoro interno.
          </p>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" id="btn-cancel-193" class="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold">
              Cancelar
            </button>
            <button type="button" id="btn-confirm-193" class="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold">
              Confirmar Acionamento 193
            </button>
          </div>
        </div>
      `;

  document.getElementById("btn-cancel-193").onclick = closeModal;
  document.getElementById("btn-confirm-193").onclick = function () {
    triggerSirenSound("emergency");
    const newOcc = {
      id: "OC-2026-" + String(Math.floor(1000 + Math.random() * 9000)),
      date: formatNowBR(),
      unitId: "U02",
      unitName: "Área de Produção – Usina, Subestação & Bacias",
      sector: "Acionamento Geral • Central 193",
      level: "vermelho",
      fireClass: "Classe C",
      category: "Acionamento Corpo de Bombeiros (193)",
      status: "Em Atendimento",
      brigadista: state.user ? state.user.name : "Operador Central",
      responseTime: "Imediato",
      resources: "Alarme Geral, Brigada Interna + Apoio Externo 193",
      description:
        "Acionamento emergencial disparado pelo painel da Central Focus Monitoramento.",
      attachments: [],
      hasSignature: true,
      signatureDataUrl: null,
      signerName: state.user ? state.user.name : "Operador Central",
    };
    state.occurrences.unshift(newOcc);
    saveState();
    closeModal();
    showToast("Protocolo 193 registrado (" + newOcc.id + ")!", "vermelho");
    render();
  };
}

function closeModal() {
  const modal = document.getElementById("modal-root");
  if (!modal) return;
  if (modal.classList.contains("hidden")) return;
  clearTimeout(Number(modal.dataset.closeTimer));
  modal.classList.add("is-closing");
  modal.dataset.closeTimer = setTimeout(function () {
    modal.classList.add("hidden");
    modal.classList.remove("flex", "is-closing");
    modal.innerHTML = "";
    delete modal.dataset.closeTimer;
  }, 170);
}

// ----------------------------------------------------------------------------
// 15. CANVAS DE ASSINATURA & EVENTOS
// ----------------------------------------------------------------------------
function setupSignatureCanvas() {
  const canvas = document.getElementById("signature-canvas");
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width || 600;
  canvas.height = rect.height || 144;
  const ctx = canvas.getContext("2d");
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  let drawing = false;

  function getCoords(e) {
    const r = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: clientX - r.left, y: clientY - r.top };
  }

  function startDraw(e) {
    drawing = true;
    const p = getCoords(e);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
  }

  function moveDraw(e) {
    if (!drawing) return;
    e.preventDefault();
    const p = getCoords(e);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  }

  function endDraw() {
    if (!drawing) return;
    drawing = false;
    state.fichaDraft.signatureDataUrl = canvas.toDataURL("image/png");
  }

  canvas.addEventListener("mousedown", startDraw);
  canvas.addEventListener("mousemove", moveDraw);
  window.addEventListener("mouseup", endDraw);
  canvas.addEventListener("touchstart", startDraw, { passive: false });
  canvas.addEventListener("touchmove", moveDraw, { passive: false });
  canvas.addEventListener("touchend", endDraw);
}

function bindLoginEvents() {
  const btnTheme = document.getElementById("btn-login-theme");
  if (btnTheme) btnTheme.onclick = toggleTheme;

  document.querySelectorAll("[data-login-preset]").forEach(function (btn) {
    btn.onclick = function () {
      state.loginPresetIndex = Number(btn.getAttribute("data-login-preset"));
      render();
    };
  });

  const btnPass = document.getElementById("btn-toggle-pass");
  if (btnPass) {
    btnPass.onclick = function () {
      state.showLoginPassword = !state.showLoginPassword;
      render();
    };
  }

  const form = document.getElementById("login-form");
  if (form) {
    form.onsubmit = function (e) {
      e.preventDefault();
      state.user = {
        name: document.getElementById("login-name").value.trim(),
        badge: document.getElementById("login-badge").value.trim(),
        email: document.getElementById("login-email").value.trim(),
        role: document.getElementById("login-role").value.trim(),
        shift: document.getElementById("login-shift").value,
      };
      state.fichaDraft.brigadista = state.user.name;
      showToast("Bem-vindo(a), " + state.user.name + "!", "verde");
      render();
    };
  }
}

function bindShellEvents() {
  document.querySelectorAll("[data-nav]").forEach(function (btn) {
    btn.onclick = function () {
      state.route = btn.getAttribute("data-nav");
      render();
    };
  });

  document
    .querySelectorAll("[data-open-critical-sensor]")
    .forEach(function (btn) {
      btn.onclick = function () {
        const critical = state.sensors.reduce(function (highest, sensor) {
          return sensor.temp > highest.temp ? sensor : highest;
        }, state.sensors[0]);
        if (critical) state.selectedSensorId = critical.id;
        state.route = "mapa";
        render();
      };
    });

  const btnLogout = document.getElementById("btn-logout");
  const btnLogoutMobile = document.getElementById("btn-logout-mobile");
  if (btnLogout)
    btnLogout.onclick = function () {
      state.user = null;
      render();
    };
  if (btnLogoutMobile)
    btnLogoutMobile.onclick = function () {
      state.user = null;
      render();
    };

  const btnTheme = document.getElementById("btn-shell-theme");
  if (btnTheme) btnTheme.onclick = toggleTheme;

  const btnSound = document.getElementById("btn-toggle-sound");
  if (btnSound) {
    btnSound.onclick = function () {
      state.soundEnabled = !state.soundEnabled;
      if (state.soundEnabled) triggerSirenSound("test");
      else silenceAlarmSound();
      showToast(
        state.soundEnabled
          ? "Alerta sonoro ativado."
          : "Alerta sonoro silenciado.",
        "verde",
      );
      render();
    };
  }

  const btn193 = document.getElementById("btn-emergency-193");
  if (btn193) btn193.onclick = openEmergency193Modal;

  // Ações nos sensores
  document.querySelectorAll("[data-sensor-spike]").forEach(function (btn) {
    btn.onclick = function () {
      const id = btn.getAttribute("data-sensor-spike");
      const s = state.sensors.find(function (item) {
        return item.id === id;
      });
      if (!s) return;
      s.temp = Number((s.temp + 14.5).toFixed(1));
      s.smoke = Math.min(98, s.smoke + 28);
      s.level = computeLevelFromReadings(s.temp, s.smoke);
      s.history = s.history.slice(1).concat([s.temp]);
      saveState();
      triggerSirenSound(s.level);
      showToast(
        "Elevação simulada em " +
          s.id +
          ": " +
          s.temp.toFixed(1) +
          " °C (" +
          ALERT_LEVELS[s.level].short +
          ")",
        s.level,
      );
      render();
    };
  });

  document.querySelectorAll("[data-sensor-reset]").forEach(function (btn) {
    btn.onclick = function () {
      const id = btn.getAttribute("data-sensor-reset");
      const s = state.sensors.find(function (item) {
        return item.id === id;
      });
      if (!s) return;
      s.temp = 29.5;
      s.smoke = 14;
      s.level = "verde";
      s.history = s.history.slice(1).concat([s.temp]);
      saveState();
      showToast("Sensor " + s.id + " estabilizado em faixa normal.", "verde");
      render();
    };
  });

  document.querySelectorAll("[data-sensor-map]").forEach(function (btn) {
    btn.onclick = function () {
      state.selectedSensorId = btn.getAttribute("data-sensor-map");
      state.route = "mapa";
      render();
    };
  });

  document.querySelectorAll("[data-sensor-ficha]").forEach(function (btn) {
    btn.onclick = function () {
      const id = btn.getAttribute("data-sensor-ficha");
      const s = state.sensors.find(function (item) {
        return item.id === id;
      });
      if (s) {
        state.fichaDraft.unitId = s.unitId;
        state.fichaDraft.sensorId = s.id;
        state.fichaDraft.level = s.level;
        state.fichaDraft.fireClass = s.fireClass;
      }
      state.route = "ficha";
      render();
    };
  });

  // Controles do Mapa
  document.querySelectorAll("[data-zone-filter]").forEach(function (el) {
    el.onclick = function () {
      state.selectedZoneFilter = el.getAttribute("data-zone-filter");
      render();
    };
  });

  document.querySelectorAll("[data-toggle-layer]").forEach(function (btn) {
    btn.onclick = function () {
      const k = btn.getAttribute("data-toggle-layer");
      state.mapLayers[k] = !state.mapLayers[k];
      render();
    };
  });

  document.querySelectorAll("[data-select-sensor]").forEach(function (el) {
    el.onclick = function () {
      state.selectedSensorId = el.getAttribute("data-select-sensor");
      render();
    };
  });

  const zoomIn = document.getElementById("btn-zoom-in");
  const zoomOut = document.getElementById("btn-zoom-out");
  if (zoomIn)
    zoomIn.onclick = function () {
      state.mapZoom = Math.min(2, Number((state.mapZoom + 0.25).toFixed(2)));
      render();
    };
  if (zoomOut)
    zoomOut.onclick = function () {
      state.mapZoom = Math.max(1, Number((state.mapZoom - 0.25).toFixed(2)));
      render();
    };

  // Ficha Digital
  if (state.route === "ficha") {
    setupSignatureCanvas();

    const selClass = document.getElementById("ficha-fireclass");
    if (selClass) {
      selClass.onchange = function () {
        state.fichaDraft.fireClass = selClass.value;
        render();
      };
    }

    const btnClearSig = document.getElementById("btn-clear-signature");
    if (btnClearSig) {
      btnClearSig.onclick = function () {
        state.fichaDraft.signatureDataUrl = null;
        setupSignatureCanvas();
      };
    }

    const fileInput = document.getElementById("ficha-files");
    if (fileInput) {
      fileInput.onchange = function (e) {
        const files = Array.from(e.target.files || []);
        files.forEach(function (f) {
          state.fichaDraft.attachments.push({ name: f.name });
        });
        render();
      };
    }

    const fichaForm = document.getElementById("ficha-form");
    if (fichaForm) {
      fichaForm.onsubmit = function (e) {
        e.preventDefault();
        const unitId = document.getElementById("ficha-unit").value;
        const sensorId = document.getElementById("ficha-sensor").value;
        const unit = state.units.find(function (u) {
          return u.id === unitId;
        });
        const sensor = state.sensors.find(function (s) {
          return s.id === sensorId;
        });

        const newOcc = {
          id: "OC-2026-" + String(Math.floor(1000 + Math.random() * 9000)),
          date: formatNowBR(),
          unitId: unitId,
          unitName: unit ? unit.name : unitId,
          sector: sensor ? sensor.sector + " (" + sensor.id + ")" : sensorId,
          level: document.getElementById("ficha-level").value,
          fireClass: document.getElementById("ficha-fireclass").value,
          category: document.getElementById("ficha-category").value.trim(),
          status: "Em Atendimento",
          brigadista: document.getElementById("ficha-brigadista").value.trim(),
          responseTime: document.getElementById("ficha-response").value.trim(),
          resources: document.getElementById("ficha-resources").value.trim(),
          description: document
            .getElementById("ficha-description")
            .value.trim(),
          attachments: state.fichaDraft.attachments.slice(),
          hasSignature: Boolean(state.fichaDraft.signatureDataUrl),
          signatureDataUrl: state.fichaDraft.signatureDataUrl,
          signerName: document.getElementById("ficha-brigadista").value.trim(),
        };

        state.occurrences.unshift(newOcc);
        state.fichaDraft.description = "";
        state.fichaDraft.attachments = [];
        state.fichaDraft.signatureDataUrl = null;
        saveState();
        showToast("Ficha " + newOcc.id + " emitida com sucesso!", newOcc.level);
        state.route = "historico";
        render();
      };
    }
  }

  // Histórico
  const histSearch = document.getElementById("hist-search");
  const histLevel = document.getElementById("hist-level");
  const histStatus = document.getElementById("hist-status");
  if (histSearch)
    histSearch.oninput = function () {
      state.historyFilter.search = histSearch.value;
      render();
    };
  if (histLevel)
    histLevel.onchange = function () {
      state.historyFilter.level = histLevel.value;
      render();
    };
  if (histStatus)
    histStatus.onchange = function () {
      state.historyFilter.status = histStatus.value;
      render();
    };

  document.querySelectorAll("[data-advance-occ]").forEach(function (btn) {
    btn.onclick = function () {
      const id = btn.getAttribute("data-advance-occ");
      const occ = state.occurrences.find(function (o) {
        return o.id === id;
      });
      if (!occ) return;
      occ.status = occ.status === "Em Atendimento" ? "Controlada" : "Encerrada";
      saveState();
      showToast(
        "Status de " + occ.id + " atualizado para " + occ.status + ".",
        "verde",
      );
      render();
    };
  });

  document.querySelectorAll("[data-view-occ]").forEach(function (btn) {
    btn.onclick = function () {
      openOccurrenceModal(btn.getAttribute("data-view-occ"));
    };
  });

  // Relatórios NR-23
  document.querySelectorAll("[data-toggle-chk]").forEach(function (chk) {
    chk.onchange = function () {
      const id = chk.getAttribute("data-toggle-chk");
      const item = state.checklist.find(function (c) {
        return c.id === id;
      });
      if (item) item.checked = chk.checked;
      saveState();
      render();
    };
  });

  const btnExportCsv = document.getElementById("btn-export-csv");
  if (btnExportCsv) {
    btnExportCsv.onclick = function () {
      const header = [
        "Protocolo",
        "Data",
        "Unidade",
        "Setor",
        "Nivel",
        "Classe",
        "Status",
        "Brigadista",
      ];
      const rows = state.occurrences.map(function (o) {
        return [
          o.id,
          o.date,
          o.unitName,
          o.sector,
          o.level,
          o.fireClass,
          o.status,
          o.brigadista,
        ]
          .map(function (v) {
            return '"' + String(v || "").replace(/"/g, '""') + '"';
          })
          .join(";");
      });
      const csv = "\uFEFF" + [header.join(";")].concat(rows).join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "Focus_Monitoramento_Ocorrencias.csv";
      a.click();
      URL.revokeObjectURL(url);
      showToast("Arquivo CSV exportado com sucesso!", "verde");
    };
  }

  const btnPrintReport = document.getElementById("btn-print-report");
  if (btnPrintReport) {
    btnPrintReport.onclick = function () {
      window.print();
    };
  }

  // Assistente IA
  const clearChatButton = document.getElementById("btn-clear-chat");
  if (clearChatButton) {
    clearChatButton.onclick = function () {
      if (state.chatBusy) return;
      state.chatMessages = [];
      state.chatError = "";
      render();
    };
  }

  document.querySelectorAll("[data-quick-chat]").forEach(function (btn) {
    btn.onclick = function () {
      submitAssistantMessage(btn.getAttribute("data-quick-chat"));
    };
  });

  document.querySelectorAll("[data-copy-chat]").forEach(function (btn) {
    btn.onclick = async function () {
      const message =
        state.chatMessages[Number(btn.getAttribute("data-copy-chat"))];
      if (!message) return;
      try {
        await navigator.clipboard.writeText(message.text);
        showToast("Resposta copiada.", "verde");
      } catch (error) {
        showToast(
          "Não foi possível copiar. Selecione o texto e copie manualmente.",
          "amarelo",
        );
      }
    };
  });

  const retryButton = document.querySelector("[data-chat-retry]");
  if (retryButton) {
    retryButton.onclick = function () {
      const lastUserMessage = state.chatMessages
        .slice()
        .reverse()
        .find(function (message) {
          return message.role === "user";
        });
      if (lastUserMessage) submitAssistantMessage(lastUserMessage.text, false);
    };
  }
}

// ----------------------------------------------------------------------------
// 16. RENDERIZAÇÃO PRINCIPAL E ATALHOS GLOBAIS
// ----------------------------------------------------------------------------
function render() {
  const app = document.getElementById("app");
  if (!app) return;

  if (!state.user) {
    app.innerHTML = renderLoginScreen();
    bindLoginEvents();
  } else {
    app.innerHTML = renderShell();
    bindShellEvents();
  }

  const progressFill = document.querySelector(".progress-fill");
  if (progressFill)
    progressFill.style.setProperty(
      "--progress",
      Number(progressFill.dataset.progress || 0) / 100,
    );
  const chatFeed = document.getElementById("chat-feed");
  if (chatFeed) {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    chatFeed.scrollTo({
      top: chatFeed.scrollHeight,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  }
}

// Relógio ao vivo no cabeçalho
setInterval(function () {
  const clockEl = document.getElementById("live-clock");
  if (clockEl) {
    clockEl.textContent = new Date().toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  }
}, 1000);

// O script é carregado com defer: aplica o tema antes da primeira renderização.
applyTheme(false);
render();
