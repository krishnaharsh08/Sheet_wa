const API_URL = 'http://localhost:5000/api';

const els = {
  authSection: document.getElementById('auth-section'),
  authTitle: document.getElementById('auth-title'),
  nameGroup: document.getElementById('nameGroup'),
  nameInput: document.getElementById('nameInput'),
  emailInput: document.getElementById('emailInput'),
  passwordInput: document.getElementById('passwordInput'),
  authBtn: document.getElementById('authBtn'),
  authError: document.getElementById('authError'),
  toggleAuth: document.getElementById('toggleAuth'),
  switchText: document.getElementById('switchText'),
  mainSection: document.getElementById('main-section'),
  userControls: document.getElementById('user-controls'),
  logoutBtn: document.getElementById('logoutBtn'),
  resetExtBtn: document.getElementById('resetExtBtn'),
  input: document.getElementById('csvInput'),
  fileNameDisplay: document.getElementById('fileNameDisplay'),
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
  schedule: document.getElementById('scheduleChk'),
  scheduleSettings: document.getElementById('scheduleSettings'),
  scheduleTime: document.getElementById('scheduleTimeInput'),
  counters: document.getElementById('counters'),
  stop: document.getElementById('stopBtn'),
  timer: document.getElementById('timer'),
};

let dataset = [];
let isSending = false;
let authToken = null;
let isRegisterMode = false;

function formatTime(seconds) {
  if (!seconds || seconds < 0) return '00:00:00';
  const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
  const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${h}:${m}:${s}`;
}

function updateStatus(text, metaText = '', sent = 0, total = 0, elapsed = 0) {
  if (els.status) els.status.textContent = text || 'Ready';
  if (els.meta && metaText) els.meta.textContent = metaText;
  if (els.counters) {
    els.counters.textContent = `Sent: ${sent} | Total: ${total}`;
  }
  if (els.timer) {
    els.timer.textContent = formatTime(elapsed);
  }

  const container = document.getElementById('status-container');
  if (container) {
    if (text && text !== 'Ready') container.classList.remove('hidden');
    else container.classList.add('hidden');
  }

  const isActuallyRunning = text && !['Ready', 'Done', 'Error', 'Stopped'].includes(text) && !text.includes('Done');
  const isAutoPausing = text === 'Auto-Pausing';

  if (isActuallyRunning || isAutoPausing) {
    els.stop?.classList.remove('hidden');
    els.start.disabled = true;
  } else {
    els.stop?.classList.add('hidden');
    els.start.disabled = (dataset.length === 0);
  }
}

// Global Message Listener
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === 'STATUS') {
    updateStatus(msg.status, msg.meta, msg.sent, msg.total, msg.elapsed);
  } else if (msg.type === 'DONE') {
    updateStatus(msg.meta || 'Done', msg.meta, msg.sent, msg.total, msg.elapsed);
    isSending = false;
    els.start.disabled = false;
  }
});

// CSV Parsing
function parseCSV(text) {
  const lines = text.split(/\r?\n/).filter(line => line.trim());
  if (lines.length < 2) return [];
  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
  return lines.slice(1).map(line => {
    const values = line.split(',').map(v => v.trim());
    const obj = {};
    headers.forEach((h, i) => obj[h] = values[i] || '');
    return obj;
  });
}

els.input?.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  els.fileNameDisplay.textContent = file.name;
  const reader = new FileReader();
  reader.onload = (ev) => {
    dataset = parseCSV(ev.target.result);
    updateStatus('Loaded', `Found ${dataset.length} recipients.`);
    els.start.disabled = dataset.length === 0;
  };
  reader.readAsText(file);
});

async function startSending() {
  if (isSending || dataset.length === 0) return;

  isSending = true;
  els.start.disabled = true;
  updateStatus('Starting...');

  // Safe Options Collection
  const options = {
    tpl: els.template.value,
    token: authToken,
    delayMs: (parseFloat(els.delay.value) || 3) * 1000,
    auto: els.auto.checked,
    randomDelay: els.randomDelay.checked,
    maxDelayMs: (parseFloat(els.maxDelay?.value) || 5) * 1000,
    autoPause: els.autoPause.checked,
    autoPauseAfter: parseInt(els.autoPauseAfter?.value || '40', 10),
    autoPauseDurationMinutes: parseInt(els.autoPauseDuration?.value || '5', 10),
    unsubscribe: els.unsubscribe.checked,
    timestamp: els.timestamp.checked,
    keepAwake: els.keepAwake.checked,
    schedule: els.schedule.checked,
    scheduledTime: els.schedule.checked ? els.scheduleTime.value : null
  };

  chrome.tabs.query({ active: true, lastFocusedWindow: true }, (tabs) => {
    const tabId = tabs[0]?.id;
    options.tabId = tabId;

    chrome.runtime.sendMessage({ type: 'START_SENDING', dataset, options }, (resp) => {
      if (chrome.runtime.lastError || !resp?.ok) {
        updateStatus('Error', 'Could not reach extension.');
        isSending = false;
        els.start.disabled = false;
      }
    });
  });
}

els.start?.addEventListener('click', startSending);

els.stop?.addEventListener('click', () => {
  chrome.runtime.sendMessage({ type: 'STOP_SENDING' }, (resp) => {
    if (resp?.ok) {
      updateStatus('Stopping...');
    }
  });
});

els.resetExtBtn?.addEventListener('click', () => {
  chrome.runtime.sendMessage({ type: 'RESET_FORCE' }, () => {
    updateStatus('Ready', 'State forced reset.');
    isSending = false;
    els.start.disabled = (dataset.length === 0);
  });
});

// Auth Toggle logic
function updateAuthUI() {
  if (isRegisterMode) {
    els.authTitle.textContent = 'Create Account';
    els.authBtn.textContent = 'Sign Up';
    els.nameGroup.classList.remove('hidden');
    els.switchText.textContent = 'Already have an account?';
    els.toggleAuth.textContent = 'Sign In';
  } else {
    els.authTitle.textContent = 'Welcome Back';
    els.authBtn.textContent = 'Sign In';
    els.nameGroup.classList.add('hidden');
    els.switchText.textContent = "Don't have an account?";
    els.toggleAuth.textContent = 'Create one';
  }
}

els.toggleAuth?.addEventListener('click', () => {
  isRegisterMode = !isRegisterMode;
  updateAuthUI();
});

els.authBtn?.addEventListener('click', async () => {
  const email = els.emailInput.value;
  const password = els.passwordInput.value;
  const name = els.nameInput.value;

  els.authBtn.disabled = true;
  try {
    const path = isRegisterMode ? '/auth/register' : '/auth/login';
    const res = await fetch(`${API_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, name })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Auth Failed');

    authToken = data.token;
    chrome.storage.local.set({ sheetwa_token: authToken });
    els.authSection.classList.add('hidden');
    els.mainSection.classList.remove('hidden');
    els.userControls.classList.remove('hidden');
  } catch (err) {
    els.authError.textContent = err.message;
  } finally {
    els.authBtn.disabled = false;
  }
});

els.logoutBtn?.addEventListener('click', () => {
  chrome.storage.local.remove('sheetwa_token');
  els.mainSection.classList.add('hidden');
  els.authSection.classList.remove('hidden');
  els.userControls.classList.add('hidden');
});

// Initialization
chrome.storage.local.get(['sheetwa_token', 'sheetwa_status', 'sheetwa_meta', 'sheetwa_sent', 'sheetwa_total', 'sheetwa_startTime', 'sheetwa_isRunning'], (res) => {
  if (res.sheetwa_token) {
    authToken = res.sheetwa_token;
    els.authSection.classList.add('hidden');
    els.mainSection.classList.remove('hidden');
    els.userControls.classList.remove('hidden');
  } else {
    // Show auth section if no token
    els.authSection.classList.remove('hidden');
  }

  if (res.sheetwa_status) {
    const elapsed = res.sheetwa_startTime ? Math.floor((Date.now() - res.sheetwa_startTime) / 1000) : 0;
    updateStatus(res.sheetwa_status, res.sheetwa_meta, res.sheetwa_sent || 0, res.sheetwa_total || 0, elapsed);
  }
  checkDelay();
});

els.randomDelay?.addEventListener('change', () => {
  els.maxDelayContainer.classList.toggle('hidden', !els.randomDelay.checked);
  checkDelay();
});

function checkDelay() {
  const delay = parseFloat(els.delay.value) || 0;
  const maxDelay = els.randomDelay.checked ? (parseFloat(els.maxDelay.value) || 0) : delay;
  const effectiveDelay = Math.min(delay, maxDelay);

  const setError = () => {
    els.delayWarning.textContent = "⚠️ Extremely Risky Delay! (Account ban danger)";
    els.delayWarning.className = "text-error";
    els.delayWarning.classList.remove('hidden');
    els.delay.style.borderColor = "var(--error-color)";
    if (els.randomDelay.checked) els.maxDelay.style.borderColor = "var(--error-color)";
  };

  const setWarning = () => {
    els.delayWarning.textContent = "⚠️ Risky Delay! (Consider increasing to 30s)";
    els.delayWarning.className = "text-warning";
    els.delayWarning.classList.remove('hidden');
    els.delay.style.borderColor = "#F59E0B";
    if (els.randomDelay.checked) els.maxDelay.style.borderColor = "#F59E0B";
  };

  const setNormal = () => {
    els.delayWarning.classList.add('hidden');
    els.delay.style.borderColor = "";
    els.maxDelay.style.borderColor = "";
  };

  if (effectiveDelay <= 10) {
    setError();
  } else if (effectiveDelay <= 20) {
    setWarning();
  } else {
    setNormal();
  }
}

els.delay?.addEventListener('input', checkDelay);
els.maxDelay?.addEventListener('input', checkDelay);

els.autoPause?.addEventListener('change', () => {
  els.autoPauseSettings.classList.toggle('hidden', !els.autoPause.checked);
});

els.schedule?.addEventListener('change', () => {
  els.scheduleSettings.classList.toggle('hidden', !els.schedule.checked);
});
