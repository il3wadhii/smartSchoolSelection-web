import type { Metadata } from 'next'
import Link from 'next/link'

// DRAFT — PENDING LEGAL REVIEW. Plain-language English draft written only from facts verified in the code
// on 2026-12-24 (web/src/lib/auth.ts: cookies user_token + user_user, 30 days, SameSite=Strict;
// localStorage keys for compare/saved/family/look). Placeholders must be filled by the owner. Not legal advice.
//
// BANNER JUDGEMENT: our own cookies/storage are all strictly necessary or purely on-device preferences, so we
// do not add a consent banner. CAVEAT for the reviewer: the Google Maps embed on a school's Location tab is a
// third-party service that may set its own cookies; it is disclosed below. If legal advice says that needs
// consent, the cheapest fix is a click-to-load map on that tab (one-line notice + button) rather than a banner.

export const metadata: Metadata = {
  title: 'Cookies and storage — Smart School Selection',
  description: 'The small pieces of information the site keeps in your browser, and why.',
}

export default function CookiesPage() {
  return (
    <article className="prev-legal">
      <h1>Cookies and storage</h1>
      <p className="prev-legal-meta">Last updated: [DATE]</p>

      <p>
        We use only the storage the site needs to work. We do not use advertising, analytics or tracking cookies, so
        there is no cookie banner asking you to accept them.
      </p>

      <h2>Cookies we set</h2>
      <p>These two are set only when you sign in. They are needed to keep you signed in, so they are “necessary”.</p>
      <table className="prev-legal-tbl">
        <thead>
          <tr><th scope="col">Name</th><th scope="col">What it is for</th><th scope="col">How long</th></tr>
        </thead>
        <tbody>
          <tr><td>user_token</td><td>Proves you are signed in when the site asks our server for fees and seats.</td><td>30 days, or until you sign out</td></tr>
          <tr><td>user_user</td><td>Remembers your name and account details so the site can greet you and show your account.</td><td>30 days, or until you sign out</td></tr>
        </tbody>
      </table>
      <p>Both cookies are sent only to our own site (not to other companies). Signing out removes them.</p>

      <h2>Information kept on your device</h2>
      <p>
        The site also keeps a few preferences in your browser’s local storage. This stays on your device and is not
        sent to us.
      </p>
      <ul>
        <li>Your compare list</li>
        <li>Your saved schools</li>
        <li>Your family set-up for the cost calculator</li>
        <li>Your Day or Night look</li>
      </ul>
      <p>You can clear all of this from your browser’s settings. The site will then start fresh.</p>

      <h2>Other companies’ content</h2>
      <p>
        Some pages load content from other companies. They can see your IP address and may set their own cookies, and
        we do not control that:
      </p>
      <ul>
        <li>Maps use background tiles from OpenStreetMap.</li>
        <li>The map on a school’s “Location” tab is an embedded Google Map.</li>
        <li>Some school logos and photos are served from Cloudinary.</li>
      </ul>
      <p>See the <Link href="/preview/privacy">Privacy Policy</Link> for more.</p>

      <h2>Questions</h2>
      <p>Write to [CONTACT EMAIL]. [COMPANY LEGAL NAME], licence no. [LICENCE NO.], [ADDRESS].</p>
    </article>
  )
}
