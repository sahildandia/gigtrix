const particulars = [
  ['Programme Name', 'GIGTRIX Campus Ambassador Programme'],
  ['Cohort', '2027–28'],
  ['Tenure', '6 Months'],
  ['Geographical Scope', 'Pan India'],
  ['Initial Cohort Intake', '250 Campus Ambassadors'],
]

const timeline = [
  ['Before Month 1', 'Onboarding', 'Selection, verification, agreement and orientation'],
  ['Month 1', 'Foundation', 'Introduction, awareness and initial student outreach'],
  ['Month 2', 'Promotion', 'Social media promotion and campus awareness'],
  ['Month 3', 'Engagement', 'Community participation and opportunity promotion'],
  ['Month 4', 'Community Building', 'Student collaborations and event participation'],
  ['Month 5', 'Expansion', 'Network growth and campus-level initiatives'],
  ['Month 6', 'Final Evaluation', 'Final outreach, reporting and performance review'],
]

const monthlyTargets = [
  {
    title: 'Month 1 – Foundation and Introduction',
    items: [
      'Complete the official onboarding and orientation.',
      'Introduce GIGTRIX to at least 15 relevant students.',
      'Share at least 2 approved GIGTRIX promotional updates.',
      'Understand the objectives, activities and communication guidelines of GIGTRIX.',
      'Submit the first monthly progress report.',
    ],
  },
  {
    title: 'Month 2 – Awareness and Promotion',
    items: [
      'Reach at least 20 additional relevant students.',
      'Share at least 2 official promotional updates.',
      'Encourage interested students to connect with GIGTRIX.',
      'Identify relevant college clubs and student communities.',
      'Submit the monthly progress report.',
    ],
  },
  {
    title: 'Month 3 – Engagement and Participation',
    items: [
      'Reach at least 20 additional relevant students.',
      'Promote at least one GIGTRIX event, activity or opportunity.',
      'Encourage genuine student participation.',
      'Share feedback and suggestions with the core team.',
      'Submit the monthly progress report.',
    ],
  },
  {
    title: 'Month 4 – Community Building',
    items: [
      'Reach at least 20 additional relevant students.',
      'Identify potential student collaborations.',
      'Support at least one approved community-building activity.',
      'Maintain consistent communication and reporting.',
      'Submit the monthly progress report.',
    ],
  },
  {
    title: 'Month 5 – Expansion and Promotion',
    items: [
      'Reach at least 20 additional relevant students.',
      'Promote active GIGTRIX initiatives.',
      'Help expand awareness beyond the immediate college network.',
      'Suggest opportunities for future collaborations.',
      'Submit the monthly progress report.',
    ],
  },
  {
    title: 'Month 6 – Final Activities and Evaluation',
    items: [
      'Reach at least 15 additional relevant students.',
      'Complete pending programme responsibilities.',
      'Submit the final performance report.',
      'Participate in the final evaluation.',
      'Complete the programme handover, if applicable.',
    ],
  },
]

const evaluationCriteria = [
  ['Student outreach and genuine engagement', '25%'],
  ['Promotional and social media activities', '20%'],
  ['Community building and participation', '20%'],
  ['Consistency and reporting', '20%'],
  ['Professionalism and teamwork', '15%'],
]

const officialInfo = [
  ['Organisation', 'GIGTRIX'],
  ['Tagline', 'Explore. Connect. Compete. Grow.'],
  ['Instagram', '@officialgigtrix'],
  ['LinkedIn', 'https://www.linkedin.com/company/gigtrix26/'],
  ['Programme', 'Campus Ambassador Programme – 2027–28 Cohort'],
  ['Tenure', 'Six Months'],
  ['Geographical Scope', 'Pan India'],
]

function Heading({ children }) {
  return (
    <h3 className="mt-8 border-b border-ink-950/10 pb-2 font-display text-lg font-bold tracking-tight text-ink-950 first:mt-0 sm:text-xl">
      {children}
    </h3>
  )
}

function SubHeading({ children }) {
  return <h4 className="mt-5 font-display text-sm font-bold text-ink-900 sm:text-[0.95rem]">{children}</h4>
}

function SimpleTable({ headers, rows, rightLast = false }) {
  return (
    <div className="mt-3 overflow-x-auto rounded-xl border border-ink-950/10">
      <table className="w-full border-collapse text-left text-xs sm:text-sm">
        <thead className="bg-ink-900 text-white">
          <tr>
            {headers.map((h, i) => (
              <th
                key={h}
                className={`px-3 py-2.5 font-semibold sm:px-4 ${
                  rightLast && i === headers.length - 1 ? 'text-right' : ''
                }`}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-ink-950/10 bg-white">
          {rows.map((row, idx) => (
            <tr key={idx} className={idx % 2 === 1 ? 'bg-mist-50/70' : 'bg-white'}>
              {row.map((cell, ci) => (
                <td
                  key={ci}
                  className={`break-words px-3 py-2.5 align-top text-ink-700 sm:px-4 ${
                    ci === 0 ? 'font-semibold text-ink-950' : ''
                  } ${rightLast && ci === row.length - 1 ? 'whitespace-nowrap text-right font-semibold text-ink-950' : ''}`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/**
 * Full verbatim GIGTRIX Campus Ambassador Agreement (2027–28 Cohort | Pan India).
 */
export function AmbassadorAgreementContent() {
  return (
    <div className="space-y-4 text-sm leading-relaxed text-ink-700 [&_ol]:mt-2.5 [&_ol]:list-decimal [&_ol]:space-y-1.5 [&_ol]:pl-5 [&_ul]:mt-2.5 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
      {/* Header */}
      <div className="rounded-2xl border border-ink-950/10 bg-mist-50 px-5 py-6 text-center">
        <p className="font-mono text-[0.7rem] font-semibold tracking-[0.22em] text-electric-600 uppercase">
          GIGTRIX
        </p>
        <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-ink-950 sm:text-3xl">
          Campus Ambassador Agreement
        </h2>
        <p className="mt-1 font-mono text-xs font-medium tracking-wider text-ink-600 uppercase">
          2027–28 Cohort | Pan India
        </p>
        <p className="mt-1 text-xs italic text-ink-500">Explore. Connect. Compete. Grow.</p>
      </div>

      <SimpleTable headers={['Agreement Detail', 'Particulars']} rows={particulars} />

      <Heading>1. Parties to the Agreement</Heading>
      <p>This Agreement is entered into between:</p>
      <p>
        <strong className="text-ink-950">GIGTRIX</strong>, an early-stage student-led technology,
        innovation and startup community, represented by its authorised founding team (hereinafter
        referred to as &ldquo;GIGTRIX&rdquo;, &ldquo;the Organisation&rdquo; or &ldquo;the
        Programme&rdquo;).
      </p>
      <p>
        And the applying student (providing Full Name, College/University Name, Course/Programme,
        Academic Year, City, State, Email Address, Contact Number, Instagram Profile, and LinkedIn
        Profile via the official application form), hereinafter referred to as the &ldquo;Campus
        Ambassador&rdquo; or &ldquo;Ambassador&rdquo;. Both parties agree to comply with the terms
        and conditions stated in this Agreement.
      </p>

      <Heading>2. About GIGTRIX</Heading>
      <p>
        GIGTRIX is a student-focused technology, innovation and startup community established to
        connect students with opportunities, ideas, experiences and collaborations. Its primary
        focus areas include:
      </p>
      <ul>
        <li>Technology and Innovation</li>
        <li>Startups and Entrepreneurship</li>
        <li>Hackathons and Competitions</li>
        <li>Student Collaboration</li>
        <li>Events and Opportunities</li>
        <li>Skill Development</li>
        <li>Networking and Community Building</li>
      </ul>
      <p>
        The GIGTRIX Campus Ambassador Programme is designed to establish a student network across
        India and encourage active participation in the technology and innovation ecosystem.
      </p>

      <Heading>3. Appointment and Tenure</Heading>
      <ol>
        <li>The selected candidate will be appointed as a GIGTRIX Campus Ambassador – 2027–28 Cohort.</li>
        <li>The appointment will be valid for a period of six (6) months from the official joining date.</li>
        <li>The Ambassador&apos;s tenure will be mentioned in their individual appointment letter.</li>
        <li>The programme will operate across India.</li>
        <li>The Ambassador must complete onboarding and sign this Agreement before commencing official activities.</li>
        <li>Continuation of the appointment will depend on consistent participation, satisfactory performance and compliance with programme policies.</li>
        <li>Any extension or renewal will require written approval from GIGTRIX.</li>
        <li>The Ambassador must personally perform the assigned responsibilities and cannot transfer their position to another individual.</li>
      </ol>

      <Heading>4. Six-Month Programme Timeline</Heading>
      <SimpleTable headers={['Timeline', 'Phase', 'Activities']} rows={timeline} />
      <p>
        GIGTRIX may communicate specific campaigns, events, deadlines and activity schedules
        throughout the six-month tenure.
      </p>

      <Heading>5. Roles and Responsibilities</Heading>
      <p>The Campus Ambassador will be responsible for:</p>
      <ol>
        <li>Representing GIGTRIX professionally within their college and student network.</li>
        <li>Introducing GIGTRIX to relevant students and communities.</li>
        <li>Promoting officially approved GIGTRIX announcements, posters and initiatives.</li>
        <li>Sharing relevant hackathons, competitions, events and opportunities.</li>
        <li>Encouraging interested students to connect with GIGTRIX&apos;s official platforms.</li>
        <li>Helping increase genuine community participation and awareness.</li>
        <li>Identifying potential college clubs, student communities and collaboration opportunities.</li>
        <li>Sharing relevant student feedback, suggestions and opportunities with the core team.</li>
        <li>Participating in official online meetings and assigned programme activities.</li>
        <li>Submitting monthly progress reports within the prescribed deadlines.</li>
        <li>Maintaining professional communication with the GIGTRIX team.</li>
        <li>Supporting authorised promotional campaigns and community-building initiatives.</li>
        <li>Following the organisation&apos;s branding, communication and conduct guidelines.</li>
        <li>Maintaining consistency throughout the six-month appointment.</li>
      </ol>
      <p>
        The Ambassador is expected to act responsibly and independently while following the
        instructions communicated by the authorised GIGTRIX team.
      </p>

      <Heading>6. Monthly Targets and Performance Expectations</Heading>
      <p>
        The following targets establish the expected level of participation throughout the
        programme.
      </p>
      {monthlyTargets.map((m) => (
        <div key={m.title}>
          <SubHeading>{m.title}</SubHeading>
          <ul>
            {m.items.map((it) => (
              <li key={it}>{it}</li>
            ))}
          </ul>
        </div>
      ))}
      <SubHeading>Target Conditions</SubHeading>
      <ol>
        <li>Targets are programme expectations and not guaranteed outcomes.</li>
        <li>Quality of engagement will be prioritised over inflated numbers.</li>
        <li>Duplicate registrations, fake accounts and artificial engagement will not be counted.</li>
        <li>Students must never be forced or repeatedly pressured to join GIGTRIX.</li>
        <li>GIGTRIX may reasonably adjust targets based on programme activities and opportunities.</li>
        <li>All activities must comply with the organisation&apos;s policies and applicable laws.</li>
      </ol>

      <Heading>7. Reporting and Communication</Heading>
      <ol>
        <li>Each Ambassador must submit one monthly progress report.</li>
        <li>Reports must be submitted using the official reporting method shared by GIGTRIX.</li>
        <li>
          Reports may include:
          <ul>
            <li>Number of students approached.</li>
            <li>Number of genuinely interested students.</li>
            <li>Promotional activities completed.</li>
            <li>Social media links and screenshots.</li>
            <li>Events and initiatives promoted.</li>
            <li>Collaboration opportunities identified.</li>
            <li>Student feedback and suggestions.</li>
          </ul>
        </li>
        <li>The Ambassador must provide genuine and accurate information in every report.</li>
        <li>Supporting evidence may be requested by GIGTRIX for verification.</li>
        <li>The Ambassador must communicate any difficulty in completing assigned activities within a reasonable time.</li>
        <li>Repeated failure to submit reports without valid explanation may affect performance evaluation and continuation.</li>
      </ol>
      <p>
        GIGTRIX may maintain official communication groups and organise periodic online meetings
        for coordination.
      </p>

      <Heading>8. Strict Code of Conduct</Heading>
      <p>
        Every Campus Ambassador must maintain professionalism, honesty, integrity and respect
        throughout the appointment. The following activities are strictly prohibited:
      </p>
      <ol>
        <li>Sharing false, misleading or unverified information in GIGTRIX&apos;s name.</li>
        <li>Using abusive, discriminatory, threatening or offensive language.</li>
        <li>Spamming students, colleges, social media accounts or public groups.</li>
        <li>Forcing or misleading students into joining GIGTRIX.</li>
        <li>Organising unofficial activities or announcing unapproved opportunities in GIGTRIX&apos;s name.</li>
        <li>Making unauthorised promises regarding jobs, internships, placements, sponsorships, rewards or certificates.</li>
        <li>Collecting registration fees, donations or other payments on behalf of GIGTRIX without written authorisation.</li>
        <li>Sharing confidential information, internal documents or private student data without permission.</li>
        <li>Engaging in harassment, intimidation, discrimination or inappropriate behaviour.</li>
        <li>Misrepresenting their position, responsibilities or authority within GIGTRIX.</li>
        <li>Deliberately damaging the reputation, relationships or operations of GIGTRIX.</li>
        <li>Engaging in any unlawful or unethical activity while representing the organisation.</li>
      </ol>
      <p>
        Violations may result in a warning, suspension or termination depending on their nature
        and seriousness.
      </p>

      <Heading>9. Duplicate Entries and Fraud Prevention Policy</Heading>
      <p>
        GIGTRIX follows a strict policy against duplicate registrations, fraudulent reporting and
        manipulation of programme performance. The following activities are prohibited:
      </p>
      <ol>
        <li>Submitting multiple applications using different email addresses, phone numbers or identities to obtain multiple positions or benefits.</li>
        <li>Creating fake or duplicate student registrations to artificially increase outreach numbers or performance scores.</li>
        <li>Submitting the same student&apos;s information multiple times and claiming it as separate outreach.</li>
        <li>Claiming another Ambassador&apos;s work, activities or achievements as one&apos;s own.</li>
        <li>Submitting fabricated screenshots, edited proofs, false reports or manipulated participation records.</li>
        <li>Creating fake social media engagement or artificial followers to improve performance rankings.</li>
        <li>Manipulating referral counts, event participation records, registrations or reward eligibility.</li>
        <li>Using another person&apos;s identity or personal information without authorisation.</li>
      </ol>
      <SubHeading>Disciplinary Action</SubHeading>
      <ul>
        <li>Duplicate or invalid entries may be rejected and excluded from performance calculations.</li>
        <li>Verified fraudulent reporting may lead to cancellation of associated performance credits.</li>
        <li>Serious or deliberate violations may result in immediate suspension pending investigation.</li>
        <li>Repeated or established fraudulent activities may result in permanent termination from the programme.</li>
        <li>GIGTRIX reserves the right to review records and request reasonable supporting evidence.</li>
      </ul>

      <Heading>10. Misuse of GIGTRIX Name, Brand Identity and Authority</Heading>
      <p>
        The GIGTRIX name, logo, brand identity, official accounts, documents and organisational
        resources must be used only for authorised programme activities. The following activities
        are strictly prohibited:
      </p>
      <ol>
        <li>Using the GIGTRIX name or logo for personal business, financial gain or unauthorised promotional activities.</li>
        <li>Creating unofficial websites, social media pages, groups or events while presenting them as official GIGTRIX platforms.</li>
        <li>Claiming to be a founder, director, core team member, employee or authorised decision-maker without such an appointment.</li>
        <li>Issuing fake or unauthorised certificates, appointment letters, sponsorship confirmations or official announcements.</li>
        <li>Altering official posters, announcements or documents in a misleading manner.</li>
        <li>Using GIGTRIX&apos;s identity to collect money, donations, registration fees or personal information without authorisation.</li>
        <li>Making partnerships, commitments, contracts or financial arrangements in GIGTRIX&apos;s name without written permission.</li>
        <li>Sharing official account credentials or allowing unauthorised persons to access organisational resources.</li>
        <li>Impersonating GIGTRIX founders, team members or other Ambassadors.</li>
        <li>Continuing to use the active Ambassador designation after suspension, withdrawal or termination.</li>
      </ol>
      <SubHeading>Disciplinary Action for Misuse</SubHeading>
      <p>
        Any suspected or established misuse of GIGTRIX&apos;s name, logo, identity, authority or
        resources will be treated as a serious violation. GIGTRIX reserves the right to:
      </p>
      <ul>
        <li>Immediately suspend the Ambassador&apos;s position pending review.</li>
        <li>Temporarily restrict access to official groups, accounts and resources.</li>
        <li>Require the removal of unauthorised posts, announcements or promotional material.</li>
        <li>Revoke permission to use GIGTRIX branding.</li>
        <li>Permanently terminate the appointment if the violation is established.</li>
        <li>Take appropriate legal action where necessary and legally justified.</li>
      </ul>

      <Heading>11. Fraudulent Activities and Misrepresentation</Heading>
      <p>The following activities will be considered serious misconduct:</p>
      <ol>
        <li>Providing false personal, academic or institutional information.</li>
        <li>Forging or manipulating identity cards, documents, screenshots or participation proofs.</li>
        <li>Creating fake student accounts or arranging artificial engagement.</li>
        <li>Making false promises regarding employment, internships, rewards or sponsorships.</li>
        <li>Collecting money without authorisation.</li>
        <li>Misusing student information or confidential organisational data.</li>
        <li>Impersonating another individual or an authorised GIGTRIX representative.</li>
        <li>Using the programme to conduct scams, misleading promotions or unauthorised commercial activities.</li>
        <li>Deliberately concealing relevant information during an investigation.</li>
      </ol>
      <p>
        <strong className="text-ink-950">Consequences:</strong> GIGTRIX may immediately suspend
        the concerned Ambassador pending investigation. If the allegation is established, the
        appointment may be permanently terminated, and associated unearned benefits or discretionary
        rewards may be cancelled, subject to applicable law and any separately confirmed
        commitments.
      </p>

      <Heading>12. Suspension, Investigation and Termination Policy</Heading>
      <p>GIGTRIX reserves the right to protect its identity, operations, community and reputation.</p>

      <SubHeading>12.1 Immediate Temporary Suspension</SubHeading>
      <p>An Ambassador may be suspended immediately if there is a reasonable concern or credible report involving:</p>
      <ul>
        <li>Duplicate or fraudulent entries.</li>
        <li>Misuse of GIGTRIX&apos;s name, logo or identity.</li>
        <li>Unauthorised representation or commitments.</li>
        <li>Serious misconduct or repeated policy violations.</li>
        <li>Data misuse or confidentiality breaches.</li>
        <li>Activities that may seriously harm GIGTRIX or its community.</li>
      </ul>
      <p>During suspension:</p>
      <ol>
        <li>The Ambassador must stop official promotional activities.</li>
        <li>The Ambassador must stop presenting themselves as an active representative of GIGTRIX.</li>
        <li>Access to official communication groups, accounts and resources may be restricted.</li>
        <li>The Ambassador must cooperate with the review process.</li>
      </ol>
      <p className="text-xs italic text-ink-600">
        Temporary suspension is a protective measure and does not automatically establish guilt.
      </p>

      <SubHeading>12.2 Investigation and Clarification</SubHeading>
      <ol>
        <li>GIGTRIX may communicate the alleged violation to the Ambassador in writing.</li>
        <li>The Ambassador may be given a reasonable opportunity to provide an explanation and supporting evidence.</li>
        <li>The core team will review the available information before making a final decision.</li>
        <li>Depending on the findings, GIGTRIX may reinstate the Ambassador, issue a warning, continue suspension or terminate the appointment.</li>
      </ol>

      <SubHeading>12.3 Permanent Termination</SubHeading>
      <p>GIGTRIX may permanently terminate an Ambassador&apos;s appointment if:</p>
      <ul>
        <li>A serious violation is established.</li>
        <li>Repeated violations occur despite prior warnings.</li>
        <li>Fraudulent information or evidence is deliberately submitted.</li>
        <li>GIGTRIX&apos;s identity or authority is deliberately misused.</li>
        <li>The Ambassador engages in serious misconduct or conduct that materially damages the organisation.</li>
        <li>The Ambassador refuses to comply with essential programme requirements.</li>
      </ul>

      <SubHeading>12.4 Consequences of Termination</SubHeading>
      <p>Upon termination:</p>
      <ol>
        <li>The individual must immediately stop representing themselves as an active GIGTRIX Campus Ambassador.</li>
        <li>All unauthorised use of GIGTRIX&apos;s name, logo and materials must cease.</li>
        <li>Access to official groups, accounts and resources may be revoked.</li>
        <li>Confidential documents, credentials and organisational materials must be returned or securely deleted as instructed.</li>
        <li>The individual will not be eligible for a Certificate of Completion for the terminated tenure.</li>
        <li>Pending discretionary rewards may be cancelled where eligibility conditions are not met, subject to applicable law and any confirmed commitments.</li>
        <li>GIGTRIX may take appropriate legal action in cases involving fraud, impersonation, data misuse or infringement of its rights.</li>
      </ol>

      <Heading>13. Certificates, Recognition and Rewards</Heading>
      <ol>
        <li>The programme is voluntary and non-salaried.</li>
        <li>No fixed salary, stipend or guaranteed monetary compensation is promised.</li>
        <li>A digital Certificate of Completion may be issued after successful completion of the six-month tenure.</li>
        <li>
          Certificate eligibility will depend on:
          <ul>
            <li>Completion of the programme tenure, unless an exception is approved.</li>
            <li>Submission of required monthly reports.</li>
            <li>Satisfactory participation and performance.</li>
            <li>Compliance with the Code of Conduct.</li>
            <li>Successful final evaluation.</li>
          </ul>
        </li>
        <li>Outstanding Ambassadors may be considered for special recognition, recommendation letters, leadership opportunities or additional responsibilities.</li>
        <li>Amazon vouchers, goodies or other rewards may be provided only when officially announced in writing.</li>
        <li>Special rewards will have their own eligibility conditions and availability requirements.</li>
        <li>No registration or participation fee is required to join the programme.</li>
        <li>No Ambassador is entitled to claim an unannounced reward or benefit.</li>
      </ol>

      <Heading>14. Performance Evaluation</Heading>
      <p>Ambassador performance will be reviewed periodically and during the final month.</p>
      <SimpleTable
        headers={['Evaluation Criteria', 'Weightage']}
        rows={[...evaluationCriteria, ['Total', '100%']]}
        rightLast
      />
      <SubHeading>Evaluation Conditions</SubHeading>
      <ol>
        <li>Monthly reviews may be conducted by the GIGTRIX core team.</li>
        <li>Final evaluation will consider the complete six-month performance.</li>
        <li>Quality, consistency and genuine participation will be prioritised.</li>
        <li>Fraudulent, duplicate or manipulated activities will not receive performance credit.</li>
        <li>GIGTRIX may provide feedback and reasonable opportunities for improvement.</li>
        <li>The final certificate and recognition decision will be made by the authorised GIGTRIX team.</li>
      </ol>

      <Heading>15. Confidentiality and Data Protection</Heading>
      <ol>
        <li>Ambassadors must protect all non-public information shared by GIGTRIX.</li>
        <li>Internal documents, private discussions, credentials, unpublished plans and operational information must not be disclosed without permission.</li>
        <li>Student contact information must be collected and handled responsibly and only for authorised purposes.</li>
        <li>Ambassadors must not sell, misuse, distribute or independently retain student information for unrelated purposes.</li>
        <li>Personal information must not be shared with unauthorised third parties.</li>
        <li>Any suspected data leak, misuse or unauthorised access must be reported promptly.</li>
        <li>Confidentiality obligations will continue after the programme ends.</li>
      </ol>

      <Heading>16. Intellectual Property and Content Rights</Heading>
      <ol>
        <li>GIGTRIX&apos;s name, logo, brand identity and official materials remain the property of their respective owners.</li>
        <li>Ambassadors may use approved brand assets only for authorised programme activities.</li>
        <li>Ambassadors retain ownership of original content they independently create, subject to third-party rights.</li>
        <li>By submitting content for official GIGTRIX promotion, the Ambassador grants GIGTRIX a non-exclusive permission to repost and use that content for promotional purposes, with reasonable credit where appropriate.</li>
        <li>No Ambassador may claim ownership of GIGTRIX&apos;s brand, official accounts or organisational resources.</li>
        <li>Any use of third-party copyrighted content must comply with applicable permissions and licensing requirements.</li>
      </ol>

      <Heading>17. Withdrawal and Voluntary Exit</Heading>
      <ol>
        <li>An Ambassador may voluntarily withdraw from the programme by providing at least seven (7) days&apos; written notice.</li>
        <li>The Ambassador should communicate the reason for withdrawal to the authorised GIGTRIX representative.</li>
        <li>The Ambassador must complete any reasonable handover of ongoing activities and organisational materials.</li>
        <li>The Ambassador must stop using the active Ambassador designation after the effective withdrawal date.</li>
        <li>The Ambassador must return or delete confidential materials and credentials as instructed.</li>
        <li>Certificate eligibility following early withdrawal will depend on the completed tenure, documented contributions and any exception approved by GIGTRIX.</li>
        <li>No arbitrary financial penalty will be imposed for leaving this voluntary programme.</li>
      </ol>

      <Heading>18. Nature of the Association</Heading>
      <ol>
        <li>This programme does not create an employer-employee relationship.</li>
        <li>The Ambassador is not a legal partner, shareholder, director or authorised agent of GIGTRIX.</li>
        <li>The Ambassador cannot enter into contracts, collect payments or make financial commitments on behalf of GIGTRIX.</li>
        <li>The Ambassador must follow applicable laws, institutional policies and reasonable programme instructions.</li>
        <li>The Ambassador is responsible for their own conduct and must not claim authority beyond the appointment granted under this Agreement.</li>
      </ol>

      <Heading>19. Communication and Dispute Resolution</Heading>
      <ol>
        <li>Programme-related concerns should first be communicated to the authorised GIGTRIX core team in writing.</li>
        <li>Both parties will attempt to resolve disputes through mutual discussion.</li>
        <li>Any unresolved dispute will be handled in accordance with applicable Indian law.</li>
        <li>The appropriate jurisdiction and execution requirements will be confirmed by GIGTRIX before signing.</li>
        <li>Nothing in this Agreement excludes rights or remedies that cannot legally be excluded.</li>
      </ol>

      <Heading>20. Amendments and Policy Updates</Heading>
      <ol>
        <li>GIGTRIX may update operational guidelines, reporting formats and activity schedules during the programme.</li>
        <li>Any material change to tenure, core responsibilities, targets or reward commitments must be communicated in writing.</li>
        <li>Changes that materially affect an Ambassador&apos;s obligations must be mutually accepted.</li>
        <li>The latest mutually accepted written version will apply.</li>
      </ol>

      <Heading>21. Declaration and Acceptance</Heading>
      <p>I hereby confirm that:</p>
      <ol>
        <li>I have read and understood all terms and conditions of this Agreement.</li>
        <li>I voluntarily accept my appointment as a GIGTRIX Campus Ambassador for the 2027–28 Cohort.</li>
        <li>I understand that the appointment is for a six-month tenure.</li>
        <li>I agree to fulfil the assigned responsibilities and programme expectations.</li>
        <li>I agree to comply with the Code of Conduct, Duplicate Entries Policy, Brand Misuse Policy and Suspension and Termination Policy.</li>
        <li>I understand that fraudulent activities, duplicate registrations and misuse of GIGTRIX&apos;s identity may result in immediate suspension and possible permanent termination.</li>
        <li>I understand that the role is voluntary and non-salaried.</li>
        <li>I understand that certificates and rewards are subject to the stated eligibility requirements.</li>
        <li>I confirm that the personal and academic information provided by me is accurate.</li>
        <li>I agree to protect GIGTRIX&apos;s confidential information and use its identity only with proper authorisation.</li>
      </ol>

      <Heading>22. Official Programme Information</Heading>
      <SimpleTable headers={['Detail', 'Information']} rows={officialInfo} />
      <p className="pt-2 text-center font-mono text-[0.7rem] tracking-[0.2em] text-ink-500 uppercase">
        End of Agreement
      </p>
    </div>
  )
}
