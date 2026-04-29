import { ChangeEvent, useEffect, useState } from 'react';
import { ArrowLeft, User, Mail, Phone, MapPin, Briefcase, Star, Award, TrendingUp, Edit2, Save, Shield, Calendar, Camera } from 'lucide-react';

interface WorkerProfileProps {
  onBack: () => void;
  workerId?: number;
  onProfileUpdated?: (user: {
    id?: number;
    name?: string;
    email?: string;
    role?: string;
    phone?: string;
    address?: string;
    profession?: string;
    avatar_url?: string;
    experience?: string;
    hourly_rate?: string;
    location?: string;
    specializations?: string[];
    certifications?: string[];
  }) => void;
}

type WorkerProfileState = {
  id?: number;
  name: string;
  email: string;
  phone: string;
  profession: string;
  experience: string;
  location: string;
  address: string;
  specializations: string[];
  certifications: string[];
  hourly_rate: string;
  avatar_url: string;
  role?: string;
};

const defaultProfile: WorkerProfileState = {
  name: '',
  email: '',
  phone: '',
  profession: '',
  experience: '',
  location: '',
  address: '',
  specializations: [],
  certifications: [],
  hourly_rate: '₹500',
  avatar_url: 'https://i.postimg.cc/hv3bMhtd/Workers-image.jpg',
  role: 'worker',
};

export function WorkerProfile({ onBack, workerId, onProfileUpdated }: WorkerProfileProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [specializationInput, setSpecializationInput] = useState('');
  const [certificationInput, setCertificationInput] = useState('');
  const [profile, setProfile] = useState<WorkerProfileState>(defaultProfile);

  useEffect(() => {
    if (!workerId) {
      setLoading(false);
      return;
    }

    const loadProfile = async () => {
      try {
        const response = await fetch(`http://localhost:5000/users/${workerId}`);
        const data = await response.json();
        setProfile({
          id: data.id,
          name: data.name || '',
          email: data.email || '',
          phone: data.phone || '',
          profession: data.profession || '',
          experience: data.experience || '',
          location: data.location || data.address || '',
          address: data.address || '',
          specializations: Array.isArray(data.specializations) ? data.specializations : [],
          certifications: Array.isArray(data.certifications) ? data.certifications : [],
          hourly_rate: data.hourly_rate || '₹500',
          avatar_url: data.avatar_url || defaultProfile.avatar_url,
          role: data.role || 'worker',
        });
      } catch (error) {
        setMessage('Unable to load professional profile right now.');
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [workerId]);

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
    if (!workerId) return;

    try {
      setIsSaving(true);
      setMessage(null);
      const response = await fetch(`http://localhost:5000/users/${workerId}`, {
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
        profession: data.profession || '',
        experience: data.experience || '',
        location: data.location || data.address || '',
        address: data.address || '',
        specializations: Array.isArray(data.specializations) ? data.specializations : [],
        certifications: Array.isArray(data.certifications) ? data.certifications : [],
        hourly_rate: data.hourly_rate || '₹500',
        avatar_url: data.avatar_url || defaultProfile.avatar_url,
        role: data.role || 'worker',
      });
      onProfileUpdated?.(data);
      setIsEditing(false);
      setMessage('Professional profile updated successfully.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Failed to save profile');
    } finally {
      setIsSaving(false);
    }
  };

  const addTag = (type: 'specializations' | 'certifications', value: string, clear: () => void) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    setProfile((prev) => ({
      ...prev,
      [type]: Array.from(new Set([...(prev[type] || []), trimmed])),
    }));
    clear();
  };

  const removeTag = (type: 'specializations' | 'certifications', index: number) => {
    setProfile((prev) => ({
      ...prev,
      [type]: prev[type].filter((_, currentIndex) => currentIndex !== index),
    }));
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
    { label: 'Profile Status', value: profile.profession ? 'Verified' : 'Pending', icon: Shield, color: 'blue' },
    { label: 'Specializations', value: profile.specializations.length || 0, icon: Briefcase, color: 'yellow' },
    { label: 'Certifications', value: profile.certifications.length || 0, icon: Award, color: 'green' },
    { label: 'Rate Card', value: profile.hourly_rate || '₹0', icon: TrendingUp, color: 'purple' },
  ];

  const colorClasses = {
    blue: 'bg-blue-50 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400',
    yellow: 'bg-yellow-50 dark:bg-yellow-900/50 text-yellow-600 dark:text-yellow-400',
    green: 'bg-green-50 dark:bg-green-900/50 text-green-600 dark:text-green-400',
    purple: 'bg-purple-50 dark:bg-purple-900/50 text-purple-600 dark:text-purple-400',
  };

  if (loading) {
    return <section className="py-12 min-h-screen bg-gray-50 dark:bg-gray-900 text-center text-gray-500">Loading professional profile...</section>;
  }

  return (
    <section className="py-12 bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 min-h-screen transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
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
                <div className="relative w-32 h-32 mx-auto mb-4">
                  <img
                    src={profile.avatar_url}
                    alt={profile.name}
                    className="w-32 h-32 rounded-3xl object-cover shadow-lg shadow-blue-600/30"
                  />
                  <label
                    htmlFor="worker-photo-upload"
                    className="absolute bottom-0 right-0 w-10 h-10 bg-blue-600 hover:bg-blue-700 rounded-full flex items-center justify-center cursor-pointer shadow-lg transition-colors group"
                  >
                    <Camera className="w-5 h-5 text-white group-hover:scale-110 transition-transform" />
                    <input
                      id="worker-photo-upload"
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      className="hidden"
                    />
                  </label>
                </div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{profile.name || 'Professional Name'}</h2>
                <p className="text-blue-600 dark:text-blue-400 font-semibold mb-3">{profile.profession || 'Professional'}</p>

                <div className="inline-flex items-center gap-2 bg-green-50 text-green-700 px-4 py-2 rounded-full text-sm font-medium mt-2">
                  <Shield className="w-4 h-4" />
                  Verified Professional
                </div>
              </div>

              <div className="space-y-3 pt-6 border-t border-gray-100 dark:border-gray-700">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Experience</span>
                  <span className="font-semibold text-gray-900 dark:text-white">{profile.experience || 'Not set'}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Hourly Rate</span>
                  <span className="font-semibold text-gray-900 dark:text-white">{profile.hourly_rate || 'Not set'}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Service Area</span>
                  <span className="font-semibold text-gray-900 dark:text-white text-right">{profile.location || 'Not set'}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {stats.map((stat, index) => (
                <div key={index} className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
                  <div className={`w-12 h-12 ${colorClasses[stat.color as keyof typeof colorClasses]} rounded-xl flex items-center justify-center mb-3`}>
                    <stat.icon className="w-6 h-6" />
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">{stat.label}</div>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</div>
                </div>
              ))}
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 p-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Professional Information</h3>
                <button
                  onClick={handleEditToggle}
                  disabled={isSaving}
                  className="flex items-center gap-2 px-4 py-2.5 bg-blue-50 text-blue-600 dark:bg-blue-900 dark:text-blue-400 rounded-xl hover:bg-blue-100 dark:hover:bg-blue-800 transition-colors font-medium disabled:opacity-60"
                >
                  {isEditing ? (
                    <>
                      <Save className="w-4 h-4" />
                      {isSaving ? 'Saving...' : 'Save'}
                    </>
                  ) : (
                    <>
                      <Edit2 className="w-4 h-4" />
                      Edit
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
                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-400 mb-2">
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
                      className="w-full px-5 py-3.5 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-600 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-400 mb-2">
                      <div className="flex items-center gap-2">
                        <Briefcase className="w-4 h-4" />
                        Profession
                      </div>
                    </label>
                    <input
                      type="text"
                      value={profile.profession}
                      onChange={(e) => setProfile({ ...profile, profession: e.target.value })}
                      disabled={!isEditing}
                      className="w-full px-5 py-3.5 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-600 transition-all"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-400 mb-2">
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4" />
                        Email
                      </div>
                    </label>
                    <input
                      type="email"
                      value={profile.email}
                      onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                      disabled={!isEditing}
                      className="w-full px-5 py-3.5 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-600 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-400 mb-2">
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4" />
                        Phone
                      </div>
                    </label>
                    <input
                      type="tel"
                      value={profile.phone}
                      onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                      disabled={!isEditing}
                      className="w-full px-5 py-3.5 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-600 transition-all"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-400 mb-2">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        Experience
                      </div>
                    </label>
                    <input
                      type="text"
                      value={profile.experience}
                      onChange={(e) => setProfile({ ...profile, experience: e.target.value })}
                      disabled={!isEditing}
                      className="w-full px-5 py-3.5 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-600 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-400 mb-2">
                      <div className="flex items-center gap-2">
                        <Star className="w-4 h-4" />
                        Hourly Rate
                      </div>
                    </label>
                    <input
                      type="text"
                      value={profile.hourly_rate}
                      onChange={(e) => setProfile({ ...profile, hourly_rate: e.target.value })}
                      disabled={!isEditing}
                      className="w-full px-5 py-3.5 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-600 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-400 mb-2">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      Service Location
                    </div>
                  </label>
                  <input
                    type="text"
                    value={profile.location}
                    onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                    disabled={!isEditing}
                    className="w-full px-5 py-3.5 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-600 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-400 mb-2">Address</label>
                  <textarea
                    value={profile.address}
                    onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                    disabled={!isEditing}
                    rows={3}
                    className="w-full px-5 py-3.5 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-600 resize-none transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 p-8">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Specializations</h3>
                <div className="flex gap-2 mb-4">
                  <input
                    type="text"
                    value={specializationInput}
                    onChange={(e) => setSpecializationInput(e.target.value)}
                    disabled={!isEditing}
                    placeholder="Add specialization"
                    className="flex-1 px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-600"
                  />
                  <button
                    onClick={() => addTag('specializations', specializationInput, () => setSpecializationInput(''))}
                    disabled={!isEditing}
                    className="px-4 py-3 bg-blue-600 text-white rounded-xl disabled:opacity-50"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {profile.specializations.map((skill, index) => (
                    <button
                      key={index}
                      onClick={() => isEditing && removeTag('specializations', index)}
                      className="px-4 py-2 bg-blue-50 text-blue-700 rounded-xl text-sm font-medium border border-blue-100"
                    >
                      {skill}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 p-8">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Certifications</h3>
                <div className="flex gap-2 mb-4">
                  <input
                    type="text"
                    value={certificationInput}
                    onChange={(e) => setCertificationInput(e.target.value)}
                    disabled={!isEditing}
                    placeholder="Add certification"
                    className="flex-1 px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-600"
                  />
                  <button
                    onClick={() => addTag('certifications', certificationInput, () => setCertificationInput(''))}
                    disabled={!isEditing}
                    className="px-4 py-3 bg-blue-600 text-white rounded-xl disabled:opacity-50"
                  >
                    Add
                  </button>
                </div>
                <div className="space-y-2">
                  {profile.certifications.map((cert, index) => (
                    <button
                      key={index}
                      onClick={() => isEditing && removeTag('certifications', index)}
                      className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-400"
                    >
                      <Award className="w-5 h-5 text-green-600" />
                      <span>{cert}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
