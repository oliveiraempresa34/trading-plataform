'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import toast from 'react-hot-toast';
import DashboardHeader from '@/components/DashboardHeader';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuthStore } from '@/stores/auth-store';
import {
  UserCircleIcon,
  KeyIcon,
  EnvelopeIcon,
  PaintBrushIcon,
  ShieldCheckIcon,
  TrashIcon,
  Cog6ToothIcon,
} from '@heroicons/react/24/outline';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export default function SettingsPage() {
  const router = useRouter();
  const { setLanguage: setGlobalLanguage } = useLanguage();
  const [mounted, setMounted] = useState(false);
  const { token, isAuthenticated, isLoading: authLoading } = useAuthStore();
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);

  // Wait for client-side mounting before using theme
  useEffect(() => {
    setMounted(true);
  }, []);

  // Profile data
  const [profile, setProfile] = useState({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
  });

  // Settings data
  const [settings, setSettings] = useState({
    theme: 'dark',
    language: 'en-US',
    timezone: 'UTC',
    defaultTimeframe: '1h',
    defaultChartType: 'candle_solid',
    emailNotifications: true,
    priceAlerts: true,
  });

  // Password change
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // Email change
  const [emailData, setEmailData] = useState({
    newEmail: '',
    password: '',
  });

  // 2FA
  const [twoFactorQR, setTwoFactorQR] = useState('');
  const [twoFactorSecret, setTwoFactorSecret] = useState('');
  const [twoFactorToken, setTwoFactorToken] = useState('');

  useEffect(() => {
    // Wait for auth to be initialized and check authentication
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
      return;
    }

    if (isAuthenticated && token) {
      loadProfile();
      loadSettings();
      check2FAStatus();
    }
  }, [authLoading, isAuthenticated, token]);

  const loadProfile = async () => {
    if (!token) return;
    try {
      const response = await axios.get(`${API_URL}/user-settings/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProfile(response.data);
    } catch (error: any) {
      toast.error('Failed to load profile');
      console.error('Load profile error:', error);
    }
  };

  const loadSettings = async () => {
    if (!token) return;
    try {
      const response = await axios.get(`${API_URL}/user-settings/settings`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSettings(response.data);

      // Apply theme immediately after loading
      if (response.data.theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }

      // Save theme to localStorage for persistence
      localStorage.setItem('theme', response.data.theme);
    } catch (error: any) {
      toast.error('Failed to load settings');
      console.error('Load settings error:', error);
    }
  };

  const check2FAStatus = async () => {
    if (!token) return;
    try {
      const response = await axios.get(`${API_URL}/two-factor/status`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTwoFactorEnabled(response.data.enabled);
    } catch (error: any) {
      console.error('Failed to check 2FA status', error);
    }
  };

  const updateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      toast.error('Not authenticated');
      return;
    }
    setLoading(true);
    try {
      await axios.put(`${API_URL}/user-settings/profile`, profile, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success('Profile updated successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const updateSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      toast.error('Not authenticated');
      return;
    }
    setLoading(true);
    try {
      // Filter out fields that shouldn't be sent to the API
      const { id, userId, createdAt, updatedAt, ...settingsToUpdate } = settings as any;

      await axios.put(`${API_URL}/user-settings/settings`, settingsToUpdate, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success('Settings updated successfully');

      // Apply theme change via manual DOM manipulation (SSR safe)
      if (settings.theme === 'dark') {
        document.documentElement.classList.add('dark');
        document.documentElement.setAttribute('data-theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        document.documentElement.setAttribute('data-theme', 'light');
      }
      localStorage.setItem('theme', settings.theme);

      // Update global language context
      setGlobalLanguage(settings.language as 'en' | 'pt');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update settings');
    } finally {
      setLoading(false);
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (passwordData.newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }

    if (!token) {
      toast.error('Not authenticated');
      return;
    }

    setLoading(true);
    try {
      await axios.post(
        `${API_URL}/user-settings/change-password`,
        {
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Password changed successfully');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const changeEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      toast.error('Not authenticated');
      return;
    }
    setLoading(true);
    try {
      await axios.post(
        `${API_URL}/user-settings/change-email`,
        emailData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Email changed successfully');
      setEmailData({ newEmail: '', password: '' });
      loadProfile();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to change email');
    } finally {
      setLoading(false);
    }
  };

  const generate2FASecret = async () => {
    if (!token) {
      toast.error('Not authenticated');
      return;
    }
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/two-factor/generate`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTwoFactorQR(response.data.qrCode);
      setTwoFactorSecret(response.data.secret);
      toast.success('Scan QR code with your authenticator app');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to generate 2FA');
    } finally {
      setLoading(false);
    }
  };

  const enable2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      toast.error('Not authenticated');
      return;
    }
    setLoading(true);
    try {
      await axios.post(
        `${API_URL}/two-factor/enable`,
        { secret: twoFactorSecret, token: twoFactorToken },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('2FA enabled successfully');
      setTwoFactorEnabled(true);
      setTwoFactorQR('');
      setTwoFactorSecret('');
      setTwoFactorToken('');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to enable 2FA');
    } finally {
      setLoading(false);
    }
  };

  const disable2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      toast.error('Not authenticated');
      return;
    }
    setLoading(true);
    try {
      await axios.post(
        `${API_URL}/two-factor/disable`,
        { token: twoFactorToken },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('2FA disabled successfully');
      setTwoFactorEnabled(false);
      setTwoFactorToken('');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to disable 2FA');
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'profile', name: 'Profile', icon: UserCircleIcon },
    { id: 'password', name: 'Password', icon: KeyIcon },
    { id: 'email', name: 'Email', icon: EnvelopeIcon },
    { id: 'appearance', name: 'Appearance', icon: PaintBrushIcon },
    { id: 'preferences', name: 'Preferences', icon: Cog6ToothIcon },
    { id: 'security', name: 'Security (2FA)', icon: ShieldCheckIcon },
  ];

  // Show loading screen while checking authentication
  if (authLoading || (!isAuthenticated && !authLoading)) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <DashboardHeader />

      <div className="container mx-auto px-4 py-8 pt-[180px]">
        <div className="mb-8">
          <h1 className="text-4xl font-black bg-gradient-to-r from-white via-cyan-200 to-purple-200 bg-clip-text text-transparent mb-2">Account Settings</h1>
          <p className="text-gray-400 font-medium">Manage your account preferences and security settings</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar with Glassmorphism */}
          <div className="lg:w-72">
            <nav className="sticky top-[180px] backdrop-blur-xl bg-gradient-to-br from-gray-800/60 to-gray-900/60 border border-cyan-500/20 rounded-2xl p-5 space-y-2 shadow-xl hover:border-cyan-400/30 transition-all duration-300">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`group relative w-full flex items-center gap-3 px-5 py-3.5 rounded-xl transition-all duration-300 ${
                      activeTab === tab.id
                        ? 'bg-gradient-to-r from-cyan-600 to-purple-600 text-white shadow-lg shadow-cyan-500/40 scale-105'
                        : 'text-gray-300 hover:bg-gray-700/50 hover:scale-102 hover:text-white'
                    }`}
                  >
                    {activeTab === tab.id && (
                      <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-purple-400 rounded-xl blur-md opacity-40 -z-10 animate-pulse-slow" />
                    )}
                    <Icon className={`w-5 h-5 transition-all duration-300 ${activeTab === tab.id ? 'text-white' : 'text-cyan-400 group-hover:text-cyan-300'}`} />
                    <span className="font-bold">{tab.name}</span>
                    {activeTab === tab.id && (
                      <div className="ml-auto w-2 h-2 bg-cyan-300 rounded-full animate-pulse" />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Content with Enhanced Design */}
          <div className="flex-1">
            <div className="backdrop-blur-xl bg-gradient-to-br from-gray-800/60 to-gray-900/60 border border-cyan-500/20 rounded-2xl p-8 shadow-2xl shadow-cyan-500/10 hover:border-cyan-400/30 transition-all duration-300">
              {/* Profile Tab */}
              {activeTab === 'profile' && (
                <div className="animate-fadeIn">
                  <div className="mb-8">
                    <h2 className="text-3xl font-black bg-gradient-to-r from-white to-cyan-200 bg-clip-text text-transparent mb-2">Profile Information</h2>
                    <p className="text-gray-400">Update your personal details</p>
                  </div>
                  <form onSubmit={updateProfile} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-bold text-gray-300 mb-2 flex items-center gap-2">
                          <UserCircleIcon className="w-4 h-4 text-cyan-400" />
                          First Name
                        </label>
                        <input
                          type="text"
                          value={profile.firstName || ''}
                          onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
                          className="w-full px-4 py-3 bg-gray-700/50 rounded-xl border border-cyan-500/30 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 text-white font-medium placeholder-gray-500 transition-all duration-300"
                          placeholder="Enter first name"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-300 mb-2 flex items-center gap-2">
                          <UserCircleIcon className="w-4 h-4 text-cyan-400" />
                          Last Name
                        </label>
                        <input
                          type="text"
                          value={profile.lastName || ''}
                          onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
                          className="w-full px-4 py-3 bg-gray-700/50 rounded-xl border border-cyan-500/30 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 text-white font-medium placeholder-gray-500 transition-all duration-300"
                          placeholder="Enter last name"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-300 mb-2 flex items-center gap-2">
                        <UserCircleIcon className="w-4 h-4 text-cyan-400" />
                        Username
                      </label>
                      <input
                        type="text"
                        value={profile.username}
                        onChange={(e) => setProfile({ ...profile, username: e.target.value })}
                        className="w-full px-4 py-3 bg-gray-700/50 rounded-xl border border-cyan-500/30 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 text-white font-medium placeholder-gray-500 transition-all duration-300"
                        placeholder="Enter username"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-300 mb-2 flex items-center gap-2">
                        <EnvelopeIcon className="w-4 h-4 text-gray-500" />
                        Current Email
                      </label>
                      <input
                        type="email"
                        value={profile.email}
                        disabled
                        className="w-full px-4 py-3 bg-gray-600/30 rounded-xl border border-gray-600/50 cursor-not-allowed text-gray-400 font-medium"
                      />
                      <p className="text-sm text-gray-500 mt-2 flex items-center gap-1">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        To change your email, use the Email tab
                      </p>
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="group relative px-8 py-3.5 bg-gradient-to-r from-cyan-600 to-purple-600 text-white rounded-xl hover:from-cyan-500 hover:to-purple-500 transition-all duration-300 font-black shadow-lg shadow-cyan-500/40 hover:shadow-cyan-500/60 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-purple-400 opacity-0 group-hover:opacity-20 rounded-xl transition-opacity" />
                      <span className="relative z-10">{loading ? 'Saving...' : 'Save Changes'}</span>
                    </button>
                  </form>
                </div>
              )}

              {/* Password Tab */}
              {activeTab === 'password' && (
                <div className="animate-fadeIn">
                  <div className="mb-8">
                    <h2 className="text-3xl font-black bg-gradient-to-r from-white to-cyan-200 bg-clip-text text-transparent mb-2">Change Password</h2>
                    <p className="text-gray-400">Keep your account secure with a strong password</p>
                  </div>
                  <form onSubmit={changePassword} className="space-y-6 max-w-2xl">
                    <div>
                      <label className="block text-sm font-bold text-gray-300 mb-2 flex items-center gap-2">
                        <KeyIcon className="w-4 h-4 text-cyan-400" />
                        Current Password
                      </label>
                      <input
                        type="password"
                        value={passwordData.currentPassword}
                        onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                        className="w-full px-4 py-3 bg-gray-700/50 rounded-xl border border-cyan-500/30 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 text-white font-medium placeholder-gray-500 transition-all duration-300"
                        placeholder="Enter current password"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-300 mb-2 flex items-center gap-2">
                        <KeyIcon className="w-4 h-4 text-purple-400" />
                        New Password
                      </label>
                      <input
                        type="password"
                        value={passwordData.newPassword}
                        onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                        className="w-full px-4 py-3 bg-gray-700/50 rounded-xl border border-purple-500/30 focus:border-purple-400/50 focus:outline-none focus:ring-2 focus:ring-purple-500/50 text-white font-medium placeholder-gray-500 transition-all duration-300"
                        placeholder="Enter new password (min 8 characters)"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-300 mb-2 flex items-center gap-2">
                        <KeyIcon className="w-4 h-4 text-purple-400" />
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        value={passwordData.confirmPassword}
                        onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                        className="w-full px-4 py-3 bg-gray-700/50 rounded-xl border border-purple-500/30 focus:border-purple-400/50 focus:outline-none focus:ring-2 focus:ring-purple-500/50 text-white font-medium placeholder-gray-500 transition-all duration-300"
                        placeholder="Confirm new password"
                        required
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="group relative px-8 py-3.5 bg-gradient-to-r from-cyan-600 to-purple-600 text-white rounded-xl hover:from-cyan-500 hover:to-purple-500 transition-all duration-300 font-black shadow-lg shadow-cyan-500/40 hover:shadow-cyan-500/60 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-purple-400 opacity-0 group-hover:opacity-20 rounded-xl transition-opacity" />
                      <span className="relative z-10">{loading ? 'Changing...' : 'Change Password'}</span>
                    </button>
                  </form>
                </div>
              )}

              {/* Email Tab */}
              {activeTab === 'email' && (
                <div className="animate-fadeIn">
                  <div className="mb-8">
                    <h2 className="text-3xl font-black bg-gradient-to-r from-white to-cyan-200 bg-clip-text text-transparent mb-2">Change Email</h2>
                    <p className="text-gray-400">Update your email address for account notifications</p>
                  </div>
                  <div className="mb-6 p-4 bg-cyan-500/10 border border-cyan-500/30 rounded-xl">
                    <p className="text-cyan-300 font-medium flex items-center gap-2">
                      <EnvelopeIcon className="w-5 h-5" />
                      Current email: <span className="font-black">{profile.email}</span>
                    </p>
                  </div>
                  <form onSubmit={changeEmail} className="space-y-6 max-w-2xl">
                    <div>
                      <label className="block text-sm font-bold text-gray-300 mb-2 flex items-center gap-2">
                        <EnvelopeIcon className="w-4 h-4 text-cyan-400" />
                        New Email
                      </label>
                      <input
                        type="email"
                        value={emailData.newEmail}
                        onChange={(e) => setEmailData({ ...emailData, newEmail: e.target.value })}
                        className="w-full px-4 py-3 bg-gray-700/50 rounded-xl border border-cyan-500/30 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 text-white font-medium placeholder-gray-500 transition-all duration-300"
                        placeholder="Enter new email address"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-300 mb-2 flex items-center gap-2">
                        <KeyIcon className="w-4 h-4 text-purple-400" />
                        Confirm Password
                      </label>
                      <input
                        type="password"
                        value={emailData.password}
                        onChange={(e) => setEmailData({ ...emailData, password: e.target.value })}
                        className="w-full px-4 py-3 bg-gray-700/50 rounded-xl border border-purple-500/30 focus:border-purple-400/50 focus:outline-none focus:ring-2 focus:ring-purple-500/50 text-white font-medium placeholder-gray-500 transition-all duration-300"
                        placeholder="Enter your password to confirm"
                        required
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="group relative px-8 py-3.5 bg-gradient-to-r from-cyan-600 to-purple-600 text-white rounded-xl hover:from-cyan-500 hover:to-purple-500 transition-all duration-300 font-black shadow-lg shadow-cyan-500/40 hover:shadow-cyan-500/60 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-purple-400 opacity-0 group-hover:opacity-20 rounded-xl transition-opacity" />
                      <span className="relative z-10">{loading ? 'Changing...' : 'Change Email'}</span>
                    </button>
                  </form>
                </div>
              )}

              {/* Appearance Tab */}
              {activeTab === 'appearance' && (
                <div className="animate-fadeIn">
                  <div className="mb-8">
                    <h2 className="text-3xl font-black bg-gradient-to-r from-white to-cyan-200 bg-clip-text text-transparent mb-2">Appearance Settings</h2>
                    <p className="text-gray-400">Customize how your platform looks and feels</p>
                  </div>
                  <form onSubmit={updateSettings} className="space-y-6 max-w-2xl">
                    <div>
                      <label className="block text-sm font-bold text-gray-300 mb-3 flex items-center gap-2">
                        <PaintBrushIcon className="w-4 h-4 text-cyan-400" />
                        Theme
                      </label>
                      <div className="grid grid-cols-2 gap-4">
                        <button
                          type="button"
                          onClick={() => setSettings({ ...settings, theme: 'dark' })}
                          className={`group relative p-6 rounded-xl border-2 transition-all duration-300 ${
                            settings.theme === 'dark'
                              ? 'border-cyan-500 bg-gradient-to-br from-gray-800 to-gray-900 shadow-lg shadow-cyan-500/40'
                              : 'border-gray-600 bg-gray-800/50 hover:border-gray-500'
                          }`}
                        >
                          <div className="text-center">
                            <div className="w-12 h-12 mx-auto mb-3 rounded-lg bg-gradient-to-br from-gray-900 to-black flex items-center justify-center">
                              <svg className="w-6 h-6 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                              </svg>
                            </div>
                            <span className="text-white font-bold">Dark</span>
                            {settings.theme === 'dark' && <div className="mt-2 w-2 h-2 mx-auto bg-cyan-400 rounded-full animate-pulse" />}
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => setSettings({ ...settings, theme: 'light' })}
                          className={`group relative p-6 rounded-xl border-2 transition-all duration-300 ${
                            settings.theme === 'light'
                              ? 'border-cyan-500 bg-gradient-to-br from-gray-100 to-gray-200 shadow-lg shadow-cyan-500/40'
                              : 'border-gray-600 bg-gray-800/50 hover:border-gray-500'
                          }`}
                        >
                          <div className="text-center">
                            <div className="w-12 h-12 mx-auto mb-3 rounded-lg bg-gradient-to-br from-yellow-100 to-yellow-200 flex items-center justify-center">
                              <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                              </svg>
                            </div>
                            <span className={`font-bold ${settings.theme === 'light' ? 'text-gray-900' : 'text-white'}`}>Light</span>
                            {settings.theme === 'light' && <div className="mt-2 w-2 h-2 mx-auto bg-cyan-400 rounded-full animate-pulse" />}
                          </div>
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-300 mb-2 flex items-center gap-2">
                        <svg className="w-4 h-4 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
                        </svg>
                        Language
                      </label>
                      <select
                        value={settings.language}
                        onChange={(e) => setSettings({ ...settings, language: e.target.value })}
                        className="w-full px-4 py-3 bg-gray-700/50 rounded-xl border border-purple-500/30 focus:border-purple-400/50 focus:outline-none focus:ring-2 focus:ring-purple-500/50 text-white font-medium transition-all duration-300"
                      >
                        <option value="en">🇺🇸 English</option>
                        <option value="pt">🇧🇷 Português</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-300 mb-2 flex items-center gap-2">
                        <svg className="w-4 h-4 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Timezone
                      </label>
                      <select
                        value={settings.timezone}
                        onChange={(e) => setSettings({ ...settings, timezone: e.target.value })}
                        className="w-full px-4 py-3 bg-gray-700/50 rounded-xl border border-cyan-500/30 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 text-white font-medium transition-all duration-300"
                      >
                        <option value="UTC">🌍 UTC (Coordinated Universal Time)</option>
                        <option value="America/New_York">🗽 New York (EST)</option>
                        <option value="America/Chicago">🏙️ Chicago (CST)</option>
                        <option value="America/Los_Angeles">🌴 Los Angeles (PST)</option>
                        <option value="America/Sao_Paulo">🇧🇷 São Paulo (BRT)</option>
                        <option value="Europe/London">🇬🇧 London (GMT)</option>
                        <option value="Asia/Tokyo">🇯🇵 Tokyo (JST)</option>
                        <option value="Asia/Shanghai">🇨🇳 Shanghai (CST)</option>
                      </select>
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="group relative px-8 py-3.5 bg-gradient-to-r from-cyan-600 to-purple-600 text-white rounded-xl hover:from-cyan-500 hover:to-purple-500 transition-all duration-300 font-black shadow-lg shadow-cyan-500/40 hover:shadow-cyan-500/60 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-purple-400 opacity-0 group-hover:opacity-20 rounded-xl transition-opacity" />
                      <span className="relative z-10">{loading ? 'Saving...' : 'Save Changes'}</span>
                    </button>
                  </form>
                </div>
              )}

              {/* Preferences Tab */}
              {activeTab === 'preferences' && (
                <div className="animate-fadeIn">
                  <div className="mb-8">
                    <h2 className="text-3xl font-black bg-gradient-to-r from-white to-cyan-200 bg-clip-text text-transparent mb-2">Chart Preferences</h2>
                    <p className="text-gray-400">Configure your default chart settings and notifications</p>
                  </div>
                  <form onSubmit={updateSettings} className="space-y-8 max-w-2xl">
                    <div className="space-y-6">
                      <div>
                        <label className="block text-sm font-bold text-gray-300 mb-2 flex items-center gap-2">
                          <svg className="w-4 h-4 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          Default Timeframe
                        </label>
                        <select
                          value={settings.defaultTimeframe}
                          onChange={(e) => setSettings({ ...settings, defaultTimeframe: e.target.value })}
                          className="w-full px-4 py-3 bg-gray-700/50 rounded-xl border border-cyan-500/30 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 text-white font-medium transition-all duration-300"
                        >
                          <option value="1m">1 minute</option>
                          <option value="5m">5 minutes</option>
                          <option value="15m">15 minutes</option>
                          <option value="1h">1 hour</option>
                          <option value="4h">4 hours</option>
                          <option value="1d">1 day</option>
                          <option value="1w">1 week</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-300 mb-2 flex items-center gap-2">
                          <svg className="w-4 h-4 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
                          </svg>
                          Default Chart Type
                        </label>
                        <select
                          value={settings.defaultChartType}
                          onChange={(e) => setSettings({ ...settings, defaultChartType: e.target.value })}
                          className="w-full px-4 py-3 bg-gray-700/50 rounded-xl border border-purple-500/30 focus:border-purple-400/50 focus:outline-none focus:ring-2 focus:ring-purple-500/50 text-white font-medium transition-all duration-300"
                        >
                          <option value="candle_solid">📊 Candle (Solid)</option>
                          <option value="candle_stroke">📈 Candle (Stroke)</option>
                          <option value="ohlc">📉 OHLC</option>
                          <option value="area">📊 Area</option>
                        </select>
                      </div>
                    </div>

                    <div className="pt-6 border-t border-gray-700/50">
                      <h3 className="text-xl font-black text-white mb-6 flex items-center gap-2">
                        <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                        </svg>
                        Notifications
                      </h3>
                      <div className="space-y-4">
                        <label className="group relative flex items-center justify-between p-4 bg-gray-700/30 hover:bg-gray-700/50 rounded-xl border border-gray-600/30 hover:border-cyan-500/30 cursor-pointer transition-all duration-300">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-400/30 flex items-center justify-center">
                              <EnvelopeIcon className="w-5 h-5 text-cyan-400" />
                            </div>
                            <div>
                              <span className="text-white font-bold block">Email Notifications</span>
                              <span className="text-gray-400 text-sm">Receive updates via email</span>
                            </div>
                          </div>
                          <input
                            type="checkbox"
                            checked={settings.emailNotifications}
                            onChange={(e) => setSettings({ ...settings, emailNotifications: e.target.checked })}
                            className="w-6 h-6 bg-gray-700 border-2 border-cyan-500/50 rounded-lg checked:bg-gradient-to-r checked:from-cyan-600 checked:to-purple-600 focus:ring-2 focus:ring-cyan-500/50 transition-all duration-300 cursor-pointer"
                          />
                        </label>
                        <label className="group relative flex items-center justify-between p-4 bg-gray-700/30 hover:bg-gray-700/50 rounded-xl border border-gray-600/30 hover:border-purple-500/30 cursor-pointer transition-all duration-300">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-400/30 flex items-center justify-center">
                              <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                            </div>
                            <div>
                              <span className="text-white font-bold block">Price Alerts</span>
                              <span className="text-gray-400 text-sm">Get notified when prices change</span>
                            </div>
                          </div>
                          <input
                            type="checkbox"
                            checked={settings.priceAlerts}
                            onChange={(e) => setSettings({ ...settings, priceAlerts: e.target.checked })}
                            className="w-6 h-6 bg-gray-700 border-2 border-purple-500/50 rounded-lg checked:bg-gradient-to-r checked:from-purple-600 checked:to-pink-600 focus:ring-2 focus:ring-purple-500/50 transition-all duration-300 cursor-pointer"
                          />
                        </label>
                      </div>
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="group relative px-8 py-3.5 bg-gradient-to-r from-cyan-600 to-purple-600 text-white rounded-xl hover:from-cyan-500 hover:to-purple-500 transition-all duration-300 font-black shadow-lg shadow-cyan-500/40 hover:shadow-cyan-500/60 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-purple-400 opacity-0 group-hover:opacity-20 rounded-xl transition-opacity" />
                      <span className="relative z-10">{loading ? 'Saving...' : 'Save Changes'}</span>
                    </button>
                  </form>
                </div>
              )}

              {/* Security (2FA) Tab */}
              {activeTab === 'security' && (
                <div className="animate-fadeIn">
                  <div className="mb-8">
                    <h2 className="text-3xl font-black bg-gradient-to-r from-white to-cyan-200 bg-clip-text text-transparent mb-2">Two-Factor Authentication</h2>
                    <p className="text-gray-400">Add an extra layer of security to protect your account</p>
                  </div>

                  {!twoFactorEnabled && !twoFactorQR && (
                    <div className="max-w-2xl">
                      <div className="backdrop-blur-xl bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-cyan-500/30 rounded-2xl p-8 mb-6">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-400/30 flex items-center justify-center flex-shrink-0">
                            <ShieldCheckIcon className="w-6 h-6 text-cyan-400" />
                          </div>
                          <div>
                            <h3 className="text-lg font-black text-white mb-2">Why Enable 2FA?</h3>
                            <p className="text-gray-300 leading-relaxed">
                              Two-factor authentication adds an extra layer of security to your account by requiring both your password and a verification code from your phone to sign in.
                            </p>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={generate2FASecret}
                        disabled={loading}
                        className="group relative px-8 py-3.5 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-xl hover:from-cyan-500 hover:to-blue-500 transition-all duration-300 font-black shadow-lg shadow-cyan-500/40 hover:shadow-cyan-500/60 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-blue-400 opacity-0 group-hover:opacity-20 rounded-xl transition-opacity" />
                        <span className="relative z-10 flex items-center gap-2">
                          <ShieldCheckIcon className="w-5 h-5" />
                          {loading ? 'Generating...' : 'Enable 2FA'}
                        </span>
                      </button>
                    </div>
                  )}

                  {twoFactorQR && !twoFactorEnabled && (
                    <div className="max-w-2xl">
                      <div className="backdrop-blur-xl bg-gradient-to-br from-cyan-500/10 to-purple-500/10 border border-cyan-500/30 rounded-2xl p-8 mb-6">
                        <h3 className="text-xl font-black text-white mb-4 flex items-center gap-2">
                          <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                          </svg>
                          Scan QR Code
                        </h3>
                        <p className="text-gray-300 mb-6">
                          Scan this QR code with your authenticator app (Google Authenticator, Authy, Microsoft Authenticator, etc.)
                        </p>
                        <div className="bg-white p-6 rounded-2xl inline-block mb-6 shadow-xl">
                          <img src={twoFactorQR} alt="2FA QR Code" className="w-64 h-64" />
                        </div>
                      </div>
                      <form onSubmit={enable2FA} className="space-y-6">
                        <div>
                          <label className="block text-sm font-bold text-gray-300 mb-2 flex items-center gap-2">
                            <KeyIcon className="w-4 h-4 text-cyan-400" />
                            Verification Code
                          </label>
                          <input
                            type="text"
                            value={twoFactorToken}
                            onChange={(e) => setTwoFactorToken(e.target.value)}
                            placeholder="Enter 6-digit code"
                            maxLength={6}
                            className="w-full px-4 py-3 bg-gray-700/50 rounded-xl border border-cyan-500/30 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 text-white font-mono text-xl text-center tracking-widest placeholder-gray-500 transition-all duration-300"
                            required
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={loading}
                          className="group relative px-8 py-3.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-500 hover:to-emerald-500 transition-all duration-300 font-black shadow-lg shadow-green-500/40 hover:shadow-green-500/60 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-green-400 to-emerald-400 opacity-0 group-hover:opacity-20 rounded-xl transition-opacity" />
                          <span className="relative z-10">{loading ? 'Verifying...' : 'Verify and Enable'}</span>
                        </button>
                      </form>
                    </div>
                  )}

                  {twoFactorEnabled && (
                    <div className="max-w-2xl">
                      <div className="backdrop-blur-xl bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/40 rounded-2xl p-6 mb-6 shadow-lg shadow-green-500/20">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500/20 to-emerald-500/20 border border-green-400/40 flex items-center justify-center">
                            <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                          </div>
                          <div>
                            <p className="text-green-400 font-black text-lg">2FA is Active</p>
                            <p className="text-green-300/80 text-sm">Your account is protected with two-factor authentication</p>
                          </div>
                        </div>
                      </div>
                      <form onSubmit={disable2FA} className="space-y-6">
                        <div>
                          <label className="block text-sm font-bold text-gray-300 mb-2 flex items-center gap-2">
                            <KeyIcon className="w-4 h-4 text-red-400" />
                            Enter verification code to disable 2FA
                          </label>
                          <input
                            type="text"
                            value={twoFactorToken}
                            onChange={(e) => setTwoFactorToken(e.target.value)}
                            placeholder="Enter 6-digit code"
                            maxLength={6}
                            className="w-full px-4 py-3 bg-gray-700/50 rounded-xl border border-red-500/30 focus:border-red-400/50 focus:outline-none focus:ring-2 focus:ring-red-500/50 text-white font-mono text-xl text-center tracking-widest placeholder-gray-500 transition-all duration-300"
                            required
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={loading}
                          className="group relative px-8 py-3.5 bg-gradient-to-r from-red-600 to-pink-600 text-white rounded-xl hover:from-red-500 hover:to-pink-500 transition-all duration-300 font-black shadow-lg shadow-red-500/40 hover:shadow-red-500/60 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-red-400 to-pink-400 opacity-0 group-hover:opacity-20 rounded-xl transition-opacity" />
                          <span className="relative z-10 flex items-center gap-2">
                            <TrashIcon className="w-5 h-5" />
                            {loading ? 'Disabling...' : 'Disable 2FA'}
                          </span>
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
