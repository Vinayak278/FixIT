import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

type Language = 'en' | 'hi' | 'mr';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  translateText: (translations: Partial<Record<Language, string>> | string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    home: 'Home',
    about: 'About',
    services: 'Services',
    dashboard: 'Dashboard',
    profile: 'Profile',
    logout: 'Logout',
    signIn: 'Sign In',
    bookWorker: 'Book a Worker',
    checkCondition: 'Check Item Condition',
    electrician: 'Electrician',
    plumber: 'Plumber',
    mechanic: 'Mechanic',
    carpenter: 'Carpenter',
    acRepair: 'AC Repair',
    painter: 'Painter',
    cleaning: 'Cleaning',
    pestControl: 'Pest Control',
    wasteManagement: 'Waste Management',
    appliance: 'Appliance Repair',
    payment: 'Payment',
    payNow: 'Pay Now',
    cashOnService: 'Cash on Service',
    bookingConfirmed: 'Booking Confirmed',
    downloadReceipt: 'Download Receipt',
    selectAddress: 'Select Address',
    savedAddresses: 'Saved Addresses',
    addNewAddress: 'Add New Address',
  },
  hi: {
    home: 'होम',
    about: 'हमारे बारे में',
    services: 'सेवाएं',
    dashboard: 'डैशबोर्ड',
    profile: 'प्रोफ़ाइल',
    logout: 'लॉगआउट',
    signIn: 'साइन इन',
    bookWorker: 'वर्कर बुक करें',
    checkCondition: 'वस्तु की स्थिति जांचें',
    electrician: 'इलेक्ट्रीशियन',
    plumber: 'प्लंबर',
    mechanic: 'मैकेनिक',
    carpenter: 'बढ़ई',
    acRepair: 'एसी मरम्मत',
    painter: 'पेंटर',
    cleaning: 'सफाई',
    pestControl: 'कीट नियंत्रण',
    wasteManagement: 'कचरा प्रबंधन',
    appliance: 'उपकरण मरम्मत',
    payment: 'भुगतान',
    payNow: 'अभी भुगतान करें',
    cashOnService: 'सेवा पर नकद',
    bookingConfirmed: 'बुकिंग की पुष्टि',
    downloadReceipt: 'रसीद डाउनलोड करें',
    selectAddress: 'पता चुनें',
    savedAddresses: 'सहेजे गए पते',
    addNewAddress: 'नया पता जोड़ें',
  },
  mr: {
    home: 'मुख्यपृष्ठ',
    about: 'आमच्याबद्दल',
    services: 'सेवा',
    dashboard: 'डॅशबोर्ड',
    profile: 'प्रोफाइल',
    logout: 'लॉगआउट',
    signIn: 'साइन इन',
    bookWorker: 'कामगार बुक करा',
    checkCondition: 'वस्तूची स्थिती तपासा',
    electrician: 'इलेक्ट्रिशियन',
    plumber: 'प्लंबर',
    mechanic: 'मेकॅनिक',
    carpenter: 'सुतार',
    acRepair: 'एसी दुरुस्ती',
    painter: 'पेंटर',
    cleaning: 'साफसफाई',
    pestControl: 'कीटक नियंत्रण',
    wasteManagement: 'कचरा व्यवस्थापन',
    appliance: 'उपकरण दुरुस्ती',
    payment: 'पेमेंट',
    payNow: 'आता पेमेंट करा',
    cashOnService: 'सेवेवर रोख',
    bookingConfirmed: 'बुकिंग पुष्टी',
    downloadReceipt: 'पावती डाउनलोड करा',
    selectAddress: 'पत्ता निवडा',
    savedAddresses: 'जतन केलेले पत्ते',
    addNewAddress: 'नवीन पत्ता जोडा',
  },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>('en');

  useEffect(() => {
    const savedLanguage = window.localStorage.getItem('fixit-language') as Language | null;
    if (savedLanguage === 'en' || savedLanguage === 'hi' || savedLanguage === 'mr') {
      setLanguage(savedLanguage);
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem('fixit-language', language);
  }, [language]);

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  const translateText = (value: Partial<Record<Language, string>> | string): string => {
    if (typeof value === 'string') return value;
    return value[language] || value.en || '';
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, translateText }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
}
