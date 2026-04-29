import { Search, Calendar, CheckCircle2, Star } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export function HowItWorks() {
  const { translateText } = useLanguage();
  const steps = [
    {
      icon: Search,
      title: 'Choose Service',
      description: 'Select the type of worker or service you need',
      number: '01',
    },
    {
      icon: Calendar,
      title: 'Book & Schedule',
      description: 'Pick a convenient date and time for the service',
      number: '02',
    },
    {
      icon: CheckCircle2,
      title: 'Get It Fixed',
      description: 'Verified worker arrives and completes the job',
      number: '03',
    },
    {
      icon: Star,
      title: 'Rate & Review',
      description: 'Share your feedback and enjoy warranty coverage',
      number: '04',
    },
  ];

  return (
    <section className="py-16 sm:py-24 bg-gradient-to-b from-gray-50 to-white dark:from-gray-800 dark:to-gray-900 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-4 leading-tight">
            {translateText({ en: 'How FixIT Works', hi: 'FixIT kaise kaam karta hai', mr: 'FixIT kase kaam karte' })}
          </h2>
          <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-300 leading-relaxed">
            {translateText({
              en: 'Get your home services done in 4 simple steps',
              hi: 'Sirf 4 simple steps mein apni home service complete karein',
              mr: 'Fakta 4 sopaya steps madhe tumchi home service purna kara',
            })}
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <div key={index} className="relative">
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 sm:p-8 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all h-full">
                <div className="absolute -top-4 -right-4 w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-lg shadow-lg">
                  {step.number}
                </div>
                
                <div className="w-16 h-16 bg-blue-100 rounded-xl flex items-center justify-center mb-6">
                  <step.icon className="w-8 h-8 text-blue-600" />
                </div>
                
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
                  {step.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-300">
                  {step.description}
                </p>
              </div>
              
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-1/2 -right-4 w-8 h-0.5 bg-blue-200 z-0"></div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
