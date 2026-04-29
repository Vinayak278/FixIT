import { useState, useEffect } from 'react';
import { 
  Calendar, Clock, MapPin, CheckCircle2, AlertCircle, Loader2, Shield, Plus, 
  User, Phone, Star, MessageSquare, Bell, X, Send, Navigation, Download,
  RefreshCw, XCircle, ChevronRight, Image as ImageIcon, Package, DollarSign, Video,
  TrendingUp, Award, FileText, Filter, Repeat
} from 'lucide-react';
import fixitLogo from '../imports/FixIT-logo-removebg-preview.png';

interface DashboardProps {
  userId?: number;
  onBookNew: () => void;
  onViewProfile: () => void;
}

type BookingStatus = 'pending' | 'accepted' | 'confirmed' | 'assigned' | 'on-the-way' | 'in-progress' | 'completed' | 'cancelled';
type FilterType = 'all' | 'active' | 'completed' | 'cancelled';

interface Booking {
  id: string;
  service: string;
  description: string;
  worker: string;
  workerImage: string;
  workerPhone: string;
  date: string;
  time: string;
  address: string;
  status: BookingStatus;
  warranty: string;
  rating: number | null;
  price: number;
  platformFee: number;
  tax: number;
  workerLocation?: { lat: number; lng: number };
  eta?: number;
  progress?: number;
  attachments?: Array<{ name: string; type: string; data_url: string }>;
}

interface BookingMessage {
  id: string;
  booking_id: string;
  sender_id: number;
  sender_role: 'user' | 'worker';
  message: string;
  created_at: string;
}

export function Dashboard({ userId, onBookNew, onViewProfile }: DashboardProps) {
  const [filter, setFilter] = useState<FilterType>('all');
  const [selectedBooking, setSelectedBooking] = useState<string | null>(null);
  const [trackingOpen, setTrackingOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [ratingOpen, setRatingOpen] = useState(false);
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [selectedRating, setSelectedRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState('');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [messages, setMessages] = useState<BookingMessage[]>([]);
  const [isSendingMessage, setIsSendingMessage] = useState(false);

  const loadBookings = async () => {
    if (!userId) return;

    try {
      const response = await fetch(`http://localhost:5000/bookings/user/${userId}`);
      const data = await response.json();
      const mapped = data.map((booking: any) => ({
          id: booking.id.toString(),
          service: booking.service_type || booking.service || 'Service booked',
          description: booking.description?.trim() || 'No work details shared yet',
          worker: booking.worker_name || 'Unassigned',
          workerImage: booking.worker_avatar_url || (booking.worker_id ? 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=150' : 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'),
          workerPhone: booking.worker_phone || '+91 00000 00000',
          date: booking.date || '',
          time: booking.time || '',
          address: booking.address || '',
          status: booking.status || 'pending',
          warranty: '1 year',
          rating: null,
          price: Number(booking.payment_amount) || 1200,
          platformFee: Number(booking.platform_fee) || 120,
          tax: Number(booking.tax) || 0,
          workerLocation: booking.worker_id ? { lat: 19.1136, lng: 72.8697 } : undefined,
          eta: booking.status === 'on-the-way' ? 20 : undefined,
          progress: typeof booking.progress === 'number' ? booking.progress : undefined,
          attachments: Array.isArray(booking.attachments) ? booking.attachments : [],
      }));
      setBookings(mapped);
    } catch (err) {
      console.error('Error loading user bookings:', err);
    }
  };

  useEffect(() => {
    loadBookings();
    const interval = window.setInterval(loadBookings, 15000);
    return () => window.clearInterval(interval);
  }, [userId]);

  const [notifications, setNotifications] = useState([
    {
      id: '1',
      title: 'Worker Assigned',
      message: 'Rajesh Kumar has been assigned to your booking',
      time: '2 min ago',
      read: false,
    },
    {
      id: '2',
      title: 'On The Way',
      message: 'Your worker is on the way. ETA: 15 minutes',
      time: '5 min ago',
      read: false,
    },
    {
      id: '3',
      title: 'Booking Confirmed',
      message: 'Your painting work has been confirmed for Apr 16',
      time: '1 hour ago',
      read: true,
    },
  ]);

  const timeSlots = [
    '9:00 AM - 12:00 PM',
    '12:00 PM - 3:00 PM',
    '3:00 PM - 6:00 PM',
    '6:00 PM - 9:00 PM',
  ];

  const quickReplies = [
    "When will you arrive?",
    "I'm at home, please come",
    "Running late, please wait",
    "Thank you!",
  ];

  // Simulate real-time updates
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const getStatusInfo = (status: BookingStatus) => {
    const statusMap = {
      'pending': {
        label: 'Pending',
        color: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
        icon: AlertCircle,
      },
      'accepted': {
        label: 'Accepted',
        color: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
        icon: CheckCircle2,
      },
      'confirmed': { 
        label: 'Confirmed', 
        color: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
        icon: CheckCircle2,
      },
      'assigned': { 
        label: 'Worker Assigned', 
        color: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
        icon: User,
      },
      'on-the-way': { 
        label: 'On The Way', 
        color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
        icon: Navigation,
      },
      'in-progress': { 
        label: 'In Progress', 
        color: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
        icon: Loader2,
      },
      'completed': { 
        label: 'Completed', 
        color: 'bg-green-500/20 text-green-400 border-green-500/30',
        icon: CheckCircle2,
      },
      'cancelled': { 
        label: 'Cancelled', 
        color: 'bg-red-500/20 text-red-400 border-red-500/30',
        icon: XCircle,
      },
    };
    return statusMap[status];
  };

  const getProgressSteps = (status: BookingStatus) => {
    const steps = ['pending', 'accepted', 'confirmed', 'assigned', 'on-the-way', 'in-progress', 'completed'];
    const currentIndex = steps.indexOf(status);
    return steps.map((step, index) => ({
      label: step.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
      completed: index <= currentIndex,
      active: index === currentIndex,
    }));
  };

  const filteredBookings = bookings.filter(booking => {
    if (filter === 'all') return true;
    if (filter === 'active') return ['pending', 'accepted', 'confirmed', 'assigned', 'on-the-way', 'in-progress'].includes(booking.status);
    if (filter === 'completed') return booking.status === 'completed';
    if (filter === 'cancelled') return booking.status === 'cancelled';
    return true;
  });

  const activeBooking = bookings.find(b => b.id === selectedBooking);
  const unreadNotifications = notifications.filter(n => !n.read).length;
  const liveBookingOffers = bookings.filter((booking) =>
    ['pending', 'accepted', 'confirmed', 'assigned', 'on-the-way', 'in-progress'].includes(booking.status)
  );

  const loadMessages = async (bookingId: string) => {
    try {
      const response = await fetch(`http://localhost:5000/bookings/${bookingId}/messages`);
      const data = await response.json();
      setMessages((data || []).map((message: any) => ({
        id: String(message.id),
        booking_id: String(message.booking_id),
        sender_id: Number(message.sender_id),
        sender_role: message.sender_role === 'worker' ? 'worker' : 'user',
        message: message.message,
        created_at: message.created_at,
      })));
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  };

  useEffect(() => {
    if (!chatOpen || !selectedBooking) return;

    loadMessages(selectedBooking);
    const interval = window.setInterval(() => loadMessages(selectedBooking), 3000);
    return () => window.clearInterval(interval);
  }, [chatOpen, selectedBooking]);

  const sendMessage = async () => {
    if (!selectedBooking || !userId || !chatMessage.trim()) return;

    try {
      setIsSendingMessage(true);
      await fetch(`http://localhost:5000/bookings/${selectedBooking}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sender_id: userId,
          sender_role: 'user',
          message: chatMessage.trim(),
        }),
      });
      setChatMessage('');
      loadMessages(selectedBooking);
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setIsSendingMessage(false);
    }
  };

  const openVideoCall = (bookingId: string) => {
    window.open(`https://meet.jit.si/FixIT-Booking-${bookingId}`, '_blank');
  };

  const handleRateBooking = () => {
    if (activeBooking) {
      setBookings(prev => prev.map(b => 
        b.id === activeBooking.id ? { ...b, rating: selectedRating } : b
      ));
      setRatingOpen(false);
      setSelectedRating(0);
      setFeedback('');
    }
  };

  const handleReschedule = async () => {
    if (!selectedBooking || !rescheduleDate || !rescheduleTime) return;

    try {
      await fetch(`http://localhost:5000/bookings/${selectedBooking}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: rescheduleDate,
          time: rescheduleTime,
          status: 'confirmed',
        }),
      });
      await loadBookings();
      setRescheduleOpen(false);
      setRescheduleDate('');
      setRescheduleTime('');
    } catch (error) {
      console.error('Error rescheduling booking:', error);
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    if (confirm('Are you sure you want to cancel this booking?')) {
      try {
        await fetch(`http://localhost:5000/bookings/${bookingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'cancelled' }),
        });
        await loadBookings();
      } catch (error) {
        console.error('Error cancelling booking:', error);
      }
    }
  };

  const handleRebookService = (booking: Booking) => {
    // Navigate to booking flow with pre-filled service
    console.log('Rebooking:', booking.service);
    onBookNew();
  };

  const downloadInvoice = (booking: Booking) => {
    const total = booking.price + booking.platformFee + booking.tax;
    const invoiceHTML = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; color: #1f2937; }
    .header { text-align: center; border-bottom: 3px solid #2563eb; padding-bottom: 20px; margin-bottom: 30px; }
    .logo { font-size: 32px; font-weight: bold; color: #2563eb; margin-bottom: 10px; }
    .invoice-title { font-size: 24px; font-weight: bold; color: #111827; margin-top: 10px; }
    .invoice-id { background: #eff6ff; padding: 10px; border-radius: 8px; margin: 20px 0; text-align: center; }
    .section { margin: 25px 0; }
    .section-title { font-weight: bold; color: #1e40af; font-size: 18px; margin-bottom: 15px; border-bottom: 2px solid #e5e7eb; padding-bottom: 8px; }
    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px; }
    .info-box { background: #f9fafb; padding: 15px; border-radius: 8px; border: 1px solid #e5e7eb; }
    .info-label { font-size: 12px; color: #6b7280; margin-bottom: 5px; }
    .info-value { font-weight: 600; color: #111827; }
    .cost-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    .cost-table td { padding: 12px; border-bottom: 1px solid #e5e7eb; }
    .cost-table tr:last-child td { border-bottom: none; font-weight: bold; font-size: 18px; background: #eff6ff; }
    .footer { text-align: center; margin-top: 40px; padding-top: 20px; border-top: 2px solid #e5e7eb; color: #6b7280; font-size: 12px; }
    .status-badge { display: inline-block; padding: 6px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; }
    .status-completed { background: #d1fae5; color: #065f46; }
  </style>
</head>
<body>
  <div class="header">
    <div class="logo">FixIT</div>
    <div class="invoice-title">TAX INVOICE</div>
    <span class="status-badge status-completed">PAID</span>
  </div>
  
  <div class="invoice-id">
    <strong>Invoice ID:</strong> INV-${booking.id.toUpperCase()}-${new Date().getFullYear()}<br>
    <strong>Booking ID:</strong> #${booking.id.toUpperCase()}<br>
    <strong>Date:</strong> ${new Date().toLocaleString('en-IN', { dateStyle: 'full' })}
  </div>

  <div class="info-grid">
    <div class="info-box">
      <div class="info-label">SERVICE DETAILS</div>
      <div class="info-value">${booking.service}</div>
      <div class="info-label" style="margin-top: 10px;">PROFESSIONAL</div>
      <div class="info-value">${booking.worker}</div>
      <div class="info-label" style="margin-top: 10px;">WARRANTY</div>
      <div class="info-value">${booking.warranty}</div>
    </div>
    <div class="info-box">
      <div class="info-label">SERVICE DATE</div>
      <div class="info-value">${new Date(booking.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
      <div class="info-label" style="margin-top: 10px;">TIME SLOT</div>
      <div class="info-value">${booking.time}</div>
    </div>
  </div>

  <div class="section">
    <div class="section-title">Service Location</div>
    <div class="info-value">${booking.address}</div>
  </div>

  <div class="section">
    <div class="section-title">Cost Breakdown</div>
    <table class="cost-table">
      <tr>
        <td>Service Charge</td>
        <td style="text-align: right;">₹${booking.price.toFixed(2)}</td>
      </tr>
      <tr>
        <td>Platform Fee (10%)</td>
        <td style="text-align: right;">₹${booking.platformFee.toFixed(2)}</td>
      </tr>
      <tr>
        <td>GST (18%)</td>
        <td style="text-align: right;">₹${booking.tax.toFixed(2)}</td>
      </tr>
      <tr>
        <td>TOTAL AMOUNT</td>
        <td style="text-align: right; color: #10b981;">₹${total.toFixed(2)}</td>
      </tr>
    </table>
  </div>

  <div class="footer">
    <p><strong>Thank you for choosing FixIT!</strong></p>
    <p>24/7 Customer Support: +91 1234567890 | support@fixit.com</p>
    <p style="margin-top: 15px;">
      This is a computer-generated invoice and does not require a signature.<br>
      All services come with warranty as mentioned above.
    </p>
  </div>
</body>
</html>
    `.trim();

    const blob = new Blob([invoiceHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `FixIT_Invoice_${booking.id}_${Date.now()}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const downloadStyledInvoice = (booking: Booking) => {
    const total = booking.price + booking.platformFee + booking.tax;
    const escapeHtml = (value: string) =>
      String(value || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

    const invoiceHTML = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>FixIT Invoice</title>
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
            <img src="${fixitLogo}" alt="FixIT Logo" />
            <div class="brand-copy">
              <h1>FixIT Invoice</h1>
              <p>Smart home services, trusted professionals, and transparent billing.</p>
            </div>
          </div>
          <div class="status-badge">Payment Complete</div>
        </div>
        <div class="meta">
          <div class="meta-card">
            <div class="meta-label">Invoice ID</div>
            <div class="meta-value">INV-${escapeHtml(booking.id.toUpperCase())}-${new Date().getFullYear()}</div>
          </div>
          <div class="meta-card">
            <div class="meta-label">Booking ID</div>
            <div class="meta-value">#${escapeHtml(booking.id.toUpperCase())}</div>
          </div>
        </div>
      </div>
      <div class="content">
        <div class="section">
          <h2 class="section-title">Service Summary</h2>
          <div class="detail-grid">
            <div class="detail-card"><div class="detail-label">Service</div><div class="detail-value">${escapeHtml(booking.service)}</div></div>
            <div class="detail-card"><div class="detail-label">Professional</div><div class="detail-value">${escapeHtml(booking.worker)}</div></div>
            <div class="detail-card"><div class="detail-label">Service Date</div><div class="detail-value">${escapeHtml(new Date(booking.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }))}</div></div>
            <div class="detail-card"><div class="detail-label">Time Slot</div><div class="detail-value">${escapeHtml(booking.time)}</div></div>
            <div class="detail-card full-width"><div class="detail-label">Service Location</div><div class="detail-value">${escapeHtml(booking.address)}</div></div>
          </div>
        </div>
        <div class="section">
          <h2 class="section-title">Payment Summary</h2>
          <table class="price-table">
            <tr><td class="label">Service Charge</td><td class="value">Rs ${booking.price.toFixed(2)}</td></tr>
            <tr><td class="label">Platform Fee</td><td class="value">Rs ${booking.platformFee.toFixed(2)}</td></tr>
            <tr><td class="label">GST</td><td class="value">Rs ${booking.tax.toFixed(2)}</td></tr>
            <tr class="total-row"><td>Total Paid</td><td class="value">Rs ${total.toFixed(2)}</td></tr>
          </table>
        </div>
      </div>
      <div class="footer">
        <div class="footer-box">
          <strong>Thank you for choosing FixIT.</strong><br />
          Support: support.fixit26@gmail.com | Customer care: +91 12345 67890<br />
          This is a computer-generated invoice and does not require a signature.
        </div>
      </div>
    </div>
  </div>
</body>
</html>
    `.trim();

    const blob = new Blob([invoiceHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `FixIT_Invoice_${booking.id}_${Date.now()}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <section className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-8">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
              My Bookings
            </h1>
            <p className="text-gray-400 text-lg">
              {currentTime.toLocaleDateString('en-IN', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
          </div>
          
          <div className="flex flex-wrap gap-3">
            {/* Notifications */}
            <button
              onClick={() => setNotificationsOpen(true)}
              className="relative bg-gray-800 text-white px-4 py-3 rounded-xl hover:bg-gray-700 border border-gray-700 transition-all flex items-center gap-2"
            >
              <Bell className="w-5 h-5" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-xs font-bold">
                  {unreadNotifications}
                </span>
              )}
            </button>

            <button
              onClick={onViewProfile}
              className="bg-gray-800 text-white px-6 py-3 rounded-xl hover:bg-gray-700 border border-gray-700 transition-all font-medium flex items-center gap-2"
            >
              <User className="w-5 h-5" />
              Profile
            </button>

            <button
              onClick={onBookNew}
              className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-xl hover:shadow-lg hover:shadow-blue-600/30 transition-all font-medium flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              New Booking
            </button>
          </div>
        </div>

        {liveBookingOffers.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="text-2xl font-bold text-white">Live Booking Offers</h2>
                <p className="text-sm text-gray-400">
                  Real-time view of the work requests you sent to professionals
                </p>
              </div>
              <div className="text-xs text-gray-500">
                Last sync: {currentTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-4">
              {liveBookingOffers.map((booking) => {
                const statusInfo = getStatusInfo(booking.status);
                const StatusIcon = statusInfo.icon;

                return (
                  <div
                    key={`offer-${booking.id}`}
                    className="rounded-2xl border border-blue-500/20 bg-gradient-to-br from-blue-950/30 via-gray-800/90 to-gray-900/90 p-5"
                  >
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div>
                        <div className="text-lg font-semibold text-white">{booking.service}</div>
                        <div className="text-sm text-gray-400">Offer #{booking.id}</div>
                      </div>
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border ${statusInfo.color}`}>
                        <StatusIcon className="w-3.5 h-3.5" />
                        {statusInfo.label}
                      </span>
                    </div>

                    <p className="text-sm text-gray-300 mb-4">{booking.description}</p>

                    <div className="grid sm:grid-cols-2 gap-3 text-sm">
                      <div className="rounded-xl bg-gray-900/60 p-3 border border-gray-700/60">
                        <div className="text-gray-500 mb-1">Professional</div>
                        <div className="text-white font-medium">{booking.worker}</div>
                      </div>
                      <div className="rounded-xl bg-gray-900/60 p-3 border border-gray-700/60">
                        <div className="text-gray-500 mb-1">Schedule</div>
                        <div className="text-white font-medium">{booking.date} {booking.time}</div>
                      </div>
                      <div className="rounded-xl bg-gray-900/60 p-3 border border-gray-700/60 sm:col-span-2">
                        <div className="text-gray-500 mb-1">Location</div>
                        <div className="text-white font-medium">{booking.address}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="flex items-center gap-3 mb-8 overflow-x-auto pb-2">
          {(['all', 'active', 'completed', 'cancelled'] as FilterType[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-6 py-2.5 rounded-xl font-medium whitespace-nowrap transition-all ${
                filter === f
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                  : 'bg-gray-800 text-gray-400 hover:text-white border border-gray-700'
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
              {f === 'all' && ` (${bookings.length})`}
              {f === 'active' && ` (${bookings.filter(b => ['pending', 'accepted', 'confirmed', 'assigned', 'on-the-way', 'in-progress'].includes(b.status)).length})`}
              {f === 'completed' && ` (${bookings.filter(b => b.status === 'completed').length})`}
              {f === 'cancelled' && ` (${bookings.filter(b => b.status === 'cancelled').length})`}
            </button>
          ))}
        </div>

        {/* Booking Cards */}
        <div className="space-y-6">
          {filteredBookings.map((booking) => {
            const statusInfo = getStatusInfo(booking.status);
            const StatusIcon = statusInfo.icon;
            const isActive = ['pending', 'accepted', 'confirmed', 'assigned', 'on-the-way', 'in-progress'].includes(booking.status);
            
            return (
              <div
                key={booking.id}
                className="bg-gradient-to-br from-gray-800/80 to-gray-900/80 backdrop-blur-xl rounded-2xl border border-gray-700/50 overflow-hidden hover:border-gray-600/50 transition-all hover:shadow-2xl"
              >
                {/* Progress Bar (for active bookings) */}
                {isActive && booking.progress !== undefined && (
                  <div className="h-1.5 bg-gray-700">
                    <div
                      className="h-full bg-gradient-to-r from-blue-600 to-blue-400 transition-all duration-500"
                      style={{ width: `${booking.progress}%` }}
                    />
                  </div>
                )}

                <div className="p-6">
                  {/* Header */}
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-6">
                    <div className="flex items-start gap-4 flex-1">
                      <img
                        src={booking.workerImage}
                        alt={booking.worker}
                        className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover border-2 border-gray-700"
                      />
                      <div className="flex-1">
                        <h3 className="text-xl sm:text-2xl font-bold text-white mb-1">
                          {booking.service}
                        </h3>
                        <p className="text-gray-400 mb-2">{booking.worker}</p>
                        <div className="flex flex-wrap gap-2">
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border ${statusInfo.color}`}>
                            <StatusIcon className={`w-3.5 h-3.5 ${booking.status === 'in-progress' ? 'animate-spin' : ''}`} />
                            {statusInfo.label}
                          </span>
                          {booking.warranty !== 'N/A' && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-purple-500/20 text-purple-400 border border-purple-500/30">
                              <Shield className="w-3.5 h-3.5" />
                              {booking.warranty} warranty
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* ETA for on-the-way */}
                    {booking.status === 'on-the-way' && booking.eta !== undefined && (
                      <div className="bg-yellow-500/20 border border-yellow-500/30 rounded-xl px-4 py-3 text-center">
                        <div className="text-xs text-yellow-400 font-medium mb-1">ETA</div>
                        <div className="text-2xl font-bold text-white">{booking.eta}m</div>
                      </div>
                    )}
                  </div>

                  {/* Progress Tracker */}
                  {isActive && (
                    <div className="mb-6 bg-gray-900/50 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-2">
                        {getProgressSteps(booking.status).map((step, index) => (
                          <div key={index} className="flex-1 flex flex-col items-center">
                            <div className="flex items-center w-full">
                              {index > 0 && (
                                <div className={`flex-1 h-1 ${step.completed ? 'bg-blue-600' : 'bg-gray-700'}`} />
                              )}
                              <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-semibold text-xs sm:text-sm ${
                                step.completed
                                  ? 'bg-blue-600 text-white'
                                  : 'bg-gray-700 text-gray-400'
                              } ${step.active ? 'ring-4 ring-blue-600/30' : ''}`}>
                                {step.completed ? '✓' : index + 1}
                              </div>
                              {index < getProgressSteps(booking.status).length - 1 && (
                                <div className={`flex-1 h-1 ${step.completed ? 'bg-blue-600' : 'bg-gray-700'}`} />
                              )}
                            </div>
                            <span className={`text-xs mt-2 text-center hidden sm:block ${
                              step.active ? 'text-white font-medium' : 'text-gray-500'
                            }`}>
                              {step.label.split(' ')[0]}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Details Grid */}
                  <div className="grid sm:grid-cols-2 gap-4 mb-6">
                    <div className="flex items-start gap-3 sm:col-span-2">
                      <FileText className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <div className="text-xs text-gray-500">Work Request</div>
                        <div className="font-medium text-white text-sm">{booking.description}</div>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Calendar className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <div className="text-xs text-gray-500">Date & Time</div>
                        <div className="font-medium text-white">
                          {new Date(booking.date).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </div>
                        <div className="text-sm text-gray-400">{booking.time}</div>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <MapPin className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <div className="text-xs text-gray-500">Location</div>
                        <div className="font-medium text-white text-sm">{booking.address}</div>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Phone className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <div className="text-xs text-gray-500">Contact</div>
                        <div className="font-medium text-white">{booking.workerPhone}</div>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <DollarSign className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <div className="text-xs text-gray-500">Total Amount</div>
                        <div className="text-2xl font-bold text-green-400">
                          ₹{(booking.price + booking.platformFee + booking.tax).toFixed(0)}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mb-6 grid sm:grid-cols-3 gap-3">
                    <div className="rounded-xl bg-gray-900/50 border border-gray-700/60 p-3">
                      <div className="text-xs text-gray-500 mb-1">Service Charge</div>
                      <div className="text-white font-semibold">₹{booking.price.toFixed(2)}</div>
                    </div>
                    <div className="rounded-xl bg-gray-900/50 border border-gray-700/60 p-3">
                      <div className="text-xs text-gray-500 mb-1">Platform Fee</div>
                      <div className="text-white font-semibold">₹{booking.platformFee.toFixed(2)}</div>
                    </div>
                    <div className="rounded-xl bg-gray-900/50 border border-gray-700/60 p-3">
                      <div className="text-xs text-gray-500 mb-1">GST</div>
                      <div className="text-white font-semibold">₹{booking.tax.toFixed(2)}</div>
                    </div>
                  </div>

                  {/* Rating Display (if completed) */}
                  {booking.status === 'completed' && booking.rating && (
                    <div className="mb-6 bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 flex items-center justify-between">
                      <span className="text-sm text-gray-300">Your Rating:</span>
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-5 h-5 ${
                              i < booking.rating!
                                ? 'fill-yellow-400 text-yellow-400'
                                : 'fill-gray-700 text-gray-700'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex flex-wrap gap-3">
                    {isActive && (
                      <>
                        <button
                          onClick={() => {
                            setSelectedBooking(booking.id);
                            setChatOpen(true);
                          }}
                          className="flex-1 sm:flex-initial bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition-all font-medium flex items-center justify-center gap-2"
                        >
                          <MessageSquare className="w-5 h-5" />
                          Chat
                        </button>

                        {booking.status === 'on-the-way' && (
                          <button
                            onClick={() => {
                              setSelectedBooking(booking.id);
                              setTrackingOpen(true);
                            }}
                            className="flex-1 sm:flex-initial bg-green-600 text-white px-6 py-3 rounded-xl hover:bg-green-700 transition-all font-medium flex items-center justify-center gap-2"
                          >
                            <Navigation className="w-5 h-5" />
                            Track Worker
                          </button>
                        )}

                        <button
                          onClick={() => window.open(`tel:${booking.workerPhone}`, '_self')}
                          className="px-6 py-3 border-2 border-blue-600 text-blue-400 rounded-xl hover:bg-blue-600/10 transition-all font-medium flex items-center gap-2"
                        >
                          <Phone className="w-5 h-5" />
                          Call
                        </button>

                        <button
                          onClick={() => openVideoCall(booking.id)}
                          className="px-6 py-3 border-2 border-purple-600 text-purple-400 rounded-xl hover:bg-purple-600/10 transition-all font-medium flex items-center gap-2"
                        >
                          <Video className="w-5 h-5" />
                          Video Call
                        </button>
                      </>
                    )}

                    {['pending', 'accepted', 'confirmed'].includes(booking.status) && (
                      <>
                        <button
                          onClick={() => {
                            setSelectedBooking(booking.id);
                            setRescheduleOpen(true);
                          }}
                          className="px-6 py-3 bg-gray-700 text-white rounded-xl hover:bg-gray-600 transition-all font-medium flex items-center gap-2"
                        >
                          <RefreshCw className="w-5 h-5" />
                          Reschedule
                        </button>

                        <button
                          onClick={() => handleCancelBooking(booking.id)}
                          className="px-6 py-3 border-2 border-red-600 text-red-400 rounded-xl hover:bg-red-600/10 transition-all font-medium flex items-center gap-2"
                        >
                          <XCircle className="w-5 h-5" />
                          Cancel
                        </button>
                      </>
                    )}

                    {booking.status === 'completed' && (
                      <>
                        {!booking.rating && (
                          <button
                            onClick={() => {
                              setSelectedBooking(booking.id);
                              setRatingOpen(true);
                            }}
                            className="flex-1 sm:flex-initial bg-yellow-600 text-white px-6 py-3 rounded-xl hover:bg-yellow-700 transition-all font-medium flex items-center justify-center gap-2"
                          >
                            <Star className="w-5 h-5" />
                            Rate Service
                          </button>
                        )}

                        <button
                          onClick={() => downloadStyledInvoice(booking)}
                          className="flex-1 sm:flex-initial bg-green-600 text-white px-6 py-3 rounded-xl hover:bg-green-700 transition-all font-medium flex items-center justify-center gap-2"
                        >
                          <Download className="w-5 h-5" />
                          Invoice
                        </button>

                        <button
                          onClick={() => handleRebookService(booking)}
                          className="px-6 py-3 border-2 border-blue-600 text-blue-400 rounded-xl hover:bg-blue-600/10 transition-all font-medium flex items-center gap-2"
                        >
                          <Repeat className="w-5 h-5" />
                          Rebook
                        </button>
                      </>
                    )}

                    {booking.status === 'cancelled' && (
                      <button
                        onClick={() => handleRebookService(booking)}
                        className="flex-1 sm:flex-initial bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition-all font-medium flex items-center justify-center gap-2"
                      >
                        <Repeat className="w-5 h-5" />
                        Book Again
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Empty State */}
        {filteredBookings.length === 0 && (
          <div className="text-center py-20">
            <div className="w-24 h-24 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6">
              <Package className="w-12 h-12 text-gray-600" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">No bookings found</h3>
            <p className="text-gray-400 mb-6">Try changing the filter or book a new service</p>
            <button
              onClick={onBookNew}
              className="bg-blue-600 text-white px-8 py-3 rounded-xl hover:bg-blue-700 transition-all font-medium"
            >
              Book New Service
            </button>
          </div>
        )}
      </div>

      {/* Track Worker Modal */}
      {trackingOpen && activeBooking && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-3xl w-full max-w-2xl border border-gray-700 animate-in zoom-in-95 duration-300">
            <div className="flex items-center justify-between p-6 border-b border-gray-700">
              <div>
                <h3 className="text-2xl font-bold text-white">Track Worker</h3>
                <p className="text-gray-400 text-sm">{activeBooking.worker} is on the way</p>
              </div>
              <button
                onClick={() => setTrackingOpen(false)}
                className="p-2 hover:bg-gray-700 rounded-xl transition-colors"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="p-6">
              {/* Map Placeholder */}
              <div className="bg-gray-900 rounded-xl h-80 mb-6 flex items-center justify-center border border-gray-700 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-purple-600/20"></div>
                <div className="relative z-10 text-center">
                  <Navigation className="w-16 h-16 text-blue-400 mx-auto mb-4 animate-pulse" />
                  <p className="text-white font-medium mb-2">Real-time Location Tracking</p>
                  <p className="text-sm text-gray-400">Google Maps integration ready</p>
                  <p className="text-xs text-gray-500 mt-4">
                    Lat: {activeBooking.workerLocation?.lat.toFixed(4)}, Lng: {activeBooking.workerLocation?.lng.toFixed(4)}
                  </p>
                </div>
              </div>

              {/* ETA Info */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
                  <div className="text-xs text-gray-400 mb-1">Estimated Arrival</div>
                  <div className="text-3xl font-bold text-white">{activeBooking.eta}m</div>
                </div>
                <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
                  <div className="text-xs text-gray-400 mb-1">Distance</div>
                  <div className="text-3xl font-bold text-white">2.3 km</div>
                </div>
              </div>

              <button
                onClick={() => window.open(`tel:${activeBooking.workerPhone}`, '_self')}
                className="w-full mt-6 bg-blue-600 text-white px-6 py-4 rounded-xl hover:bg-blue-700 transition-all font-medium flex items-center justify-center gap-2"
              >
                <Phone className="w-5 h-5" />
                Call {activeBooking.worker}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Chat Modal */}
      {chatOpen && activeBooking && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-t-3xl sm:rounded-3xl w-full sm:max-w-lg max-h-[90vh] flex flex-col border-t border-gray-700 sm:border animate-in slide-in-from-bottom sm:zoom-in-95 duration-300">
            <div className="flex items-center justify-between p-6 border-b border-gray-700">
              <div className="flex items-center gap-3">
                <img
                  src={activeBooking.workerImage}
                  alt={activeBooking.worker}
                  className="w-10 h-10 rounded-full object-cover border-2 border-gray-700"
                />
                <div>
                  <h3 className="font-semibold text-white">{activeBooking.worker}</h3>
                  <p className="text-xs text-gray-400">{activeBooking.service}</p>
                  <p className="text-xs text-gray-500 mt-1">{activeBooking.description}</p>
                </div>
              </div>
              <button
                onClick={() => setChatOpen(false)}
                className="p-2 hover:bg-gray-700 rounded-xl transition-colors"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="p-4 border-b border-gray-700">
              <p className="text-xs text-gray-400 mb-3">Quick Replies:</p>
              <div className="flex flex-wrap gap-2">
                {quickReplies.map((reply, index) => (
                  <button
                    key={index}
                    onClick={() => setChatMessage(reply)}
                    className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 text-white text-sm rounded-full transition-colors"
                  >
                    {reply}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 p-6 overflow-y-auto">
              <div className="space-y-4">
                {messages.length === 0 && (
                  <div className="text-sm text-gray-500 text-center py-8">
                    Start the conversation with your professional.
                  </div>
                )}
                {messages.map((message) => {
                  const isUserMessage = message.sender_role === 'user';
                  return (
                    <div key={message.id} className={`flex ${isUserMessage ? 'justify-end' : 'justify-start'}`}>
                      <div className={`${isUserMessage ? 'bg-blue-600 rounded-tr-sm' : 'bg-gray-700 rounded-tl-sm'} rounded-2xl px-4 py-3 max-w-[80%]`}>
                        <p className="text-white text-sm">{message.message}</p>
                        <p className={`text-xs mt-1 ${isUserMessage ? 'text-blue-200' : 'text-gray-400'}`}>
                          {new Date(message.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="p-4 border-t border-gray-700">
              <div className="flex items-center gap-2">
                <button className="p-3 hover:bg-gray-700 rounded-xl transition-colors">
                  <ImageIcon className="w-5 h-5 text-gray-400" />
                </button>
                <input
                  type="text"
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 px-4 py-3 bg-gray-700 border border-gray-600 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-gray-500"
                />
                <button
                  onClick={sendMessage}
                  disabled={isSendingMessage || !chatMessage.trim()}
                  className="p-3 bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors disabled:opacity-60"
                >
                  <Send className="w-5 h-5 text-white" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Rating Modal */}
      {ratingOpen && activeBooking && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-3xl w-full max-w-md border border-gray-700 animate-in zoom-in-95 duration-300">
            <div className="flex items-center justify-between p-6 border-b border-gray-700">
              <h3 className="text-2xl font-bold text-white">Rate Your Experience</h3>
              <button
                onClick={() => setRatingOpen(false)}
                className="p-2 hover:bg-gray-700 rounded-xl transition-colors"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="p-6">
              <div className="text-center mb-6">
                <img
                  src={activeBooking.workerImage}
                  alt={activeBooking.worker}
                  className="w-20 h-20 rounded-full object-cover border-4 border-gray-700 mx-auto mb-4"
                />
                <h4 className="text-xl font-semibold text-white mb-1">{activeBooking.worker}</h4>
                <p className="text-gray-400">{activeBooking.service}</p>
              </div>

              <div className="flex justify-center gap-2 mb-6">
                {[1, 2, 3, 4, 5].map((rating) => (
                  <button
                    key={rating}
                    onClick={() => setSelectedRating(rating)}
                    className="transform transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-12 h-12 ${
                        rating <= selectedRating
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'fill-gray-700 text-gray-700'
                      }`}
                    />
                  </button>
                ))}
              </div>

              <textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Share your experience (optional)"
                rows={4}
                className="w-full px-4 py-3 bg-gray-700 border border-gray-600 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-gray-500 resize-none mb-6"
              />

              <button
                onClick={handleRateBooking}
                disabled={selectedRating === 0}
                className="w-full bg-blue-600 text-white px-6 py-4 rounded-xl hover:bg-blue-700 transition-all font-medium disabled:bg-gray-700 disabled:cursor-not-allowed"
              >
                Submit Rating
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleOpen && activeBooking && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-3xl w-full max-w-md border border-gray-700 animate-in zoom-in-95 duration-300">
            <div className="flex items-center justify-between p-6 border-b border-gray-700">
              <h3 className="text-2xl font-bold text-white">Reschedule Booking</h3>
              <button
                onClick={() => setRescheduleOpen(false)}
                className="p-2 hover:bg-gray-700 rounded-xl transition-colors"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Select New Date
                </label>
                <input
                  type="date"
                  value={rescheduleDate}
                  onChange={(e) => setRescheduleDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Select Time Slot
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {timeSlots.map((slot) => (
                    <button
                      key={slot}
                      onClick={() => setRescheduleTime(slot)}
                      className={`py-3 rounded-xl font-medium transition-all ${
                        rescheduleTime === slot
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4">
                <p className="text-sm text-yellow-400">
                  Note: Rescheduling may be subject to worker availability. You'll receive confirmation shortly.
                </p>
              </div>

              <button
                onClick={handleReschedule}
                disabled={!rescheduleDate || !rescheduleTime}
                className="w-full bg-blue-600 text-white px-6 py-4 rounded-xl hover:bg-blue-700 transition-all font-medium disabled:bg-gray-700 disabled:cursor-not-allowed"
              >
                Confirm Reschedule
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Notifications Panel */}
      {notificationsOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-t-3xl sm:rounded-3xl w-full sm:max-w-md max-h-[80vh] flex flex-col border-t border-gray-700 sm:border animate-in slide-in-from-bottom sm:zoom-in-95 duration-300">
            <div className="flex items-center justify-between p-6 border-b border-gray-700">
              <div>
                <h3 className="text-2xl font-bold text-white">Notifications</h3>
                <p className="text-sm text-gray-400">{unreadNotifications} unread</p>
              </div>
              <button
                onClick={() => setNotificationsOpen(false)}
                className="p-2 hover:bg-gray-700 rounded-xl transition-colors"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-6 border-b border-gray-700 hover:bg-gray-800/50 transition-colors ${
                    !notification.read ? 'bg-blue-600/5' : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                      !notification.read ? 'bg-blue-400' : 'bg-gray-600'
                    }`} />
                    <div className="flex-1">
                      <h4 className="font-semibold text-white mb-1">{notification.title}</h4>
                      <p className="text-sm text-gray-400 mb-2">{notification.message}</p>
                      <p className="text-xs text-gray-500">{notification.time}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 border-t border-gray-700">
              <button
                onClick={() => {
                  setNotifications(prev => prev.map(n => ({ ...n, read: true })));
                }}
                className="w-full text-blue-400 hover:text-blue-300 font-medium text-sm"
              >
                Mark all as read
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
