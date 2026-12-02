/**
 * outta-here – Firefox Extension
 * Content script: injected into the page; clears storage and reloads
 *
 * ⚠️ AI DISCLOSURE
 * This file was generated with assistance from Cline, an AI coding agent for
 * Visual Studio Code. The code should be reviewed and tested before production use.
 */

browser.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'CLEAR_STORAGE_AND_RELOAD') {
    (async () => {
      try {
        const dataTypes = request.dataTypes || ['localStorage', 'sessionStorage', 'indexedDB'];
        const shouldReload = request.reload !== false; // default: true

        // Clear local storage
        if (dataTypes.includes('localStorage')) {
          localStorage.clear();
        }

        // Clear session storage
        if (dataTypes.includes('sessionStorage')) {
          sessionStorage.clear();
        }

        // Clear IndexedDB
        if (dataTypes.includes('indexedDB')) {
          if (indexedDB.databases) {
            const databases = await indexedDB.databases();
            for (const db of databases) {
              if (db.name) {
                indexedDB.deleteDatabase(db.name);
              }
            }
          }
        }

        // Short delay to allow deletion operations to complete
        await new Promise(resolve => setTimeout(resolve, 300));

        // Reload page only if requested
        if (shouldReload) {
          location.reload();
        }
      } catch (err) {
        console.error('Error clearing storage:', err);
      }
    })();
    sendResponse({ success: true });
    return true;
  }
});