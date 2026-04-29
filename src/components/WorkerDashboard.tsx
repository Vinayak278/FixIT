import { useState, useEffect } from 'react';
import { 
  Calendar, Clock, MapPin, Phone, User, TrendingUp, Briefcase, Star, 
  CheckCircle2, AlertCircle, Power, Coffee, MessageSquare, Navigation,
  Timer, DollarSign, TrendingDown, Award, BarChart3, Activity,
  Send, Mic, Image, X, ChevronRight, Target, Zap, Settings, Video, FileText
} from 'lucide-react';

interface WorkerDashboardProps {
  onViewProfile: () => void;
  workerId?: number;
}

type WorkerBookingStatus =
  | 'pending'
  | 'accepted'
  | 'confirmed'
  | 'assigned'
  | 'on-the-way'
  | 'in-progress'
  | 'completed'
  | 'cancelled';

interface WorkerJob {
  id: string;
  customer: string;
  customerImage: string;
  service: string;
  request: string;
  time: string;
  startTime: Date;
  address: string;
  phone: string;
  status: WorkerBookingStatus;
  payment: number;
  platformFee: number;
  tax: number;
  totalAmount: number;
  distance: string;
  latitude: number;
  longitude: number;
  priority: 'low' | 'medium' | 'high';
  workerId: number | null;
  completedAt?: string;
  rating?: number;
  duration?: string;
  progress: number;
  attachments: Array<{ name: string; type: string; data_url: string }>;
}

interface BookingMessage {
  id: string;
  booking_id: string;
  sender_id: number;
  sender_role: 'user' | 'worker';
  message: string;
  created_at: string;
}

export function WorkerDashboard({ onViewProfile, workerId }: WorkerDashboardProps) {
  const [isOnline, setIsOnline] = useState(true);
  const [isOnBreak, setIsOnBreak] = useState(false);
  const [selectedJob, setSelectedJob] = useState<string | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [earningsView, setEarningsView] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [showEarningsModal, setShowEarningsModal] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [todayJobs, setTodayJobs] = useState<WorkerJob[]>([]);
  const [recommendedJobs, setRecommendedJobs] = useState<WorkerJob[]>([]);
  const [completedJobs, setCompletedJobs] = useState<WorkerJob[]>([]);
  const [messages, setMessages] = useState<BookingMessage[]>([]);
  const [isSendingMessage, setIsSendingMessage] = useState(false);

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const mapBookingToJob = (booking: any): WorkerJob => {
    const status = String(booking.status || 'pending').toLowerCase() as WorkerBookingStatus;
    const startTime = new Date(`${booking.date}T${booking.time}`);

    return {
      id: booking.id.toString(),
      customer: booking.customer_name || 'Customer',
      customerImage: booking.customer_avatar_url || 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
      service: booking.service_name || booking.service_type || 'Service booked',
      request: booking.description?.trim() || 'No customer request added',
      time: `${booking.date} ${booking.time}`,
      startTime,
      address: booking.address || 'Address not provided',
      phone: booking.customer_phone || '+91 98765 43210',
      status,
      payment: Number(booking.payment_amount) || 1000,
      platformFee: Number(booking.platform_fee) || Number((Number(booking.payment_amount || 1000) * 0.1).toFixed(2)),
      tax: Number(booking.tax) || Number((Number(booking.payment_amount || 1000) * 0.18).toFixed(2)),
      totalAmount: Number(booking.total_amount) || Number(
        (
          Number(booking.payment_amount || 1000) +
          (Number(booking.platform_fee) || Number((Number(booking.payment_amount || 1000) * 0.1).toFixed(2))) +
          (Number(booking.tax) || Number((Number(booking.payment_amount || 1000) * 0.18).toFixed(2)))
        ).toFixed(2)
      ),
      distance: '2 km',
      latitude: Number(booking.customer_latitude) || 19.1136,
      longitude: Number(booking.customer_longitude) || 72.8697,
      priority: ['pending', 'on-the-way', 'in-progress'].includes(status) ? 'high' : 'medium',
      workerId: booking.worker_id ?? null,
      completedAt: status === 'completed' ? `${booking.date}T${booking.time}` : undefined,
      rating: status === 'completed' ? 5 : undefined,
      duration: status === 'completed' ? '1h 30m' : undefined,
      progress: typeof booking.progress === 'number' ? booking.progress : 0,
      attachments: Array.isArray(booking.attachments) ? booking.attachments : [],
    };
  };

  const loadWorkerBookings = async () => {
    if (!workerId) return;

    try {
      const response = await fetch(`http://localhost:5000/bookings/worker/${workerId}`);
      const data = await response.json();
      const jobs = data.map(mapBookingToJob);

      setTodayJobs(
        jobs.filter((job: WorkerJob) => job.workerId === workerId && !['completed', 'cancelled'].includes(job.status))
      );
      setRecommendedJobs(
        jobs.filter((job: WorkerJob) => job.workerId === null && job.status === 'pending')
      );
      setCompletedJobs(
        jobs.filter((job: WorkerJob) => job.workerId === workerId && job.status === 'completed')
      );
    } catch (err) {
      console.error('Error fetching bookings:', err);
    }
  };

  useEffect(() => {
    loadWorkerBookings();
    const interval = window.setInterval(loadWorkerBookings, 30000);
    return () => window.clearInterval(interval);
  }, [workerId]);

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
    if (!chatOpen || !selectedJob) return;

    loadMessages(selectedJob);
    const interval = window.setInterval(() => loadMessages(selectedJob), 3000);
    return () => window.clearInterval(interval);
  }, [chatOpen, selectedJob]);

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const weeklyEarnings = weekDays.map((day) => {
    const amount = completedJobs
      .filter((job) => job.completedAt && new Date(job.completedAt).getDay() === weekDays.indexOf(day))
      .reduce((sum, job) => sum + job.payment, 0);

    return { day, amount };
  });

  const quickReplies = [
    "I'm on the way! 🚗",
    "Running 10 mins late ⏰",
    "Arrived at location 📍",
    "Job completed ✅",
    "Need more details 📋",
  ];

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const startOfWeek = new Date(startOfToday);
  startOfWeek.setDate(startOfToday.getDate() - startOfToday.getDay());

  const startOfMonth = new Date(startOfToday.getFullYear(), startOfToday.getMonth(), 1);

  const allAssignedJobs = [...todayJobs, ...completedJobs];
  const todayAssignedJobs = allAssignedJobs.filter((job) => job.startTime >= startOfToday);
  const weeklyAssignedJobs = allAssignedJobs.filter((job) => job.startTime >= startOfWeek);
  const dailyCompletedJobs = completedJobs.filter((job) => job.startTime >= startOfToday);
  const weeklyCompletedJobs = completedJobs.filter((job) => job.startTime >= startOfWeek);
  const monthlyCompletedJobs = completedJobs.filter((job) => job.startTime >= startOfMonth);

  const earningsData = {
    daily: {
      amount: dailyCompletedJobs.reduce((sum, job) => sum + job.payment, 0),
      jobs: dailyCompletedJobs.length,
      commission: dailyCompletedJobs.reduce((sum, job) => sum + job.payment, 0) * 0.1,
    },
    weekly: {
      amount: weeklyCompletedJobs.reduce((sum, job) => sum + job.payment, 0),
      jobs: weeklyCompletedJobs.length,
      commission: weeklyCompletedJobs.reduce((sum, job) => sum + job.payment, 0) * 0.1,
    },
    monthly: {
      amount: monthlyCompletedJobs.reduce((sum, job) => sum + job.payment, 0),
      jobs: monthlyCompletedJobs.length,
      commission: monthlyCompletedJobs.reduce((sum, job) => sum + job.payment, 0) * 0.1,
    },
  };

  const stats = [
    { 
      label: "Today's Jobs", 
      value: '2', 
      icon: Briefcase, 
      color: 'bg-blue-600',
      change: '+1 from yesterday',
      trend: 'up',
    },
    { 
      label: 'This Week', 
      value: '24', 
      icon: Calendar, 
      color: 'bg-purple-600',
      change: '+8% from last week',
      trend: 'up',
    },
    { 
      label: 'Rating', 
      value: '4.8', 
      icon: Star, 
      color: 'bg-yellow-500',
      change: '156 reviews',
      trend: 'neutral',
    },
    { 
      label: 'Earnings (MTD)', 
      value: '₹73.2k', 
      icon: TrendingUp, 
      color: 'bg-green-600',
      change: '+12% this month',
      trend: 'up',
    },
  ];

  const performanceMetrics = {
    completionRate: 96,
    cancellationRate: 2,
    avgRating: 4.8,
    totalJobs: 450,
  };

  const dynamicPerformanceMetrics = {
    completionRate: allAssignedJobs.length ? Math.round((completedJobs.length / allAssignedJobs.length) * 100) : 0,
    cancellationRate: allAssignedJobs.length
      ? Math.round((allAssignedJobs.filter((job) => job.status === 'cancelled').length / allAssignedJobs.length) * 100)
      : 0,
    avgRating: completedJobs.length ? 4.8 : 0,
    totalJobs: allAssignedJobs.length,
  };

  const dynamicStats = [
    {
      label: "Today's Jobs",
      value: String(todayAssignedJobs.length),
      icon: Briefcase,
      color: 'bg-blue-600',
      change: `${todayJobs.filter((job) => job.status === 'pending').length} waiting for acceptance`,
      trend: todayAssignedJobs.length > 0 ? 'up' : 'neutral',
    },
    {
      label: 'This Week',
      value: String(weeklyAssignedJobs.length),
      icon: Calendar,
      color: 'bg-purple-600',
      change: `${weeklyCompletedJobs.length} completed this week`,
      trend: weeklyAssignedJobs.length > 0 ? 'up' : 'neutral',
    },
    {
      label: 'Rating',
      value: dynamicPerformanceMetrics.avgRating ? dynamicPerformanceMetrics.avgRating.toFixed(1) : '--',
      icon: Star,
      color: 'bg-yellow-500',
      change: `${completedJobs.length} completed jobs`,
      trend: 'neutral',
    },
    {
      label: 'Earnings (MTD)',
      value: `₹${(earningsData.monthly.amount / 1000).toFixed(1)}k`,
      icon: TrendingUp,
      color: 'bg-green-600',
      change: `${monthlyCompletedJobs.length} paid jobs this month`,
      trend: earningsData.monthly.amount > 0 ? 'up' : 'neutral',
    },
  ];

  const getTimeUntilJob = (startTime: Date) => {
    const diff = startTime.getTime() - currentTime.getTime();
    if (diff <= 0) return 'Now';
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const openGoogleMaps = (latitude: number, longitude: number) => {
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`, '_blank');
  };

  const openVideoCall = (bookingId: string) => {
    window.open(`https://meet.jit.si/FixIT-Booking-${bookingId}`, '_blank');
  };

  const sendQuickReply = (message: string) => {
    setChatMessage(message);
  };

  const sendMessage = async () => {
    if (!selectedJob || !workerId || !chatMessage.trim()) return;

    try {
      setIsSendingMessage(true);
      await fetch(`http://localhost:5000/bookings/${selectedJob}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sender_id: workerId,
          sender_role: 'worker',
          message: chatMessage.trim(),
        }),
      });
      setChatMessage('');
      loadMessages(selectedJob);
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setIsSendingMessage(false);
    }
  };

  const updateBookingStatus = async (bookingId: string, status: WorkerBookingStatus) => {
    try {
      const response = await fetch(`http://localhost:5000/bookings/${bookingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, worker_id: workerId }),
      });

      if (response.ok) {
        loadWorkerBookings();
      }
    } catch (error) {
      console.error('Error updating booking status:', error);
    }
  };

  const acceptBooking = async (bookingId: string) => {
    updateBookingStatus(bookingId, 'accepted');
  };

  const statusOptions: WorkerBookingStatus[] = ['accepted', 'confirmed', 'assigned', 'on-the-way', 'in-progress', 'completed'];

  const maxEarning = Math.max(...weeklyEarnings.map(d => d.amount), 1);

  return (
    <section className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-8">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2 flex items-center gap-3">
              Professional Dashboard
              {isOnline && !isOnBreak && (
                <span className="flex items-center gap-2 text-sm font-medium bg-green-500/20 text-green-400 px-3 py-1.5 rounded-full border border-green-500/30">
                  <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                  Online
                </span>
              )}
              {isOnBreak && (
                <span className="flex items-center gap-2 text-sm font-medium bg-yellow-500/20 text-yellow-400 px-3 py-1.5 rounded-full border border-yellow-500/30">
                  <Coffee className="w-3.5 h-3.5" />
                  On Break
                </span>
              )}
            </h1>
            <p className="text-gray-400 text-lg">
              {currentTime.toLocaleDateString('en-IN', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })} • {currentTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
          
          <div className="flex flex-wrap gap-3">
            {/* Availability Toggle */}
            <div className="flex items-center gap-3 bg-gray-800 rounded-xl p-1.5 border border-gray-700">
              <button
                onClick={() => {
                  setIsOnline(true);
                  setIsOnBreak(false);
                }}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all ${
                  isOnline && !isOnBreak
                    ? 'bg-green-600 text-white shadow-lg shadow-green-600/50'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Power className="w-4 h-4" />
                Online
              </button>
              <button
                onClick={() => {
                  setIsOnBreak(true);
                  setIsOnline(true);
                }}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all ${
                  isOnBreak
                    ? 'bg-yellow-600 text-white shadow-lg shadow-yellow-600/50'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Coffee className="w-4 h-4" />
                Break
              </button>
              <button
                onClick={() => {
                  setIsOnline(false);
                  setIsOnBreak(false);
                }}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all ${
                  !isOnline
                    ? 'bg-red-600 text-white shadow-lg shadow-red-600/50'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Power className="w-4 h-4" />
                Offline
              </button>
            </div>

            <button
              onClick={onViewProfile}
              className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-600/30 transition-all font-medium flex items-center gap-2"
            >
              <User className="w-5 h-5" />
              Profile
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {dynamicStats.map((stat, index) => (
            <div
              key={index}
              className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-6 border border-gray-700 hover:border-gray-600 transition-all cursor-pointer group hover:shadow-xl"
              onClick={() => stat.label.includes('Earnings') && setShowEarningsModal(true)}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-14 h-14 ${stat.color} rounded-xl flex items-center justify-center shadow-lg`}>
                  <stat.icon className="w-7 h-7 text-white" />
                </div>
                {stat.trend === 'up' && <TrendingUp className="w-5 h-5 text-green-400" />}
                {stat.trend === 'down' && <TrendingDown className="w-5 h-5 text-red-400" />}
              </div>
              <div className="text-4xl font-bold text-white mb-2">{stat.value}</div>
              <div className="text-sm font-medium text-gray-400 mb-1">{stat.label}</div>
              <div className="text-xs text-gray-500">{stat.change}</div>
            </div>
          ))}
        </div>

        {/* Performance Analytics */}
        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          {/* Weekly Earnings Chart */}
          <div className="lg:col-span-2 bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-6 border border-gray-700">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <BarChart3 className="w-6 h-6 text-blue-400" />
                Weekly Earnings
              </h2>
              <span className="text-sm text-gray-400">Last 7 days</span>
            </div>
            <div className="flex items-end justify-between gap-3 h-48">
              {weeklyEarnings.map((data, index) => (
                <div key={index} className="flex-1 flex flex-col items-center gap-2">
                  <div className="w-full bg-gray-700 rounded-t-lg overflow-hidden relative group">
                    <div
                      className="bg-gradient-to-t from-blue-600 to-blue-400 rounded-t-lg transition-all duration-500 hover:from-blue-500 hover:to-blue-300"
                      style={{ height: `${(data.amount / maxEarning) * 100}%`, minHeight: '20px' }}
                    >
                      <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white px-2 py-1 rounded text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                        ₹{data.amount}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs text-gray-400 font-medium">{data.day}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Performance Metrics */}
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-6 border border-gray-700">
            <h2 className="text-xl font-bold text-white flex items-center gap-2 mb-6">
              <Activity className="w-6 h-6 text-green-400" />
              Performance
            </h2>
            <div className="space-y-5">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-gray-400">Completion Rate</span>
                  <span className="text-lg font-bold text-green-400">{dynamicPerformanceMetrics.completionRate}%</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2.5">
                  <div
                    className="bg-gradient-to-r from-green-600 to-green-400 h-2.5 rounded-full"
                    style={{ width: `${dynamicPerformanceMetrics.completionRate}%` }}
                  ></div>
                </div>
              </div>
              
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-gray-400">Cancellation Rate</span>
                  <span className="text-lg font-bold text-red-400">{dynamicPerformanceMetrics.cancellationRate}%</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2.5">
                  <div
                    className="bg-gradient-to-r from-red-600 to-red-400 h-2.5 rounded-full"
                    style={{ width: `${dynamicPerformanceMetrics.cancellationRate}%` }}
                  ></div>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-700">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Award className="w-5 h-5 text-yellow-400" />
                    <span className="text-sm text-gray-400">Total Jobs</span>
                  </div>
                  <span className="text-2xl font-bold text-white">{dynamicPerformanceMetrics.totalJobs}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Live Booking Offers */}
        {isOnline && !isOnBreak && recommendedJobs.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-pink-600 rounded-xl flex items-center justify-center">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">Live Booking Offers</h2>
                <p className="text-sm text-gray-400">Fresh customer requests waiting for a professional to accept</p>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {recommendedJobs.map((job) => (
                <div
                  key={job.id}
                  className="bg-gradient-to-br from-purple-900/40 to-pink-900/40 border border-purple-700/50 rounded-xl p-5 hover:shadow-xl hover:shadow-purple-600/20 transition-all cursor-pointer group"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-white mb-1">{job.service}</h3>
                      <p className="text-sm text-gray-400">{job.customer}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      job.priority === 'high'
                        ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                        : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                    }`}>
                      {job.priority === 'high' ? 'Urgent' : 'Normal'}
                    </span>
                  </div>

                  <p className="text-sm text-gray-300 mb-4 min-h-[40px]">{job.request}</p>

                  <div className="flex items-center gap-4 text-sm text-gray-400 mb-4">
                    <div className="flex items-center gap-1">
                      <Navigation className="w-4 h-4" />
                      <span>{job.distance}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      <span>{job.time}</span>
                    </div>
                  </div>

                  <div className="rounded-xl bg-gray-900/50 border border-gray-700/60 p-3 mb-4">
                    <div className="text-sm text-gray-300">
                      <span className="text-gray-500">Address:</span> {job.address}
                    </div>
                  </div>

                  {job.attachments.length > 0 && (
                    <div className="mb-4">
                      <div className="text-xs text-gray-500 mb-2">Customer images</div>
                      <div className="flex gap-2">
                        {job.attachments.slice(0, 3).map((attachment, index) => (
                          <a key={`${job.id}-offer-${index}`} href={attachment.data_url} target="_blank" rel="noreferrer">
                            <img
                              src={attachment.data_url}
                              alt={attachment.name}
                              className="h-16 w-16 rounded-lg object-cover border border-purple-700/50"
                            />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-4 border-t border-gray-700">
                    <span className="text-2xl font-bold text-green-400">₹{job.payment}</span>
                    <button
                      onClick={() => acceptBooking(job.id)}
                      className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors font-medium group-hover:shadow-lg group-hover:shadow-purple-600/30"
                    >
                      Accept Job
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Today's Jobs */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
            <Target className="w-7 h-7 text-blue-400" />
            Today's Schedule
          </h2>
          <div className="space-y-4">
            {todayJobs.map((job) => (
              <div
                key={job.id}
                className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-6 border border-gray-700 hover:border-blue-600/50 transition-all hover:shadow-xl"
              >
                <div className="flex flex-col lg:flex-row gap-6">
                  {/* Job Info */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-4">
                        <img
                          src={job.customerImage}
                          alt={job.customer}
                          className="w-16 h-16 rounded-xl object-cover border-2 border-gray-700"
                        />
                        <div>
                          <h3 className="text-xl font-semibold text-white mb-1">{job.service}</h3>
                          <p className="text-gray-400">{job.customer}</p>
                          <p className="text-sm text-gray-300 mt-1 max-w-2xl">{job.request}</p>
                          <div className="flex items-center gap-2 mt-3">
                            <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                              ['accepted', 'confirmed', 'assigned', 'on-the-way'].includes(job.status)
                                ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                                : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                            }`}>
                              {['accepted', 'confirmed', 'assigned', 'on-the-way'].includes(job.status) ? 'Upcoming' : 'In Progress'}
                            </span>
                            {job.priority === 'high' && (
                              <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-red-500/20 text-red-400 border border-red-500/30">
                                High Priority
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Job Timer */}
                      {['accepted', 'confirmed', 'assigned', 'on-the-way'].includes(job.status) && (
                        <div className="bg-blue-600/20 border border-blue-500/30 rounded-xl px-4 py-3 text-center">
                          <div className="flex items-center gap-2 text-blue-400 mb-1">
                            <Timer className="w-4 h-4" />
                            <span className="text-xs font-medium">Starts in</span>
                          </div>
                          <div className="text-2xl font-bold text-white">{getTimeUntilJob(job.startTime)}</div>
                        </div>
                      )}
                    </div>
                    
                    <div className="grid sm:grid-cols-2 gap-4 mb-4">
                      <div className="flex items-start gap-3 sm:col-span-2">
                        <FileText className="w-5 h-5 text-gray-400 mt-0.5" />
                        <div>
                          <div className="text-xs text-gray-500">Customer Request</div>
                          <div className="font-medium text-white text-sm">{job.request}</div>
                        </div>
                      </div>

                      {job.attachments.length > 0 && (
                        <div className="sm:col-span-2">
                          <div className="text-xs text-gray-500 mb-2">Uploaded Images</div>
                          <div className="flex flex-wrap gap-3">
                            {job.attachments.slice(0, 4).map((attachment, index) => (
                              <a
                                key={`${job.id}-attachment-${index}`}
                                href={attachment.data_url}
                                target="_blank"
                                rel="noreferrer"
                                className="block"
                              >
                                <img
                                  src={attachment.data_url}
                                  alt={attachment.name}
                                  className="h-20 w-20 rounded-xl object-cover border border-gray-700"
                                />
                              </a>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="flex items-start gap-3">
                        <Clock className="w-5 h-5 text-gray-400 mt-0.5" />
                        <div>
                          <div className="text-xs text-gray-500">Time Slot</div>
                          <div className="font-medium text-white">{job.time}</div>
                        </div>
                      </div>
                      
                      <div className="flex items-start gap-3">
                        <Navigation className="w-5 h-5 text-gray-400 mt-0.5" />
                        <div>
                          <div className="text-xs text-gray-500">Distance</div>
                          <div className="font-medium text-white">{job.distance}</div>
                        </div>
                      </div>
                      
                      <div className="flex items-start gap-3">
                        <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                        <div>
                          <div className="text-xs text-gray-500">Location</div>
                          <div className="font-medium text-white text-sm">{job.address}</div>
                        </div>
                      </div>
                      
                      <div className="flex items-start gap-3">
                        <DollarSign className="w-5 h-5 text-gray-400 mt-0.5" />
                        <div>
                          <div className="text-xs text-gray-500">Payment</div>
                          <div className="text-2xl font-bold text-green-400">₹{job.payment}</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-3 mb-4">
                    <div className="rounded-xl bg-gray-900/50 border border-gray-700/60 p-3">
                      <div className="text-xs text-gray-500 mb-1">Service Charge</div>
                      <div className="text-white font-semibold">₹{job.payment.toFixed(2)}</div>
                    </div>
                    <div className="rounded-xl bg-gray-900/50 border border-gray-700/60 p-3">
                      <div className="text-xs text-gray-500 mb-1">Platform Fee</div>
                      <div className="text-white font-semibold">₹{job.platformFee.toFixed(2)}</div>
                    </div>
                    <div className="rounded-xl bg-gray-900/50 border border-gray-700/60 p-3">
                      <div className="text-xs text-gray-500 mb-1">GST</div>
                      <div className="text-white font-semibold">₹{job.tax.toFixed(2)}</div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-700">
                  {job.status !== 'pending' && job.status !== 'cancelled' && job.status !== 'completed' && (
                    <select
                      value={job.status}
                      onChange={(e) => updateBookingStatus(job.id, e.target.value as WorkerBookingStatus)}
                      className="px-4 py-3 rounded-xl bg-gray-800 border border-gray-600 text-white"
                    >
                      {statusOptions.map((statusOption) => (
                        <option key={statusOption} value={statusOption}>
                          {statusOption}
                        </option>
                      ))}
                    </select>
                  )}

                  {job.status === 'pending' && (
                    <button
                      onClick={() => acceptBooking(job.id)}
                      className="flex-1 sm:flex-initial bg-gradient-to-r from-green-600 to-green-700 text-white px-6 py-3 rounded-xl hover:shadow-lg hover:shadow-green-600/30 transition-all font-medium flex items-center justify-center gap-2"
                    >
                      <CheckCircle2 className="w-5 h-5" />
                      Accept Booking
                    </button>
                  )}
                  {['accepted', 'confirmed', 'assigned'].includes(job.status) && (
                    <>
                      <button
                        onClick={() => updateBookingStatus(job.id, 'on-the-way')}
                        className="flex-1 sm:flex-initial bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-xl hover:shadow-lg hover:shadow-blue-600/30 transition-all font-medium flex items-center justify-center gap-2"
                      >
                        <CheckCircle2 className="w-5 h-5" />
                        Mark On the Way
                      </button>
                      <button
                        onClick={() => openGoogleMaps(job.latitude, job.longitude)}
                        className="flex-1 sm:flex-initial bg-green-600 text-white px-6 py-3 rounded-xl hover:bg-green-700 transition-all font-medium flex items-center justify-center gap-2"
                      >
                        <Navigation className="w-5 h-5" />
                        Navigate
                      </button>
                    </>
                  )}

                  {job.status === 'on-the-way' && (
                    <>
                      <button
                        onClick={() => updateBookingStatus(job.id, 'in-progress')}
                        className="flex-1 sm:flex-initial bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-xl hover:shadow-lg hover:shadow-blue-600/30 transition-all font-medium flex items-center justify-center gap-2"
                      >
                        <CheckCircle2 className="w-5 h-5" />
                        Start Job
                      </button>
                      <button
                        onClick={() => openGoogleMaps(job.latitude, job.longitude)}
                        className="flex-1 sm:flex-initial bg-green-600 text-white px-6 py-3 rounded-xl hover:bg-green-700 transition-all font-medium flex items-center justify-center gap-2"
                      >
                        <Navigation className="w-5 h-5" />
                        Navigate
                      </button>
                    </>
                  )}
                  
                  {job.status === 'in-progress' && (
                    <>
                      <button
                        onClick={() => updateBookingStatus(job.id, 'completed')}
                        className="flex-1 sm:flex-initial bg-green-600 text-white px-6 py-3 rounded-xl hover:bg-green-700 transition-all font-medium flex items-center justify-center gap-2"
                      >
                        <CheckCircle2 className="w-5 h-5" />
                        Complete Job
                      </button>
                      <button className="flex-1 sm:flex-initial bg-gray-700 text-white px-6 py-3 rounded-xl hover:bg-gray-600 transition-all font-medium flex items-center justify-center gap-2">
                        <Settings className="w-5 h-5" />
                        Add Notes
                      </button>
                    </>
                  )}
                  
                  <button
                    onClick={() => window.open(`tel:${job.phone}`, '_self')}
                    className="px-6 py-3 border-2 border-blue-600 text-blue-400 rounded-xl hover:bg-blue-600/10 transition-all font-medium flex items-center gap-2"
                  >
                    <Phone className="w-5 h-5" />
                    Call
                  </button>

                  <button
                    onClick={() => openVideoCall(job.id)}
                    className="px-6 py-3 border-2 border-cyan-600 text-cyan-400 rounded-xl hover:bg-cyan-600/10 transition-all font-medium flex items-center gap-2"
                  >
                    <Video className="w-5 h-5" />
                    Video Call
                  </button>
                  
                  <button
                    onClick={() => {
                      setSelectedJob(job.id);
                      setChatOpen(true);
                    }}
                    className="px-6 py-3 border-2 border-purple-600 text-purple-400 rounded-xl hover:bg-purple-600/10 transition-all font-medium flex items-center gap-2"
                  >
                    <MessageSquare className="w-5 h-5" />
                    Chat
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recently Completed Jobs */}
        <div>
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
            <CheckCircle2 className="w-7 h-7 text-green-400" />
            Recently Completed
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {completedJobs.map((job) => (
              <div
                key={job.id}
                className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl p-6 border border-gray-700 hover:border-green-600/50 transition-all hover:shadow-xl"
              >
                <div className="flex items-start gap-3 mb-4">
                  <img
                    src={job.customerImage}
                    alt={job.customer}
                    className="w-12 h-12 rounded-lg object-cover border-2 border-gray-700"
                  />
                  <div className="flex-1">
                    <h3 className="font-semibold text-white text-lg mb-1">{job.service}</h3>
                    <p className="text-sm text-gray-400">{job.customer}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < job.rating
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'fill-gray-700 text-gray-700'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                
                <div className="flex items-center justify-between pt-4 border-t border-gray-700">
                  <div>
                    <div className="text-xs text-gray-500 mb-1">
                      {new Date(job.completedAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                      })} • {job.duration}
                    </div>
                    <div className="text-xl font-bold text-green-400">₹{job.payment}</div>
                  </div>
                  <button className="text-blue-400 hover:text-blue-300 transition-colors">
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Chat Modal */}
      {chatOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-t-3xl sm:rounded-3xl w-full sm:max-w-lg max-h-[90vh] flex flex-col border-t border-gray-700 sm:border animate-in slide-in-from-bottom sm:slide-in-from-bottom-0 sm:zoom-in-95 duration-300">
            {/* Chat Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-700">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                  <MessageSquare className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">Customer Chat</h3>
                  <p className="text-xs text-gray-400">
                    {todayJobs.find(j => j.id === selectedJob)?.customer}
                  </p>
                  <p className="text-xs text-gray-500 mt-1 max-w-sm">
                    Request: {todayJobs.find(j => j.id === selectedJob)?.request}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setChatOpen(false)}
                className="p-2 hover:bg-gray-700 rounded-xl transition-colors"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            {/* Quick Replies */}
            <div className="p-4 border-b border-gray-700">
              <p className="text-xs text-gray-400 mb-3">Quick Replies:</p>
              <div className="flex flex-wrap gap-2">
                {quickReplies.map((reply, index) => (
                  <button
                    key={index}
                    onClick={() => sendQuickReply(reply)}
                    className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 text-white text-sm rounded-full transition-colors"
                  >
                    {reply}
                  </button>
                ))}
              </div>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 p-6 overflow-y-auto">
              <div className="space-y-4">
                {messages.length === 0 && (
                  <div className="text-sm text-gray-500 text-center py-8">
                    Start the conversation with the customer.
                  </div>
                )}
                {messages.map((message) => {
                  const isWorkerMessage = message.sender_role === 'worker';
                  return (
                    <div key={message.id} className={`flex ${isWorkerMessage ? 'justify-end' : 'justify-start'}`}>
                      <div className={`${isWorkerMessage ? 'bg-blue-600 rounded-tr-sm' : 'bg-gray-700 rounded-tl-sm'} rounded-2xl px-4 py-3 max-w-[80%]`}>
                        <p className="text-white text-sm">{message.message}</p>
                        <p className={`text-xs mt-1 ${isWorkerMessage ? 'text-blue-200' : 'text-gray-400'}`}>
                          {new Date(message.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Chat Input */}
            <div className="p-4 border-t border-gray-700">
              <div className="flex items-center gap-2">
                <button className="p-3 hover:bg-gray-700 rounded-xl transition-colors">
                  <Image className="w-5 h-5 text-gray-400" />
                </button>
                <input
                  type="text"
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 px-4 py-3 bg-gray-700 border border-gray-600 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-gray-500"
                />
                <button className="p-3 hover:bg-gray-700 rounded-xl transition-colors">
                  <Mic className="w-5 h-5 text-gray-400" />
                </button>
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

      {/* Earnings Breakdown Modal */}
      {showEarningsModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-3xl w-full max-w-md border border-gray-700 animate-in zoom-in-95 duration-300">
            <div className="flex items-center justify-between p-6 border-b border-gray-700">
              <h3 className="text-2xl font-bold text-white">Earnings Breakdown</h3>
              <button
                onClick={() => setShowEarningsModal(false)}
                className="p-2 hover:bg-gray-700 rounded-xl transition-colors"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="p-6">
              {/* Period Selector */}
              <div className="grid grid-cols-3 gap-3 mb-6 p-1 bg-gray-700 rounded-xl">
                {(['daily', 'weekly', 'monthly'] as const).map((period) => (
                  <button
                    key={period}
                    onClick={() => setEarningsView(period)}
                    className={`py-2.5 rounded-lg font-medium transition-all ${
                      earningsView === period
                        ? 'bg-blue-600 text-white shadow-lg'
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    {period.charAt(0).toUpperCase() + period.slice(1)}
                  </button>
                ))}
              </div>

              {/* Earnings Details */}
              <div className="space-y-4">
                <div className="bg-gray-700/50 rounded-xl p-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-400">Total Earnings</span>
                    <span className="text-3xl font-bold text-green-400">
                      ₹{earningsData[earningsView].amount.toLocaleString()}
                    </span>
                  </div>
                  <div className="text-sm text-gray-500">
                    From {earningsData[earningsView].jobs} completed jobs
                  </div>
                </div>

                <div className="bg-gray-700/50 rounded-xl p-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Platform Commission (10%)</span>
                    <span className="text-xl font-bold text-red-400">
                      -₹{earningsData[earningsView].commission.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-4">
                  <div className="flex justify-between items-center">
                    <span className="text-blue-100">Net Earnings</span>
                    <span className="text-3xl font-bold text-white">
                      ₹{(earningsData[earningsView].amount - earningsData[earningsView].commission).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
