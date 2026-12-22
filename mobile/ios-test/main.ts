// This entry point is only built for the separately installed HH TEST app.
import {publicConfig, testEnvironment} from '../../src/config';
import './native.css';

if (!testEnvironment || publicConfig.url !== 'https://ybizqfghnplcxlmlhvyn.supabase.co') {
  throw new Error('HH Test requires the staging project.');
}

// Non-app pages live on the TEST website. Keep them out of the app WebView.
document.addEventListener('click', event => {
  const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href]');
  const href = link && link.getAttribute('href');
  if (!href || !/^\.\/(about|admin|privacy|terms|test-guide|home)\.html([?#]|$)/.test(href)) return;
  event.preventDefault();
  window.open(new URL(href, 'https://test.hhfamily.ca/').href, '_blank', 'noopener');
});

void import('../../src/main');
