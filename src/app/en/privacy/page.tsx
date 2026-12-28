import React from 'react';
import { Building, Phone, MapPin, ExternalLink } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Privacy Policy of Dasan Pharmaceutical Co., Ltd. in compliance with the Personal Information Protection Act (PIPA) of the Republic of Korea.',
};

const TABLE_OF_CONTENTS = [
  { id: 'article-1', label: 'Article 1. Purpose of Processing Personal Information' },
  { id: 'article-2', label: 'Article 2. Categories of Personal Information & Collection Methods' },
  { id: 'article-3', label: 'Article 3. Retention and Use Period' },
  { id: 'article-4', label: 'Article 4. Provision of Personal Information to Third Parties' },
  { id: 'article-5', label: 'Article 5. Entrustment and Cross-Border Transfer' },
  { id: 'article-6', label: 'Article 6. Procedures and Methods of Destruction' },
  { id: 'article-7', label: 'Article 7. Rights of Data Subjects and Legal Representatives' },
  { id: 'article-8', label: 'Article 8. Measures to Ensure Security' },
  { id: 'article-9', label: 'Article 9. Cookies, Web Storage, and Opt-Out Options' },
  { id: 'article-10', label: 'Article 10. Privacy Protection Officer and Department' },
  { id: 'article-11', label: 'Article 11. Remedies for Infringement of Rights' },
  { id: 'article-12', label: 'Article 12. Amendments to the Privacy Policy' },
];

export default function EnPrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-white pb-20 pt-28 sm:pt-32">
      {/* Top Banner */}
      <div className="max-w-5xl mx-auto px-5 sm:px-8 mb-8">
        <div className="pb-6 border-b border-slate-200">
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1.5">
            Dasan Pharmaceutical Co., Ltd. complies with the Personal Information Protection Act (PIPA) and is committed to protecting your personal information and rights.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        <div className="bg-white py-2 sm:py-4 space-y-10 text-slate-700 text-sm sm:text-base leading-relaxed">

          {/* Intro Notice */}
          <div className="space-y-4 pb-6 border-b border-slate-200/80">
            <p>
              In accordance with Article 30 of the Personal Information Protection Act (&quot;PIPA&quot;) of the Republic of Korea, Dasan Pharmaceutical Co., Ltd. (the &quot;Company&quot;) establishes and discloses this Privacy Policy to protect the personal information of data subjects and to promptly and smoothly resolve any related grievances.
            </p>
            <p className="text-slate-600 text-sm">
              This Policy applies to customer inquiries, anonymous ethics/corruption reports, talent pool applications, and general information services provided through the Company&apos;s official website.
            </p>
            <p className="pt-1 text-xs sm:text-sm font-semibold text-black">
              Effective Date: December 28, 2026
            </p>

            {/* Table of Contents */}
            <nav
              aria-label="Privacy Policy Table of Contents"
              className="mt-4 p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80"
            >
              <p className="text-xs sm:text-sm font-bold text-slate-900 mb-3">Contents</p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-xs sm:text-sm">
                {TABLE_OF_CONTENTS.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className="text-slate-700 hover:text-black hover:underline underline-offset-4 transition-colors"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Article 1 */}
          <section id="article-1" className="space-y-3 scroll-mt-28">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Article 1. Purpose of Processing Personal Information
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              The Company processes personal information for the following purposes only. If the purpose of use changes, the Company will take necessary measures such as obtaining separate consent in accordance with Article 18 of PIPA.
            </p>
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-3 text-sm sm:text-base text-slate-800">
              <div>
                <p className="font-bold text-black">1. Customer Inquiries and Business Consultations (Product &amp; Business Inquiries)</p>
                <p className="pl-4 text-slate-700 mt-1">
                  Email identity verification, receipt and response to product/partnership/business inquiries, communication for fact-finding, and inquiry history lookup.
                </p>
              </div>
              <div className="pt-3 border-t border-slate-200/60">
                <p className="font-bold text-black">2. Anonymous Ethics &amp; Corruption Reporting</p>
                <p className="pl-4 text-slate-700 mt-1">
                  Receipt, review, and investigation of misconduct or corruption reports, and receipt-number/password lookup without collecting personal identifying details of the whistleblower.
                </p>
              </div>
              <div className="pt-3 border-t border-slate-200/60">
                <p className="font-bold text-black">3. Recruitment and Talent Pool Management</p>
                <p className="pl-4 text-slate-700 mt-1">
                  Receiving rolling talent pool applications, email verification, evaluating candidates for open positions, and contacting applicants regarding suitable opportunities.
                </p>
              </div>
              <div className="pt-3 border-t border-slate-200/60">
                <p className="font-bold text-black">4. Website Security and Service Stability</p>
                <p className="pl-4 text-slate-700 mt-1">
                  Preventing unauthorized access, spam, and automated bot abuse, managing security access logs, analyzing aggregate traffic statistics, and preserving accessibility preferences.
                </p>
              </div>
            </div>
          </section>

          {/* Article 2 */}
          <section id="article-2" className="space-y-4 scroll-mt-28">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Article 2. Categories of Personal Information &amp; Collection Methods
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              The Company does not operate public user accounts or online payment services on this website, and collects only the minimum personal information necessary for each service.
            </p>

            <div className="space-y-2">
              <h3 className="text-sm sm:text-base font-bold text-black">
                1. Personal Information Processed with Consent (PIPA Art. 15(1)(1))
              </h3>
              <div className="overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-100 text-slate-900 border-b border-slate-200">
                      <th className="py-3 px-4 font-bold whitespace-nowrap">Service</th>
                      <th className="py-3 px-4 font-bold">Required Items</th>
                      <th className="py-3 px-4 font-bold">Optional Items</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white text-slate-700">
                    <tr>
                      <td className="py-3 px-4 font-semibold text-black whitespace-nowrap align-top">
                        Product &amp; Business Inquiries
                      </td>
                      <td className="py-3 px-4 align-top">
                        Name, email address (including email OTP verification), inquiry subject and details
                      </td>
                      <td className="py-3 px-4 align-top">
                        Contact phone number, file attachments
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-semibold text-black whitespace-nowrap align-top">
                        Talent Pool Application
                      </td>
                      <td className="py-3 px-4 align-top">
                        Target role, experience level, name, phone number, email address (including email OTP verification)
                      </td>
                      <td className="py-3 px-4 align-top">
                        Preferred workplace, brief summary/introduction, resume and portfolio attachments
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <h3 className="text-sm sm:text-base font-bold text-black">
                2. Information Processed Without Separate Consent &amp; Automatically Generated Logs
              </h3>
              <div className="overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-100 text-slate-900 border-b border-slate-200">
                      <th className="py-3 px-4 font-bold whitespace-nowrap">Category</th>
                      <th className="py-3 px-4 font-bold">Items Processed</th>
                      <th className="py-3 px-4 font-bold">Legal Basis</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white text-slate-700">
                    <tr>
                      <td className="py-3 px-4 font-semibold text-black whitespace-nowrap align-top">
                        Anonymous Corruption Report
                      </td>
                      <td className="py-3 px-4 align-top">
                        Report subject and content, lookup password (one-way hashed), optional attachment
                        <span className="block text-xs text-slate-500 mt-1">
                          * No personal identifiers (name, email, or phone) are collected.
                        </span>
                      </td>
                      <td className="py-3 px-4 align-top">
                        Processing anonymous ethics reports and lookup requests (PIPA Art. 15(1)(4))
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-semibold text-black whitespace-nowrap align-top">
                        Access &amp; Security Logs
                      </td>
                      <td className="py-3 px-4 align-top">
                        IP address, access timestamp, visited page path, browser/device information (User-Agent), essential security/functional cookies
                      </td>
                      <td className="py-3 px-4 align-top">
                        Protection of Communications Secrets Act Art. 15-2; system security and abuse prevention (PIPA Art. 15(1)(2) &amp; (6))
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 text-xs sm:text-sm text-slate-700">
              <strong className="text-black font-bold">Collection Methods:</strong> Official website inquiry, anonymous report, and career application forms, email verification procedures, and automated log generation during website use.
            </div>
          </section>

          {/* Article 3 */}
          <section id="article-3" className="space-y-3 scroll-mt-28">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Article 3. Retention and Use Period
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              The Company retains and uses personal information within the period consented to by the data subject or required by applicable law, and destroys it without delay once the purpose is achieved.
            </p>
            <div className="overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-100 text-slate-900 border-b border-slate-200">
                    <th className="py-3 px-4 font-bold whitespace-nowrap">Category</th>
                    <th className="py-3 px-4 font-bold whitespace-nowrap">Retention Period</th>
                    <th className="py-3 px-4 font-bold">Basis &amp; Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white text-slate-700">
                  <tr>
                    <td className="py-3 px-4 font-semibold text-black whitespace-nowrap align-top">
                      Product &amp; Business Inquiries
                    </td>
                    <td className="py-3 px-4 font-semibold text-black whitespace-nowrap align-top">
                      3 years after completion
                    </td>
                    <td className="py-3 px-4 align-top">
                      In reference to consumer complaint and dispute record standards (Act on Consumer Protection in Electronic Commerce); destroyed without delay upon deletion request unless statutory retention applies.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold text-black whitespace-nowrap align-top">
                      Talent Pool Applications
                    </td>
                    <td className="py-3 px-4 font-semibold text-black whitespace-nowrap align-top">
                      Up to 2 years from submission
                    </td>
                    <td className="py-3 px-4 align-top">
                      Consented talent pool management period (destroyed immediately upon applicant request).
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold text-black whitespace-nowrap align-top">
                      Email Verification Records
                    </td>
                    <td className="py-3 px-4 font-semibold text-black whitespace-nowrap align-top">
                      Destroyed without delay after use
                    </td>
                    <td className="py-3 px-4 align-top">
                      OTP expires in 5 minutes; signed HttpOnly verification cookie expires in 30 minutes.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold text-black whitespace-nowrap align-top">
                      Anonymous Corruption Reports
                    </td>
                    <td className="py-3 px-4 font-semibold text-black whitespace-nowrap align-top">
                      3 years after resolution
                    </td>
                    <td className="py-3 px-4 align-top">
                      Internal ethics audit and compliance record standards.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold text-black whitespace-nowrap align-top">
                      Website Access Logs
                    </td>
                    <td className="py-3 px-4 font-semibold text-black whitespace-nowrap align-top">
                      3 months
                    </td>
                    <td className="py-3 px-4 align-top">
                      Protection of Communications Secrets Act Art. 15-2 and Enforcement Decree Art. 41.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Article 4 */}
          <section id="article-4" className="space-y-3 scroll-mt-28">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Article 4. Provision of Personal Information to Third Parties
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              In principle, the Company does not provide personal information to external third parties without prior consent, except in the following cases:
            </p>
            <ul className="list-disc list-outside space-y-1.5 pl-5 text-slate-700 text-sm sm:text-base">
              <li>Where the data subject has given separate prior consent (PIPA Art. 17(1)(1))</li>
              <li>Where required by special provisions of law or unavoidable to comply with statutory obligations</li>
              <li>Where lawfully requested by investigative or regulatory authorities in accordance with legal procedures</li>
            </ul>
          </section>

          {/* Article 5 */}
          <section id="article-5" className="space-y-4 scroll-mt-28">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Article 5. Entrustment and Cross-Border Transfer of Personal Information
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              To ensure reliable website operations, email delivery, attachment storage, and spam protection, the Company entrusts certain processing tasks to external service providers (including cross-border cloud storage/processing) as follows:
            </p>

            <div className="space-y-2">
              <h3 className="text-sm sm:text-base font-bold text-black">
                1. Domestic Entrustment
              </h3>
              <div className="overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-100 text-slate-900 border-b border-slate-200">
                      <th className="py-3 px-4 font-bold whitespace-nowrap">Service Provider</th>
                      <th className="py-3 px-4 font-bold">Entrusted Task</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white text-slate-700">
                    <tr>
                      <td className="py-3 px-4 font-semibold text-black whitespace-nowrap">
                        Mailplug Inc. (Republic of Korea)
                      </td>
                      <td className="py-3 px-4">
                        Sending email verification codes (OTP) and inquiry/recruitment notification emails (SMTP)
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <h3 className="text-sm sm:text-base font-bold text-black">
                2. Cross-Border Entrustment and Storage (PIPA Art. 28-8(1)(3)(a))
              </h3>
              <div className="overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-100 text-slate-900 border-b border-slate-200">
                      <th className="py-3 px-3.5 font-bold whitespace-nowrap">Recipient (Country)</th>
                      <th className="py-3 px-3.5 font-bold">Purpose / Task</th>
                      <th className="py-3 px-3.5 font-bold">Transferred Items</th>
                      <th className="py-3 px-3.5 font-bold">Timing, Method &amp; Retention</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white text-slate-700">
                    <tr>
                      <td className="py-3 px-3.5 font-semibold text-black align-top">
                        Cloudinary Ltd.
                        <span className="block text-xs font-normal text-slate-500 mt-0.5">
                          United States / Global<br />privacy@cloudinary.com
                        </span>
                      </td>
                      <td className="py-3 px-3.5 align-top">
                        Secure cloud storage and delivery of inquiry and application attachments
                      </td>
                      <td className="py-3 px-3.5 align-top">
                        Files voluntarily attached by users (documents, resumes, etc.)
                      </td>
                      <td className="py-3 px-3.5 align-top">
                        Encrypted HTTPS transfer upon upload / Retained until record destruction or contract termination
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-3.5 font-semibold text-black align-top">
                        Google LLC
                        <span className="block text-xs font-normal text-slate-500 mt-0.5">
                          United States<br />googlekrsupport@google.com
                        </span>
                      </td>
                      <td className="py-3 px-3.5 align-top">
                        Automated bot and spam prevention via Google reCAPTCHA
                      </td>
                      <td className="py-3 px-3.5 align-top">
                        IP address, browser/device environment, verification interaction data
                      </td>
                      <td className="py-3 px-3.5 align-top">
                        Encrypted HTTPS transfer upon form verification / Retained until verification is completed
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-3.5 font-semibold text-black align-top">
                        Vercel Inc.
                        <span className="block text-xs font-normal text-slate-500 mt-0.5">
                          United States / Global Edge<br />privacy@vercel.com
                        </span>
                      </td>
                      <td className="py-3 px-3.5 align-top">
                        Official website hosting and secure network delivery
                      </td>
                      <td className="py-3 px-3.5 align-top">
                        Web request payloads and access logs transmitted during site usage
                      </td>
                      <td className="py-3 px-3.5 align-top">
                        Encrypted HTTPS transfer during use / Until contract termination
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 text-xs sm:text-sm text-slate-700 space-y-1.5">
                <p>
                  <strong className="text-black font-bold">Right to Refuse Cross-Border Transfer:</strong> You may refuse cross-border transfer by contacting our Privacy Protection Department (+82-2-2679-5206) or submitting inquiries offline via telephone or postal mail without using online attachments. Refusal of online spam verification (reCAPTCHA) or cloud uploads may restrict use of online submission forms.
                </p>
                <p>
                  <strong className="text-black font-bold">Supervision of Processors:</strong> Pursuant to Article 26 of PIPA, the Company supervises all entrusted service providers to ensure prohibition of unauthorized processing, adequate security safeguards, and compliance with privacy obligations.
                </p>
              </div>
            </div>
          </section>

          {/* Article 6 */}
          <section id="article-6" className="space-y-3 scroll-mt-28">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Article 6. Procedures and Methods of Destruction
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              When personal information becomes unnecessary due to the expiration of the retention period or achievement of the processing purpose, the Company destroys it without delay.
            </p>
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-3 text-sm sm:text-base text-slate-800">
              <div>
                <p className="font-bold text-black">1. Destruction Procedure</p>
                <p className="pl-4 text-slate-700 mt-1">
                  Personal information eligible for destruction is selected and destroyed upon approval of the Privacy Protection Officer. Where continued retention is required by other laws, such data is moved to a separate database or storage location.
                </p>
              </div>
              <div className="pt-3 border-t border-slate-200/60">
                <p className="font-bold text-black">2. Destruction Method</p>
                <ul className="list-disc list-outside pl-8 text-slate-700 mt-1 space-y-1">
                  <li>Electronic files are permanently deleted using technical methods that prevent recovery or reproduction.</li>
                  <li>Paper records are shredded or incinerated.</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Article 7 */}
          <section id="article-7" className="space-y-3 scroll-mt-28">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Article 7. Rights of Data Subjects and Legal Representatives
            </h2>
            <div className="space-y-2.5 text-slate-700 text-sm sm:text-base leading-relaxed">
              <p>
                Data subjects may exercise the following rights with the Company at any time:
              </p>
              <ul className="list-disc list-outside pl-5 space-y-1">
                <li>Request access to personal information (PIPA Art. 35)</li>
                <li>Request correction or deletion of inaccurate personal information (PIPA Art. 36)</li>
                <li>Request suspension of processing or withdraw consent (PIPA Art. 37)</li>
              </ul>
              <p>
                Requests may be submitted in writing, by telephone (+82-2-2679-5206), or via email to the HR &amp; General Affairs Team, either directly or through an authorized representative (with a power of attorney). The Company will respond and take necessary action within 10 days unless a legitimate reason exists.
              </p>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 space-y-2 text-xs sm:text-sm">
                <p>
                  <strong className="text-black font-bold">Protection of Children Under 14:</strong> The Company does not intentionally collect personal information from children under the age of 14. Where collection is unavoidable, prior consent from a legal representative is obtained.
                </p>
                <p>
                  <strong className="text-black font-bold">Automated Decisions (PIPA Art. 37-2):</strong> The Company does not make fully automated decisions (such as automated AI screening) that significantly affect data subjects&apos; rights or obligations.
                </p>
              </div>
            </div>
          </section>

          {/* Article 8 */}
          <section id="article-8" className="space-y-3 scroll-mt-28">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Article 8. Measures to Ensure Security of Personal Information
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              In accordance with Article 29 of PIPA, the Company implements the following administrative, technical, and physical safeguards:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <p className="font-bold text-black text-sm">1. Administrative Measures</p>
                <ul className="list-disc list-outside pl-4 text-xs sm:text-sm text-slate-700 space-y-1">
                  <li>Establishment and compliance with internal privacy management standards</li>
                  <li>Designation of a dedicated handler and strict access restriction</li>
                  <li>Regular internal self-inspections of personal data handling</li>
                </ul>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <p className="font-bold text-black text-sm">2. Technical Measures</p>
                <ul className="list-disc list-outside pl-4 text-xs sm:text-sm text-slate-700 space-y-1">
                  <li>Role-based access controls and session security</li>
                  <li>One-way password hashing and HTTPS/TLS encryption</li>
                  <li>Security headers (CSP/HSTS), rate limiting, file validation, and access log protection</li>
                </ul>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <p className="font-bold text-black text-sm">3. Physical Measures</p>
                <ul className="list-disc list-outside pl-4 text-xs sm:text-sm text-slate-700 space-y-1">
                  <li>Restricted physical access to server and document storage areas</li>
                  <li>Locked storage for physical records</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Article 9 */}
          <section id="article-9" className="space-y-3 scroll-mt-28">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Article 9. Cookies, Web Storage, and Opt-Out Options
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              The Company uses essential/functional cookies and browser storage solely for security verification and user convenience. The Company does not use third-party behavioral advertising or targeted marketing cookies.
            </p>
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2 text-xs sm:text-sm text-slate-700">
              <p className="font-bold text-black text-sm">Usage &amp; How to Opt Out</p>
              <ul className="list-disc list-outside space-y-1 pl-4">
                <li><strong className="text-slate-900">Essential Security Cookies:</strong> Maintaining verified email status (30-minute HttpOnly cookie) and reCAPTCHA anti-spam verification.</li>
                <li><strong className="text-slate-900">Functional Cookies &amp; On-Device Storage:</strong> Popup dismissal preference, mobile screen zoom preference, and temporary product search state (stored locally in your browser without server transmission).</li>
                <li><strong className="text-slate-900">Browser Controls:</strong> You may block or clear cookies and site data at any time through your browser settings (Chrome, Edge, Safari, or mobile browser privacy settings). Blocking essential security cookies may limit online inquiry or application submissions.</li>
              </ul>
            </div>
          </section>

          {/* Article 10 */}
          <section id="article-10" className="space-y-3 scroll-mt-28">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Article 10. Privacy Protection Officer and Department in Charge
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              The Company designates the following department to oversee personal information protection and handle related inquiries, access requests, and complaints:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gray-200 flex items-center justify-center shrink-0">
                  <Building className="w-5 h-5 text-black" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-medium">Department in Charge</p>
                  <p className="text-sm sm:text-base font-bold text-black">HR &amp; General Affairs Team</p>
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gray-200 flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5 text-black" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-medium">Telephone</p>
                  <a href="tel:02-2679-5206" className="text-sm sm:text-base font-bold text-black hover:underline">
                    +82-2-2679-5206
                  </a>
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gray-200 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5 text-black" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-slate-500 font-medium">Headquarters</p>
                  <p className="text-xs sm:text-sm font-bold text-black leading-snug">
                    Rm 1302, Woori Venture Town II, 70 Seonyu-ro, Yeongdeungpo-gu, Seoul
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Article 11 */}
          <section id="article-11" className="space-y-3 scroll-mt-28">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Article 11. Remedies for Infringement of Rights
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              If you require dispute resolution or consultation regarding personal information infringement in the Republic of Korea, you may contact the following agencies:
            </p>
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <ul className="text-xs sm:text-sm text-slate-700 space-y-2.5">
                <li className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/70">
                  <span className="font-bold text-black">1. Personal Information Dispute Mediation Committee</span>
                  <span className="flex items-center gap-3 text-slate-600">
                    <span>1833-6972</span>
                    <a href="https://www.kopico.go.kr" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-slate-800 hover:underline font-medium">
                      www.kopico.go.kr <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </span>
                </li>
                <li className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/70">
                  <span className="font-bold text-black">2. KISA Personal Information Infringement Report Center</span>
                  <span className="flex items-center gap-3 text-slate-600">
                    <span>118</span>
                    <a href="https://privacy.kisa.or.kr" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-slate-800 hover:underline font-medium">
                      privacy.kisa.or.kr <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </span>
                </li>
                <li className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/70">
                  <span className="font-bold text-black">3. Supreme Prosecutors&apos; Office</span>
                  <span className="flex items-center gap-3 text-slate-600">
                    <span>1301</span>
                    <a href="https://www.spo.go.kr" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-slate-800 hover:underline font-medium">
                      www.spo.go.kr <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </span>
                </li>
                <li className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-black">4. Korean National Police Agency Cyber Bureau</span>
                  <span className="flex items-center gap-3 text-slate-600">
                    <span>182</span>
                    <a href="https://ecrm.police.go.kr" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-slate-800 hover:underline font-medium">
                      ecrm.police.go.kr <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </span>
                </li>
              </ul>
            </div>
          </section>

          {/* Article 12 */}
          <section id="article-12" className="space-y-3 scroll-mt-28">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Article 12. Amendments to the Privacy Policy
            </h2>
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2 text-xs sm:text-sm text-slate-700">
              <p>
                This Privacy Policy takes effect on <strong className="text-black">December 28, 2026</strong>. Any additions, deletions, or modifications due to legal or policy changes will be announced on the website at least 7 days prior to the effective date (or 30 days for material changes affecting data subject rights).
              </p>
              <div className="pt-2 border-t border-slate-200/70">
                <p className="font-bold text-black mb-1">Revision History</p>
                <ul className="list-disc list-outside pl-4 space-y-1 text-slate-600">
                  <li>Current Policy: Effective December 28, 2026 (Updated to reflect current PIPA requirements and actual website operations)</li>
                  <li>Previous Policy: Effective August 1, 2013 – December 27, 2026</li>
                </ul>
              </div>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
}
