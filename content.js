function checkAndCalculate() {
  // Safeguard: Only execute logic when actively on the Watch Later page
  if (!window.location.href.includes('list=WL')) {
    const existingElement = document.getElementById('yt-chip-total-time-wrapper');
    if (existingElement) existingElement.remove();
    return;
  }

  // 1. ISOLATED CALCULATION: Sum times from playlist video rows only
  const playlistItems = document.querySelectorAll('ytd-playlist-video-renderer, ytd-playlist-panel-video-renderer');
  let totalSeconds = 0;

  playlistItems.forEach(item => {
    const badge = item.querySelector('.ytBadgeShapeText') || 
                  item.querySelector('ytd-thumbnail-overlay-time-status-renderer span') ||
                  item.querySelector('#text.ytd-thumbnail-overlay-time-status-renderer');
    
    if (badge) {
      const text = badge.textContent.trim();
      if (/^(\d+:)?\d+:\d+$/.test(text)) {
        const parts = text.split(':').map(Number);
        if (parts.length === 2) {
          totalSeconds += (parts[0] * 60) + parts[1];
        } else if (parts.length === 3) {
          totalSeconds += (parts[0] * 3600) + (parts[1] * 60) + parts[2];
        }
      }
    }
  });

  // Calculate and round to nearest minute
  const totalMinutesTotal = Math.round(totalSeconds / 60);
  const hrs = Math.floor(totalMinutesTotal / 60);
  const mins = totalMinutesTotal % 60;
  
  const totalTimeText = `Total play time: ${hrs} h ${mins} min`;

  // 2. POSITIONING & ANTI-TRUNCATION FIX
  const chipHost = document.querySelector('yt-chip-view-model-host') || 
                   document.querySelector('.yt-chip-view-model-host') ||
                   document.querySelector('ytChipViewModelHost') ||
                   document.querySelector('.ytChipViewModelHost');

  if (chipHost && chipHost.parentElement) {
    const targetContainerActual = chipHost.parentElement;

    let wrapper = document.getElementById('yt-chip-total-time-wrapper');
    let displayElem = document.getElementById('yt-total-time-extension');

    if (!wrapper) {
      // Create an inline layout row that prevents horizontal squeezing
      wrapper = document.createElement('div');
      wrapper.id = 'yt-chip-total-time-wrapper';
      wrapper.style.display = 'inline-flex';
      wrapper.style.alignItems = 'center';
      wrapper.style.gap = '16px'; // Clean space to the right of the Manual selector
      wrapper.style.flexShrink = '0'; // Prevents YouTube from compressing the row bounds

      displayElem = document.createElement('span');
      displayElem.id = 'yt-total-time-extension';
      displayElem.style.fontWeight = '500';
      displayElem.style.fontSize = '14px';
      displayElem.style.color = 'var(--yt-spec-text-primary, #ffffff)';
      
      // CRITICAL FIXES: Prevents truncation and horizontal scroll layout bugs
      displayElem.style.whiteSpace = 'nowrap'; 
      displayElem.style.flexShrink = '0';      
      displayElem.style.display = 'inline-block';

      // Re-arrange elements inside the DOM structure smoothly
      targetContainerActual.insertBefore(wrapper, chipHost);
      wrapper.appendChild(chipHost);
      wrapper.appendChild(displayElem);
    }

    // Assign the text safely
    displayElem.textContent = totalTimeText;
  }
}

// Global UI listeners to handle YouTube's SPA navigation architecture
window.addEventListener('yt-navigate-finish', checkAndCalculate);

let debounceTimeout;
const observer = new MutationObserver(() => {
  clearTimeout(debounceTimeout);
  debounceTimeout = setTimeout(checkAndCalculate, 500);
});
observer.observe(document.body, { childList: true, subtree: true });

// Initial script execution profile
checkAndCalculate();