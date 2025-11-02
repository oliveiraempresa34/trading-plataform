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
      await axios.put(`${API_URL}/user-settings/settings`, settings, {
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

      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Account Settings</h1>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar */}
          <div className="lg:w-64">
            <nav className="bg-gray-800 rounded-lg p-4 space-y-2">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      activeTab === tab.id
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-300 hover:bg-gray-700'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{tab.name}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Content */}
          <div className="flex-1">
            <div className="bg-gray-800 rounded-lg p-6">
              {/* Profile Tab */}
              {activeTab === 'profile' && (
                <div>
                  <h2 className="text-2xl font-bold mb-6">Profile Information</h2>
                  <form onSubmit={updateProfile} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">First Name</label>
                        <input
                          type="text"
                          value={profile.firstName || ''}
                          onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
                          className="w-full px-4 py-2 bg-gray-700 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Last Name</label>
                        <input
                          type="text"
                          value={profile.lastName || ''}
                          onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
                          className="w-full px-4 py-2 bg-gray-700 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Username</label>
                      <input
                        type="text"
                        value={profile.username}
                        onChange={(e) => setProfile({ ...profile, username: e.target.value })}
                        className="w-full px-4 py-2 bg-gray-700 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Current Email</label>
                      <input
                        type="email"
                        value={profile.email}
                        disabled
                        className="w-full px-4 py-2 bg-gray-600 rounded-lg border border-gray-600 cursor-not-allowed"
                      />
                      <p className="text-sm text-gray-400 mt-1">
                        To change your email, use the Email tab
                      </p>
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium disabled:opacity-50"
                    >
                      {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                  </form>
                </div>
              )}

              {/* Password Tab */}
              {activeTab === 'password' && (
                <div>
                  <h2 className="text-2xl font-bold mb-6">Change Password</h2>
                  <form onSubmit={changePassword} className="space-y-4 max-w-md">
                    <div>
                      <label className="block text-sm font-medium mb-2">Current Password</label>
                      <input
                        type="password"
                        value={passwordData.currentPassword}
                        onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                        className="w-full px-4 py-2 bg-gray-700 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">New Password</label>
                      <input
                        type="password"
                        value={passwordData.newPassword}
                        onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                        className="w-full px-4 py-2 bg-gray-700 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Confirm New Password</label>
                      <input
                        type="password"
                        value={passwordData.confirmPassword}
                        onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                        className="w-full px-4 py-2 bg-gray-700 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none"
                        required
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium disabled:opacity-50"
                    >
                      {loading ? 'Changing...' : 'Change Password'}
                    </button>
                  </form>
                </div>
              )}

              {/* Email Tab */}
              {activeTab === 'email' && (
                <div>
                  <h2 className="text-2xl font-bold mb-6">Change Email</h2>
                  <p className="text-gray-400 mb-4">Current email: {profile.email}</p>
                  <form onSubmit={changeEmail} className="space-y-4 max-w-md">
                    <div>
                      <label className="block text-sm font-medium mb-2">New Email</label>
                      <input
                        type="email"
                        value={emailData.newEmail}
                        onChange={(e) => setEmailData({ ...emailData, newEmail: e.target.value })}
                        className="w-full px-4 py-2 bg-gray-700 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Confirm Password</label>
                      <input
                        type="password"
                        value={emailData.password}
                        onChange={(e) => setEmailData({ ...emailData, password: e.target.value })}
                        className="w-full px-4 py-2 bg-gray-700 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none"
                        required
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium disabled:opacity-50"
                    >
                      {loading ? 'Changing...' : 'Change Email'}
                    </button>
                  </form>
                </div>
              )}

              {/* Appearance Tab */}
              {activeTab === 'appearance' && (
                <div>
                  <h2 className="text-2xl font-bold mb-6">Appearance Settings</h2>
                  <form onSubmit={updateSettings} className="space-y-4 max-w-md">
                    <div>
                      <label className="block text-sm font-medium mb-2">Theme</label>
                      <select
                        value={settings.theme}
                        onChange={(e) => setSettings({ ...settings, theme: e.target.value })}
                        className="w-full px-4 py-2 bg-gray-700 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none"
                      >
                        <option value="dark">Dark</option>
                        <option value="light">Light</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Language</label>
                      <select
                        value={settings.language}
                        onChange={(e) => setSettings({ ...settings, language: e.target.value })}
                        className="w-full px-4 py-2 bg-gray-700 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none"
                      >
                        <option value="en">English</option>
                        <option value="pt">Português</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Timezone</label>
                      <select
                        value={settings.timezone}
                        onChange={(e) => setSettings({ ...settings, timezone: e.target.value })}
                        className="w-full px-4 py-2 bg-gray-700 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none"
                      >
                        <option value="UTC">UTC</option>
                        <option value="America/New_York">New York (EST)</option>
                        <option value="America/Chicago">Chicago (CST)</option>
                        <option value="America/Los_Angeles">Los Angeles (PST)</option>
                        <option value="America/Sao_Paulo">São Paulo (BRT)</option>
                        <option value="Europe/London">London (GMT)</option>
                        <option value="Asia/Tokyo">Tokyo (JST)</option>
                        <option value="Asia/Shanghai">Shanghai (CST)</option>
                      </select>
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium disabled:opacity-50"
                    >
                      {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                  </form>
                </div>
              )}

              {/* Preferences Tab */}
              {activeTab === 'preferences' && (
                <div>
                  <h2 className="text-2xl font-bold mb-6">Chart Preferences</h2>
                  <form onSubmit={updateSettings} className="space-y-4 max-w-md">
                    <div>
                      <label className="block text-sm font-medium mb-2">Default Timeframe</label>
                      <select
                        value={settings.defaultTimeframe}
                        onChange={(e) => setSettings({ ...settings, defaultTimeframe: e.target.value })}
                        className="w-full px-4 py-2 bg-gray-700 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none"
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
                      <label className="block text-sm font-medium mb-2">Default Chart Type</label>
                      <select
                        value={settings.defaultChartType}
                        onChange={(e) => setSettings({ ...settings, defaultChartType: e.target.value })}
                        className="w-full px-4 py-2 bg-gray-700 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none"
                      >
                        <option value="candle_solid">Candle (Solid)</option>
                        <option value="candle_stroke">Candle (Stroke)</option>
                        <option value="ohlc">OHLC</option>
                        <option value="area">Area</option>
                      </select>
                    </div>
                    <div className="pt-4">
                      <h3 className="font-medium mb-4">Notifications</h3>
                      <div className="space-y-3">
                        <label className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={settings.emailNotifications}
                            onChange={(e) => setSettings({ ...settings, emailNotifications: e.target.checked })}
                            className="w-5 h-5 bg-gray-700 border-gray-600 rounded"
                          />
                          <span>Email Notifications</span>
                        </label>
                        <label className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={settings.priceAlerts}
                            onChange={(e) => setSettings({ ...settings, priceAlerts: e.target.checked })}
                            className="w-5 h-5 bg-gray-700 border-gray-600 rounded"
                          />
                          <span>Price Alerts</span>
                        </label>
                      </div>
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium disabled:opacity-50"
                    >
                      {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                  </form>
                </div>
              )}

              {/* Security (2FA) Tab */}
              {activeTab === 'security' && (
                <div>
                  <h2 className="text-2xl font-bold mb-6">Two-Factor Authentication</h2>

                  {!twoFactorEnabled && !twoFactorQR && (
                    <div className="max-w-md">
                      <p className="text-gray-400 mb-4">
                        Two-factor authentication adds an extra layer of security to your account.
                      </p>
                      <button
                        onClick={generate2FASecret}
                        disabled={loading}
                        className="px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium disabled:opacity-50"
                      >
                        {loading ? 'Generating...' : 'Enable 2FA'}
                      </button>
                    </div>
                  )}

                  {twoFactorQR && !twoFactorEnabled && (
                    <div className="max-w-md">
                      <p className="text-gray-400 mb-4">
                        Scan this QR code with your authenticator app (Google Authenticator, Authy, etc.)
                      </p>
                      <div className="bg-white p-4 rounded-lg inline-block mb-4">
                        <img src={twoFactorQR} alt="2FA QR Code" />
                      </div>
                      <form onSubmit={enable2FA} className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium mb-2">Verification Code</label>
                          <input
                            type="text"
                            value={twoFactorToken}
                            onChange={(e) => setTwoFactorToken(e.target.value)}
                            placeholder="Enter 6-digit code"
                            maxLength={6}
                            className="w-full px-4 py-2 bg-gray-700 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none"
                            required
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={loading}
                          className="px-6 py-2 bg-green-600 hover:bg-green-700 rounded-lg font-medium disabled:opacity-50"
                        >
                          {loading ? 'Verifying...' : 'Verify and Enable'}
                        </button>
                      </form>
                    </div>
                  )}

                  {twoFactorEnabled && (
                    <div className="max-w-md">
                      <div className="bg-green-900/20 border border-green-500 rounded-lg p-4 mb-4">
                        <p className="text-green-400 font-medium">✓ 2FA is currently enabled</p>
                      </div>
                      <form onSubmit={disable2FA} className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium mb-2">
                            Enter verification code to disable 2FA
                          </label>
                          <input
                            type="text"
                            value={twoFactorToken}
                            onChange={(e) => setTwoFactorToken(e.target.value)}
                            placeholder="Enter 6-digit code"
                            maxLength={6}
                            className="w-full px-4 py-2 bg-gray-700 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none"
                            required
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={loading}
                          className="px-6 py-2 bg-red-600 hover:bg-red-700 rounded-lg font-medium disabled:opacity-50"
                        >
                          {loading ? 'Disabling...' : 'Disable 2FA'}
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
