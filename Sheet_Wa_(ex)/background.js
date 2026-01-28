let isRunning = false;
let stopRequested = false;
let startTime = null;
const API_URL = 'http://localhost:5000/api';

async function interruptibleDelay(ms) {
  const start = Date.now();
  while (Date.now() - start < ms) {
    if (stopRequested) return true; // Interrupted
    await new Promise(resolve => setTimeout(resolve, 100)); // Check every 100ms
  }
  return false; // Finished normally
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
          console.log('SheetWA: Task checking started...');

          // 1. Handle "Continue to Chat" button with VALID CSS
          const continueBtn = Array.from(document.querySelectorAll('a, button, div[role="button"]'))
            .find(el => {
              const txt = (el.textContent || '').toLowerCase();
              return txt.includes('continue to chat') || txt.includes('use whatsapp web');
            });

          if (continueBtn) {
            console.log('SheetWA: Clicking Continue button...');
            continueBtn.click();
            await sleep(1000);
          }

          // 2. Wait for the message box to be ready
          let composer = null;
          for (let i = 0; i < 40; i++) {
            composer = document.querySelector('div[contenteditable="true"][role="textbox"]')
              || document.querySelector('#main footer div[contenteditable="true"]')
              || document.querySelector('div[data-tab="10"]');

            // Check if text is present (WhatsApp populates it from the URL)
            if (composer && (composer.innerText.trim().length > 0 || composer.textContent.trim().length > 0)) {
              break;
            }
            await sleep(100);
          }

          if (!composer) return false;

          composer.focus();
          // Force WhatsApp to recognize the text from the URL
          composer.dispatchEvent(new Event('input', { bubbles: true }));
          await sleep(50);

          // 3. Find and click the Send button
          let sent = false;
          const sendSelectors = [
            'span[data-icon="send"]',
            '[data-icon="send"]',
            'button[aria-label="Send"]',
            'button span[data-icon="send"]'
          ];

          for (let i = 0; i < 20; i++) {
            for (const sel of sendSelectors) {
              const btn = document.querySelector(sel);
              if (btn) {
                const clickable = btn.closest('button') || btn;
                if (!clickable.disabled) {
                  clickable.click();
                  sent = true;
                  break;
                }
              }
            }
            if (sent) break;
            await sleep(50);
          }

          // 4. Fallback: Enter Key (if button not found or clicked but failed)
          if (!sent) {
            console.log('SheetWA: Button not found, trying Enter key...');
            const eventOps = { key: 'Enter', code: 'Enter', which: 13, keyCode: 13, bubbles: true };
            composer.dispatchEvent(new KeyboardEvent('keydown', eventOps));
            await sleep(100);
            composer.dispatchEvent(new KeyboardEvent('keyup', eventOps));
            sent = true;
          }

          await sleep(200);
          return sent;
        }
        return trySend();
      }
    });
    return Array.isArray(results) && results[0]?.result === true;
  } catch (err) {
    console.error('Script injection failed:', err);
    return false;
  }
}

function normalizePhone(input) {
  return String(input || '').replace(/\D+/g, '');
}

function encodeMessage(msg) {
  return encodeURIComponent(String(msg || ''));
}

function getPhone(obj) {
  const keys = Object.keys(obj);
  const priorities = ['phone', 'mobile', 'number', 'whatsapp', 'contact', 'tel'];
  for (const p of priorities) {
    const found = keys.find(k => k.toLowerCase().includes(p));
    if (found && obj[found]) return obj[found];
  }
  // Try finding any column with 10+ digits
  for (const k of keys) {
    if (normalizePhone(obj[k]).length >= 10) return obj[k];
  }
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

function broadcast(status, meta, sent = 0, total = 0) {
  const elapsed = startTime ? Math.floor((Date.now() - startTime) / 1000) : 0;
  chrome.runtime.sendMessage({ type: 'STATUS', status, meta, sent, total, elapsed, isRunning }).catch(() => { });
  chrome.storage.local.set({ sheetwa_status: status, sheetwa_meta: meta, sheetwa_sent: sent, sheetwa_total: total, sheetwa_startTime: startTime, sheetwa_isRunning: isRunning }).catch(() => { });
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

async function runSending(dataset, options) {
  if (isRunning) return;
  isRunning = true;
  stopRequested = false;
  startTime = Date.now();

  const {
    tpl, token, delayMs, auto, randomDelay, maxDelayMs,
    unsubscribe, timestamp, keepAwake, tabId: prefTabId,
    schedule, scheduledTime,
    autoPause, autoPauseAfter, autoPauseDurationMinutes
  } = options;

  try {
    // 1. Handle Scheduling
    if (schedule && scheduledTime) {
      const targetDate = new Date(scheduledTime);
      const now = new Date();
      const waitTime = targetDate.getTime() - now.getTime();

      if (waitTime > 0) {
        broadcast('Scheduled', `Starting at ${targetDate.toLocaleTimeString()}`, 0, dataset.length);
        console.log(`SheetWA: Scheduling campaign for ${targetDate.toString()} (Waiting ${Math.floor(waitTime / 1000)}s)`);
        if (await interruptibleDelay(waitTime)) {
          isRunning = false;
          broadcast('Stopped', 'Schedule cancelled.', 0, dataset.length);
          return;
        }
      }
    }

    if (keepAwake && chrome.power) chrome.power.requestKeepAwake('display');

    let tabId = prefTabId || await getActiveTabId();
    if (!tabId) {
      broadcast('Error', 'No Tab Found. Click WhatsApp Tab first.', 0, dataset.length);
      return;
    }

    const total = dataset.length;
    let sentCount = 0;
    let sessionLogs = [];

    for (let i = 0; i < total; i++) {
      if (stopRequested) break;

      // 1. Calculate and Execute User-Defined Delay
      let wait = Number(delayMs) || 3000;
      if (randomDelay) {
        const max = Number(maxDelayMs) || (wait + 2000);
        wait = Math.floor(Math.random() * (max - wait + 1)) + wait;
      }

      // Show waiting status to the user
      broadcast(`Waiting ${Math.round(wait / 1000)}s...`, `${i + 1} of ${total}`, sentCount, total);
      if (await interruptibleDelay(wait)) break;

      // 2. Auto-Pause Protection (Second layer)
      if (autoPause && i > 0 && i % autoPauseAfter === 0) {
        const pauseMs = (autoPauseDurationMinutes || 5) * 60 * 1000;
        const resumeTime = new Date(Date.now() + pauseMs).toLocaleTimeString();
        broadcast('Auto-Pausing', `Resuming at ${resumeTime}`, sentCount, total);
        if (await interruptibleDelay(pauseMs)) break;
      }

      if (stopRequested) break;

      const row = dataset[i];
      const phone = normalizePhone(getPhone(row));
      let message = renderTemplate(tpl, row);

      if (!phone || !message) continue;

      if (unsubscribe) message += "\n\nReply 'STOP' to unsubscribe";
      if (timestamp) message += `\n\n[${new Date().toLocaleTimeString()}]`;

      const url = `https://web.whatsapp.com/send/?phone=${phone}&text=${encodeMessage(message)}`;

      // 3. Navigate and Dynamic Send
      broadcast(`Opening ${phone}`, `${i + 1} of ${total}`, sentCount, total);
      await navigateInTab(tabId, url);

      // Higher frequency buffer (1s) to start checking
      if (await interruptibleDelay(1000)) break;

      let status = 'failed';
      if (auto) {
        // This function now handles the dynamic 20s search for the WhatsApp UI
        if (await autoSendInTab(tabId)) {
          status = 'sent';
          sentCount++;
        }
      } else { status = 'opened'; }

      sessionLogs.push({
        action: 'extension_send',
        recipient: phone,
        status: status,
        messageText: message,
        clientMeta: { source: 'Extension', timestamp: Date.now() }
      });

      if (stopRequested) break;
    }

    if (token) await sendBatchLogs(token, sessionLogs);
    const finalStatus = stopRequested ? 'Stopped' : 'Done!';
    broadcast(finalStatus, stopRequested ? `Stopped at ${sentCount} messages.` : `Sent ${sentCount} messages successfully.`, sentCount, total);
    chrome.runtime.sendMessage({ type: 'DONE', meta: finalStatus, sent: sentCount, total }).catch(() => { });

  } catch (err) {
    broadcast('Error', err.message, sentCount, dataset.length);
  } finally {
    if (keepAwake && chrome.power) chrome.power.releaseKeepAwake();
    isRunning = false;
    stopRequested = false;
    startTime = null;
    chrome.storage.local.set({ sheetwa_isRunning: false }).catch(() => { });
  }
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'START_SENDING') {
    if (isRunning) {
      sendResponse({ ok: false });
    } else {
      runSending(msg.dataset || [], msg.options || {});
      sendResponse({ ok: true });
    }
  } else if (msg.type === 'STOP_SENDING') {
    stopRequested = true;
    sendResponse({ ok: true });
  } else if (msg.type === 'RESET_FORCE') {
    isRunning = false;
    stopRequested = false;
    startTime = null;
    sendResponse({ ok: true });
  }
  return true;
});
