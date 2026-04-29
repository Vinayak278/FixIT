import { Facebook, Twitter, Instagram, Linkedin, Mail, Phone, MapPin, Bot } from 'lucide-react';

interface FooterProps {
  onOpenChat: () => void;
  onNavigate: (view: any) => void;
}

export function Footer({ onOpenChat, onNavigate }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-6">
              <img 
                src="https://i.postimg.cc/V6FbpTsg/Fix-IT-logo-removebg-preview.png" 
                alt="FixIT Logo" 
                className="h-12 w-auto brightness-0 invert"
              />
            </div>
            <p className="text-sm text-gray-400 mb-6 leading-relaxed">
              Smart home-service and repair platform connecting you with verified professionals 
              for all your household needs.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                className="w-11 h-11 bg-gray-800 hover:bg-gradient-to-br hover:from-blue-600 hover:to-blue-700 rounded-xl flex items-center justify-center transition-all hover:scale-110 shadow-sm"
                aria-label="Facebook"
              >
                <Facebook className="w-5 h-5" />
              </button>
              <button
                type="button"
                className="w-11 h-11 bg-gray-800 hover:bg-gradient-to-br hover:from-blue-600 hover:to-blue-700 rounded-xl flex items-center justify-center transition-all hover:scale-110 shadow-sm"
                aria-label="Twitter"
              >
                <Twitter className="w-5 h-5" />
              </button>
              <button
                type="button"
                className="w-11 h-11 bg-gray-800 hover:bg-gradient-to-br hover:from-blue-600 hover:to-blue-700 rounded-xl flex items-center justify-center transition-all hover:scale-110 shadow-sm"
                aria-label="Instagram"
              >
                <Instagram className="w-5 h-5" />
              </button>
              <button
                type="button"
                className="w-11 h-11 bg-gray-800 hover:bg-gradient-to-br hover:from-blue-600 hover:to-blue-700 rounded-xl flex items-center justify-center transition-all hover:scale-110 shadow-sm"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-white font-bold mb-6 text-lg">Services</h3>
            <ul className="space-y-3 text-sm">
              <li>
                <button type="button" className="hover:text-blue-400 transition-colors flex items-center gap-2 group">
                  <span className="w-1.5 h-1.5 bg-blue-600 rounded-full group-hover:w-2 group-hover:h-2 transition-all"></span>
                  Electrician
                </button>
              </li>
              <li>
                <button type="button" className="hover:text-blue-400 transition-colors flex items-center gap-2 group">
                  <span className="w-1.5 h-1.5 bg-blue-600 rounded-full group-hover:w-2 group-hover:h-2 transition-all"></span>
                  Plumber
                </button>
              </li>
              <li>
                <button type="button" className="hover:text-blue-400 transition-colors flex items-center gap-2 group">
                  <span className="w-1.5 h-1.5 bg-blue-600 rounded-full group-hover:w-2 group-hover:h-2 transition-all"></span>
                  Mechanic
                </button>
              </li>
              <li>
                <button type="button" className="hover:text-blue-400 transition-colors flex items-center gap-2 group">
                  <span className="w-1.5 h-1.5 bg-blue-600 rounded-full group-hover:w-2 group-hover:h-2 transition-all"></span>
                  Waste Management
                </button>
              </li>
              <li>
                <button type="button" className="hover:text-blue-400 transition-colors flex items-center gap-2 group">
                  <span className="w-1.5 h-1.5 bg-blue-600 rounded-full group-hover:w-2 group-hover:h-2 transition-all"></span>
                  Resale Marketplace
                </button>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-white font-bold mb-6 text-lg">Company</h3>
            <ul className="space-y-3 text-sm">
              <li>
                <button onClick={() => onNavigate('about')} className="hover:text-blue-400 transition-colors flex items-center gap-2 group">
                  <span className="w-1.5 h-1.5 bg-blue-600 rounded-full group-hover:w-2 group-hover:h-2 transition-all"></span>
                  About Us
                </button>
              </li>
              <li>
                <button type="button" className="hover:text-blue-400 transition-colors flex items-center gap-2 group">
                  <span className="w-1.5 h-1.5 bg-blue-600 rounded-full group-hover:w-2 group-hover:h-2 transition-all"></span>
                  How It Works
                </button>
              </li>
              <li>
                <button type="button" className="hover:text-blue-400 transition-colors flex items-center gap-2 group">
                  <span className="w-1.5 h-1.5 bg-blue-600 rounded-full group-hover:w-2 group-hover:h-2 transition-all"></span>
                  Become a Partner
                </button>
              </li>
              <li>
                <button type="button" className="hover:text-blue-400 transition-colors flex items-center gap-2 group">
                  <span className="w-1.5 h-1.5 bg-blue-600 rounded-full group-hover:w-2 group-hover:h-2 transition-all"></span>
                  Careers
                </button>
              </li>
              <li>
                <button type="button" className="hover:text-blue-400 transition-colors flex items-center gap-2 group">
                  <span className="w-1.5 h-1.5 bg-blue-600 rounded-full group-hover:w-2 group-hover:h-2 transition-all"></span>
                  Blog
                </button>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-bold mb-6 text-lg">Contact Us</h3>
            <ul className="space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <Phone className="w-5 h-5 mt-0.5 flex-shrink-0 text-blue-400" />
                <a href="tel:+91 9867081331" className="hover:text-blue-400 transition-colors">
                  +91 9867081331
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="w-5 h-5 mt-0.5 flex-shrink-0 text-blue-400" />
                <a href="mailto:support@fixit.in" className="hover:text-blue-400 transition-colors">
                  support@fixit.in
                </a>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 mt-0.5 flex-shrink-0 text-blue-400" />
                <span>Pune, Maharashtra, India</span>
              </li>
              <li>
                <button
                  onClick={onOpenChat}
                  className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-5 py-3 rounded-xl transition-all mt-2 font-medium shadow-lg shadow-blue-600/30 hover:scale-105"
                >
                  <Bot className="w-5 h-5" />
                  ChatBot
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-800 pt-10 flex flex-col sm:flex-row justify-between items-center gap-6 text-sm">
          <p className="text-gray-400">
            © {currentYear} FixIT. All rights reserved.
          </p>
          <div className="flex gap-8">
            <button type="button" className="hover:text-blue-400 transition-colors">
              Privacy Policy
            </button>
            <button type="button" className="hover:text-blue-400 transition-colors">
              Terms of Service
            </button>
            <button type="button" className="hover:text-blue-400 transition-colors">
              Cookie Policy
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}