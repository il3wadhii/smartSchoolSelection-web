import type { Metadata } from 'next'
import Link from 'next/link'

// DRAFT — PENDING LEGAL REVIEW. Plain-language English draft written only from facts verified in the code
// on 2026-12-24. Every [PLACEHOLDER] must be filled by the owner; do not publish with placeholders left.
// Not legal advice. Arabic version is parked.

export const metadata: Metadata = {
  title: 'Privacy Policy — Smart School Selection',
  description: 'What Smart School Selection collects, why, and what you can ask us to do.',
}

export default function PrivacyPage() {
  return (
    <article className="prev-legal">
      <h1>Privacy Policy</h1>
      <p className="prev-legal-meta">Last updated: [DATE]</p>

      <p>
        Smart School Selection is a free guide that helps parents in Kuwait find and compare private schools and
        nurseries. This page explains, in plain words, what we collect and what we do with it.
      </p>

      <h2>Who we are</h2>
      <p>
        The guide is run by [COMPANY LEGAL NAME], licence no. [LICENCE NO.], at [ADDRESS]. In this page “we” means
        that company. You can reach us at [CONTACT EMAIL].
      </p>

      <h2>No tracking, no ads</h2>
      <p>
        We do not use analytics, advertising or tracking tools on the site. We do not sell your information.
      </p>

      <h2>What you can do without an account</h2>
      <p>
        You can browse schools, use the map, compare schools and save a shortlist without signing up. Your compare
        list, saved schools, family set-up and Day/Night choice are kept only on your own device (see the{' '}
        <Link href="/preview/cookies">Cookies and storage</Link> page). We do not receive them.
      </p>
      <p>
        School fees and open seats are shown only to signed-in parents. Creating the free account is how you unlock
        them.
      </p>

      <h2>What we collect when you create an account</h2>
      <ul>
        <li>First name and last name</li>
        <li>Email address</li>
        <li>Phone number</li>
        <li>Gender</li>
        <li>Password. We keep it only in scrambled (hashed) form, so we cannot read it.</li>
      </ul>
      <p>We use this to create your account, sign you in and show you the fees and seats that are for signed-in parents.</p>

      <h2>Children entries</h2>
      <p>
        If you add children to “My family” so the cost calculator can work, we store only a nickname and a birth
        month for each child. We do not ask for a child’s full name, date of birth, photo or school. Children
        entries are deleted when your account is deleted.
      </p>

      <h2>Reviews</h2>
      <p>
        If you rate or review a school, your review is public. It shows your first name and the first letter of your
        last name, for example “Noura A.”.
      </p>

      <h2>Seat alerts</h2>
      <p>
        If you ask to be told when a seat opens at a school, we send you an email about it, to the address on your
        account. We send these emails only if you switch the alert on. You can remove an alert at any time.
      </p>

      <h2>The assistant</h2>
      <p>
        The parents’ assistant (the chat) runs on our own server with a local model. What you type is not sent to
        online AI services and we do not keep the conversation.
      </p>

      <h2>Maps and your location</h2>
      <p>
        The “Locate me” button on the map asks your browser for your position, only after you press it. Your browser
        asks your permission first. The position is used on your screen to show schools near you; it is not sent to
        us and we do not store it.
      </p>

      <h2>Other services that see your visit</h2>
      <p>
        Parts of the site load content from other companies, which means they can see your IP address and browser
        details when that content loads:
      </p>
      <ul>
        <li>The map background tiles come from OpenStreetMap.</li>
        <li>The map on a school’s “Location” tab is an embedded Google Map.</li>
        <li>Some school logos and photos are served from Cloudinary.</li>
      </ul>
      <p>
        Emails (such as seat alerts) are sent through an email provider. [CONFIRM WITH OWNER: name of the email provider
        to list here.] We do not share your details with schools. [CONFIRM WITH OWNER: this statement.]
      </p>

      <h2>How long we keep things</h2>
      <p>
        We keep your account details until you ask us to delete your account. [CONFIRM WITH OWNER: any fixed
        retention periods, e.g. for backups.] Our database is backed up every night, so a deleted account can remain
        in a backup copy for a limited time. [CONFIRM WITH OWNER: how long backups are kept.]
      </p>

      <h2>Your choices</h2>
      <ul>
        <li>Ask to see the details we hold about you.</li>
        <li>Ask us to correct them.</li>
        <li>Ask us to delete your account. This also deletes your children entries.</li>
        <li>Stop seat-alert emails by removing the alert.</li>
        <li>Clear the information kept on your device at any time from your browser settings.</li>
      </ul>
      <p>Write to us at [CONTACT EMAIL]. [CONFIRM WITH OWNER: how quickly we reply.]</p>

      <h2>Children</h2>
      <p>
        The guide is for parents and guardians. Children do not create accounts. [CONFIRM WITH OWNER: minimum age for
        an account.]
      </p>

      <h2>Security</h2>
      <p>
        We run the site on our own server and back it up every night. Passwords are stored hashed. No system is
        perfectly secure, so please use a password you do not use elsewhere.
      </p>

      <h2>Changes to this page</h2>
      <p>If we change what we collect, we will update this page and its “Last updated” date.</p>

      <h2 id="contact">Contact</h2>
      <p>
        [COMPANY LEGAL NAME]<br />
        Licence no. [LICENCE NO.]<br />
        [ADDRESS]<br />
        Email: [CONTACT EMAIL]
      </p>
    </article>
  )
}
