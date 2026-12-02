/**
 * outta-here – Firefox Extension
 * Settings logic: load/save additional domains
 *
 * ⚠️ AI DISCLOSURE
 * This file was generated with assistance from Cline, an AI coding agent for
 * Visual Studio Code. The code should be reviewed and tested before production use.
 */

const DEFAULT_DOMAINS = ['teams.cloud.microsoft', '.cloud.microsoft', '.teams.cloud.microsoft'];

const domainsEl = document.getElementById('domains');
const saveBtn = document.getElementById('saveBtn');
const resetBtn = document.getElementById('resetBtn');
const statusEl = document.getElementById('status');

function showStatus(message, type) {
  statusEl.textContent = message;
  statusEl.className = `status ${type}`;
  statusEl.classList.remove('hidden');
  setTimeout(() => {
    statusEl.classList.add('hidden');
  }, 4000);
}

// Load current settings
browser.storage.local.get('cookieDomains').then((result) => {
  const domains = result.cookieDomains || DEFAULT_DOMAINS;
  domainsEl.value = domains.join(', ');
}).catch((err) => {
  console.error('Error loading settings:', err);
  domainsEl.value = DEFAULT_DOMAINS.join(', ');
});

// Save settings
saveBtn.addEventListener('click', async () => {
  const raw = domainsEl.value;
  const domains = raw
    .split(',')
    .map((d) => d.trim())
    .filter((d) => d.length > 0);

  if (domains.length === 0) {
    showStatus('Please enter at least one domain.', 'error');
    return;
  }

  saveBtn.disabled = true;
  saveBtn.textContent = 'Saving…';

  try {
    await browser.storage.local.set({ cookieDomains: domains });
    showStatus('Settings saved.', 'success');
  } catch (err) {
    console.error('Error saving settings:', err);
    showStatus('Error saving settings: ' + err.message, 'error');
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = 'Save';
  }
});

// Reset to defaults
resetBtn.addEventListener('click', async () => {
  domainsEl.value = DEFAULT_DOMAINS.join(', ');

  resetBtn.disabled = true;
  resetBtn.textContent = 'Resetting…';

  try {
    await browser.storage.local.set({ cookieDomains: DEFAULT_DOMAINS });
    showStatus('Reset to defaults.', 'success');
  } catch (err) {
    console.error('Error resetting settings:', err);
    showStatus('Error resetting: ' + err.message, 'error');
  } finally {
    resetBtn.disabled = false;
    resetBtn.textContent = 'Reset to defaults';
  }
});