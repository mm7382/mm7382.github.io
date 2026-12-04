(() => {
  const control = document.querySelector('[data-guide-language]');
  const current = control?.querySelector('[aria-current="page"]')?.hreflang;
  if (!current) return;
  const requested = new URL(location.href).searchParams.get('lang');
  const selected = [...control.querySelectorAll('a')].find(link => link.hreflang === requested);
  if (selected && requested !== current) {
    const destination = new URL(selected.href);
    destination.hash = location.hash;
    location.replace(destination);
    return;
  }
  try {
    localStorage.setItem('mal.siteLanguage.v1', current);
  } catch {
    // Language links still work with storage disabled.
  }
})();
