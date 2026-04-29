import { Zap, Droplet, Wrench, Recycle, ShoppingBag, Shield, MessageCircle, Bell } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface ServicesProps {
  onBookNow: () => void;
}

export function Services({ onBookNow }: ServicesProps) {
  const { translateText } = useLanguage();

  const services = [
    {
      icon: Zap,
      title: 'Electrician',
      description: 'Wiring, repairs, appliance installation, and electrical safety checks',
      color: 'bg-yellow-100 text-yellow-600',
      gradient: 'from-yellow-50 to-yellow-100',
    },
    {
      icon: Droplet,
      title: 'Plumber',
      description: 'Leak repairs, pipe fitting, bathroom & kitchen plumbing solutions',
      color: 'bg-blue-100 text-blue-600',
      gradient: 'from-blue-50 to-blue-100',
    },
    {
      icon: Wrench,
      title: 'Mechanic',
      description: 'AC repair, appliance servicing, and part replacement',
      color: 'bg-orange-100 text-orange-600',
      gradient: 'from-orange-50 to-orange-100',
    },
    {
      icon: Recycle,
      title: 'Waste Management',
      description: 'Scrap pickup, recycling services, and eco-friendly disposal',
      color: 'bg-green-100 text-green-600',
      gradient: 'from-green-50 to-green-100',
    },
    {
      icon: ShoppingBag,
      title: 'Resale Marketplace',
      description: 'Buy & sell usable items, connect with buyers and sellers nearby',
      color: 'bg-purple-100 text-purple-600',
      gradient: 'from-purple-50 to-purple-100',
    },
    {
      icon: Shield,
      title: 'Service Warranty',
      description: 'Up to 1-year warranty on repairs with verified partners',
      color: 'bg-red-100 text-red-600',
      gradient: 'from-red-50 to-red-100',
    },
    {
      icon: MessageCircle,
      title: 'Live Chat Support',
      description: '24/7 expert guidance and real-time assistance',
      color: 'bg-indigo-100 text-indigo-600',
      gradient: 'from-indigo-50 to-indigo-100',
    },
    {
      icon: Bell,
      title: 'Smart Notifications',
      description: 'Updates via website, email, and WhatsApp for all bookings',
      color: 'bg-pink-100 text-pink-600',
      gradient: 'from-pink-50 to-pink-100',
    },
  ];

  return (
    <section id="services-section" className="py-20 bg-white dark:bg-gray-900 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
          <div className="inline-flex items-center gap-2 bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 px-4 py-2 rounded-full mb-6 font-semibold text-sm">
            <Shield className="w-4 h-4" />
            {translateText({ en: 'Complete Solution', hi: 'Complete solution', mr: 'Complete solution' })}
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
            {translateText({
              en: 'All-in-one home service platform',
              hi: 'All-in-one home service platform',
              mr: 'All-in-one home service platform',
            })}
          </h2>
          <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-300 leading-relaxed">
            {translateText({
              en: "From repairs to resale, waste management to warranties, we've got you covered.",
              hi: 'Repair se resale tak, waste management se warranty tak, sab kuch yahan milega.',
              mr: 'Repair pasun resale paryant, waste management pasun warranty paryant, sarv kahi ithe milel.',
            })}
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 mb-16">
          {services.map((service, index) => (
            <div
              key={index}
              className={`bg-gradient-to-br ${service.gradient} rounded-3xl p-8 hover:shadow-2xl transition-all hover:-translate-y-2 cursor-pointer group border border-gray-100`}
            >
              <div className={`w-16 h-16 ${service.color} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all shadow-lg`}>
                <service.icon className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                {service.title}
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {service.description}
              </p>
            </div>
          ))}
        </div>

        <div className="text-center">
          <button
            onClick={onBookNow}
            className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-10 py-5 rounded-2xl hover:shadow-2xl hover:shadow-blue-600/40 transition-all font-semibold text-lg hover:scale-105"
          >
            {translateText({ en: 'Book a Service Now', hi: 'Abhi service book karein', mr: 'Ata service book kara' })}
          </button>
        </div>
      </div>
    </section>
  );
}
