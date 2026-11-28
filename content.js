function getPlaylistRoot() {
  return (
    document.querySelector('ytd-browse[page-subtype="playlist"] #primary') ||
    document.querySelector('ytd-browse[page-subtype="playlist"]') ||
    document.querySelector('#primary') ||
    document
  );
}

function findInsertionPoint(root) {
  // Target the "Manual" sort chip in both YouTube's ViewModel and legacy layouts
  const chipSelectors = [
    '#header yt-chip-view-model',
    '#header .ytChipViewModelHost',
    '#header yt-chip-view-model-host',
    '#header .yt-chip-view-model-host',
    '#header yt-sort-filter-sub-menu-renderer',
    'yt-chip-view-model',
    '.ytChipViewModelHost',
    'yt-chip-view-model-host',
    '.yt-chip-view-model-host',
    'yt-sort-filter-sub-menu-renderer'
  ];

  for (const selector of chipSelectors) {
    const chip = root.querySelector(selector);
    if (chip && chip.parentElement) {
      return { anchor: chip, position: 'afterend', isChip: true };
    }
  }

  // Fallback to playlist header metadata if the sort bar is absent
  const headerSelectors = [
    'yt-page-header-view-model yt-content-metadata-view-model',
    '.yt-page-header-view-model__page-header-content-metadata',
    '#stats.ytd-playlist-byline-renderer',
    'ytd-playlist-byline-renderer'
  ];

  for (const selector of headerSelectors) {
    const header = document.querySelector(selector);
    if (header) {
      return { anchor: header, position: 'beforeend', isChip: false };
    }
  }

  return null;
}

function extractDurationSeconds(item) {
  const badgeSelectors = [
    'yt-thumbnail-badge-view-model .ytBadgeShapeText',
    'yt-thumbnail-badge-view-model .yt-badge-shape__text',
    '.ytBadgeShapeText',
    '.yt-badge-shape__text',
    'badge-shape div',
    'ytd-thumbnail-overlay-time-status-renderer #text',
    'ytd-thumbnail-overlay-time-status-renderer span'
  ];

  for (const selector of badgeSelectors) {
    const badges = item.querySelectorAll(selector);
    for (const badge of badges) {
      const text = badge.textContent.trim();
      if (/^(\d+:)?\d{1,2}:\d{2}$/.test(text)) {
        const parts = text.split(':').map(Number);
        if (parts.length === 2) {
          return parts[0] * 60 + parts[1];
        }
        if (parts.length === 3) {
          return parts[0] * 3600 + parts[1] * 60 + parts[2];
        }
      }
    }
  }

  return 0;
}

function checkAndCalculate() {
  const existingElem = document.getElementById('yt-total-time-extension');

  // Only run on the Watch Later playlist
  if (!window.location.href.includes('list=WL')) {
    if (existingElem) existingElem.remove();
    return;
  }

  const root = getPlaylistRoot();

  // Match both YouTube's new ViewModel cards and legacy playlist video renderers
  const playlistItems = root.querySelectorAll(
    'ytd-playlist-video-renderer, yt-lockup-view-model'
  );

  let totalSeconds = 0;
  playlistItems.forEach((item) => {
    totalSeconds += extractDurationSeconds(item);
  });

  const totalMinutes = Math.round(totalSeconds / 60);
  const hrs = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  const totalTimeText = `Total play time: ${hrs} h ${mins} min`;

  let displayElem = existingElem;

  if (!displayElem || !displayElem.isConnected) {
    const target = findInsertionPoint(root);
    if (!target) return;

    // Force the chip's immediate parent container into a horizontal, non-wrapping flex row
    if (target.isChip && target.anchor.parentElement) {
      const parent = target.anchor.parentElement;
      parent.style.setProperty('display', 'flex', 'important');
      parent.style.setProperty('flex-direction', 'row', 'important');
      parent.style.setProperty('align-items', 'center', 'important');
      parent.style.setProperty('flex-wrap', 'nowrap', 'important');
      parent.style.setProperty('overflow', 'visible', 'important');

      const chipBar = parent.closest('chip-bar-view-model');
      if (chipBar) {
        chipBar.style.setProperty('overflow', 'visible', 'important');
      }
    }

    displayElem = document.createElement('span');
    displayElem.id = 'yt-total-time-extension';
    displayElem.style.marginLeft = '16px';
    displayElem.style.fontWeight = '500';
    displayElem.style.fontSize = '14px';
    displayElem.style.lineHeight = '20px';
    displayElem.style.color = 'var(--yt-spec-text-primary, #ffffff)';
    displayElem.style.whiteSpace = 'nowrap';
    displayElem.style.flexShrink = '0';
    displayElem.style.display = 'inline-flex';
    displayElem.style.alignItems = 'center';

    target.anchor.insertAdjacentElement(target.position, displayElem);
  }

  if (displayElem.textContent !== totalTimeText) {
    displayElem.textContent = totalTimeText;
  }
}

// Listen to YouTube SPA navigation and data update events
window.addEventListener('yt-navigate-finish', checkAndCalculate);
window.addEventListener('yt-page-data-updated', checkAndCalculate);

// Recalculate as more videos lazy-load while scrolling
let debounceTimeout;
const observer = new MutationObserver(() => {
  clearTimeout(debounceTimeout);
  debounceTimeout = setTimeout(checkAndCalculate, 400);
});
observer.observe(document.body, { childList: true, subtree: true });

// Initial execution
checkAndCalculate();