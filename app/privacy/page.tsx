import { LegalLayout } from "../components/legal/legal-layout";

export default function PrivacyPolicy() {
  return (
    <LegalLayout>
      <h1 className="text-4xl font-bold text-gray-900 dark:text-slate-100 mb-4">Privacy Policy</h1>
      <p className="text-gray-600 dark:text-slate-400 mb-8">Last updated: October 11, 2025</p>

      <div className="prose prose-lg max-w-none prose-headings:text-gray-900 dark:prose-headings:text-slate-100 prose-p:text-gray-700 dark:text-slate-300 dark:prose-p:text-slate-300 prose-li:text-gray-700 dark:text-slate-300 dark:prose-li:text-slate-300 prose-strong:text-gray-900 dark:prose-strong:text-slate-100">
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-4">1. Introduction</h2>
              <p className="text-gray-700 dark:text-slate-300 mb-4">
                Welcome to El Ripley. We are committed to protecting your privacy and ensuring the security of your personal information. 
                This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our AI-powered 
                customer service platform.
              </p>
              <p className="text-gray-700 dark:text-slate-300">
                El Ripley is a customer service solution that helps you manage and respond to messages and comments from all your 
                Facebook pages in one unified dashboard, with optional AI assistance for automated or semi-automated responses.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-4">2. Information We Collect</h2>
              
              <h3 className="text-xl font-semibold text-gray-800 dark:text-slate-200 mb-3">2.1 Information You Provide</h3>
              <ul className="list-disc pl-6 mb-4 text-gray-700 dark:text-slate-300 space-y-2">
                <li><strong>Account Information:</strong> Name, email address, profile information</li>
                <li><strong>Facebook Page Access:</strong> Authorization to access pages you manage</li>
                <li><strong>Communication Data:</strong> Messages and comments you send through our platform</li>
                <li><strong>Settings and Preferences:</strong> Your AI assistant preferences and service mode selections</li>
              </ul>

              <h3 className="text-xl font-semibold text-gray-800 dark:text-slate-200 mb-3">2.2 Information from Facebook</h3>
              <ul className="list-disc pl-6 mb-4 text-gray-700 dark:text-slate-300 space-y-2">
                <li><strong>Page Messages:</strong> Direct messages received on your Facebook pages</li>
                <li><strong>Page Comments:</strong> Comments on posts from your Facebook pages</li>
                <li><strong>User Interactions:</strong> Information about interactions with your page visitors</li>
                <li><strong>Page Information:</strong> Basic information about pages you manage</li>
              </ul>

              <h3 className="text-xl font-semibold text-gray-800 dark:text-slate-200 mb-3">2.3 Automatically Collected Information</h3>
              <ul className="list-disc pl-6 mb-4 text-gray-700 dark:text-slate-300 space-y-2">
                <li><strong>Usage Data:</strong> How you interact with our platform</li>
                <li><strong>Device Information:</strong> Browser type, operating system, IP address</li>
                <li><strong>Cookies:</strong> We use cookies to maintain your session and preferences</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-4">3. How We Use Your Information</h2>
              <p className="text-gray-700 dark:text-slate-300 mb-3">We use the collected information for the following purposes:</p>
              <ul className="list-disc pl-6 mb-4 text-gray-700 dark:text-slate-300 space-y-2">
                <li><strong>Service Provision:</strong> To provide and maintain our customer service platform</li>
                <li><strong>Message Aggregation:</strong> To consolidate messages and comments from your Facebook pages</li>
                <li><strong>AI Assistance:</strong> To provide AI-powered response suggestions and automation</li>
                <li><strong>Performance:</strong> To improve and optimize our platform performance</li>
                <li><strong>Security:</strong> To protect against fraud, abuse, and security threats</li>
                <li><strong>Communication:</strong> To send you service updates, notifications, and support messages</li>
                <li><strong>Analytics:</strong> To understand usage patterns and improve user experience</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-4">4. AI Processing</h2>
              <p className="text-gray-700 dark:text-slate-300 mb-3">
                When you use our AI-powered features:
              </p>
              <ul className="list-disc pl-6 mb-4 text-gray-700 dark:text-slate-300 space-y-2">
                <li>Message content may be processed by AI models to generate response suggestions</li>
                <li>AI processing helps automate or semi-automate customer responses</li>
                <li>We use industry-standard security measures to protect data during AI processing</li>
                <li>You have full control over which AI features to enable or disable</li>
                <li>AI-generated responses are suggestions only; final approval remains with you</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-4">5. Data Sharing and Disclosure</h2>
              <p className="text-gray-700 dark:text-slate-300 mb-3">We do not sell your personal information. We may share data in the following circumstances:</p>
              
              <h3 className="text-xl font-semibold text-gray-800 dark:text-slate-200 mb-3">5.1 Service Providers</h3>
              <p className="text-gray-700 dark:text-slate-300 mb-4">
                We work with third-party service providers who assist us in operating our platform, including:
              </p>
              <ul className="list-disc pl-6 mb-4 text-gray-700 dark:text-slate-300 space-y-2">
                <li>Cloud hosting services</li>
                <li>AI and machine learning services</li>
                <li>Analytics providers</li>
                <li>Communication infrastructure</li>
              </ul>

              <h3 className="text-xl font-semibold text-gray-800 dark:text-slate-200 mb-3">5.2 Legal Requirements</h3>
              <p className="text-gray-700 dark:text-slate-300 mb-4">
                We may disclose information if required by law or in response to valid legal requests from authorities.
              </p>

              <h3 className="text-xl font-semibold text-gray-800 dark:text-slate-200 mb-3">5.3 Business Transfers</h3>
              <p className="text-gray-700 dark:text-slate-300 mb-4">
                In the event of a merger, acquisition, or sale of assets, your information may be transferred.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-4">6. Data Security</h2>
              <p className="text-gray-700 dark:text-slate-300 mb-3">We implement robust security measures to protect your information:</p>
              <ul className="list-disc pl-6 mb-4 text-gray-700 dark:text-slate-300 space-y-2">
                <li>Encryption of data in transit and at rest</li>
                <li>Secure authentication protocols</li>
                <li>Regular security audits and updates</li>
                <li>Access controls and monitoring</li>
                <li>Compliance with industry best practices</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-4">7. Data Retention</h2>
              <p className="text-gray-700 dark:text-slate-300 mb-4">
                We retain your information for as long as necessary to provide our services and comply with legal obligations. 
                You may request deletion of your data at any time, subject to legal retention requirements.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-4">8. Your Rights</h2>
              <p className="text-gray-700 dark:text-slate-300 mb-3">You have the following rights regarding your personal information:</p>
              <ul className="list-disc pl-6 mb-4 text-gray-700 dark:text-slate-300 space-y-2">
                <li><strong>Access:</strong> Request access to your personal information</li>
                <li><strong>Correction:</strong> Request correction of inaccurate information</li>
                <li><strong>Deletion:</strong> Request deletion of your personal information</li>
                <li><strong>Data Portability:</strong> Request a copy of your data in a portable format</li>
                <li><strong>Opt-out:</strong> Opt-out of certain data processing activities</li>
                <li><strong>Withdraw Consent:</strong> Withdraw consent for data processing at any time</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-4">9. Facebook Integration</h2>
              <p className="text-gray-700 dark:text-slate-300 mb-4">
                El Ripley integrates with Facebook to provide our services. We access Facebook data only with your explicit permission 
                and in accordance with Facebook&apos;s Platform Terms and Policies. You can revoke our access to your Facebook pages at any 
                time through your Facebook settings.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-4">10. Cookies and Tracking</h2>
              <p className="text-gray-700 dark:text-slate-300 mb-4">
                We use cookies and similar tracking technologies to maintain sessions, remember preferences, and analyze usage. 
                You can control cookie settings through your browser preferences.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-4">11. Children&apos;s Privacy</h2>
              <p className="text-gray-700 dark:text-slate-300 mb-4">
                Our service is not intended for users under 18 years of age. We do not knowingly collect personal information from 
                children under 18.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-4">12. International Data Transfers</h2>
              <p className="text-gray-700 dark:text-slate-300 mb-4">
                Your information may be transferred to and processed in countries other than your country of residence. We ensure 
                appropriate safeguards are in place for international data transfers.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-4">13. Changes to This Privacy Policy</h2>
              <p className="text-gray-700 dark:text-slate-300 mb-4">
                We may update this Privacy Policy from time to time. We will notify you of any material changes by posting the new 
                Privacy Policy on this page and updating the &quot;Last updated&quot; date.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-4">14. Contact Us</h2>
              <p className="text-gray-700 dark:text-slate-300 mb-4">
                If you have any questions about this Privacy Policy or our data practices, please contact us at:
              </p>
              <ul className="list-none text-gray-700 dark:text-slate-300 space-y-2">
                <li><strong>Email:</strong> privacy@elripley.com</li>
                <li><strong>Website:</strong> www.elripley.com</li>
              </ul>
            </section>
      </div>
    </LegalLayout>
  );
}

