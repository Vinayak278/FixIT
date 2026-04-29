import { useState, useEffect } from 'react';
import { Zap, Droplet, Wrench, Calendar, Clock, MapPin, User, Phone, Mail, CheckCircle2, ArrowLeft, ArrowRight, Paintbrush, Wind, Sparkles, Bug, Hammer, CreditCard, Smartphone, Wallet, Download, Plus, X, Upload, Image as ImageIcon, Video, Star, Award, MapPinned, Navigation } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import fixitLogo from '../imports/FixIT-logo-removebg-preview.png';

interface BookingFlowProps {
  onComplete: () => void;
  userId?: number;
}

type BookingAttachment = {
  name: string;
  type: string;
  data_url: string;
};

const serviceCatalog = [
  {
    key: 'electrician',
    name: 'Electrician',
    icon: Zap,
    color: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400 border-yellow-300 dark:border-yellow-700',
  },
  {
    key: 'plumber',
    name: 'Plumber',
    icon: Droplet,
    color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border-blue-300 dark:border-blue-700',
  },
  {
    key: 'mechanic',
    name: 'Mechanic',
    icon: Wrench,
    color: 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 border-orange-300 dark:border-orange-700',
  },
  {
    key: 'carpenter',
    name: 'Carpenter',
    icon: Hammer,
    color: 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 border-amber-300 dark:border-amber-700',
  },
  {
    key: 'ac repair',
    name: 'AC Repair',
    icon: Wind,
    color: 'bg-cyan-100 dark:bg-cyan-900/30 text-cyan-600 dark:text-cyan-400 border-cyan-300 dark:border-cyan-700',
  },
  {
    key: 'painter',
    name: 'Painter',
    icon: Paintbrush,
    color: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 border-purple-300 dark:border-purple-700',
  },
  {
    key: 'cleaning',
    name: 'Cleaning',
    icon: Sparkles,
    color: 'bg-pink-100 dark:bg-pink-900/30 text-pink-600 dark:text-pink-400 border-pink-300 dark:border-pink-700',
  },
  {
    key: 'pest control',
    name: 'Pest Control',
    icon: Bug,
    color: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 border-green-300 dark:border-green-700',
  },
  {
    key: 'appliance repair',
    name: 'Appliance Repair',
    icon: Zap,
    color: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 border-indigo-300 dark:border-indigo-700',
  },
];

const normalizeServiceKey = (value: string | undefined) =>
  String(value || '')
    .toLowerCase()
    .replace(/services?/g, '')
    .replace(/&/g, 'and')
    .replace(/\s+/g, ' ')
    .trim();

const getServicePresentation = (name?: string, category?: string) => {
  const candidates = [name, category].map(normalizeServiceKey).filter(Boolean);
  const match = serviceCatalog.find((service) =>
    candidates.some((candidate) => candidate.includes(service.key) || service.key.includes(candidate))
  );

  return match || {
    key: candidates[0] || 'custom-service',
    name: name || category || 'Custom Service',
    icon: Wrench,
    color: 'bg-sky-100 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400 border-sky-300 dark:border-sky-700',
  };
};

export function BookingFlow({ onComplete, userId }: BookingFlowProps) {
  const [step, setStep] = useState(1);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [customService, setCustomService] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState('');
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [selectedProfessional, setSelectedProfessional] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [paymentComplete, setPaymentComplete] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const { t } = useLanguage();
  const [services, setServices] = useState<any[]>([]);
  const [professionals, setProfessionals] = useState<any[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [confirmedBookingId, setConfirmedBookingId] = useState<string | null>(null);
  const [savedProfile, setSavedProfile] = useState<{
    name?: string;
    phone?: string;
    email?: string;
    address?: string;
  } | null>(null);
  const [logoDataUrl, setLogoDataUrl] = useState('');
  const [currentLocation, setCurrentLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    addressType: 'Home',
    city: '',
    pincode: '',
    date: '',
    time: '',
    description: '',
  });

  const [upiDetails, setUpiDetails] = useState({
    upiId: '',
  });

  const [cardDetails, setCardDetails] = useState({
    cardNumber: '',
    cardName: '',
    expiryDate: '',
    cvv: '',
  });

  const [newAddress, setNewAddress] = useState({
    type: 'Home',
    street: '',
    city: '',
    state: '',
    pincode: '',
    landmark: '',
  });

  useEffect(() => {
    fetch('http://localhost:5000/services')
      .then(res => res.json())
      .then(data => setServices(Array.isArray(data) ? data : []))
      .catch(err => console.error('Error fetching services:', err));

    fetch('http://localhost:5000/workers')
      .then(res => res.json())
      .then(data => setProfessionals(Array.isArray(data) ? data : []))
      .catch(err => console.error('Error fetching workers:', err));

    if (userId) {
      fetch(`http://localhost:5000/users/${userId}`)
        .then(res => res.json())
        .then((data) => {
          if (!data || typeof data !== 'object') return;
          setSavedProfile({
            name: data.name || '',
            phone: data.phone || '',
            email: data.email || '',
            address: data.address || '',
          });
        })
        .catch(err => console.error('Error fetching saved profile:', err));
    }

    fetch(fixitLogo)
      .then((response) => response.blob())
      .then((blob) => {
        const reader = new FileReader();
        reader.onloadend = () => setLogoDataUrl(typeof reader.result === 'string' ? reader.result : '');
        reader.readAsDataURL(blob);
      })
      .catch(() => setLogoDataUrl(''));
  }, [userId]);

  const servicesList = serviceCatalog.map((service) => ({
    id: service.key,
    name: service.name,
    icon: service.icon,
    color: service.color,
    category: service.key,
  }));

  const professionalsList = [
    {
      id: '1',
      name: 'Rajesh Kumar',
      image: 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBlbGVjdHJpY2lhbiUyMHBvcnRyYWl0fGVufDF8fHx8MTc3NjAxNDQzNnww&ixlib=rb-4.1.0&q=80&w=400',
      rating: 4.8,
      reviews: 156,
      experience: '8 years',
      services: ['electrician', 'appliance'],
      distance: '2.3 km',
      basePrice: '₹299',
      completedJobs: 450,
      availability: 'Available Today',
    },
    {
      id: '2',
      name: 'Amit Singh',
      image: 'https://images.unsplash.com/photo-1645564977352-10a805bbdc1b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwbHVtYmVyJTIwd29ya2VyJTIwcG9ydHJhaXR8ZW58MXx8fHwxNzc2MDg2Mjg0fDA&ixlib=rb-4.1.0&q=80&w=400',
      rating: 4.9,
      reviews: 203,
      experience: '10 years',
      services: ['plumber'],
      distance: '1.8 km',
      basePrice: '₹349',
      completedJobs: 680,
      availability: 'Available Today',
    },
    {
      id: '3',
      name: 'Suresh Patel',
      image: 'https://images.unsplash.com/photo-1586447751596-6c2050a0d335?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtZWNoYW5pYyUyMHRlY2huaWNpY2lhbiUyMHBvcnRyYWl0aHxlbnwxfHx8fDE3NzYwODYyODZ8MA&ixlib=rb-4.1.0&q=80&w=400',
      rating: 4.7,
      reviews: 142,
      experience: '7 years',
      services: ['mechanic', 'electrician'],
      distance: '3.5 km',
      basePrice: '₹399',
      completedJobs: 320,
      availability: 'Available Tomorrow',
    },
    {
      id: '4',
      name: 'Vikram Sharma',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXIlMjB3b3JrZXIlMjBwb3J0cmFpdHxlbnwxfHx8fDE3NzYwODYyODZ8MA&ixlib=rb-4.1.0&q=80&w=400',
      rating: 4.6,
      reviews: 98,
      experience: '6 years',
      services: ['carpenter'],
      distance: '4.2 km',
      basePrice: '₹279',
      completedJobs: 245,
      availability: 'Available Today',
    },
  ];

  const normalizeValue = (value: string | undefined) => String(value || '').toLowerCase().trim();

  const displayedServices = (() => {
    const dynamicServices = services.map((s, index) => {
      const presentation = getServicePresentation(s.name, s.category);
      return {
        id: String(s.id ?? `service-${index}`),
        name: s.name || presentation.name || `Service ${index + 1}`,
        icon: presentation.icon,
        color: presentation.color,
        category: s.category || presentation.key,
      };
    });

    const mergedServices = dynamicServices.length > 0
      ? [
          ...dynamicServices,
          ...servicesList.filter((service) =>
            !dynamicServices.some((dynamicService) =>
              normalizeServiceKey(dynamicService.category || dynamicService.name) === normalizeServiceKey(service.category || service.name)
            )
          ),
        ]
      : servicesList;

    const seen = new Set<string>();
    return mergedServices.filter((service) => {
      const key = normalizeServiceKey(service.category || service.name || service.id);
      if (key === 'waste management') return false;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  })();

  const displayedProfessionals = professionals.length > 0
    ? professionals.map((p, index) => ({
        id: String(p.id ?? `professional-${index}`),
        name: p.name || `Professional ${index + 1}`,
        profession: p.profession ? String(p.profession).trim() : 'General Professional',
        image: p.avatar_url || p.image || 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=150',
        phone: p.phone || p.worker_phone || '+91 00000 00000',
        location: p.location || p.address || 'Nearby service area',
        rating: p.rating ?? 4.5,
        reviews: p.reviews ?? 100,
        experience: p.experience || '5 years',
        services: p.profession ? [normalizeValue(p.profession)] : ['general'],
        distance: p.distance || '2 km',
        basePrice: p.hourly_rate || p.basePrice || '₹300',
        completedJobs: p.completedJobs ?? 200,
        availability: p.availability || 'Available Today',
        specializations: Array.isArray(p.specializations) ? p.specializations : [],
        certifications: Array.isArray(p.certifications) ? p.certifications : [],
      }))
    : professionalsList;

  const timeSlots = [
    '9:00 AM - 12:00 PM',
    '12:00 PM - 3:00 PM',
    '3:00 PM - 6:00 PM',
    '6:00 PM - 9:00 PM',
  ];

  const paymentMethods = [
    { 
      id: 'upi', 
      name: 'UPI Payment', 
      icon: Smartphone,
      logos: ['GPay', 'PhonePe', 'Paytm', 'BHIM'],
    },
    { 
      id: 'card', 
      name: 'Credit/Debit Card', 
      icon: CreditCard,
      logos: ['Visa', 'Mastercard', 'RuPay'],
    },
    { 
      id: 'wallet', 
      name: 'Mobile Wallet', 
      icon: Wallet,
      logos: ['Paytm', 'PhonePe', 'Mobikwik'],
    },
    { 
      id: 'cash', 
      name: 'Cash on Service', 
      icon: Wallet,
      logos: [],
    },
  ];

  const toggleService = (serviceId: string) => {
    setSelectedServices(prev => 
      prev.includes(serviceId) 
        ? prev.filter(s => s !== serviceId)
        : [...prev, serviceId]
    );
  };

  const addCustomService = () => {
    if (customService.trim()) {
      setSelectedServices(prev => [...prev, `custom-${customService}`]);
      setCustomService('');
      setShowCustomInput(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setUploadedFiles(prev => [...prev, ...newFiles]);
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const fileToDataUrl = (file: File) =>
    new Promise<BookingAttachment>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          resolve({
            name: file.name,
            type: file.type,
            data_url: reader.result,
          });
          return;
        }
        reject(new Error('Unable to read attachment'));
      };
      reader.onerror = () => reject(new Error('Unable to read attachment'));
      reader.readAsDataURL(file);
    });

  const applySavedProfile = () => {
    if (!savedProfile) return;

    setFormData((prev) => ({
      ...prev,
      name: savedProfile.name || prev.name,
      phone: savedProfile.phone || prev.phone,
      email: savedProfile.email || prev.email,
      address: savedProfile.address || prev.address,
    }));

    if (savedProfile.address) {
      setSelectedAddress('saved');
      setShowAddressForm(false);
    }
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCurrentLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
          setNewAddress(prev => ({
            ...prev,
            street: `Current Location (${position.coords.latitude.toFixed(5)}, ${position.coords.longitude.toFixed(5)})`,
            city: prev.city || 'Your City',
            state: prev.state || 'Your State',
            pincode: prev.pincode || '000000',
          }));
          setFormData((prev) => ({
            ...prev,
            address: `Current Location (${position.coords.latitude.toFixed(5)}, ${position.coords.longitude.toFixed(5)})`,
          }));
          setSelectedAddress('current-location');
          setShowAddressForm(true);
          alert('Location fetched successfully.');
        },
        () => {
          alert('Unable to fetch location. Please enter manually.');
        }
      );
    } else {
      alert('Geolocation is not supported by your browser.');
    }
  };

  const saveNewAddress = () => {
    const fullAddress = `${newAddress.street}, ${newAddress.landmark ? newAddress.landmark + ', ' : ''}${newAddress.city}, ${newAddress.state} - ${newAddress.pincode}`;
    setFormData({ ...formData, address: fullAddress });
    setSelectedAddress('new');
    setShowAddressForm(false);
  };

  const getServiceDetails = () => {
    return selectedServices.map(serviceId => {
      if (serviceId.startsWith('custom-')) {
        return { id: serviceId, name: serviceId.replace('custom-', ''), icon: Wrench, category: 'custom' };
      }
      return displayedServices.find(s => s.id === serviceId);
    }).filter(Boolean);
  };

  const getFilteredProfessionals = () => {
    if (selectedServices.length === 0) return displayedProfessionals;

    const selectedServiceDetails = getServiceDetails();
    const normalizedSelected = selectedServiceDetails.flatMap((service) => [
      normalizeValue(service.name),
      normalizeValue(service.category),
    ]).filter(Boolean);

    return displayedProfessionals
      .filter((prof) => {
        const roles = [prof.profession, ...(prof.services || [])].map(normalizeValue);
        return normalizedSelected.some((selected) =>
          roles.some((role) => role.includes(selected) || selected.includes(role))
        );
      })
      .sort((a, b) => (b.rating || 0) - (a.rating || 0));
  };

  const getBookingAmount = () => {
    const professional = displayedProfessionals.find((p) => p.id === selectedProfessional);
    const basePrice = professional?.basePrice || '₹300';
    const numericAmount = Number(String(basePrice).replace(/[^\d.]/g, ''));
    return Number.isFinite(numericAmount) && numericAmount > 0 ? numericAmount : 300;
  };

  const getCostEstimate = () => {
    const serviceCharge = getBookingAmount();
    const platformFee = Number((serviceCharge * 0.1).toFixed(2));
    const tax = Number((serviceCharge * 0.18).toFixed(2));
    const total = Number((serviceCharge + platformFee + tax).toFixed(2));

    return { serviceCharge, platformFee, tax, total };
  };

  const escapeHtml = (value: string) =>
    String(value || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const generateReceipt = (bookingIdOverride?: string) => {
    const serviceDetails = getServiceDetails();
    const professional = displayedProfessionals.find(p => p.id === selectedProfessional);
    const costEstimate = getCostEstimate();
    const bookedServices = serviceDetails.map((service) => service?.name).filter(Boolean);
    const serviceSummary = bookedServices.length > 0 ? bookedServices.join(', ') : 'Custom Service';
    const bookingId = bookingIdOverride || confirmedBookingId || Math.random().toString(36).slice(2, 11).toUpperCase();
    const receiptLogo = logoDataUrl || fixitLogo;

    const receiptHTML = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>FixIT Booking Receipt</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 32px; background: #eef4ff; font-family: Arial, sans-serif; color: #14213d; }
    .receipt-shell { max-width: 860px; margin: 0 auto; }
    .receipt-card { background: #ffffff; border: 1px solid #dbe7ff; border-radius: 24px; overflow: hidden; box-shadow: 0 20px 50px rgba(15, 23, 42, 0.12); }
    .header { background: linear-gradient(135deg, #0f172a 0%, #1d4ed8 55%, #60a5fa 100%); color: white; padding: 28px 32px; }
    .brand-row { display: flex; align-items: center; justify-content: space-between; gap: 20px; flex-wrap: wrap; }
    .brand { display: flex; align-items: center; gap: 16px; }
    .brand img { width: 124px; height: auto; display: block; }
    .brand-copy h1 { margin: 0; font-size: 28px; }
    .brand-copy p { margin: 6px 0 0; color: rgba(255,255,255,0.82); font-size: 14px; }
    .status-badge { padding: 10px 16px; border-radius: 999px; background: rgba(16, 185, 129, 0.18); border: 1px solid rgba(255,255,255,0.18); font-weight: 700; }
    .meta { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; margin-top: 22px; }
    .meta-card { background: rgba(255,255,255,0.12); border: 1px solid rgba(255,255,255,0.12); border-radius: 16px; padding: 14px 16px; }
    .meta-label { font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; opacity: 0.75; margin-bottom: 6px; }
    .meta-value { font-weight: 700; font-size: 16px; }
    .content { padding: 30px 32px 10px; }
    .section { margin-bottom: 24px; border: 1px solid #e5edff; border-radius: 18px; padding: 20px; }
    .section-title { margin: 0 0 16px; color: #1d4ed8; font-size: 18px; font-weight: 800; }
    .detail-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px 20px; }
    .detail-card { background: #f8fbff; border: 1px solid #edf3ff; border-radius: 14px; padding: 14px 16px; }
    .detail-label { color: #64748b; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 8px; }
    .detail-value { font-size: 15px; font-weight: 700; color: #0f172a; line-height: 1.5; }
    .full-width { grid-column: 1 / -1; }
    .price-table { width: 100%; border-collapse: collapse; overflow: hidden; border-radius: 16px; }
    .price-table td { padding: 14px 16px; border-bottom: 1px solid #e5edff; }
    .price-table tr:last-child td { border-bottom: none; }
    .price-table .label { color: #475569; }
    .price-table .value { text-align: right; font-weight: 700; color: #0f172a; }
    .price-table .total-row td { background: #eff6ff; font-size: 17px; font-weight: 800; }
    .footer { padding: 0 32px 28px; color: #64748b; }
    .footer-box { border-top: 1px solid #e2e8f0; padding-top: 18px; font-size: 13px; line-height: 1.6; }
  </style>
</head>
<body>
  <div class="receipt-shell">
    <div class="receipt-card">
      <div class="header">
        <div class="brand-row">
          <div class="brand">
            <img src="${receiptLogo}" alt="FixIT Logo" />
            <div class="brand-copy">
              <h1>FixIT Receipt</h1>
              <p>Smart home services, trusted professionals, and transparent billing.</p>
            </div>
          </div>
          <div class="status-badge">Booking Confirmed</div>
        </div>
        <div class="meta">
          <div class="meta-card">
            <div class="meta-label">Booking ID</div>
            <div class="meta-value">#${escapeHtml(bookingId)}</div>
          </div>
          <div class="meta-card">
            <div class="meta-label">Issued On</div>
            <div class="meta-value">${escapeHtml(new Date().toLocaleString('en-IN', { dateStyle: 'full', timeStyle: 'short' }))}</div>
          </div>
        </div>
      </div>

      <div class="content">
        <div class="section">
          <h2 class="section-title">Booked Service</h2>
          <div class="detail-grid">
            <div class="detail-card">
              <div class="detail-label">Service</div>
              <div class="detail-value">${escapeHtml(serviceSummary)}</div>
            </div>
            <div class="detail-card">
              <div class="detail-label">Assigned Professional</div>
              <div class="detail-value">${escapeHtml(professional?.name || 'To be assigned')}</div>
            </div>
            <div class="detail-card full-width">
              <div class="detail-label">Problem Details</div>
              <div class="detail-value">${escapeHtml(formData.description || 'Problem details will be shared at service time.')}</div>
            </div>
          </div>
        </div>

        <div class="section">
          <h2 class="section-title">Customer & Visit Details</h2>
          <div class="detail-grid">
            <div class="detail-card">
              <div class="detail-label">Customer Name</div>
              <div class="detail-value">${escapeHtml(formData.name)}</div>
            </div>
            <div class="detail-card">
              <div class="detail-label">Phone</div>
              <div class="detail-value">${escapeHtml(formData.phone)}</div>
            </div>
            <div class="detail-card">
              <div class="detail-label">Email</div>
              <div class="detail-value">${escapeHtml(formData.email)}</div>
            </div>
            <div class="detail-card">
              <div class="detail-label">Time Slot</div>
              <div class="detail-value">${escapeHtml(formData.time)}</div>
            </div>
            <div class="detail-card">
              <div class="detail-label">Visit Date</div>
              <div class="detail-value">${escapeHtml(new Date(formData.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }))}</div>
            </div>
            <div class="detail-card full-width">
              <div class="detail-label">Service Address</div>
              <div class="detail-value">${escapeHtml(formData.address)}</div>
            </div>
          </div>
        </div>

        <div class="section">
          <h2 class="section-title">Payment Summary</h2>
          <table class="price-table">
            <tr>
              <td class="label">Service Charge</td>
              <td class="value">₹${costEstimate.serviceCharge.toFixed(2)}</td>
            </tr>
            <tr>
              <td class="label">Platform Fee</td>
              <td class="value">₹${costEstimate.platformFee.toFixed(2)}</td>
            </tr>
            <tr>
              <td class="label">GST</td>
              <td class="value">₹${costEstimate.tax.toFixed(2)}</td>
            </tr>
            <tr>
              <td class="label">Payment Method</td>
              <td class="value">${escapeHtml(paymentMethods.find(p => p.id === paymentMethod)?.name || 'Not specified')}</td>
            </tr>
            <tr class="total-row">
              <td>Total Paid</td>
              <td class="value">₹${costEstimate.total.toFixed(2)}</td>
            </tr>
          </table>
        </div>
      </div>

      <div class="footer">
        <div class="footer-box">
          <strong>Thank you for choosing FixIT.</strong><br />
          Support: support.fixit26@gmail.com | Customer care: +91 12345 67890<br />
          This receipt confirms your booking request and payment record. Final work notes, live chat, and call support remain available from your dashboard.
        </div>
      </div>
    </div>
  </div>
</body>
</html>
    `.trim();

    const blob = new Blob([receiptHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `FixIT_Receipt_${Date.now()}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePayment = async () => {
    // Validate payment details
    if (paymentMethod === 'upi' && !upiDetails.upiId) {
      alert('Please enter your UPI ID');
      return;
    }
    if (paymentMethod === 'card' && (!cardDetails.cardNumber || !cardDetails.cardName || !cardDetails.expiryDate || !cardDetails.cvv)) {
      alert('Please fill in all card details');
      return;
    }

    if (!userId) {
      alert('User not logged in');
      return;
    }

    setIsSubmitting(true);
    setMessage(null);

    try {
      const serviceDetails = getServiceDetails();
      const numericServiceId = serviceDetails.find((service) => !isNaN(Number(service.id)))?.id;
      const costEstimate = getCostEstimate();
      const attachments = await Promise.all(uploadedFiles.map(fileToDataUrl));

      const bookingData = {
        user_id: userId,
        worker_id: selectedProfessional ? Number(selectedProfessional) : null,
        service_id: numericServiceId ? Number(numericServiceId) : null,
        service_type: serviceDetails.map((service) => service.name).join(', '),
        description: formData.description,
        address: formData.address,
        date: formData.date,
        time: formData.time,
        payment_method: paymentMethod,
        payment_amount: costEstimate.serviceCharge,
        platform_fee: costEstimate.platformFee,
        tax: costEstimate.tax,
        total_amount: costEstimate.total,
        attachments,
        customer_latitude: currentLocation?.latitude ?? null,
        customer_longitude: currentLocation?.longitude ?? null,
      };

      const response = await fetch('http://localhost:5000/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookingData),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Failed to create booking');
      }

      const result = await response.json();

      // Simulate payment processing
      setTimeout(() => {
        const bookingId = String(result.id);
        setConfirmedBookingId(bookingId);
        setPaymentComplete(true);
        setIsSubmitting(false);
        generateReceipt(bookingId);
      }, 2000);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Booking failed');
      setIsSubmitting(false);
    }
  };

  const handleComplete = () => {
    setTimeout(() => {
      onComplete();
    }, 1000);
  };

  const canProceedToStep2 = selectedServices.length > 0;
  const canProceedToStep3 = formData.address !== '';
  const canProceedToStep4 = formData.date && formData.time;
  const canProceedToStep5 = selectedProfessional !== '';
  const canProceedToStep6 = paymentMethod !== '';

  return (
    <section className="py-8 sm:py-16 bg-gray-50 dark:bg-gray-900 min-h-screen transition-colors">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Progress Bar */}
        <div className="mb-8 sm:mb-12">
          <div className="flex items-center justify-between mb-4">
            {[1, 2, 3, 4, 5, 6].map((s) => (
              <div key={s} className="flex items-center flex-1">
                <div
                  className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-semibold transition-all text-sm sm:text-base ${
                    step >= s
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                      : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                  }`}
                >
                  {s}
                </div>
                {s < 6 && (
                  <div
                    className={`flex-1 h-1 mx-1 sm:mx-2 transition-all ${
                      step > s ? 'bg-blue-600' : 'bg-gray-200 dark:bg-gray-700'
                    }`}
                  ></div>
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between text-xs sm:text-sm text-gray-600 dark:text-gray-400">
            <span className="text-center w-16">Service</span>
            <span className="text-center w-16">Address</span>
            <span className="text-center w-16">Schedule</span>
            <span className="text-center w-16">Professional</span>
            <span className="text-center w-16">{t('payment')}</span>
            <span className="text-center w-16">Confirm</span>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 sm:p-8 transition-colors">
          {/* Step 1: Select Service */}
          {step === 1 && (
            <div className="animate-in fade-in duration-300">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-2">
                What service do you need?
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Select one or more services (You can book multiple services at once)
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
                {displayedServices.map((service) => (
                  <button
                    key={service.id}
                    onClick={() => toggleService(service.id)}
                    className={`p-4 rounded-xl border-2 transition-all relative ${
                      selectedServices.includes(service.id)
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/30 shadow-md'
                        : 'border-gray-200 dark:border-gray-700 hover:border-blue-300 hover:shadow-sm'
                    }`}
                  >
                    {selectedServices.includes(service.id) && (
                      <div className="absolute top-2 right-2 w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center">
                        <CheckCircle2 className="w-3 h-3 text-white" />
                      </div>
                    )}
                    <div className={`w-12 h-12 ${service.color} rounded-xl flex items-center justify-center mx-auto mb-3`}>
                      <service.icon className="w-6 h-6" />
                    </div>
                    <div className="font-semibold text-gray-900 dark:text-white text-xs sm:text-sm">
                      {service.name}
                    </div>
                  </button>
                ))}
              </div>

              {/* Custom Service Input */}
              {!showCustomInput ? (
                <button
                  onClick={() => setShowCustomInput(true)}
                  className="w-full mb-8 p-4 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl text-blue-600 dark:text-blue-400 hover:border-blue-400 transition-colors flex items-center justify-center gap-2 font-medium"
                >
                  <Plus className="w-5 h-5" />
                  Request Custom Service
                </button>
              ) : (
                <div className="mb-8 p-4 border-2 border-blue-300 dark:border-blue-700 rounded-xl bg-blue-50 dark:bg-blue-900/20">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Describe your custom service
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={customService}
                      onChange={(e) => setCustomService(e.target.value)}
                      placeholder="e.g., Wall mounting TV, Door lock repair..."
                      className="flex-1 px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      onClick={addCustomService}
                      className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-medium"
                    >
                      Add
                    </button>
                    <button
                      onClick={() => {
                        setShowCustomInput(false);
                        setCustomService('');
                      }}
                      className="px-4 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Selected Services Display */}
              {selectedServices.length > 0 && (
                <div className="mb-8">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Selected Services:</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedServices.map((serviceId) => {
                      const service = serviceId.startsWith('custom-') 
                        ? { id: serviceId, name: serviceId.replace('custom-', '') }
                        : displayedServices.find(s => s.id === serviceId);
                      return (
                        <div
                          key={serviceId}
                          className="flex items-center gap-2 bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 px-3 py-1.5 rounded-full"
                        >
                          <span className="text-sm font-medium">{service?.name}</span>
                          <button
                            onClick={() => setSelectedServices(prev => prev.filter(s => s !== serviceId))}
                            className="hover:bg-blue-200 dark:hover:bg-blue-800 rounded-full p-0.5"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <button
                onClick={() => setStep(2)}
                disabled={!canProceedToStep2}
                className="w-full bg-blue-600 text-white px-6 py-4 rounded-xl hover:bg-blue-700 transition-colors font-medium disabled:bg-gray-300 dark:disabled:bg-gray-700 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                Continue to Address
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* Step 2: Select/Add Address */}
          {step === 2 && (
            <div className="animate-in fade-in duration-300">
              <button
                onClick={() => setStep(1)}
                className="flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:text-blue-700 mb-6 font-medium"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Service Selection
              </button>

              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-2">
                {t('selectAddress')}
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-8">
                Add your service location
              </p>

              {savedProfile?.address && (
                <button
                  onClick={applySavedProfile}
                  className="w-full mb-4 rounded-xl border border-blue-200 dark:border-blue-700 bg-blue-50 dark:bg-blue-900/20 px-4 py-3 text-left text-blue-700 dark:text-blue-300 hover:border-blue-400 transition-colors"
                >
                  <div className="font-semibold">Use saved info</div>
                  <div className="text-sm opacity-80">{savedProfile.address}</div>
                </button>
              )}

              {!showAddressForm ? (
                <>
                  <button
                    onClick={() => setShowAddressForm(true)}
                    className="w-full mb-4 p-6 border-2 border-dashed border-blue-400 dark:border-blue-600 rounded-xl text-blue-600 dark:text-blue-400 hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors flex items-center justify-center gap-3 font-medium"
                  >
                    <Plus className="w-6 h-6" />
                    <span>Add New Address</span>
                  </button>

                  {formData.address && (
                    <div className="p-5 rounded-xl border-2 border-blue-600 bg-blue-50 dark:bg-blue-900/30 mb-4">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                          <span className="font-semibold text-gray-900 dark:text-white">Your Address</span>
                        </div>
                      </div>
                      <p className="text-sm text-gray-700 dark:text-gray-300">{formData.address}</p>
                    </div>
                  )}
                </>
              ) : (
                <div className="space-y-6 mb-8">
                  <div className="flex gap-3">
                    <button
                      onClick={getCurrentLocation}
                      className="flex-1 bg-green-600 text-white px-4 py-3 rounded-xl hover:bg-green-700 transition-colors font-medium flex items-center justify-center gap-2"
                    >
                      <Navigation className="w-5 h-5" />
                      Use Current Location
                    </button>
                    <button
                      onClick={() => setShowAddressForm(false)}
                      className="px-4 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Address Type
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      {['Home', 'Office', 'Other'].map((type) => (
                        <button
                          key={type}
                          onClick={() => setNewAddress({ ...newAddress, type })}
                          className={`py-2.5 rounded-xl border-2 transition-all ${
                            newAddress.type === type
                              ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                              : 'border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-blue-400'
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Street Address *
                    </label>
                    <input
                      type="text"
                      value={newAddress.street}
                      onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
                      placeholder="Flat/House No., Building Name, Street"
                      className="w-full px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Landmark (Optional)
                    </label>
                    <input
                      type="text"
                      value={newAddress.landmark}
                      onChange={(e) => setNewAddress({ ...newAddress, landmark: e.target.value })}
                      placeholder="Nearby landmark"
                      className="w-full px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        City *
                      </label>
                      <input
                        type="text"
                        value={newAddress.city}
                        onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                        placeholder="City"
                        className="w-full px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        State *
                      </label>
                      <input
                        type="text"
                        value={newAddress.state}
                        onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                        placeholder="State"
                        className="w-full px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Pincode *
                    </label>
                    <input
                      type="text"
                      value={newAddress.pincode}
                      onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value })}
                      placeholder="6-digit pincode"
                      maxLength={6}
                      className="w-full px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <button
                    onClick={saveNewAddress}
                    disabled={!newAddress.street || !newAddress.city || !newAddress.state || !newAddress.pincode}
                    className="w-full bg-blue-600 text-white px-6 py-4 rounded-xl hover:bg-blue-700 transition-colors font-medium disabled:bg-gray-300 dark:disabled:bg-gray-700 disabled:cursor-not-allowed"
                  >
                    Save Address & Continue
                  </button>
                </div>
              )}

              {formData.address && !showAddressForm && (
                <button
                  onClick={() => setStep(3)}
                  className="w-full bg-blue-600 text-white px-6 py-4 rounded-xl hover:bg-blue-700 transition-colors font-medium flex items-center justify-center gap-2"
                >
                  Continue to Schedule
                  <ArrowRight className="w-5 h-5" />
                </button>
              )}
            </div>
          )}

          {/* Step 3: Schedule Details */}
          {step === 3 && (
            <div className="animate-in fade-in duration-300">
              <button
                onClick={() => setStep(2)}
                className="flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:text-blue-700 mb-6 font-medium"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Address
              </button>

              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-2">
                Schedule your service
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-8">
                Pick a convenient date and time
              </p>

              <div className="space-y-6 mb-8">
                {savedProfile && (
                  <button
                    onClick={applySavedProfile}
                    className="w-full rounded-xl border border-emerald-200 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-900/20 px-4 py-3 text-left text-emerald-700 dark:text-emerald-300 hover:border-emerald-400 transition-colors"
                  >
                    <div className="font-semibold">Use saved profile info</div>
                    <div className="text-sm opacity-80">
                      {(savedProfile.name || 'Your profile')} • {savedProfile.phone || 'No phone'} • {savedProfile.email || 'No email'}
                    </div>
                  </button>
                )}

                {/* Customer Details */}
                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4" />
                        Your Name *
                      </div>
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Enter your full name"
                      className="w-full px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4" />
                        Phone Number *
                      </div>
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="w-full px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4" />
                      Email Address *
                    </div>
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="your@email.com"
                    className="w-full px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        Preferred Date *
                      </div>
                    </label>
                    <input
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        Time Slot *
                      </div>
                    </label>
                    <select
                      value={formData.time}
                      onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                      className="w-full px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select time</option>
                      {timeSlots.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Problem Description (Optional)
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={4}
                    className="w-full px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    placeholder="Describe the issue you're facing..."
                  />
                </div>

                {/* File Upload Section */}
                <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-6">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">
                    <div className="flex items-center gap-2">
                      <Upload className="w-4 h-4" />
                      Upload Images/Videos (Optional)
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400 font-normal mt-1 block">
                      Help professionals understand the issue better
                    </span>
                  </label>
                  
                  <input
                    type="file"
                    id="file-upload"
                    multiple
                    accept="image/*,video/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  
                  <label
                    htmlFor="file-upload"
                    className="cursor-pointer flex flex-col items-center justify-center py-6 bg-gray-50 dark:bg-gray-700/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/50 rounded-full flex items-center justify-center mb-3">
                      <Upload className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Click to upload or drag and drop
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                      PNG, JPG, MP4 (max. 10MB each)
                    </p>
                  </label>

                  {uploadedFiles.length > 0 && (
                    <div className="mt-4 space-y-2">
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Uploaded Files ({uploadedFiles.length}):
                      </p>
                      {uploadedFiles.map((file, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-3 bg-gray-100 dark:bg-gray-700 rounded-lg"
                        >
                          <div className="flex items-center gap-3">
                            {file.type.startsWith('image/') ? (
                              <ImageIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                            ) : (
                              <Video className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                            )}
                            <span className="text-sm text-gray-700 dark:text-gray-300">{file.name}</span>
                          </div>
                          <button
                            onClick={() => removeFile(index)}
                            className="p-1 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-full transition-colors"
                          >
                            <X className="w-4 h-4 text-red-600 dark:text-red-400" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <button
                onClick={() => setStep(4)}
                disabled={!canProceedToStep4 || !formData.name || !formData.phone || !formData.email}
                className="w-full bg-blue-600 text-white px-6 py-4 rounded-xl hover:bg-blue-700 transition-colors font-medium disabled:bg-gray-300 dark:disabled:bg-gray-700 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                Continue to Select Professional
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* Step 4: Select Professional */}
          {step === 4 && (
            <div className="animate-in fade-in duration-300">
              <button
                onClick={() => setStep(3)}
                className="flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:text-blue-700 mb-6 font-medium"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Schedule
              </button>

              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-2">
                Select a Professional
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-8">
                Based on your location and selected services
              </p>

              <div className="space-y-4 mb-8">
                {getFilteredProfessionals().map((pro) => (
                  <div
                    key={pro.id}
                    onClick={() => setSelectedProfessional(pro.id)}
                    className={`cursor-pointer p-5 rounded-xl border-2 transition-all ${
                      selectedProfessional === pro.id
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/30 shadow-lg'
                        : 'border-gray-200 dark:border-gray-700 hover:border-blue-300 hover:shadow-md'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row gap-4">
                      <img
                        src={pro.image}
                        alt={pro.name}
                        className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl object-cover"
                      />
                      
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                              {pro.name}
                            </h3>
                            <div className="flex flex-wrap items-center gap-2 mt-1">
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                            <span className="font-semibold text-gray-900 dark:text-white">
                              {pro.rating}
                            </span>
                            <span className="text-sm text-gray-500 dark:text-gray-400">
                              ({pro.reviews} reviews)
                            </span>
                          </div>
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            {pro.profession}
                          </span>
                        </div>
                      </div>
                          {selectedProfessional === pro.id && (
                            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                              <CheckCircle2 className="w-5 h-5 text-white" />
                            </div>
                          )}
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
                          <div className="flex items-center gap-2 text-sm">
                            <Award className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                            <span className="text-gray-700 dark:text-gray-300">{pro.experience}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400" />
                            <span className="text-gray-700 dark:text-gray-300">{pro.completedJobs} jobs</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <MapPinned className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                            <span className="text-gray-700 dark:text-gray-300">{pro.distance} away</span>
                          </div>
                          <div className="text-sm">
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                              pro.availability.includes('Today') 
                                ? 'bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300'
                                : 'bg-yellow-100 dark:bg-yellow-900/50 text-yellow-700 dark:text-yellow-300'
                            }`}>
                              {pro.availability}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            Base Price: <span className="text-lg font-bold text-green-600 dark:text-green-400">{pro.basePrice}</span>
                            <span className="text-xs ml-1">(subject to inspection)</span>
                          </div>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-3 mt-3">
                          <div className="rounded-xl bg-gray-100 dark:bg-gray-800/70 p-3 text-sm text-gray-700 dark:text-gray-300">
                            <div className="text-xs text-gray-500 mb-1">Phone</div>
                            <div className="font-medium">{pro.phone}</div>
                          </div>
                          <div className="rounded-xl bg-gray-100 dark:bg-gray-800/70 p-3 text-sm text-gray-700 dark:text-gray-300">
                            <div className="text-xs text-gray-500 mb-1">Service Area</div>
                            <div className="font-medium">{pro.location}</div>
                          </div>
                        </div>

                        {pro.specializations?.length > 0 && (
                          <div className="mt-3">
                            <div className="text-xs text-gray-500 mb-2">Specializations</div>
                            <div className="flex flex-wrap gap-2">
                              {pro.specializations.slice(0, 4).map((item: string, index: number) => (
                                <span key={`${pro.id}-specialization-${index}`} className="rounded-full bg-blue-100 dark:bg-blue-900/30 px-3 py-1 text-xs font-medium text-blue-700 dark:text-blue-300">
                                  {item}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                {getFilteredProfessionals().length === 0 && (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                      <User className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="text-gray-600 dark:text-gray-400">
                      No professionals available for selected services
                    </p>
                  </div>
                )}
              </div>

              <button
                onClick={() => setStep(5)}
                disabled={!canProceedToStep5}
                className="w-full bg-blue-600 text-white px-6 py-4 rounded-xl hover:bg-blue-700 transition-colors font-medium disabled:bg-gray-300 dark:disabled:bg-gray-700 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                Continue to Payment
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* Step 5: Payment Method */}
          {step === 5 && (
            <div className="animate-in fade-in duration-300">
              <button
                onClick={() => setStep(4)}
                className="flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:text-blue-700 mb-6 font-medium"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Professional Selection
              </button>

              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-2">
                {t('payment')} Method
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-8">
                Choose how you'd like to pay
              </p>

              <div className="space-y-4 mb-8">
                {paymentMethods.map((method) => (
                  <div key={method.id}>
                    <button
                      onClick={() => setPaymentMethod(method.id)}
                      className={`w-full p-5 rounded-xl border-2 transition-all text-left ${
                        paymentMethod === method.id
                          ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/30 shadow-lg'
                          : 'border-gray-200 dark:border-gray-700 hover:border-blue-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className={`w-12 h-12 ${
                            paymentMethod === method.id 
                              ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400' 
                              : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                          } rounded-xl flex items-center justify-center`}>
                            <method.icon className="w-6 h-6" />
                          </div>
                          <div>
                            <span className="font-semibold text-gray-900 dark:text-white block">
                              {method.name}
                            </span>
                            {method.logos.length > 0 && (
                              <span className="text-xs text-gray-500 dark:text-gray-400">
                                {method.logos.join(', ')}
                              </span>
                            )}
                          </div>
                        </div>
                        {paymentMethod === method.id && (
                          <CheckCircle2 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                        )}
                      </div>
                    </button>

                    {/* UPI Details */}
                    {paymentMethod === 'upi' && method.id === 'upi' && (
                      <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800 animate-in fade-in duration-200">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Enter UPI ID *
                        </label>
                        <input
                          type="text"
                          value={upiDetails.upiId}
                          onChange={(e) => setUpiDetails({ upiId: e.target.value })}
                          placeholder="yourname@paytm / yourname@gpay"
                          className="w-full px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    )}

                    {/* Card Details */}
                    {paymentMethod === 'card' && method.id === 'card' && (
                      <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800 space-y-4 animate-in fade-in duration-200">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Card Number *
                          </label>
                          <input
                            type="text"
                            value={cardDetails.cardNumber}
                            onChange={(e) => {
                              const value = e.target.value.replace(/\s/g, '');
                              if (/^\d*$/.test(value) && value.length <= 16) {
                                const formatted = value.match(/.{1,4}/g)?.join(' ') || value;
                                setCardDetails({ ...cardDetails, cardNumber: formatted });
                              }
                            }}
                            placeholder="1234 5678 9012 3456"
                            maxLength={19}
                            className="w-full px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Cardholder Name *
                          </label>
                          <input
                            type="text"
                            value={cardDetails.cardName}
                            onChange={(e) => setCardDetails({ ...cardDetails, cardName: e.target.value })}
                            placeholder="Name on card"
                            className="w-full px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              Expiry Date *
                            </label>
                            <input
                              type="text"
                              value={cardDetails.expiryDate}
                              onChange={(e) => {
                                let value = e.target.value.replace(/\D/g, '');
                                if (value.length >= 2) {
                                  value = value.slice(0, 2) + '/' + value.slice(2, 4);
                                }
                                if (value.length <= 5) {
                                  setCardDetails({ ...cardDetails, expiryDate: value });
                                }
                              }}
                              placeholder="MM/YY"
                              maxLength={5}
                              className="w-full px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              CVV *
                            </label>
                            <input
                              type="password"
                              value={cardDetails.cvv}
                              onChange={(e) => {
                                const value = e.target.value.replace(/\D/g, '');
                                if (value.length <= 3) {
                                  setCardDetails({ ...cardDetails, cvv: value });
                                }
                              }}
                              placeholder="123"
                              maxLength={3}
                              className="w-full px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4 mb-8">
                <p className="text-sm text-blue-900 dark:text-blue-300">
                  <strong>Note:</strong> This is a booking fee. Final service charge will be determined after inspection by our professional.
                </p>
              </div>

              <button
                onClick={() => setStep(6)}
                disabled={!canProceedToStep6}
                className="w-full bg-blue-600 text-white px-6 py-4 rounded-xl hover:bg-blue-700 transition-colors font-medium disabled:bg-gray-300 dark:disabled:bg-gray-700 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                Continue to Review
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* Step 6: Confirmation */}
          {step === 6 && (
            <div className="animate-in fade-in duration-300">
              {!paymentComplete ? (
                <>
                  <button
                    onClick={() => setStep(5)}
                    className="flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:text-blue-700 mb-6 font-medium"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Payment
                  </button>

                  <div className="text-center mb-8">
                    <div className="w-20 h-20 bg-blue-100 dark:bg-blue-900/50 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                      <CheckCircle2 className="w-10 h-10 text-blue-600 dark:text-blue-400" />
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-2">
                      Review Your Booking
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400">
                      Please review all details before confirming
                    </p>
                  </div>

                  <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-700/50 dark:to-gray-800/50 rounded-xl p-6 mb-8 space-y-4">
                    <div className="pb-4 border-b border-gray-200 dark:border-gray-600">
                      <span className="text-sm text-gray-600 dark:text-gray-400 block mb-2">Selected Services:</span>
                      <div className="flex flex-wrap gap-2">
                        {getServiceDetails().map((service, idx) => (
                          <span key={idx} className="inline-flex items-center px-3 py-1.5 bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 rounded-full text-sm font-medium">
                            {service?.name}
                          </span>
                        ))}
                      </div>
                    </div>

                    {selectedProfessional && (
                      <div className="pb-4 border-b border-gray-200 dark:border-gray-600">
                        <span className="text-sm text-gray-600 dark:text-gray-400 block mb-2">Professional:</span>
                        <div className="flex items-center gap-3">
                          <img
                            src={displayedProfessionals.find(p => p.id === selectedProfessional)?.image}
                            alt={displayedProfessionals.find(p => p.id === selectedProfessional)?.name}
                            className="w-12 h-12 rounded-lg object-cover"
                          />
                          <div>
                            <span className="font-semibold text-gray-900 dark:text-white block">
                              {displayedProfessionals.find(p => p.id === selectedProfessional)?.name}
                            </span>
                            <div className="flex items-center gap-1">
                              <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                              <span className="text-sm text-gray-600 dark:text-gray-400">
                                {displayedProfessionals.find(p => p.id === selectedProfessional)?.rating}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="pb-4 border-b border-gray-200 dark:border-gray-600">
                      <span className="text-sm text-gray-600 dark:text-gray-400 block mb-2">Customer:</span>
                      <span className="font-semibold text-gray-900 dark:text-white block">{formData.name}</span>
                      <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        {formData.phone} • {formData.email}
                      </div>
                    </div>

                    <div className="pb-4 border-b border-gray-200 dark:border-gray-600">
                      <span className="text-sm text-gray-600 dark:text-gray-400 block mb-2">Service Location:</span>
                      <span className="font-medium text-gray-900 dark:text-white text-sm">{formData.address}</span>
                    </div>

                    <div className="pb-4 border-b border-gray-200 dark:border-gray-600">
                      <span className="text-sm text-gray-600 dark:text-gray-400 block mb-2">Schedule:</span>
                      <span className="font-semibold text-gray-900 dark:text-white block">
                        {new Date(formData.date).toLocaleDateString('en-IN', { 
                          day: 'numeric', 
                          month: 'long', 
                          year: 'numeric' 
                        })}
                      </span>
                      <span className="text-sm text-gray-600 dark:text-gray-400">{formData.time}</span>
                    </div>

                    {uploadedFiles.length > 0 && (
                      <div className="pb-4 border-b border-gray-200 dark:border-gray-600">
                        <span className="text-sm text-gray-600 dark:text-gray-400 block mb-2">
                          Attached Files: {uploadedFiles.length}
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {uploadedFiles.slice(0, 3).map((file, idx) => (
                            <span key={idx} className="text-xs bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">
                              {file.name.length > 20 ? file.name.substring(0, 20) + '...' : file.name}
                            </span>
                          ))}
                          {uploadedFiles.length > 3 && (
                            <span className="text-xs bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">
                              +{uploadedFiles.length - 3} more
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-400 block mb-2">Payment Method:</span>
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {paymentMethods.find(p => p.id === paymentMethod)?.name}
                      </span>
                    </div>
                  </div>

                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4 mb-8">
                    <p className="text-sm text-blue-900 dark:text-blue-300">
                      <strong>📱 Confirmation:</strong> You'll receive booking confirmation via SMS, Email, and WhatsApp. 
                      Our verified professional will contact you 30 minutes before arrival.
                    </p>
                  </div>

                  {message && (
                    <div className="mb-6 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-300">
                      {message}
                    </div>
                  )}

                  <button
                    onClick={handlePayment}
                    disabled={isSubmitting}
                    className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-4 rounded-xl hover:shadow-lg hover:shadow-blue-600/30 transition-all font-medium flex items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {isSubmitting ? (
                      <>
                        <CheckCircle2 className="w-5 h-5" />
                        Confirming Booking...
                      </>
                    ) : paymentMethod === 'cash' ? (
                      <>
                        <CheckCircle2 className="w-5 h-5" />
                        Confirm Booking
                      </>
                    ) : (
                      <>
                        <CreditCard className="w-5 h-5" />
                        Proceed to Pay
                      </>
                    )}
                  </button>
                </>
              ) : (
                <div className="text-center animate-in zoom-in duration-500">
                  {/* Success Animation */}
                  <div className="relative w-32 h-32 mx-auto mb-6">
                    <div className="absolute inset-0 bg-green-100 dark:bg-green-900/50 rounded-full animate-ping opacity-75"></div>
                    <div className="relative w-32 h-32 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center shadow-2xl shadow-green-600/50">
                      <CheckCircle2 className="w-20 h-20 text-white animate-in zoom-in duration-300" strokeWidth={2.5} />
                    </div>
                  </div>

                  <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4 animate-in slide-in-from-bottom duration-300">
                    🎉 {t('bookingConfirmed')}!
                  </h2>
                  <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 animate-in slide-in-from-bottom duration-300 delay-100">
                    Your booking has been confirmed successfully
                  </p>

                  <div className="bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-blue-900/20 dark:via-indigo-900/20 dark:to-purple-900/20 border-2 border-blue-200 dark:border-blue-800 rounded-2xl p-6 mb-6 animate-in slide-in-from-bottom duration-300 delay-200">
                    <p className="text-sm text-gray-700 dark:text-gray-300 mb-4">
                      <strong className="text-lg">Booking ID:</strong>
                      <span className="block text-2xl font-bold text-blue-600 dark:text-blue-400 mt-2">
                        #{confirmedBookingId || Math.random().toString(36).substr(2, 9).toUpperCase()}
                      </span>
                    </p>
                    <div className="h-px bg-gradient-to-r from-transparent via-gray-300 dark:via-gray-600 to-transparent my-4"></div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      ✓ Confirmation sent to your email<br/>
                      ✓ WhatsApp notification sent<br/>
                      ✓ SMS confirmation sent
                    </p>
                  </div>

                  <div className="space-y-4 animate-in slide-in-from-bottom duration-300 delay-300">
                    <button
                      onClick={generateReceipt}
                      className="w-full bg-white dark:bg-gray-700 border-2 border-blue-600 text-blue-600 dark:text-blue-400 px-6 py-4 rounded-xl hover:bg-blue-50 dark:hover:bg-gray-600 transition-all font-medium flex items-center justify-center gap-2 shadow-sm hover:shadow-md"
                    >
                      <Download className="w-5 h-5" />
                      {t('downloadReceipt')}
                    </button>

                    <button
                      onClick={handleComplete}
                      className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-4 rounded-xl hover:shadow-lg hover:shadow-blue-600/30 transition-all font-medium"
                    >
                      Go to Dashboard
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
