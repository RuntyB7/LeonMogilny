// Site chrome that works with or without the game: navigation toggle and the settings dialog.
export function initSiteChrome({ nav, menu, settingsToggle, settings, onSettingsClosed }) {
  menu.addEventListener('click', () => {
    nav.hidden = !nav.hidden;
    menu.setAttribute('aria-expanded', String(!nav.hidden));
  });
  settingsToggle.addEventListener('click', () => { if (!settings.open) settings.showModal(); });
  settings.addEventListener('close', onSettingsClosed);
  // Buttons ship disabled so they are inert until this script runs.
  menu.disabled = false;
  settingsToggle.disabled = false;
}
