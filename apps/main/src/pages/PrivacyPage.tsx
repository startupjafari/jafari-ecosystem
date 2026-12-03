import { productList, SITES, THEME_COOKIE, THEME_STORAGE_KEY } from '@jafari/shared-utils';
import { LegalLayout } from '../components/LegalLayout';
import { EXTERNAL, GITHUB_ORG_LABEL, GITHUB_ORG_URL } from '../data/links';

/**
 * Describes what the sites actually do. Sources: packages/shared-utils/src/theme.ts
 * (the theme cookie and localStorage), scripts/serve.mjs and deploy/** (static
 * hosting, Referrer-Policy), the QA suite (no third-party requests).
 */
export function PrivacyPage() {
  const domains = [SITES.main.domain, ...productList().map((p) => p.domain)];
  return (
    <LegalLayout
      title="Privacy policy"
      lead="What the JAFARI websites store, what they send and what they do not. The short answer: almost nothing."
      summary={[
        'No accounts, forms, analytics, advertising or trackers.',
        'No requests to third parties. Fonts are served from the site itself.',
        'One functional cookie, only if you choose a theme: it holds "light" or "dark".',
        'The hosting provider may process standard request logs to deliver the pages.',
      ]}
    >
      <h2>What this policy covers</h2>
      <p>
        This policy covers the JAFARI websites: {domains.slice(0, -1).join(', ')} and{' '}
        {domains[domains.length - 1]}. They are static pages: the same files are served to every
        visitor, and nothing on them is personalised.
      </p>
      <p>
        It does not cover the JAFARI products themselves. Charts, Storage, Nano and Terminal are
        software you run on your own machines; this website does not connect to them.
      </p>

      <h2>What we do not collect</h2>
      <p>
        The sites have no accounts, no sign-in, no contact forms, no comments and no newsletter.
        They contain no analytics, advertising, tracking pixels or session recording, and they load
        nothing from third parties: scripts, styles, fonts and images all come from the site you are
        on. The Geist Sans and Geist Mono fonts are self-hosted.
      </p>

      <h2>What is stored on your device</h2>
      <p>
        The theme control in the header and footer lets you choose light, dark or system appearance.
        If you choose light or dark, the sites store that choice in two places:
      </p>
      <ul>
        <li>
          <strong>A cookie named </strong>
          <code>{THEME_COOKIE}</code>. Its value is only <code>light</code> or <code>dark</code>. On
          the real domains it is set for <code>.jafari.tech</code>, so the choice you make on one
          JAFARI site applies on the others. It expires after one year and is marked{' '}
          <code>SameSite=Lax</code> and, over HTTPS, <code>Secure</code>.
        </li>
        <li>
          <strong>Your browser’s local storage</strong>, under the key{' '}
          <code>{THEME_STORAGE_KEY}</code>, with the same value.
        </li>
      </ul>
      <p>
        Choosing “system” removes both. Nothing is stored until you use the control, and neither
        entry identifies you. The cookie is functional: it exists only to remember your choice. You
        can delete both at any time in your browser settings.
      </p>

      <h2>Request data at the hosting level</h2>
      <p>
        Like every website, these pages are delivered by a web server. The hosting provider may
        process standard request data, such as your IP address, the requested address, the time and
        your browser’s user agent, to deliver the pages and keep the service working. JAFARI does
        not add analytics on top of it.
      </p>

      <h2>Links to other websites</h2>
      <p>
        The sites link to GitHub (source code, documentation, issues) and to npm (the JAFARI Charts
        package). These links open in a new tab, and those services have their own privacy policies.
        When you follow a link, your browser sends only the address of the site you came from, not
        the full page address: the sites set the referrer policy{' '}
        <code className="whitespace-nowrap">strict-origin-when-cross-origin</code>.
      </p>

      <h2>Changes to this policy</h2>
      <p>
        If what the sites store or send changes, this page changes first, with a new date at the
        top.
      </p>

      <h2>Contact</h2>
      <p>
        There is no email address for privacy questions. Please open an issue in the relevant
        repository of the{' '}
        <a href={GITHUB_ORG_URL} {...EXTERNAL}>
          {GITHUB_ORG_LABEL}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>{' '}
        organisation on GitHub.
      </p>
    </LegalLayout>
  );
}
