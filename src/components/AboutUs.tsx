import { Target, Users, Award, Heart, Zap, Shield, Globe, TrendingUp } from 'lucide-react';

export function AboutUs() {
  const values = [
    {
      icon: Shield,
      title: 'Trust & Safety',
      description: 'All workers are background-verified and certified professionals committed to quality service.',
    },
    {
      icon: Heart,
      title: 'Customer First',
      description: 'Your satisfaction is our priority. We go above and beyond to exceed expectations.',
    },
    {
      icon: Zap,
      title: 'Quick & Reliable',
      description: 'Same-day service availability with 2-hour emergency response time guarantee.',
    },
    {
      icon: Globe,
      title: 'Eco-Friendly',
      description: 'Committed to sustainable practices and responsible waste management solutions.',
    },
  ];

  const stats = [
    { value: '10,000+', label: 'Happy Customers', icon: Users },
    { value: '500+', label: 'Verified Workers', icon: Award },
    { value: '50,000+', label: 'Services Completed', icon: TrendingUp },
    { value: '98%', label: 'Satisfaction Rate', icon: Heart },
  ];

  const team = [
    { name: 'Vinayak Zalte', role: 'Founder & CEO', image: 'https://i.postimg.cc/Pf9GL9VJ/Whats-App-Image-2026-04-13-at-4-41-01-PM.jpg' },
    { name: 'Vedant Patil', role: 'Head of Operations', image: 'https://i.postimg.cc/Y2ZvWGkz/Vedant-Patil.png' },
    { name: 'Kushagra Brijwasi', role: 'Technology Lead', image: 'https://i.postimg.cc/fWpV9tZ6/Kushagra-Brijwasi.png' },
    { name: 'Yash Tolwani', role: 'Marketing Lead ', image: 'https://i.postimg.cc/SQ3nM2q3/Yash-Tolwani.png' },
  ];

  return (
    <section className="py-16 sm:py-24 bg-white dark:bg-gray-900 transition-colors">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 text-white py-20 sm:py-28 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0zNiAxOGMzLjMxNCAwIDYgMi42ODYgNiA2cy0yLjY4NiA2LTYgNi02LTIuNjg2LTYtNiAyLjY4Ni02IDYtNiIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utb3BhY2l0eT0iLjEiLz48L2c+PC9zdmc+')] opacity-20"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-5 py-2.5 rounded-full mb-6">
              <Target className="w-4 h-4" />
              <span className="text-sm font-medium">Revolutionizing Home Services</span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
              Making Home Services Simple, Reliable & Sustainable
            </h1>
            
            <p className="text-xl sm:text-2xl text-blue-100 leading-relaxed">
              FixIT is India's leading smart home-service platform, connecting homeowners 
              with verified professionals while promoting sustainability.
            </p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 relative z-10 mb-24">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="bg-white dark:bg-gray-800 rounded-3xl shadow-lg border border-gray-100 dark:border-gray-700 p-8 text-center hover:shadow-xl transition-all"
            >
              <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-600/30">
                <stat.icon className="w-8 h-8 text-white" />
              </div>
              <div className="text-4xl font-bold text-gray-900 dark:text-white mb-2">{stat.value}</div>
              <div className="text-gray-600 dark:text-gray-400 font-medium">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Mission & Vision */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-24">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 px-4 py-2 rounded-full mb-6 font-medium">
              <Target className="w-4 h-4" />
              Our Mission
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-6">
              Empowering Every Home with Quality Services
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed mb-6">
              Founded in 2022, FixIT was born from a simple observation: finding reliable home 
              service professionals shouldn't be stressful. We set out to create a platform 
              that brings trust, transparency, and technology together.
            </p>
            <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed">
              Today, we're proud to serve over 10,000 households across major Indian cities, 
              providing everything from emergency repairs to planned maintenance, while promoting 
              sustainable practices through our resale and recycling programs.
            </p>
          </div>
          
          <div className="relative">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=700&h=600&fit=crop"
                alt="Team working"
                className="w-full h-auto"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Values */}
      <div className="bg-gradient-to-b from-gray-50 to-white dark:from-gray-800 dark:to-gray-900 py-20 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Our Core Values
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300">
              The principles that guide everything we do at FixIT
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <div
                key={index}
                className="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 p-8 hover:shadow-lg transition-all hover:-translate-y-1 group"
              >
                <div className="w-16 h-16 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/50 dark:to-blue-800/50 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <value.icon className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">{value.title}</h3>
                <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Team */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Meet Our Leadership
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            The passionate team building the future of home services
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {team.map((member, index) => (
            <div
              key={index}
              className="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 hover:shadow-lg transition-all hover:-translate-y-1 group"
            >
              <div className="relative mb-6">
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-full aspect-square rounded-2xl object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">{member.name}</h3>
              <p className="text-blue-600 dark:text-blue-400 font-medium">{member.role}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-700 py-16 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
            Join Our Growing Community
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Whether you're a homeowner seeking services or a professional looking to grow your business, 
            we'd love to have you with us.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="bg-white text-blue-600 px-8 py-4 rounded-xl hover:bg-gray-50 transition-colors font-semibold text-lg shadow-lg">
              Get Started as Customer
            </button>
            <button className="bg-blue-800 text-white px-8 py-4 rounded-xl hover:bg-blue-900 transition-colors font-semibold text-lg border-2 border-white/20">
              Join as Professional
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}