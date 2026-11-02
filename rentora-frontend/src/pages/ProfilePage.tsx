import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { 
  MapPin, 
  ShieldCheck, 
  Phone, 
  Mail, 
  Calendar, 
  Plus, 
  CheckCircle2, 
  Loader2,
  Navigation,
  UserCheck
} from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { profile, refreshProfile } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(profile?.name || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Add Address Form State
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [label, setLabel] = useState('Home');
  const [addressLine, setAddressLine] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [isDefault, setIsDefault] = useState(false);
  const [locationConsent, setLocationConsent] = useState(false);
  const [latitude, setLatitude] = useState<number | undefined>(undefined);
  const [longitude, setLongitude] = useState<number | undefined>(undefined);
  const [isAddingAddress, setIsAddingAddress] = useState(false);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setStatusMessage(null);
    try {
      await api.updateProfile({ name, phone });
      await refreshProfile();
      setIsEditing(false);
      setStatusMessage('Profile updated successfully!');
    } catch {
      setStatusMessage('Failed to update profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const requestBrowserLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(Number(pos.coords.latitude.toFixed(7)));
        setLongitude(Number(pos.coords.longitude.toFixed(7)));
        setLocationConsent(true);
      },
      (err) => {
        console.warn('Geolocation error:', err);
        alert('Could not retrieve coordinates. You can still enter your address manually.');
      }
    );
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAddingAddress(true);
    try {
      await api.addAddress({
        label,
        addressLine,
        city,
        state,
        postalCode,
        latitude,
        longitude,
        isDefault,
      });
      await refreshProfile();
      setShowAddressForm(false);
      // Reset form
      setAddressLine('');
      setCity('');
      setState('');
      setPostalCode('');
      setLatitude(undefined);
      setLongitude(undefined);
      setStatusMessage('Address added successfully!');
    } catch {
      alert('Failed to save address. Please check required fields.');
    } finally {
      setIsAddingAddress(false);
    }
  };

  if (!profile) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-rentora-indigo animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Title & Status Message */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-rentora-midnight tracking-tight">Account Profile</h1>
          <p className="text-sm text-rentora-slate">Manage your personal details, permissions, and addresses</p>
        </div>
        {statusMessage && (
          <div className="px-4 py-2 rounded-xl bg-rentora-teal/10 border border-rentora-teal/30 text-rentora-midnight text-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-rentora-teal" />
            <span>{statusMessage}</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* User Profile Card */}
        <div className="card space-y-6 md:col-span-1">
          <div className="flex flex-col items-center text-center space-y-3 pb-6 border-b border-gray-100">
            <div className="w-20 h-20 rounded-2xl bg-rentora-indigo/10 border-2 border-rentora-indigo/20 flex items-center justify-center text-rentora-indigo text-2xl font-bold shadow-sm">
              {profile.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-xl font-bold text-rentora-midnight">{profile.name}</h2>
              <span className="text-xs text-rentora-slate flex items-center justify-center gap-1 mt-0.5">
                <Mail className="w-3.5 h-3.5" />
                {profile.email}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5 justify-center pt-1">
              {profile.roles.map((r) => (
                <span
                  key={r}
                  className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-rentora-cloud border border-gray-200 text-rentora-midnight"
                >
                  {r.replace('ROLE_', '')}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between text-rentora-slate">
              <span className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-rentora-teal" />
                Account Status
              </span>
              <span className="font-semibold text-rentora-teal">{profile.accountStatus}</span>
            </div>

            <div className="flex items-center justify-between text-rentora-slate">
              <span className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-rentora-slate" />
                Phone
              </span>
              <span className="font-medium text-rentora-midnight">{profile.phone || 'Not provided'}</span>
            </div>

            <div className="flex items-center justify-between text-rentora-slate">
              <span className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-rentora-slate" />
                Member Since
              </span>
              <span className="font-medium text-rentora-midnight">
                {new Date(profile.createdAt).toLocaleDateString()}
              </span>
            </div>

            {/* Identity Verification KYC Card */}
            <div className="p-3 rounded-xl bg-rentora-indigo/5 border border-rentora-indigo/20 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-rentora-midnight flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-rentora-indigo" />
                  ID Verification
                </span>
                <span className="text-[10px] font-bold text-rentora-indigo bg-rentora-indigo/10 px-1.5 py-0.5 rounded">
                  KYC
                </span>
              </div>
              <p className="text-[11px] text-rentora-slate leading-tight">
                Verify Government ID for express approvals and high-value rentals.
              </p>
              <Link
                to="/kyc"
                className="text-xs font-bold text-rentora-indigo hover:underline block pt-0.5"
              >
                Go to KYC Center →
              </Link>
            </div>
          </div>

          <button
            onClick={() => { setIsEditing(!isEditing); setName(profile.name); setPhone(profile.phone || ''); }}
            className="btn-secondary w-full text-sm"
          >
            {isEditing ? 'Cancel Editing' : 'Edit Profile'}
          </button>
        </div>

        {/* Profile Edit / Details & Addresses */}
        <div className="md:col-span-2 space-y-6">
          
          {/* Edit Profile Section */}
          {isEditing && (
            <div className="card space-y-4 border-rentora-indigo/30 bg-rentora-indigo/5">
              <h3 className="text-lg font-bold text-rentora-midnight">Edit Profile Information</h3>
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-rentora-midnight mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-rentora-midnight mb-1">Phone Number</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div className="flex gap-3">
                  <button type="submit" disabled={isSaving} className="btn-primary text-sm px-6">
                    {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Changes'}
                  </button>
                  <button type="button" onClick={() => setIsEditing(false)} className="btn-secondary text-sm">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Saved Addresses Section (FR-03) */}
          <div className="card space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-rentora-midnight flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-rentora-indigo" />
                  Saved Addresses & Locations
                </h3>
                <p className="text-xs text-rentora-slate mt-0.5">
                  Used for calculating approximate distance and pickup coordination (FR-03)
                </p>
              </div>
              <button
                onClick={() => setShowAddressForm(!showAddressForm)}
                className="btn-secondary text-xs px-3.5 py-2"
              >
                <Plus className="w-4 h-4 text-rentora-indigo" />
                Add Address
              </button>
            </div>

            {/* Add Address Form Modal / Drawer */}
            {showAddressForm && (
              <form onSubmit={handleAddAddress} className="p-5 rounded-2xl bg-rentora-cloud border border-gray-200 space-y-4">
                <h4 className="font-bold text-sm text-rentora-midnight">Add New Address</h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-rentora-midnight mb-1">Label (e.g. Home, Office)</label>
                    <input
                      type="text"
                      value={label}
                      onChange={(e) => setLabel(e.target.value)}
                      className="input-field text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-rentora-midnight mb-1">Street Address</label>
                    <input
                      type="text"
                      required
                      value={addressLine}
                      onChange={(e) => setAddressLine(e.target.value)}
                      placeholder="Flat, street, locality"
                      className="input-field text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-rentora-midnight mb-1">City</label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Bengaluru"
                      className="input-field text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-rentora-midnight mb-1">State</label>
                    <input
                      type="text"
                      required
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      placeholder="Karnataka"
                      className="input-field text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-rentora-midnight mb-1">Postal Code</label>
                    <input
                      type="text"
                      required
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder="560038"
                      className="input-field text-sm"
                    />
                  </div>
                  <div className="flex items-center gap-2 pt-6">
                    <input
                      type="checkbox"
                      id="isDefault"
                      checked={isDefault}
                      onChange={(e) => setIsDefault(e.target.checked)}
                      className="w-4 h-4 rounded text-rentora-indigo focus:ring-rentora-indigo"
                    />
                    <label htmlFor="isDefault" className="text-xs font-medium text-rentora-midnight">
                      Set as primary default address
                    </label>
                  </div>
                </div>

                {/* Geolocation consent button per FR-03 */}
                <div className="pt-2 border-t border-gray-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="text-xs text-rentora-slate">
                    {locationConsent && latitude && longitude ? (
                      <span className="text-rentora-teal font-medium flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Coordinates detected: {latitude}, {longitude}
                      </span>
                    ) : (
                      <span>Optional: Auto-detect GPS coordinates with your consent</span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={requestBrowserLocation}
                    className="px-3 py-1.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs font-semibold text-rentora-indigo flex items-center gap-1.5"
                  >
                    <Navigation className="w-3.5 h-3.5 text-rentora-indigo" />
                    Auto-Fill GPS Coordinates
                  </button>
                </div>

                <div className="flex gap-3 pt-2">
                  <button type="submit" disabled={isAddingAddress} className="btn-primary text-xs px-5">
                    {isAddingAddress ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Address'}
                  </button>
                  <button type="button" onClick={() => setShowAddressForm(false)} className="btn-secondary text-xs">
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {/* Address List */}
            {profile.addresses && profile.addresses.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {profile.addresses.map((addr) => (
                  <div key={addr.addressId} className="p-4 rounded-2xl border border-gray-100 bg-rentora-cloud/60 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-rentora-indigo">
                        {addr.label || 'Saved Location'}
                      </span>
                      {addr.isDefault && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rentora-teal/20 text-rentora-midnight">
                          Primary
                        </span>
                      )}
                    </div>
                    <div className="text-sm font-medium text-rentora-midnight">
                      {addr.addressLine}
                    </div>
                    <div className="text-xs text-rentora-slate">
                      {addr.city}, {addr.state} — {addr.postalCode}
                    </div>
                    {addr.latitude && addr.longitude && (
                      <div className="text-[10px] text-rentora-slate/70 font-mono">
                        GPS: {addr.latitude}, {addr.longitude}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-rentora-slate text-sm">
                No addresses saved yet. Click "Add Address" to add your primary pickup/delivery location.
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
};
