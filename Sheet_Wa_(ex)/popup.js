const API_URL = 'http://localhost:5000/api';
const DEFAULT_DELAY_MS = 3000;
let SEND_DELAY_MS = DEFAULT_DELAY_MS;

// DOM Elements
const els = {
  // Auth
  authSection: document.getElementById('auth-section'),
  authTitle: document.getElementById('auth-title'),
  nameGroup: document.getElementById('nameGroup'), // Changed from nameInput direct access for visibility toggle
  nameInput: document.getElementById('nameInput'),
  emailInput: document.getElementById('emailInput'),
  passwordInput: document.getElementById('passwordInput'),
  authBtn: document.getElementById('authBtn'),
  authError: document.getElementById('authError'),
  toggleAuth: document.getElementById('toggleAuth'),
  switchText: document.getElementById('switchText'),

  // Main
  mainSection: document.getElementById('main-section'),
  userControls: document.getElementById('user-controls'), // New header controls
  logoutBtn: document.getElementById('logoutBtn'),
  input: document.getElementById('csvInput'),
  fileNameDisplay: document.getElementById('fileNameDisplay'), // New label text
  start: document.getElementById('startBtn'),
  status: document.getElementById('status'),
  meta: document.getElementById('meta'),
  template: document.getElementById('template'),
  delay: document.getElementById('delayInput'),
  auto: document.getElementById('autoSendChk'),
  maxDelayContainer: document.getElementById('maxDelayContainer'),
  maxDelay: document.getElementById('maxDelayInput'),
  randomDelay: document.getElementById('randomDelayChk'),
  autoPause: document.getElementById('autoPauseChk'),
  autoPauseSettings: document.getElementById('autoPauseSettings'),
  autoPauseAfter: document.getElementById('autoPauseAfterInput'),
  autoPauseDuration: document.getElementById('autoPauseDurationInput'),
  unsubscribe: document.getElementById('unsubscribeChk'),
  timestamp: document.getElementById('timestampChk'),
  keepAwake: document.getElementById('keepAwakeChk'),
  delayWarning: document.getElementById('delayWarning'),
};

// ... existing code ...

// Delay Safety Logic
function checkDelaySafety() {
  const minVal = parseFloat(els.delay.value) || 0;
  const warning = els.delayWarning;

  if (!warning) return;

  // Default: Hide
  warning.classList.add('hidden');
  warning.textContent = '';
  warning.style.backgroundColor = '';
  warning.style.color = '';

  if (minVal < 10) {
    // Red Warning
    warning.classList.remove('hidden');
    warning.style.backgroundColor = '#FEE2E2'; // Red-100
    warning.style.color = '#B91C1C';           // Red-700
    warning.textContent = '⚠️ Caution: Time-gap under 10s is risky.';
  } else if (minVal < 15) {
    // Yellow Warning
    warning.classList.remove('hidden');
    warning.style.backgroundColor = '#FEF3C7'; // Amber-100
    warning.style.color = '#B45309';           // Amber-700
    warning.textContent = '⚠️ Caution: Add a suitable time-gap for safety.';
  }
}

// Event listeners moved to bottom


// State
let dataset = [];
let isSending = false;
let authToken = null;
let isRegisterMode = false;

// ----------------------
// Auth Logic
// ----------------------

function toggleAuthMode() {
  isRegisterMode = !isRegisterMode;
  if (isRegisterMode) {
    els.authTitle.textContent = 'Create Account';
    els.authBtn.textContent = 'Sign Up';
    els.nameGroup.classList.remove('hidden'); // Toggle the container group
    els.switchText.textContent = 'Already have an account?';
    els.toggleAuth.textContent = 'Sign In';
  } else {
    els.authTitle.textContent = 'Welcome Back';
    els.authBtn.textContent = 'Sign In';
    els.nameGroup.classList.add('hidden'); // Toggle the container group
    els.switchText.textContent = "Don't have an account?";
    els.toggleAuth.textContent = 'Create one';
  }
  els.authError.textContent = '';
}

function showMainUI() {
  els.authSection.classList.add('hidden');
  els.mainSection.classList.remove('hidden');
  if (els.userControls) els.userControls.classList.remove('hidden');
}

function showAuthUI() {
  els.mainSection.classList.add('hidden');
  if (els.userControls) els.userControls.classList.add('hidden');
  els.authSection.classList.remove('hidden');
}

function checkAuth() {
  chrome.storage.local.get(['sheetwa_token'], (result) => {
    if (result.sheetwa_token) {
      authToken = result.sheetwa_token;
      showMainUI();
    } else {
      showAuthUI();
    }
  });
}

async function handleAuth() {
  const email = els.emailInput.value.trim();
  const password = els.passwordInput.value.trim();
  const name = els.nameInput.value.trim();

  if (!email || !password) {
    els.authError.textContent = 'Please fill in email and password.';
    return;
  }
  if (isRegisterMode && !name) {
    els.authError.textContent = 'Please enter your name.';
    return;
  }

  els.authBtn.disabled = true;
  els.authBtn.textContent = 'Processing...';
  els.authError.textContent = '';

  try {
    const endpoint = isRegisterMode ? '/auth/register' : '/auth/login';
    const payload = { email, password };
    if (isRegisterMode) payload.name = name;

    const res = await fetch(`${API_URL}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || 'Authentication failed');
    }

    // Success
    authToken = data.token;
    chrome.storage.local.set({ sheetwa_token: authToken });
    showMainUI();

    // Clear inputs
    els.emailInput.value = '';
    els.passwordInput.value = '';
    els.nameInput.value = '';
    els.authBtn.disabled = false;
    els.authBtn.textContent = isRegisterMode ? 'Register' : 'Login';

  } catch (err) {
    els.authError.textContent = err.message;
    els.authBtn.disabled = false;
    els.authBtn.textContent = isRegisterMode ? 'Register' : 'Login';
  }
}

// Event Listeners for Auth
els.toggleAuth.addEventListener('click', toggleAuthMode);
els.authBtn.addEventListener('click', handleAuth);
els.logoutBtn.addEventListener('click', () => {
  chrome.storage.local.remove('sheetwa_token');
  authToken = null;
  showAuthUI();
});

// Initialize
checkAuth();


// ----------------------
// CSV & Sender Logic
// ----------------------

function updateStatus(text) {
  els.status.textContent = text;
  // Show status container if text is meaningful
  const container = document.getElementById('status-container');
  if (container) {
    if (text && text !== 'Ready') container.classList.remove('hidden');
    else container.classList.add('hidden');
  }
}
function updateMeta(text) {
  els.meta.textContent = text || '';
}

// Restore last status
chrome.storage?.local?.get(['sheetwa_status', 'sheetwa_meta'], data => {
  if (data) {
    if (data.sheetwa_status) updateStatus(data.sheetwa_status);
    if (data.sheetwa_meta) updateMeta(data.sheetwa_meta);
  }
});

// Live updates
chrome.runtime.onMessage.addListener((msg) => {
  if (!msg || !msg.type) return;
  if (msg.type === 'STATUS') {
    if (msg.status) updateStatus(msg.status);
    if (msg.meta) updateMeta(msg.meta);
  } else if (msg.type === 'DONE') {
    updateStatus('Done');
    if (msg.meta) updateMeta(msg.meta);
    isSending = false;
    els.start.disabled = false;
  }
});

// CSV Parsing
function stripBOM(text) {
  return text.charCodeAt(0) === 0xFEFF ? text.slice(1) : text;
}

function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  const s = stripBOM(String(text));
  const n = s.length;
  for (let i = 0; i < n; i++) {
    const c = s[i];
    if (c === '"') {
      if (inQuotes && s[i + 1] === '"') { field += '"'; i++; }
      else { inQuotes = !inQuotes; }
    } else if (c === ',' && !inQuotes) {
      row.push(field); field = '';
    } else if ((c === '\n' || c === '\r') && !inQuotes) {
      if (c === '\r' && s[i + 1] === '\n') i++;
      row.push(field); field = '';
      rows.push(row); row = [];
    } else {
      field += c;
    }
  }
  if (field.length || row.length) { row.push(field); rows.push(row); }
  if (!rows.length) return [];
  const headers = rows[0].map(h => String(h || '').trim());
  const lower = headers.map(h => h.toLowerCase());
  const out = [];
  for (let r = 1; r < rows.length; r++) {
    const line = rows[r];
    if (!line || line.every(v => String(v).trim() === '')) continue;
    const obj = {};
    for (let c = 0; c < lower.length; c++) {
      obj[lower[c]] = String(line[c] ?? '').trim();
    }
    out.push(obj);
  }
  return out;
}

// Assuming 'els' is defined globally or in an accessible scope
// This block should be placed where 'els' is initialized, e.g., at the top of the script
// Event Listeners for new settings toggle logic moved to appropriate locations


// Auto Pause toggle logic
els.autoPause.addEventListener('change', () => {
  if (els.autoPause.checked) {
    els.autoPauseSettings.classList.remove('hidden');
  } else {
    els.autoPauseSettings.classList.add('hidden');
  }
});

// Event Listeners for Delay Safety
els.delay.addEventListener('input', checkDelaySafety);
els.maxDelay.addEventListener('input', checkDelaySafety);

// Random Delay UI Logic
els.randomDelay.addEventListener('change', () => {
  if (els.randomDelay.checked) {
    els.maxDelayContainer.classList.remove('hidden');
  } else {
    els.maxDelayContainer.classList.add('hidden');
  }
});

// Initial Check
checkDelaySafety();

async function startSending() {
  if (isSending) return;
  isSending = true;
  els.start.disabled = true;

  const tpl = els.template.value.trim();
  const delaySeconds = parseFloat(els.delay.value) || 3;
  SEND_DELAY_MS = delaySeconds * 1000;
  const auto = !!els.auto.checked;

  // New Options
  const maxDelaySeconds = parseFloat(els.maxDelay.value) || (delaySeconds + 2);
  const maxDelayMs = maxDelaySeconds * 1000;
  const randomDelay = !!els.randomDelay.checked;

  const autoPause = !!els.autoPause.checked;
  const autoPauseAfter = parseInt(els.autoPauseAfter.value, 10) || 40;
  const autoPauseDurationMinutes = parseInt(els.autoPauseDuration.value, 10) || 5;

  const unsubscribe = !!els.unsubscribe.checked;
  const timestamp = !!els.timestamp.checked;
  const keepAwake = !!els.keepAwake.checked;

  // Get active tab
  const tabId = await new Promise(resolve => {
    chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
      resolve(tabs && tabs[0] ? tabs[0].id : undefined);
    });
  });

  chrome.runtime.sendMessage({
    type: 'START_SENDING',
    dataset,
    options: {
      tpl,
      delayMs: SEND_DELAY_MS,
      auto,
      tabId,
      token: authToken,
      maxDelayMs,
      randomDelay,
      autoPause,
      autoPauseAfter,
      autoPauseDurationMinutes,
      unsubscribe,
      timestamp,
      keepAwake
    }
  }, (resp) => {
    if (!resp || !resp.ok) {
      updateStatus('Failed to start');
      isSending = false;
      els.start.disabled = false;
    } else {
      updateStatus('Starting…');
    }
  });
}

// Input Handlers
els.input.addEventListener('change', () => {
  const file = els.input.files?.[0];
  if (!file) {
    if (els.fileNameDisplay) els.fileNameDisplay.textContent = 'Click to upload CSV';
    return;
  }

  if (els.fileNameDisplay) els.fileNameDisplay.textContent = file.name;

  const reader = new FileReader();
  reader.onload = () => {
    try {
      dataset = parseCSV(reader.result || '');
      const count = dataset.length;
      updateStatus(count ? `Loaded ${count} row(s)` : 'No rows found');
      updateMeta('Columns detected: ' + Object.keys(dataset[0] || {}).join(', '));
      els.start.disabled = !count;
    } catch (e) {
      updateStatus('Failed to parse CSV');
      updateMeta('');
      els.start.disabled = true;
    }
  };
  reader.onerror = () => {
    updateStatus('Failed to read file');
    updateMeta('');
    els.start.disabled = true;
  };
  reader.readAsText(file);
});

els.start.addEventListener('click', () => {
  if (!dataset.length) return;
  startSending();
});
