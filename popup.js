/**
 * outta-here – Firefox Extension
 * Popup logic: detects domain, shows checkboxes, starts logout
 *
 * ⚠️ AI DISCLOSURE
 * This file was generated with assistance from Cline, an AI coding agent for
 * Visual Studio Code. The code should be reviewed and tested before production use.
 */

const logoutBtn = document.getElementById('logoutBtn');
const statusEl = document.getElementById('status');
const domainListEl = document.getElementById('domainList');
const currentDomainEl = document.getElementById('currentDomain');
const confirmLogoutEl = document.getElementById('confirmLogout');
const typeCookiesEl = document.getElementById('typeCookies');
const typeLocalStorageEl = document.getElementById('typeLocalStorage');
const typeSessionStorageEl = document.getElementById('typeSessionStorage');
const typeIndexedDBEl = document.getElementById('typeIndexedDB');
const typeReloadEl = document.getElementById('typeReload');

let selectedDomains = [];

function getSelectedDataTypes() {
  const types = [];
  if (typeCookiesEl.checked) types.push('cookies');
  if (typeLocalStorageEl.checked) types.push('localStorage');
  if (typeSessionStorageEl.checked) types.push('sessionStorage');
  if (typeIndexedDBEl.checked) types.push('indexedDB');
  return types;
}

function shouldReload() {
  return typeReloadEl.checked;
}

function showStatus(message, type) {
  statusEl.textContent = message;
  statusEl.className = `status ${type}`;
  statusEl.classList.remove('hidden');
  setTimeout(() => {
    statusEl.classList.add('hidden');
  }, 4000);
}

function updateLogoutButtonState() {
  const hasDomains = selectedDomains.length > 0;
  const hasDataTypes = getSelectedDataTypes().length > 0;
  const willReload = shouldReload();
  const isConfirmed = confirmLogoutEl.checked;
  logoutBtn.disabled = !(hasDomains && (hasDataTypes || willReload) && isConfirmed);
}

function getSuggestedDomains(hostname) {
  const parts = hostname.split('.');
  const domains = [];

  // Current domain (without leading dot)
  domains.push(hostname);

  // Parent domains with leading dot (e.g. .cloud.microsoft)
  if (parts.length >= 3) {
    domains.push('.' + parts.slice(1).join('.'));
  }
  if (parts.length >= 4) {
    domains.push('.' + parts.slice(2).join('.'));
  }

  return domains;
}

function renderDomains(domains) {
  domainListEl.innerHTML = '';
  domains.forEach((domain) => {
    const item = document.createElement('div');
    item.className = 'domain-item';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.value = domain;
    checkbox.checked = true;
    checkbox.addEventListener('change', () => {
      if (checkbox.checked) {
        if (!selectedDomains.includes(domain)) {
          selectedDomains.push(domain);
        }
      } else {
        selectedDomains = selectedDomains.filter((d) => d !== domain);
      }
      updateLogoutButtonState();
    });

    const label = document.createElement('label');
    label.textContent = domain;

    item.appendChild(checkbox);
    item.appendChild(label);
    domainListEl.appendChild(item);
    selectedDomains.push(domain);
  });

  updateLogoutButtonState();
}

// Open settings page when clicking the title
document.querySelector('h1').addEventListener('click', () => {
  browser.runtime.openOptionsPage();
});

// Confirmation checkbox change
confirmLogoutEl.addEventListener('change', () => {
  updateLogoutButtonState();
});

// Data type checkboxes change
[typeCookiesEl, typeLocalStorageEl, typeSessionStorageEl, typeIndexedDBEl, typeReloadEl].forEach((el) => {
  el.addEventListener('change', () => {
    updateLogoutButtonState();
  });
});

logoutBtn.addEventListener('click', async () => {
  const dataTypes = getSelectedDataTypes();
  const willReload = shouldReload();
  if (selectedDomains.length === 0 || (!dataTypes.length && !willReload) || !confirmLogoutEl.checked) return;

  logoutBtn.disabled = true;
  logoutBtn.textContent = 'Clearing data…';
  statusEl.className = 'status hidden';
  statusEl.textContent = '';

  try {
    // Get active tab
    const [tab] = await browser.tabs.query({ active: true, currentWindow: true });

    if (!tab || !tab.url) {
      throw new Error('Could not identify the current tab.');
    }

    // 1. Clear cookies for selected domains (if selected)
    if (dataTypes.includes('cookies')) {
      await browser.runtime.sendMessage({
        type: 'CLEAR_COOKIES',
        domains: selectedDomains
      });
    }

    // 2. Clear storage and optionally reload page (if any storage type or reload selected)
    if (dataTypes.some((t) => t !== 'cookies') || willReload) {
      await browser.tabs.sendMessage(tab.id, {
        type: 'CLEAR_STORAGE_AND_RELOAD',
        dataTypes: dataTypes.filter((t) => t !== 'cookies'),
        reload: willReload
      });
    }

    statusEl.className = 'status success';
    statusEl.textContent = willReload ? 'Success! The page is reloading.' : 'Success! Data cleared.';
  } catch (err) {
    statusEl.className = 'status error';
    statusEl.textContent = 'Error: ' + err.message;
    logoutBtn.disabled = false;
    logoutBtn.textContent = 'Log Out Now';
    updateLogoutButtonState();
  }
});

// On popup open: detect current domain and suggest related domains
(async () => {
  try {
    const [tab] = await browser.tabs.query({ active: true, currentWindow: true });

    if (!tab || !tab.url) {
      currentDomainEl.textContent = 'Could not detect domain.';
      logoutBtn.disabled = true;
      return;
    }

    const url = new URL(tab.url);
    const hostname = url.hostname;
    currentDomainEl.textContent = `Current domain: ${hostname}`;

    const suggested = getSuggestedDomains(hostname);
    renderDomains(suggested);
  } catch (err) {
    currentDomainEl.textContent = 'Error loading domain.';
    console.error(err);
  }
})();