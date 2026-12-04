(function () {
    // Signal that the extension is installed
    document.body.setAttribute('data-sheetwa-extension-installed', 'true');
    console.log('SheetWa Extension detection script injected.');

    // Listen for auth token from the web app
    window.addEventListener('message', (event) => {
        // We only accept messages from ourselves
        if (event.source !== window || event.origin !== window.location.origin) return;

        // The website asks the extension to run a bulk campaign
        if (event.data.type === 'SHEETWA_START_BULK') {
            const reply = (payload) => window.postMessage({ type: 'SHEETWA_BULK_RESULT', ...payload }, window.location.origin);
            try {
                chrome.runtime.sendMessage({
                    type: 'START_FROM_WEB',
                    recipients: event.data.recipients,
                    message: event.data.message,
                    options: event.data.options
                }, (resp) => {
                    if (chrome.runtime.lastError || !resp) {
                        reply({ ok: false, error: 'Could not reach the extension. Reload it at chrome://extensions and refresh this page.' });
                    } else {
                        reply(resp);
                    }
                });
            } catch {
                // Thrown when the extension was reloaded and this content script is orphaned
                reply({ ok: false, error: 'Extension was updated. Refresh this page and try again.' });
            }
            return;
        }

        // The website asks the extension to run a bulk campaign
        if (event.data.type === 'SHEETWA_START_BULK') {
            const reply = (payload) => window.postMessage({ type: 'SHEETWA_BULK_RESULT', ...payload }, window.location.origin);
            try {
                chrome.runtime.sendMessage({
                    type: 'START_FROM_WEB',
                    recipients: event.data.recipients,
                    message: event.data.message,
                    options: event.data.options
                }, (resp) => {
                    if (chrome.runtime.lastError || !resp) {
                        reply({ ok: false, error: 'Could not reach the extension. Reload it at chrome://extensions and refresh this page.' });
                    } else {
                        reply(resp);
                    }
                });
            } catch {
                // Thrown when the extension was reloaded and this content script is orphaned
                reply({ ok: false, error: 'Extension was updated. Refresh this page and try again.' });
            }
            return;
        }

        // The website asks the extension to run a bulk campaign
        if (event.data.type === 'SHEETWA_START_BULK') {
            const reply = (payload) => window.postMessage({ type: 'SHEETWA_BULK_RESULT', ...payload }, window.location.origin);
            try {
                chrome.runtime.sendMessage({
                    type: 'START_FROM_WEB',
                    recipients: event.data.recipients,
                    message: event.data.message,
                    options: event.data.options
                }, (resp) => {
                    if (chrome.runtime.lastError || !resp) {
                        reply({ ok: false, error: 'Could not reach the extension. Reload it at chrome://extensions and refresh this page.' });
                    } else {
                        reply(resp);
                    }
                });
            } catch {
                // Thrown when the extension was reloaded and this content script is orphaned
                reply({ ok: false, error: 'Extension was updated. Refresh this page and try again.' });
            }
            return;
        }

        if (event.data.type && (event.data.type === 'SHEETWA_AUTH_TOKEN')) {
            const token = event.data.token;
            if (token) {
                chrome.storage.local.set({ sheetwa_token: token }, () => {
                    console.log('SheetWa Token saved to extension storage.');
                });
            } else {
                chrome.storage.local.remove('sheetwa_token');
            }
        }
    });
})();
