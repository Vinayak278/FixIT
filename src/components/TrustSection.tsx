import { Shield, Award, Users, Leaf, Clock, ThumbsUp } from 'lucide-react';

export function TrustSection() {
  const features = [
    {
      icon: Shield,
      title: 'Verified Partners',
      description: 'All workers are background-checked and certified professionals',
      color: 'bg-blue-100 dark:bg-blue-900',
      iconColor: 'text-blue-600 dark:text-blue-300',
    },
    {
      icon: Award,
      title: 'Quality Warranty',
      description: 'Up to 1-year warranty on all repair and replacement services',
      color: 'bg-green-100 dark:bg-green-900',
      iconColor: 'text-green-600 dark:text-green-300',
    },
    {
      icon: Users,
      title: 'Expert Team',
      description: '500+ skilled workers with an average 4.8-star rating',
      color: 'bg-red-100 dark:bg-red-900',
      iconColor: 'text-red-600 dark:text-red-300',
    },
    {
      icon: Leaf,
      title: 'Eco-Friendly',
      description: 'Sustainable disposal and recycling for a greener tomorrow',
      color: 'bg-green-100 dark:bg-green-900',
      iconColor: 'text-green-600 dark:text-green-300',
    },
    {
      icon: Clock,
      title: 'Quick Response',
      description: 'Same-day service available for urgent repair needs',
      color: 'bg-blue-100 dark:bg-blue-900',
      iconColor: 'text-blue-600 dark:text-blue-300',
    },
    {
      icon: ThumbsUp,
      title: 'Customer First',
      description: '95% customer satisfaction rate with dedicated support',
      color: 'bg-red-100 dark:bg-red-900',
      iconColor: 'text-red-600 dark:text-red-300',
    },
  ];

  return (
    <section className="py-16 sm:py-24 bg-white dark:bg-gray-900 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-4 leading-tight">
            Why Choose FixIT?
          </h2>
          <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-300 leading-relaxed">
            Trusted by thousands for reliable, professional home services
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="text-center p-8 bg-gradient-to-br from-blue-50 to-white dark:from-gray-800 dark:to-gray-900 rounded-2xl shadow-sm border border-blue-100 dark:border-gray-700 hover:shadow-xl hover:-translate-y-1 transition-all"
            >
              <div className={`w-16 h-16 ${feature.color} rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg`}>
                <feature.icon className={`w-8 h-8 ${feature.iconColor}`} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                {feature.title}
              </h3>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}