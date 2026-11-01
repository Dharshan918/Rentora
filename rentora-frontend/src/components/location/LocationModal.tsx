import React, { useState, useEffect } from 'react';
import { MapPin, Navigation, X, Check, Loader2 } from 'lucide-react';
import { useLocation } from '../../context/LocationContext';
import { api } from '../../services/api';
import { CmsCity } from '../../types/cms';

export const LocationModal: React.FC = () => {
  const { city, pincode, isModalOpen, closeLocationModal, updateLocation, detectLocation, isDetecting } = useLocation();
  const [manualPincode, setManualPincode] = useState('');
  const [availableCities, setAvailableCities] = useState<CmsCity[]>([]);
  const [isLoadingCities, setIsLoadingCities] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isModalOpen) {
      setIsLoadingCities(true);
      api.getCities()
        .then(setAvailableCities)
        .catch(() => {
          // Fallback cities
          setAvailableCities([
            { cityId: '1', name: 'Bengaluru', slug: 'bengaluru', pincode: '560038', state: 'Karnataka', displayOrder: 1 },
            { cityId: '2', name: 'Mumbai', slug: 'mumbai', pincode: '400001', state: 'Maharashtra', displayOrder: 2 },
            { cityId: '3', name: 'Delhi NCR', slug: 'delhi-ncr', pincode: '110001', state: 'Delhi', displayOrder: 3 },
            { cityId: '4', name: 'Hyderabad', slug: 'hyderabad', pincode: '500001', state: 'Telangana', displayOrder: 4 },
            { cityId: '5', name: 'Pune', slug: 'pune', pincode: '411001', state: 'Maharashtra', displayOrder: 5 },
            { cityId: '6', name: 'Chennai', slug: 'chennai', pincode: '600001', state: 'Tamil Nadu', displayOrder: 6 }
          ]);
        })
        .finally(() => setIsLoadingCities(false));
    }
  }, [isModalOpen]);

  if (!isModalOpen) return null;

  const handlePincodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualPincode.trim() || manualPincode.trim().length < 6) {
      setErrorMsg("Please enter a valid 6-digit Indian PIN code");
      return;
    }
    setErrorMsg(null);
    try {
      const res = await api.resolveLocation(manualPincode.trim());
      updateLocation(res.city, res.pincode, res.state, res.slug);
    } catch {
      setErrorMsg("Could not verify PIN code. Defaulting to standard coverage.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden border border-gray-100 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 bg-[#171A2F] text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#5B5FEF]/30 border border-[#5B5FEF]/40 flex items-center justify-center text-[#22C7B8]">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-lg text-white">Choose Your Location</h3>
              <p className="text-xs text-gray-300">See real inventory & delivery in your area</p>
            </div>
          </div>
          <button 
            onClick={closeLocationModal}
            className="p-2 text-gray-400 hover:text-white rounded-xl hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Detect Location Button */}
          <button
            onClick={detectLocation}
            disabled={isDetecting}
            className="w-full py-3.5 px-4 rounded-2xl bg-[#F5F6FC] hover:bg-[#5B5FEF]/10 text-[#5B5FEF] font-bold text-sm flex items-center justify-center gap-2 border border-[#5B5FEF]/20 transition group"
          >
            {isDetecting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-[#5B5FEF]" />
                <span>Locating your device...</span>
              </>
            ) : (
              <>
                <Navigation className="w-4 h-4 group-hover:scale-110 transition-transform" />
                <span>Use Current Location (GPS)</span>
              </>
            )}
          </button>

          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-gray-200"></div>
            <span className="flex-shrink mx-4 text-xs uppercase font-semibold text-[#697087]">or enter pincode</span>
            <div className="flex-grow border-t border-gray-200"></div>
          </div>

          {/* Pincode Input Form */}
          <form onSubmit={handlePincodeSubmit} className="space-y-2">
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={manualPincode}
                onChange={(e) => setManualPincode(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter 6-digit Pincode (e.g. 560038)"
                className="flex-1 px-4 py-3 bg-[#F5F6FC] rounded-xl text-sm font-medium border border-gray-200 focus:outline-none focus:border-[#5B5FEF] focus:bg-white transition"
              />
              <button
                type="submit"
                className="px-5 py-3 bg-[#5B5FEF] text-white font-semibold text-xs rounded-xl hover:bg-[#464AD6] transition shadow-xs"
              >
                Apply
              </button>
            </div>
            {errorMsg && <p className="text-xs text-[#E66B70]">{errorMsg}</p>}
          </form>

          {/* Popular Cities Grid */}
          <div className="space-y-3">
            <label className="text-xs font-bold text-[#171A2F] uppercase tracking-wider block">
              Popular Cities
            </label>
            {isLoadingCities ? (
              <div className="py-4 text-center text-xs text-[#697087] flex items-center justify-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#5B5FEF]" />
                <span>Loading serviceable cities...</span>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {availableCities.map((c) => {
                  const isSelected = city.toLowerCase() === c.name.toLowerCase();
                  return (
                    <button
                      key={c.cityId}
                      onClick={() => updateLocation(c.name, c.pincode, c.state, c.slug)}
                      className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-between border transition ${
                        isSelected
                          ? 'bg-[#5B5FEF] text-white border-[#5B5FEF] shadow-sm'
                          : 'bg-white hover:bg-[#F5F6FC] text-[#171A2F] border-gray-200 hover:border-[#5B5FEF]/40'
                      }`}
                    >
                      <span>{c.name}</span>
                      {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-[#F5F6FC] border-t border-gray-100 text-center">
          <p className="text-[11px] text-[#697087]">
            Currently set to: <strong className="text-[#171A2F]">{city} ({pincode})</strong>
          </p>
        </div>
      </div>
    </div>
  );
};
