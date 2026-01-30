let isRunning = false;
let stopRequested = false;
let startTime = null;
const API_URL = 'http://localhost:5000/api';

async function interruptibleDelay(ms) {
  const start = Date.now();
  while (Date.now() - start < ms) {
    if (stopRequested) return true;
    await new Promise(resolve => setTimeout(resolve, 200));
  }
  return false;
}

function getActiveTabId() {
  return new Promise(resolve => {
    chrome.tabs.query({ active: true, lastFocusedWindow: true }, tabs => {
      resolve(tabs && tabs[0] ? tabs[0].id : undefined);
    });
  });
}

function navigateInTab(tabId, url) {
  return new Promise(resolve => {
    if (!tabId) return resolve();
    chrome.tabs.update(tabId, { url, active: true }, () => resolve());
  });
}

async function autoSendInTab(tabId) {
  try {
    const results = await chrome.scripting.executeScript({
      target: { tabId },
      func: () => {
        const sleep = ms => new Promise(r => setTimeout(r, ms));
        async function trySend() {
          const continueBtn = Array.from(document.querySelectorAll('a, button, div[role="button"]'))
            .find(el => {
              const txt = (el.textContent || '').toLowerCase();
              return txt.includes('continue to chat') || txt.includes('use whatsapp web');
            });
          if (continueBtn) {
            continueBtn.click();
            await sleep(1000);
          }

          let composer = null;
          for (let i = 0; i < 40; i++) {
            composer = document.querySelector('div[contenteditable="true"][role="textbox"]')
              || document.querySelector('#main footer div[contenteditable="true"]')
              || document.querySelector('div[data-tab="10"]');
            if (composer && (composer.innerText.trim().length > 0 || composer.textContent.trim().length > 0)) break;
            await sleep(100);
          }
          if (!composer) return false;

          composer.focus();
          composer.dispatchEvent(new Event('input', { bubbles: true }));
          await sleep(50);

          let sent = false;
          const sendSelectors = ['span[data-icon="send"]', '[data-icon="send"]', 'button[aria-label="Send"]'];
          for (let i = 0; i < 20; i++) {
            for (const sel of sendSelectors) {
              const btn = document.querySelector(sel);
              if (btn) {
                const clickable = btn.closest('button') || btn;
                if (!clickable.disabled) { clickable.click(); sent = true; break; }
              }
            }
            if (sent) break;
            await sleep(50);
          }
          if (!sent) {
            const eventOps = { key: 'Enter', code: 'Enter', which: 13, keyCode: 13, bubbles: true };
            composer.dispatchEvent(new KeyboardEvent('keydown', eventOps));
            sent = true;
          }
          await sleep(200);
          return sent;
        }
        return trySend();
      }
    });
    return Array.isArray(results) && results[0]?.result === true;
  } catch (err) { return false; }
}

function normalizePhone(input) { return String(input || '').replace(/\D+/g, ''); }
function encodeMessage(msg) { return encodeURIComponent(String(msg || '')); }

function getPhone(obj) {
  const keys = Object.keys(obj);
  const priorities = ['phone', 'mobile', 'number', 'whatsapp', 'contact'];
  for (const p of priorities) {
    const found = keys.find(k => k.toLowerCase().includes(p));
    if (found && obj[found]) return obj[found];
  }
  for (const k of keys) { if (normalizePhone(obj[k]).length >= 10) return obj[k]; }
  return '';
}

function renderTemplate(tpl, row) {
  const base = String(tpl || '').trim();
  if (!base) return String(row['message'] || '');
  return base.replace(/\{\{\s*([\w.-]+)\s*\}\}/g, (_, key) => {
    const v = row[String(key).toLowerCase()];
    return v != null ? String(v) : '';
  });
}

function broadcast(status, meta, sent = 0, total = 0, finalElapsed = null, resumeAt = null) {
  const elapsed = finalElapsed !== null ? finalElapsed : (startTime ? Math.floor((Date.now() - startTime) / 1000) : 0);
  chrome.runtime.sendMessage({ type: 'STATUS', status, meta, sent, total, elapsed, isRunning, resumeAt }).catch(() => { });
  chrome.storage.local.set({
    sheetwa_status: status,
    sheetwa_meta: meta,
    sheetwa_sent: sent,
    sheetwa_total: total,
    sheetwa_startTime: startTime,
    sheetwa_isRunning: isRunning,
    sheetwa_elapsed: elapsed,
    sheetwa_pause_resume_at: resumeAt
  });
}

async function sendBatchLogs(token, logs) {
  if (!token || !logs.length) return;
  try {
    await fetch(`${API_URL}/usage/batch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ logs })
    });
  } catch (e) { }
}

async function runSending(dataset, options, startIndex = 0, currentSent = 0) {
  if (isRunning && startIndex === 0) return;
  isRunning = true;
  stopRequested = false;
  if (!startTime) startTime = Date.now();

  const { tpl, token, delayMs, auto, randomDelay, maxDelayMs, unsubscribe, timestamp, keepAwake, tabId: prefTabId, autoPause, autoPauseAfter, autoPauseDurationMinutes } = options;

  let sentCount = currentSent;
  const total = dataset.length;
  let sessionLogs = [];

  try {
    if (keepAwake && chrome.power) chrome.power.requestKeepAwake('display');
    let tabId = prefTabId || await getActiveTabId();
    if (!tabId) { broadcast('Error', 'No Tab Found', sentCount, total); return; }

    for (let i = startIndex; i < total; i++) {
      if (stopRequested) break;

      // 1. Auto-Pause Logic with ALARMS
      // Skip pause check if this is the first iteration after resuming (i === startIndex && startIndex > 0)
      const isResuming = (i === startIndex && startIndex > 0);
      if (autoPause && i > 0 && i % autoPauseAfter === 0 && !isResuming) {
        const pauseMin = autoPauseDurationMinutes || 5;
        const resumeAt = Date.now() + pauseMin * 60 * 1000;
        const resumeTime = new Date(resumeAt).toLocaleTimeString();
        broadcast('Auto-Pausing', `Resuming at ${resumeTime}`, sentCount, total, null, resumeAt);

        // Save the NEXT index to resume from (i, not i-1, since we just sent message at i-1)
        chrome.storage.local.set({
          sheetwa_resume_index: i,
          sheetwa_resume_sent: sentCount,
          sheetwa_resume_dataset: dataset,
          sheetwa_resume_options: options
        });

        // Create an alarm to wake up the service worker
        chrome.alarms.create('resume-campaign', { delayInMinutes: pauseMin });

        isRunning = false;
        return; // Exit current execution, wait for alarm
      }

      // 2. Normal Delay
      let wait = Number(delayMs) || 3000;
      if (randomDelay) {
        const max = Number(maxDelayMs) || (wait + 2000);
        wait = Math.floor(Math.random() * (max - wait + 1)) + wait;
      }
      broadcast(`Waiting ${Math.round(wait / 1000)}s...`, `${i + 1} of ${total}`, sentCount, total);
      if (await interruptibleDelay(wait)) break;

      if (stopRequested) break;

      const row = dataset[i];
      const phone = normalizePhone(getPhone(row));
      let message = renderTemplate(tpl, row);
      if (!phone || !message) continue;

      if (unsubscribe) message += "\n\nReply 'STOP' to unsubscribe";
      if (timestamp) message += `\n\n[${new Date().toLocaleTimeString()}]`;

      const url = `https://web.whatsapp.com/send/?phone=${phone}&text=${encodeMessage(message)}`;
      broadcast(`Opening ${phone}`, `${i + 1} of ${total}`, sentCount, total);
      await navigateInTab(tabId, url);
      if (await interruptibleDelay(1500)) break;

      let status = 'failed';
      if (auto) {
        if (await autoSendInTab(tabId)) { status = 'sent'; sentCount++; }
      } else { status = 'opened'; }

      sessionLogs.push({ action: 'extension_send', recipient: phone, status, messageText: message, clientMeta: { source: 'Extension', timestamp: Date.now() } });
    }

    if (token) await sendBatchLogs(token, sessionLogs);
    const finalStatus = stopRequested ? 'Stopped' : 'Done!';
    broadcast(finalStatus, '', sentCount, total);
    chrome.runtime.sendMessage({ type: 'DONE', meta: finalStatus, sent: sentCount, total }).catch(() => { });

    // Clear resume state
    chrome.storage.local.remove(['sheetwa_resume_index', 'sheetwa_resume_sent', 'sheetwa_resume_dataset', 'sheetwa_resume_options']);

  } catch (err) {
    broadcast('Error', err.message, sentCount, total);
  } finally {
    if (stopRequested || startIndex + sessionLogs.length >= total) {
      isRunning = false;
      startTime = null;
      if (keepAwake && chrome.power) try { chrome.power.releaseKeepAwake(); } catch (e) { }
    }
  }
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'START_SENDING') {
    runSending(msg.dataset || [], msg.options || {});
    sendResponse({ ok: true });
  } else if (msg.type === 'STOP_SENDING') {
    stopRequested = true;
    chrome.alarms.clear('resume-campaign');
    sendResponse({ ok: true });
  } else if (msg.type === 'RESET_FORCE') {
    isRunning = false; stopRequested = false; startTime = null;
    chrome.alarms.clear('resume-campaign');
    chrome.storage.local.remove(['sheetwa_resume_index', 'sheetwa_resume_sent', 'sheetwa_resume_dataset', 'sheetwa_resume_options']);
    sendResponse({ ok: true });
  }
  return true;
});

// Alarm Listener for Auto-Pause Resumption
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'resume-campaign') {
    chrome.storage.local.get(['sheetwa_resume_index', 'sheetwa_resume_sent', 'sheetwa_resume_dataset', 'sheetwa_resume_options'], (res) => {
      if (res.sheetwa_resume_dataset && res.sheetwa_resume_options) {
        runSending(res.sheetwa_resume_dataset, res.sheetwa_resume_options, res.sheetwa_resume_index, res.sheetwa_resume_sent);
      }
    });
  }
});
