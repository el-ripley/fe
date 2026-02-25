import { MessageCircle } from "lucide-react";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-gray-900 dark:bg-slate-950 text-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-1">
            <div className="flex items-center space-x-2 mb-4">
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-2 rounded-lg">
                <MessageCircle className="h-5 w-5 text-white" />
              </div>
              <span className="text-lg font-bold">El Ripley</span>
            </div>
            <p className="text-gray-400 dark:text-slate-400 text-sm">
              AI assistant for CS and Fanpages — reply suggestions, learns from you, you stay in control.
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-4">Product</h3>
            <ul className="space-y-2 text-sm text-gray-400 dark:text-slate-400">
              <li><a href="#solution" className="hover:text-white transition-colors">Features</a></li>
              <li><a href="#pricing" className="hover:text-white transition-colors">Pricing</a></li>
              <li>
                <Link href="/white-paper" className="hover:text-white transition-colors">
                  White Paper
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-4">Support & Legal</h3>
            <ul className="space-y-2 text-sm text-gray-400 dark:text-slate-400">
              <li><a href="#" className="hover:text-white transition-colors">Docs</a></li>
              <li><a href="#contact" className="hover:text-white transition-colors">Contact</a></li>
              <li>
                <Link href="/privacy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white transition-colors">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-800 dark:border-slate-800 mt-8 pt-8 text-center text-sm text-gray-400 dark:text-slate-400">
          <p>&copy; {new Date().getFullYear()} El Ripley. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
