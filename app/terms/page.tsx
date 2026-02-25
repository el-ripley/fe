import { LegalLayout } from "../components/legal/legal-layout";

export default function TermsOfService() {
  return (
    <LegalLayout>
      <h1 className="text-4xl font-bold text-gray-900 dark:text-slate-100 mb-4">Terms of Service</h1>
      <p className="text-gray-600 dark:text-slate-400 mb-8">Last updated: October 11, 2025</p>

      <div className="prose prose-lg max-w-none prose-headings:text-gray-900 dark:prose-headings:text-slate-100 prose-p:text-gray-700 dark:text-slate-300 dark:prose-p:text-slate-300 prose-li:text-gray-700 dark:text-slate-300 dark:prose-li:text-slate-300 prose-strong:text-gray-900 dark:prose-strong:text-slate-100">
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-4">1. Agreement to Terms</h2>
              <p className="text-gray-700 dark:text-slate-300 dark:text-slate-300 mb-4">
                By accessing or using El Ripley (&quot;Service&quot;, &quot;Platform&quot;, &quot;we&quot;, &quot;us&quot;, or &quot;our&quot;), you agree to be bound by these 
                Terms of Service (&quot;Terms&quot;). If you disagree with any part of these terms, you may not access the Service.
              </p>
              <p className="text-gray-700 dark:text-slate-300 dark:text-slate-300">
                El Ripley is an AI-powered customer service platform that aggregates messages and comments from your Facebook pages 
                into a unified dashboard, enabling you to respond manually or with AI assistance.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-4">2. Description of Service</h2>
              <p className="text-gray-700 dark:text-slate-300 dark:text-slate-300 mb-3">El Ripley provides the following services:</p>
              <ul className="list-disc pl-6 mb-4 text-gray-700 dark:text-slate-300 dark:text-slate-300 space-y-2">
                <li><strong>Message Aggregation:</strong> Consolidation of messages and comments from all Facebook pages you manage</li>
                <li><strong>Unified Dashboard:</strong> A single interface to view and manage all customer interactions</li>
                <li><strong>AI-Powered Responses:</strong> AI-generated response suggestions for customer inquiries</li>
                <li><strong>Automated Responses:</strong> Optional automatic or semi-automatic response capabilities</li>
                <li><strong>Multiple Service Modes:</strong> Flexible service modes including Co-pilot, Autopilot, and Watchful Eye</li>
                <li><strong>Analytics and Insights:</strong> Tools to monitor and improve customer service performance</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-4">3. User Accounts and Registration</h2>
              
              <h3 className="text-xl font-semibold text-gray-800 dark:text-slate-200 mb-3">3.1 Account Creation</h3>
              <p className="text-gray-700 dark:text-slate-300 dark:text-slate-300 mb-4">
                To use El Ripley, you must create an account by connecting your Facebook account. You agree to provide accurate, 
                current, and complete information during registration and to keep your account information updated.
              </p>

              <h3 className="text-xl font-semibold text-gray-800 dark:text-slate-200 mb-3">3.2 Account Security</h3>
              <p className="text-gray-700 dark:text-slate-300 dark:text-slate-300 mb-4">
                You are responsible for maintaining the confidentiality of your account credentials and for all activities that 
                occur under your account. You must immediately notify us of any unauthorized access or security breaches.
              </p>

              <h3 className="text-xl font-semibold text-gray-800 dark:text-slate-200 mb-3">3.3 Eligibility</h3>
              <p className="text-gray-700 dark:text-slate-300 dark:text-slate-300 mb-4">
                You must be at least 18 years old and have the legal capacity to enter into these Terms. You must be an administrator 
                of the Facebook pages you connect to our Service.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-4">4. Facebook Integration</h2>
              
              <h3 className="text-xl font-semibold text-gray-800 dark:text-slate-200 mb-3">4.1 Authorization</h3>
              <p className="text-gray-700 dark:text-slate-300 dark:text-slate-300 mb-4">
                By connecting your Facebook pages to El Ripley, you authorize us to access and process messages and comments from 
                those pages on your behalf. You represent and warrant that you have the necessary rights and permissions to grant 
                this authorization.
              </p>

              <h3 className="text-xl font-semibold text-gray-800 dark:text-slate-200 mb-3">4.2 Facebook Compliance</h3>
              <p className="text-gray-700 dark:text-slate-300 dark:text-slate-300 mb-4">
                You agree to comply with Facebook&apos;s Platform Terms and Policies when using our Service. We are not responsible for 
                any violations of Facebook&apos;s policies that result from your use of the Service.
              </p>

              <h3 className="text-xl font-semibold text-gray-800 dark:text-slate-200 mb-3">4.3 Revocation of Access</h3>
              <p className="text-gray-700 dark:text-slate-300 dark:text-slate-300 mb-4">
                You may revoke our access to your Facebook pages at any time through your Facebook settings. However, this may limit 
                or prevent the functionality of our Service.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-4">5. AI Features and Limitations</h2>
              
              <h3 className="text-xl font-semibold text-gray-800 dark:text-slate-200 mb-3">5.1 AI-Generated Content</h3>
              <p className="text-gray-700 dark:text-slate-300 dark:text-slate-300 mb-4">
                Our AI features provide response suggestions and automation capabilities. You acknowledge that AI-generated content 
                may not always be accurate, appropriate, or suitable for your specific needs. You are solely responsible for reviewing, 
                approving, and sending all responses to your customers.
              </p>

              <h3 className="text-xl font-semibold text-gray-800 dark:text-slate-200 mb-3">5.2 No Guarantee</h3>
              <p className="text-gray-700 dark:text-slate-300 dark:text-slate-300 mb-4">
                While we strive to provide high-quality AI assistance, we do not guarantee the accuracy, completeness, or 
                appropriateness of AI-generated responses. You should always review AI suggestions before using them.
              </p>

              <h3 className="text-xl font-semibold text-gray-800 dark:text-slate-200 mb-3">5.3 Your Responsibility</h3>
              <p className="text-gray-700 dark:text-slate-300 dark:text-slate-300 mb-4">
                You remain fully responsible for all communications sent through our platform, whether manually composed or 
                AI-assisted. We are not liable for any consequences resulting from your use of AI-generated content.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-4">6. User Responsibilities and Acceptable Use</h2>
              
              <h3 className="text-xl font-semibold text-gray-800 dark:text-slate-200 mb-3">6.1 Prohibited Activities</h3>
              <p className="text-gray-700 dark:text-slate-300 dark:text-slate-300 mb-3">You agree NOT to:</p>
              <ul className="list-disc pl-6 mb-4 text-gray-700 dark:text-slate-300 dark:text-slate-300 space-y-2">
                <li>Use the Service for any illegal or unauthorized purpose</li>
                <li>Send spam, unsolicited messages, or harassing content</li>
                <li>Violate any laws, regulations, or third-party rights</li>
                <li>Attempt to gain unauthorized access to our systems or other users&apos; accounts</li>
                <li>Interfere with or disrupt the Service or servers</li>
                <li>Use automated means to access the Service without permission</li>
                <li>Reverse engineer, decompile, or disassemble any part of the Service</li>
                <li>Remove or modify any proprietary notices or labels</li>
                <li>Use the Service to compete with us or create a similar service</li>
              </ul>

              <h3 className="text-xl font-semibold text-gray-800 dark:text-slate-200 mb-3">6.2 Content Standards</h3>
              <p className="text-gray-700 dark:text-slate-300 dark:text-slate-300 mb-4">
                You are responsible for ensuring that all content you send through our platform complies with applicable laws and 
                respects the rights of others. You must not send content that is defamatory, offensive, discriminatory, or otherwise 
                inappropriate.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-4">7. Intellectual Property Rights</h2>
              
              <h3 className="text-xl font-semibold text-gray-800 dark:text-slate-200 mb-3">7.1 Our Property</h3>
              <p className="text-gray-700 dark:text-slate-300 dark:text-slate-300 mb-4">
                The Service, including all software, designs, text, graphics, and other content, is owned by El Ripley and is 
                protected by intellectual property laws. We grant you a limited, non-exclusive, non-transferable license to use 
                the Service for its intended purpose.
              </p>

              <h3 className="text-xl font-semibold text-gray-800 dark:text-slate-200 mb-3">7.2 Your Content</h3>
              <p className="text-gray-700 dark:text-slate-300 dark:text-slate-300 mb-4">
                You retain all rights to the content you create and send through our platform. By using the Service, you grant us 
                a license to process, store, and transmit your content as necessary to provide the Service.
              </p>

              <h3 className="text-xl font-semibold text-gray-800 dark:text-slate-200 mb-3">7.3 Feedback</h3>
              <p className="text-gray-700 dark:text-slate-300 dark:text-slate-300 mb-4">
                If you provide us with feedback, suggestions, or ideas about the Service, we may use them without any obligation 
                to you.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-4">8. Payment and Subscription</h2>
              
              <h3 className="text-xl font-semibold text-gray-800 dark:text-slate-200 mb-3">8.1 Fees</h3>
              <p className="text-gray-700 dark:text-slate-300 dark:text-slate-300 mb-4">
                Access to certain features of the Service may require payment of fees. You agree to pay all applicable fees as 
                described on our pricing page. Fees are non-refundable except as required by law.
              </p>

              <h3 className="text-xl font-semibold text-gray-800 dark:text-slate-200 mb-3">8.2 Subscription Plans</h3>
              <p className="text-gray-700 dark:text-slate-300 dark:text-slate-300 mb-4">
                If you subscribe to a paid plan, your subscription will automatically renew at the end of each billing period 
                unless you cancel before the renewal date. We reserve the right to change our fees with reasonable notice.
              </p>

              <h3 className="text-xl font-semibold text-gray-800 dark:text-slate-200 mb-3">8.3 Free Trial</h3>
              <p className="text-gray-700 dark:text-slate-300 dark:text-slate-300 mb-4">
                We may offer free trial periods for certain features. At the end of the trial period, you will be charged unless 
                you cancel before the trial ends.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-4">9. Privacy and Data Protection</h2>
              <p className="text-gray-700 dark:text-slate-300 dark:text-slate-300 mb-4">
                Your use of the Service is also governed by our Privacy Policy, which is incorporated into these Terms by reference. 
                Please review our Privacy Policy to understand how we collect, use, and protect your information.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-4">10. Service Availability and Modifications</h2>
              
              <h3 className="text-xl font-semibold text-gray-800 dark:text-slate-200 mb-3">10.1 Availability</h3>
              <p className="text-gray-700 dark:text-slate-300 dark:text-slate-300 mb-4">
                We strive to provide reliable service but do not guarantee that the Service will be available at all times. 
                The Service may be temporarily unavailable due to maintenance, updates, or technical issues.
              </p>

              <h3 className="text-xl font-semibold text-gray-800 dark:text-slate-200 mb-3">10.2 Modifications</h3>
              <p className="text-gray-700 dark:text-slate-300 dark:text-slate-300 mb-4">
                We reserve the right to modify, suspend, or discontinue any part of the Service at any time with or without notice. 
                We are not liable for any modification, suspension, or discontinuation of the Service.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-4">11. Disclaimer of Warranties</h2>
              <p className="text-gray-700 dark:text-slate-300 dark:text-slate-300 mb-4">
                THE SERVICE IS PROVIDED &quot;AS IS&quot; AND &quot;AS AVAILABLE&quot; WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED, 
                INCLUDING BUT NOT LIMITED TO IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND 
                NON-INFRINGEMENT. WE DO NOT WARRANT THAT THE SERVICE WILL BE UNINTERRUPTED, ERROR-FREE, OR SECURE.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-4">12. Limitation of Liability</h2>
              <p className="text-gray-700 dark:text-slate-300 dark:text-slate-300 mb-4">
                TO THE MAXIMUM EXTENT PERMITTED BY LAW, EL RIPLEY SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, 
                CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR ANY LOSS OF PROFITS OR REVENUES, WHETHER INCURRED DIRECTLY OR INDIRECTLY, 
                OR ANY LOSS OF DATA, USE, GOODWILL, OR OTHER INTANGIBLE LOSSES RESULTING FROM:
              </p>
              <ul className="list-disc pl-6 mb-4 text-gray-700 dark:text-slate-300 dark:text-slate-300 space-y-2">
                <li>Your access to or use of or inability to access or use the Service</li>
                <li>Any conduct or content of any third party on the Service</li>
                <li>Any content obtained from the Service</li>
                <li>Unauthorized access, use, or alteration of your transmissions or content</li>
              </ul>
              <p className="text-gray-700 dark:text-slate-300 dark:text-slate-300 mb-4">
                OUR TOTAL LIABILITY SHALL NOT EXCEED THE AMOUNT YOU PAID TO US IN THE TWELVE (12) MONTHS PRIOR TO THE EVENT 
                GIVING RISE TO LIABILITY.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-4">13. Indemnification</h2>
              <p className="text-gray-700 dark:text-slate-300 dark:text-slate-300 mb-4">
                You agree to indemnify, defend, and hold harmless El Ripley and its officers, directors, employees, and agents 
                from any claims, losses, damages, liabilities, and expenses (including legal fees) arising from:
              </p>
              <ul className="list-disc pl-6 mb-4 text-gray-700 dark:text-slate-300 dark:text-slate-300 space-y-2">
                <li>Your use of the Service</li>
                <li>Your violation of these Terms</li>
                <li>Your violation of any rights of another party</li>
                <li>Content you send through the Service</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-4">14. Termination</h2>
              
              <h3 className="text-xl font-semibold text-gray-800 dark:text-slate-200 mb-3">14.1 By You</h3>
              <p className="text-gray-700 dark:text-slate-300 dark:text-slate-300 mb-4">
                You may terminate your account at any time by contacting us or through your account settings.
              </p>

              <h3 className="text-xl font-semibold text-gray-800 dark:text-slate-200 mb-3">14.2 By Us</h3>
              <p className="text-gray-700 dark:text-slate-300 dark:text-slate-300 mb-4">
                We may suspend or terminate your access to the Service at any time, with or without cause, and with or without 
                notice, including if you violate these Terms. Upon termination, your right to use the Service will immediately cease.
              </p>

              <h3 className="text-xl font-semibold text-gray-800 dark:text-slate-200 mb-3">14.3 Effect of Termination</h3>
              <p className="text-gray-700 dark:text-slate-300 dark:text-slate-300 mb-4">
                Upon termination, we may delete your account and content. Provisions of these Terms that by their nature should 
                survive termination shall survive, including intellectual property rights, disclaimers, and limitations of liability.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-4">15. Dispute Resolution</h2>
              
              <h3 className="text-xl font-semibold text-gray-800 dark:text-slate-200 mb-3">15.1 Informal Resolution</h3>
              <p className="text-gray-700 dark:text-slate-300 dark:text-slate-300 mb-4">
                If you have any dispute with us, you agree to first contact us and attempt to resolve the dispute informally.
              </p>

              <h3 className="text-xl font-semibold text-gray-800 dark:text-slate-200 mb-3">15.2 Governing Law</h3>
              <p className="text-gray-700 dark:text-slate-300 dark:text-slate-300 mb-4">
                These Terms shall be governed by and construed in accordance with the laws of the jurisdiction in which El Ripley 
                operates, without regard to conflict of law provisions.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-4">16. Changes to Terms</h2>
              <p className="text-gray-700 dark:text-slate-300 dark:text-slate-300 mb-4">
                We reserve the right to modify these Terms at any time. We will notify you of material changes by posting the 
                updated Terms on our website and updating the &quot;Last updated&quot; date. Your continued use of the Service after 
                changes become effective constitutes acceptance of the modified Terms.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-4">17. General Provisions</h2>
              
              <h3 className="text-xl font-semibold text-gray-800 dark:text-slate-200 mb-3">17.1 Entire Agreement</h3>
              <p className="text-gray-700 dark:text-slate-300 dark:text-slate-300 mb-4">
                These Terms, together with our Privacy Policy, constitute the entire agreement between you and El Ripley regarding 
                the Service.
              </p>

              <h3 className="text-xl font-semibold text-gray-800 dark:text-slate-200 mb-3">17.2 Severability</h3>
              <p className="text-gray-700 dark:text-slate-300 dark:text-slate-300 mb-4">
                If any provision of these Terms is found to be unenforceable, the remaining provisions will remain in full force 
                and effect.
              </p>

              <h3 className="text-xl font-semibold text-gray-800 dark:text-slate-200 mb-3">17.3 Waiver</h3>
              <p className="text-gray-700 dark:text-slate-300 dark:text-slate-300 mb-4">
                Our failure to enforce any right or provision of these Terms will not be considered a waiver of those rights.
              </p>

              <h3 className="text-xl font-semibold text-gray-800 dark:text-slate-200 mb-3">17.4 Assignment</h3>
              <p className="text-gray-700 dark:text-slate-300 dark:text-slate-300 mb-4">
                You may not assign or transfer these Terms without our prior written consent. We may assign these Terms without 
                restriction.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-4">18. Contact Information</h2>
              <p className="text-gray-700 dark:text-slate-300 dark:text-slate-300 mb-4">
                If you have any questions about these Terms of Service, please contact us at:
              </p>
              <ul className="list-none text-gray-700 dark:text-slate-300 dark:text-slate-300 space-y-2">
                <li><strong>Email:</strong> legal@elripley.com</li>
                <li><strong>Support:</strong> support@elripley.com</li>
                <li><strong>Website:</strong> www.elripley.com</li>
              </ul>
            </section>

            <div className="mt-8 p-6 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
              <p className="text-sm text-gray-700 dark:text-slate-300">
                <strong>Note:</strong> By clicking &quot;Sign In with Facebook&quot; or using our Service, you acknowledge that you have 
                read, understood, and agree to be bound by these Terms of Service and our Privacy Policy.
              </p>
            </div>
      </div>
    </LegalLayout>
  );
}

