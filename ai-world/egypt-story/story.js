(() => {
  'use strict';

  const story = document.querySelector('#story');
  const outcome = document.querySelector('#outcome');
  const reaction = document.querySelector('#reaction');
  const shareButton = document.querySelector('#share');
  const shareStatus = document.querySelector('#share-status');
  const world = document.querySelector('#enter-world');

  for (const choice of document.querySelectorAll('[data-choice]')) {
    choice.addEventListener('click', () => {
      reaction.textContent = choice.dataset.reaction;
      story.open = true;
      outcome.focus({ preventScroll: true });
      story.scrollIntoView({ block: 'start' });
    });
  }

  const incoming = new URLSearchParams(location.search);
  const source = incoming.get('utm_source');
  const campaign = incoming.get('utm_campaign');
  if (['threads', 'line', 'reader_share'].includes(source) && ['nile_story_a', 'nile_story_b'].includes(campaign)) {
    const destination = new URL(world.getAttribute('href'), location.href);
    destination.searchParams.set('utm_source', source);
    destination.searchParams.set('utm_medium', source === 'line' ? 'messaging' : source === 'threads' ? 'social' : 'referral');
    destination.searchParams.set('utm_campaign', campaign.replace('story', 'enter'));
    world.href = destination.href;
  }

  shareButton.addEventListener('click', async () => {
    const url = new URL(document.querySelector('link[rel="canonical"]').href);
    url.searchParams.set('utm_source', 'reader_share');
    url.searchParams.set('utm_medium', 'referral');
    url.searchParams.set('utm_campaign', 'nile_story_a');
    if (navigator.share) {
      try {
        await navigator.share({ title: document.title, url: url.href });
        return;
      } catch (error) {
        if (error.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url.href);
      shareStatus.textContent = shareButton.dataset.copied;
    } catch {
      const link = document.createElement('a');
      link.href = url.href;
      link.textContent = url.href;
      shareStatus.replaceChildren(link);
    }
  });

  document.documentElement.classList.add('js');
})();
