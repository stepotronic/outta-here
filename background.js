/**
 * outta-here – Firefox Extension
 * Background script: clears cookies via the Cookies API
 *
 * ⚠️ AI DISCLOSURE
 * This file was generated with assistance from Cline, an AI coding agent for
 * Visual Studio Code. The code should be reviewed and tested before production use.
 */

const DEFAULT_DOMAINS = ['teams.cloud.microsoft', '.cloud.microsoft', '.teams.cloud.microsoft'];

browser.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'CLEAR_COOKIES') {
    (async () => {
      try {
        const domains = request.domains || DEFAULT_DOMAINS;

        if (!Array.isArray(domains) || domains.length === 0) {
          sendResponse({ success: false, error: 'No domains provided.' });
          return;
        }

        for (const domain of domains) {
          const cookies = await browser.cookies.getAll({ domain });

          for (const cookie of cookies) {
            await browser.cookies.remove({
              url: (cookie.secure ? 'https://' : 'http://') + domain + cookie.path,
              name: cookie.name
            });
          }
        }

        sendResponse({ success: true });
      } catch (err) {
        console.error('Error clearing cookies:', err);
        sendResponse({ success: false, error: err.message });
      }
    })();
    return true;
  }
});