import { ChangeEvent, useEffect, useState } from 'react';
import { ArrowLeft, User, Mail, Phone, MapPin, Calendar, Shield, Edit2, Save, Bell, Lock, Camera } from 'lucide-react';

interface UserProfileProps {
  onBack: () => void;
  userId?: number;
  onProfileUpdated?: (user: {
    id?: number;
    name?: string;
    email?: string;
    role?: string;
    phone?: string;
    address?: string;
    avatar_url?: string;
    notification_prefs?: { email?: boolean; sms?: boolean; whatsapp?: boolean };
  }) => void;
}

type UserProfileState = {
  id?: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  avatar_url: string;
  role?: string;
  notification_prefs: { email: boolean; sms: boolean; whatsapp: boolean };
};

const defaultProfile: UserProfileState = {
  name: '',
  email: '',
  phone: '',
  address: '',
  avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  role: 'user',
  notification_prefs: {
    email: true,
    sms: true,
    whatsapp: true,
  },
};

export function UserProfile({ onBack, userId, onProfileUpdated }: UserProfileProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [profile, setProfile] = useState<UserProfileState>(defaultProfile);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    const loadProfile = async () => {
      try {
        const response = await fetch(`http://localhost:5000/users/${userId}`);
        const data = await response.json();
        setProfile({
          id: data.id,
          name: data.name || '',
          email: data.email || '',
          phone: data.phone || '',
          address: data.address || '',
          avatar_url: data.avatar_url || defaultProfile.avatar_url,
          role: data.role || 'user',
          notification_prefs: {
            email: data.notification_prefs?.email ?? true,
            sms: data.notification_prefs?.sms ?? true,
            whatsapp: data.notification_prefs?.whatsapp ?? true,
          },
        });
      } catch (error) {
        setMessage('Unable to load profile right now.');
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [userId]);

  const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setProfile((prev) => ({ ...prev, avatar_url: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  const saveProfile = async () => {
    if (!userId) return;

    try {
      setIsSaving(true);
      setMessage(null);
      const response = await fetch(`http://localhost:5000/users/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || 'Failed to save profile');
      }

      setProfile({
        id: data.id,
        name: data.name || '',
        email: data.email || '',
        phone: data.phone || '',
        address: data.address || '',
        avatar_url: data.avatar_url || defaultProfile.avatar_url,
        role: data.role || 'user',
        notification_prefs: {
          email: data.notification_prefs?.email ?? true,
          sms: data.notification_prefs?.sms ?? true,
          whatsapp: data.notification_prefs?.whatsapp ?? true,
        },
      });
      onProfileUpdated?.(data);
      setIsEditing(false);
      setMessage('Profile updated successfully.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Failed to save profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleEditToggle = () => {
    if (isEditing) {
      saveProfile();
    } else {
      setMessage(null);
      setIsEditing(true);
    }
  };

  const stats = [
    { label: 'Profile Status', value: profile.email ? 'Active' : 'Pending', icon: Shield },
    { label: 'Phone Saved', value: profile.phone ? 'Yes' : 'No', icon: Phone },
    { label: 'Address Saved', value: profile.address ? 'Yes' : 'No', icon: MapPin },
  ];

  if (loading) {
    return <section className="py-12 min-h-screen bg-gray-50 dark:bg-gray-900 text-center text-gray-500">Loading profile...</section>;
  }

  return (
    <section className="py-12 bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 min-h-screen transition-colors">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 mb-8 transition-colors group"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span className="font-medium">Back to Dashboard</span>
        </button>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 p-8 sticky top-24 transition-colors">
              <div className="text-center mb-6">
                <div className="relative w-28 h-28 mx-auto mb-4">
                  <img
                    src={profile.avatar_url}
                    alt={profile.name}
                    className="w-28 h-28 rounded-3xl object-cover shadow-lg shadow-blue-600/30"
                  />
                  <label
                    htmlFor="photo-upload"
                    className="absolute bottom-0 right-0 w-10 h-10 bg-blue-600 hover:bg-blue-700 rounded-full flex items-center justify-center cursor-pointer shadow-lg transition-colors group"
                  >
                    <Camera className="w-5 h-5 text-white group-hover:scale-110 transition-transform" />
                    <input
                      id="photo-upload"
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      className="hidden"
                    />
                  </label>
                </div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{profile.name || 'Your Name'}</h2>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Customer Account</p>
              </div>

              <div className="space-y-3 mb-6">
                {stats.map((stat, index) => (
                  <div key={index} className="bg-gray-50 dark:bg-gray-700/50 rounded-2xl p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">{stat.label}</span>
                      <stat.icon className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{stat.value}</div>
                  </div>
                ))}
              </div>

              <div className="pt-6 border-t border-gray-100 dark:border-gray-700">
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mb-2">
                  <Calendar className="w-4 h-4" />
                  <span>Account type</span>
                </div>
                <p className="font-semibold text-gray-900 dark:text-white">FixIT Customer</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 p-8 transition-colors">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Personal Information</h3>
                <button
                  onClick={handleEditToggle}
                  disabled={isSaving}
                  className="flex items-center gap-2 px-4 py-2.5 bg-blue-50 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 rounded-xl hover:bg-blue-100 dark:hover:bg-blue-900 transition-colors font-medium disabled:opacity-60"
                >
                  {isEditing ? (
                    <>
                      <Save className="w-4 h-4" />
                      {isSaving ? 'Saving...' : 'Save Changes'}
                    </>
                  ) : (
                    <>
                      <Edit2 className="w-4 h-4" />
                      Edit Profile
                    </>
                  )}
                </button>
              </div>

              {message && (
                <div className="mb-6 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700 dark:border-blue-800 dark:bg-blue-900/20 dark:text-blue-300">
                  {message}
                </div>
              )}

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4" />
                      Full Name
                    </div>
                  </label>
                  <input
                    type="text"
                    value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                    disabled={!isEditing}
                    className="w-full px-5 py-3.5 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 dark:disabled:bg-gray-800 disabled:text-gray-600 dark:disabled:text-gray-400 transition-all"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4" />
                        Email Address
                      </div>
                    </label>
                    <input
                      type="email"
                      value={profile.email}
                      onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                      disabled={!isEditing}
                      className="w-full px-5 py-3.5 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 dark:disabled:bg-gray-800 disabled:text-gray-600 dark:disabled:text-gray-400 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4" />
                        Phone Number
                      </div>
                    </label>
                    <input
                      type="tel"
                      value={profile.phone}
                      onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                      disabled={!isEditing}
                      className="w-full px-5 py-3.5 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 dark:disabled:bg-gray-800 disabled:text-gray-600 dark:disabled:text-gray-400 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      Address
                    </div>
                  </label>
                  <textarea
                    value={profile.address}
                    onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                    disabled={!isEditing}
                    rows={3}
                    className="w-full px-5 py-3.5 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 dark:disabled:bg-gray-800 disabled:text-gray-600 dark:disabled:text-gray-400 resize-none transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 p-8 transition-colors">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                <Bell className="w-5 h-5" />
                Notification Preferences
              </h3>

              <div className="space-y-4">
                {[
                  { key: 'email', label: 'Email Notifications', desc: 'Receive booking updates via email' },
                  { key: 'sms', label: 'SMS Notifications', desc: 'Get text messages for important updates' },
                  { key: 'whatsapp', label: 'WhatsApp Notifications', desc: 'Real-time updates on WhatsApp' },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-2xl">
                    <div>
                      <div className="font-semibold text-gray-900 dark:text-white">{item.label}</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">{item.desc}</div>
                    </div>
                    <button
                      onClick={() =>
                        setProfile({
                          ...profile,
                          notification_prefs: {
                            ...profile.notification_prefs,
                            [item.key]: !profile.notification_prefs[item.key as keyof typeof profile.notification_prefs],
                          },
                        })
                      }
                      className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${
                        profile.notification_prefs[item.key as keyof typeof profile.notification_prefs]
                          ? 'bg-blue-600'
                          : 'bg-gray-300 dark:bg-gray-600'
                      }`}
                    >
                      <span
                        className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                          profile.notification_prefs[item.key as keyof typeof profile.notification_prefs]
                            ? 'translate-x-6'
                            : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 p-8 transition-colors">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                <Lock className="w-5 h-5" />
                Security
              </h3>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Your profile changes now save directly to the FixIT database. Password update flow can be added next if you want.
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
