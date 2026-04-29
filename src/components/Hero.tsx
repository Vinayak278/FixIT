import { Wrench, Search, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface HeroProps {
  onBookWorker: () => void;
}

export function Hero({ onBookWorker }: HeroProps) {
  const { t, translateText } = useLanguage();
  
  return (
    <section className="relative bg-gradient-to-br from-blue-50 via-white to-blue-50/30 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-16 sm:py-24 lg:py-32 overflow-hidden transition-colors">
      {/* Enhanced decorative elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-blue-200 to-blue-300 dark:from-blue-900 dark:to-blue-800 rounded-full blur-3xl opacity-20 -mr-48 -mt-48"></div>
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-gradient-to-tr from-blue-100 to-purple-100 dark:from-blue-900 dark:to-purple-900 rounded-full blur-3xl opacity-30 -ml-64 -mb-64"></div>
      <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-blue-200 dark:bg-blue-800 rounded-full blur-3xl opacity-10"></div>
      
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 z-10">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left Content */}
          <div className="space-y-8 lg:space-y-10">
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-100 to-blue-50 dark:from-blue-900/50 dark:to-blue-800/50 text-blue-700 dark:text-blue-300 px-5 py-3 rounded-full text-sm font-semibold shadow-sm border border-blue-200 dark:border-blue-700">
              <CheckCircle2 className="w-4 h-4" />
              {translateText({
                en: 'Trusted by 10,000+ happy customers',
                hi: '10,000+ khush grahakon ka bharosa',
                mr: '10,000+ anandi grahakanchya vishvasane bharlele',
              })}
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold text-gray-900 dark:text-white leading-[1.1]">
              {translateText({
                en: 'Smart home services at your',
                hi: 'Smart home services ab aapke',
                mr: 'Smart home services ata tumchya',
              })}{' '}
              <span className="bg-gradient-to-r from-blue-600 to-blue-700 dark:from-blue-400 dark:to-blue-500 bg-clip-text text-transparent">
                {translateText({
                  en: 'fingertips',
                  hi: 'fingertips par',
                  mr: 'fingertips var',
                })}
              </span>
            </h1>
            
            <p className="text-lg sm:text-xl lg:text-2xl text-gray-600 dark:text-gray-300 leading-relaxed">
              {translateText({
                en: 'Book verified electricians, plumbers, and mechanics. Get expert advice on repair, replace, resell, or scrap your household items.',
                hi: 'Verified electrician, plumber aur mechanic ko book karein. Repair, replace, resell ya scrap ke liye expert madad payein.',
                mr: 'Verified electrician, plumber ani mechanic book kara. Repair, replace, resell kiwa scrap sathi tajnyanchi madat milava.',
              })}
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={onBookWorker}
                className="group bg-gradient-to-r from-blue-600 to-blue-700 text-white px-8 py-5 rounded-2xl hover:shadow-2xl hover:shadow-blue-600/40 transition-all font-semibold text-lg flex items-center justify-center gap-3 hover:scale-105"
              >
                <Wrench className="w-6 h-6 group-hover:rotate-12 transition-transform" />
                {t('bookWorker')}
              </button>
              <button
                onClick={onBookWorker}
                className="group bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 px-8 py-5 rounded-2xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-all font-semibold text-lg flex items-center justify-center gap-3 border-2 border-blue-600 dark:border-blue-400 hover:scale-105 shadow-sm"
              >
                <Search className="w-6 h-6 group-hover:scale-110 transition-transform" />
                {t('checkCondition')}
              </button>
            </div>
            
            {/* Trust Indicators */}
            <div className="grid grid-cols-3 gap-8 pt-10 border-t border-gray-200 dark:border-gray-700">
              <div>
                <div className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-blue-600 to-blue-700 dark:from-blue-400 dark:to-blue-500 bg-clip-text text-transparent">500+</div>
                <div className="text-sm text-gray-600 dark:text-gray-400 mt-2 font-medium">{translateText({ en: 'Verified Workers', hi: 'Verified workers', mr: 'Verified workers' })}</div>
              </div>
              <div>
                <div className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-blue-600 to-blue-700 dark:from-blue-400 dark:to-blue-500 bg-clip-text text-transparent">24/7</div>
                <div className="text-sm text-gray-600 dark:text-gray-400 mt-2 font-medium">{translateText({ en: 'Support', hi: 'Support', mr: 'Support' })}</div>
              </div>
              <div>
                <div className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-blue-600 to-blue-700 dark:from-blue-400 dark:to-blue-500 bg-clip-text text-transparent">100%</div>
                <div className="text-sm text-gray-600 dark:text-gray-400 mt-2 font-medium">{translateText({ en: 'Warranty', hi: 'Warranty', mr: 'Warranty' })}</div>
              </div>
            </div>
          </div>
          
          {/* Right Image - Professional Worker */}
          <div className="relative hidden lg:block">
            <div className="relative bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-8 transform hover:rotate-1 transition-transform duration-300">
              <img
                src="https://images.unsplash.com/photo-1774977863604-59f4e6d37a90?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjB3b3JrZXIlMjBlbGVjdHJpY2lhbiUyMHBsdW1iZXIlMjBob21lJTIwc2VydmljZXxlbnwxfHx8fDE3NzYwNzkzNDh8MA&ixlib=rb-4.1.0&q=80&w=1080"
                alt="Professional worker providing home service"
                className="rounded-2xl w-full h-auto"
              />
              
              {/* Floating Card */}
              <div className="absolute -bottom-8 -left-8 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-6 border border-gray-100 dark:border-gray-700 animate-in slide-in-from-bottom-4 duration-700">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-green-600 rounded-2xl flex items-center justify-center shadow-lg shadow-green-600/30">
                    <CheckCircle2 className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <div className="font-bold text-gray-900 dark:text-white text-lg">{translateText({ en: 'Verified Worker', hi: 'Verified worker', mr: 'Verified worker' })}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">{translateText({ en: 'Licensed & insured', hi: 'Licensed aur insured', mr: 'Licensed ani insured' })}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
