import type { Metadata } from 'next'
import Link from 'next/link'

// DRAFT — PENDING LEGAL REVIEW. Plain-language English draft written only from facts verified in the code
// on 2026-12-24 (free guide, fees/seats for signed-in parents, schools update their own fees and seats in
// the schools portal, reviews). Everything in [BRACKETS] must be decided/filled by the owner. Not legal advice.

export const metadata: Metadata = {
  title: 'Terms of use — Smart School Selection',
  description: 'The rules for using the Smart School Selection guide.',
}

export default function TermsPage() {
  return (
    <article className="prev-legal">
      <h1>Terms of use</h1>
      <p className="prev-legal-meta">Last updated: [DATE]</p>

      <p>
        These terms are an agreement between you and [COMPANY LEGAL NAME], licence no. [LICENCE NO.], [ADDRESS]
        (“we”). By using the Smart School Selection guide or creating an account you agree to them. Please also read
        our <Link href="/preview/privacy">Privacy Policy</Link> and the <Link href="/preview/cookies">Cookies and storage</Link> page.
      </p>

      <h2>What the guide is</h2>
      <p>
        Smart School Selection is a free guide for parents in Kuwait to find and compare private schools and nurseries.
        It does not charge parents. It is not a school, an admissions office or an agent of any school. Listing a
        school does not mean we endorse it, and it does not mean the school is our partner.
      </p>

      <h2>Information about schools</h2>
      <p>
        Fees, open seats, extra charges and other details come from the schools, who keep them up to date, and from
        public information. Fees and seats can change at any time. We try to keep the guide accurate but we cannot
        promise it is complete or current. Please confirm fees, seats and admission rules with the school before you
        decide or pay anything. A seat shown as open is not a reservation.
      </p>
      <p>
        The cost calculator and comparison tools give estimates from the figures we hold. They are for guidance and
        are not an offer from any school.
      </p>

      <h2>Your account</h2>
      <ul>
        <li>Fees and seats are shown only to signed-in parents. Creating an account is free.</li>
        <li>Give accurate details and keep your password private. You are responsible for what happens under your account.</li>
        <li>You must be an adult parent or guardian. [CONFIRM WITH OWNER: minimum age.]</li>
        <li>You can ask us to delete your account at any time by writing to [CONTACT EMAIL].</li>
      </ul>

      <h2>Reviews and ratings</h2>
      <p>
        If you post a rating or review, it must be your honest experience, must not be abusive, unlawful or
        misleading, and must not include other people’s private details. Reviews appear with your first name and the
        first letter of your last name. We may remove content that breaks these rules. [CONFIRM WITH OWNER: how
        reviews are moderated and how a school can ask for a review to be checked.]
      </p>

      <h2>Using the site</h2>
      <ul>
        <li>Do not try to break, overload or get around the security of the site.</li>
        <li>Do not copy the guide’s data in bulk or resell it. [CONFIRM WITH OWNER.]</li>
        <li>Do not use the assistant to produce unlawful or harmful content. The assistant gives general help from the
          guide’s information and can make mistakes; check anything important with the school.</li>
      </ul>

      <h2>Seat-alert emails</h2>
      <p>If you switch on an alert for a school and grade, we email you when a seat opens. You can remove the alert at any time.</p>

      <h2>Our content and school logos</h2>
      <p>
        The design and text of the guide belong to [COMPANY LEGAL NAME]. School names, logos and photos belong to the
        schools. [CONFIRM WITH OWNER: written permission from schools to show their logos and photos.]
      </p>

      <h2>Limits on our responsibility</h2>
      <p>
        The guide is provided “as is”. To the extent the law allows, we are not responsible for decisions you make
        based on it, for mistakes in information supplied by schools, or for the site being unavailable from time to
        time. [LEGAL REVIEW: wording of the limitation of liability under Kuwaiti law.]
      </p>

      <h2>Changes and ending</h2>
      <p>
        We may change the guide or these terms. When we change the terms we will update the date above. You can stop
        using the guide at any time. We may close an account that breaks these terms.
      </p>

      <h2>Law and disputes</h2>
      <p>[GOVERNING LAW AND COURTS — to be set by the owner with legal advice.]</p>

      <h2>Contact</h2>
      <p>[COMPANY LEGAL NAME], licence no. [LICENCE NO.], [ADDRESS]. Email: [CONTACT EMAIL].</p>
    </article>
  )
}
