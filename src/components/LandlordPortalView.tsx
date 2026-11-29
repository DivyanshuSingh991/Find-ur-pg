import { useState, ChangeEvent, FormEvent } from 'react';
import {
  Upload,
  Plus,
  Trash2,
  Pencil,
  Check,
  RotateCcw,
  ImagePlus,
  ExternalLink,
} from 'lucide-react';
import {
  AmenityKey,
  FoodOption,
  GenderPolicy,
  PGListing,
  RoomOption,
  SharingType,
} from '../types/pg';
import {
  ALL_AMENITIES,
  CITIES,
  PRESET_GALLERY_IMAGES,
  formatINR,
  getStartingRent,
  getTotalAvailableBeds,
} from '../data/seedListings';
import { ResilientImage } from './ResilientImage';

interface LandlordPortalViewProps {
  listings: PGListing[];
  initialSubTab?: 'create' | 'manage';
  onSaveListing: (listing: PGListing, isEdit: boolean) => void;
  onDeleteListing: (id: string) => void;
  onToggleAvailability: (id: string) => void;
  onSelectListing: (listing: PGListing) => void;
  onResetDemoData: () => void;
}

interface RoomDraft {
  enabled: boolean;
  monthlyRent: string;
  availableBeds: string;
}

function createEmptyFormState() {
  return {
    title: '',
    city: 'Bengaluru',
    locality: '',
    address: '',
    landmark: '',
    description: '',
    genderPolicy: 'Co-ed' as GenderPolicy,
    foodOption: 'Meals Included' as FoodOption,
    securityDeposit: '15000',
    noticePeriodDays: '30',
    rooms: {
      Single: { enabled: true, monthlyRent: '15000', availableBeds: '2' },
      Double: { enabled: true, monthlyRent: '10500', availableBeds: '3' },
      Triple: { enabled: false, monthlyRent: '8000', availableBeds: '2' },
    } as Record<SharingType, RoomDraft>,
    amenities: [
      'High-Speed Wi-Fi',
      'Home-Cooked Meals',
      '24/7 CCTV Security',
      'Power Backup',
    ] as AmenityKey[],
    images: [PRESET_GALLERY_IMAGES[0].url] as string[],
    gateTimings: '24/7 biometric entry',
    visitorsPolicy: 'Daytime visitors allowed in lounge until 9:00 PM',
    smokingPolicy: 'Non-smoking rooms; terrace permitted',
    landlordName: '',
    landlordPhone: '',
    landlordEmail: '',
    responseHours: '9:00 AM – 8:00 PM',
    availableNow: true,
  };
}

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Unable to read selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Selected file is not a valid image.'));
      img.onload = () => {
        const maxWidth = 960;
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export function LandlordPortalView({
  listings,
  initialSubTab = 'create',
  onSaveListing,
  onDeleteListing,
  onToggleAvailability,
  onSelectListing,
  onResetDemoData,
}: LandlordPortalViewProps) {
  const [subTab, setSubTab] = useState<'create' | 'manage'>(initialSubTab);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(createEmptyFormState);
  const [customImageUrl, setCustomImageUrl] = useState('');
  const [uploadStatus, setUploadStatus] = useState('');
  const [formError, setFormError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const loadListingForEdit = (listing: PGListing) => {
    const rooms: Record<SharingType, RoomDraft> = {
      Single: { enabled: false, monthlyRent: '15000', availableBeds: '1' },
      Double: { enabled: false, monthlyRent: '10500', availableBeds: '2' },
      Triple: { enabled: false, monthlyRent: '8000', availableBeds: '2' },
    };
    for (const r of listing.roomOptions) {
      rooms[r.type] = {
        enabled: true,
        monthlyRent: String(r.monthlyRent),
        availableBeds: String(r.availableBeds),
      };
    }

    setEditingId(listing.id);
    setForm({
      title: listing.title,
      city: listing.city,
      locality: listing.locality,
      address: listing.address,
      landmark: listing.landmark,
      description: listing.description,
      genderPolicy: listing.genderPolicy,
      foodOption: listing.foodOption,
      securityDeposit: String(listing.securityDeposit),
      noticePeriodDays: String(listing.noticePeriodDays),
      rooms,
      amenities: [...listing.amenities],
      images: listing.images.length > 0 ? [...listing.images] : [PRESET_GALLERY_IMAGES[0].url],
      gateTimings: listing.houseRules.gateTimings,
      visitorsPolicy: listing.houseRules.visitorsPolicy,
      smokingPolicy: listing.houseRules.smokingPolicy,
      landlordName: listing.landlord.name,
      landlordPhone: listing.landlord.phone,
      landlordEmail: listing.landlord.email,
      responseHours: listing.landlord.responseHours,
      availableNow: listing.availableNow,
    });
    setFormError('');
    setSubTab('create');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(createEmptyFormState());
    setCustomImageUrl('');
    setFormError('');
    setUploadStatus('');
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploadStatus('Processing images...');
    try {
      const processed = await Promise.all(files.slice(0, 4).map(compressImageToDataUrl));
      setForm((prev) => ({
        ...prev,
        images: [...processed, ...prev.images].slice(0, 6),
      }));
      setUploadStatus(`Added ${processed.length} ${processed.length === 1 ? 'photo' : 'photos'}.`);
    } catch (err) {
      setUploadStatus(err instanceof Error ? err.message : 'Could not read image.');
    } finally {
      e.target.value = '';
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = customImageUrl.trim();
    if (!trimmed) return;
    if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://') && !trimmed.startsWith('/')) {
      setUploadStatus('Please enter a valid image URL starting with https://');
      return;
    }
    setForm((prev) => ({
      ...prev,
      images: [trimmed, ...prev.images.filter((u) => u !== trimmed)].slice(0, 6),
    }));
    setCustomImageUrl('');
    setUploadStatus('Image URL added as cover photo.');
  };

  const togglePresetImage = (url: string) => {
    setForm((prev) => {
      const exists = prev.images.includes(url);
      if (exists && prev.images.length === 1) return prev;
      return {
        ...prev,
        images: exists ? prev.images.filter((img) => img !== url) : [...prev.images, url].slice(0, 6),
      };
    });
  };

  const makeCoverImage = (idx: number) => {
    setForm((prev) => {
      const selected = prev.images[idx];
      if (!selected) return prev;
      return {
        ...prev,
        images: [selected, ...prev.images.filter((_, i) => i !== idx)],
      };
    });
  };

  const removeImage = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== idx),
    }));
  };

  const toggleAmenity = (amenity: AmenityKey) => {
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    const roomOptions: RoomOption[] = (['Single', 'Double', 'Triple'] as SharingType[])
      .filter((type) => form.rooms[type].enabled)
      .map((type) => ({
        type,
        monthlyRent: Math.max(1000, Number(form.rooms[type].monthlyRent) || 0),
        availableBeds: Math.max(0, Number(form.rooms[type].availableBeds) || 0),
      }));

    if (!form.title.trim() || !form.locality.trim() || !form.address.trim()) {
      setFormError('Please provide the PG name, locality, and full street address.');
      return;
    }
    if (roomOptions.length === 0) {
      setFormError('Enable at least one room sharing option (Single, Double, or Triple).');
      return;
    }
    if (!form.landlordName.trim() || !form.landlordPhone.trim()) {
      setFormError('Please include the landlord name and phone number so tenants can contact you.');
      return;
    }
    if (form.images.length === 0) {
      setFormError('Please upload, link, or select at least one property photo.');
      return;
    }

    setFormError('');
    const now = new Date().toISOString();
    const existing = editingId ? listings.find((l) => l.id === editingId) : undefined;

    const payload: PGListing = {
      id: editingId || `pg-${Date.now().toString().slice(-6)}`,
      title: form.title.trim(),
      city: form.city.trim(),
      locality: form.locality.trim(),
      address: form.address.trim(),
      landmark: form.landmark.trim() || `Near ${form.locality.trim()}`,
      description:
        form.description.trim() ||
        `Clean, well-maintained ${form.genderPolicy.toLowerCase()} PG accommodation in ${form.locality.trim()}, ${form.city}.`,
      genderPolicy: form.genderPolicy,
      foodOption: form.foodOption,
      securityDeposit: Math.max(0, Number(form.securityDeposit) || 0),
      noticePeriodDays: Math.max(0, Number(form.noticePeriodDays) || 30),
      roomOptions,
      amenities: form.amenities,
      images: form.images,
      houseRules: {
        gateTimings: form.gateTimings.trim() || '24/7 entry',
        visitorsPolicy: form.visitorsPolicy.trim() || 'Daytime visitors permitted',
        smokingPolicy: form.smokingPolicy.trim() || 'Non-smoking rooms',
      },
      landlord: {
        name: form.landlordName.trim(),
        phone: form.landlordPhone.trim(),
        email: form.landlordEmail.trim() || 'contact@findyourpg.example',
        responseHours: form.responseHours.trim() || '9:00 AM – 8:00 PM',
      },
      availableNow: form.availableNow,
      createdAt: existing?.createdAt || now,
    };

    onSaveListing(payload, Boolean(editingId));
    resetForm();
    setSubTab('manage');
  };

  // Compute live preview rent
  const enabledRents = (['Single', 'Double', 'Triple'] as SharingType[])
    .filter((t) => form.rooms[t].enabled)
    .map((t) => Number(form.rooms[t].monthlyRent) || 0)
    .filter((n) => n > 0);
  const previewStartingRent = enabledRents.length ? Math.min(...enabledRents) : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header + Sub-navigation */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl font-bold text-slate-900 tracking-tight">
            Landlord Portal
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Publish your rental PG with photos, exact location, room tariffs, and direct contact details. Listings go live immediately for tenants to browse and filter.
          </p>
        </div>

        <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setSubTab('create')}
            className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === 'create'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {editingId ? 'Edit Listing' : 'Post New PG'}
          </button>
          <button
            type="button"
            onClick={() => setSubTab('manage')}
            className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === 'manage'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Manage Listings ({listings.length})
          </button>
        </div>
      </div>

      {subTab === 'create' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Structured Landlord Form */}
          <form onSubmit={handleSubmit} className="lg:col-span-8 space-y-6">
            {formError && (
              <div
                role="alert"
                className="p-4 bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium rounded-xl"
              >
                {formError}
              </div>
            )}

            {/* Section 1: Basic Info & Location */}
            <section className="bg-white border border-slate-200/90 rounded-xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  01. Property & Location Details
                </h2>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="text-xs font-medium text-slate-600 hover:text-slate-900 underline cursor-pointer"
                  >
                    Cancel edit
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="pg-title" className="block text-xs font-medium text-slate-600 mb-1.5">
                    PG / Residence Name
                  </label>
                  <input
                    id="pg-title"
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. Banyan View Executive PG"
                    className="w-full h-11 px-3.5 text-sm border border-slate-200 rounded-lg focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
                  />
                </div>

                <div>
                  <label htmlFor="pg-city" className="block text-xs font-medium text-slate-600 mb-1.5">
                    City
                  </label>
                  <select
                    id="pg-city"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full h-11 px-3 text-sm bg-white border border-slate-200 rounded-lg focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
                  >
                    {CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="pg-locality" className="block text-xs font-medium text-slate-600 mb-1.5">
                    Locality / Neighborhood
                  </label>
                  <input
                    id="pg-locality"
                    type="text"
                    required
                    value={form.locality}
                    onChange={(e) => setForm({ ...form, locality: e.target.value })}
                    placeholder="e.g. Indiranagar 100ft Road"
                    className="w-full h-11 px-3.5 text-sm border border-slate-200 rounded-lg focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="pg-address" className="block text-xs font-medium text-slate-600 mb-1.5">
                    Full Street Address
                  </label>
                  <input
                    id="pg-address"
                    type="text"
                    required
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    placeholder="House/Plot number, Street, Area, PIN code"
                    className="w-full h-11 px-3.5 text-sm border border-slate-200 rounded-lg focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="pg-landmark" className="block text-xs font-medium text-slate-600 mb-1.5">
                    Nearest Landmark / Metro / Tech Park
                  </label>
                  <input
                    id="pg-landmark"
                    type="text"
                    value={form.landmark}
                    onChange={(e) => setForm({ ...form, landmark: e.target.value })}
                    placeholder="e.g. 400m from Indiranagar Metro Station"
                    className="w-full h-11 px-3.5 text-sm border border-slate-200 rounded-lg focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="pg-desc" className="block text-xs font-medium text-slate-600 mb-1.5">
                    Property Description
                  </label>
                  <textarea
                    id="pg-desc"
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Describe room ventilation, furnishings, food quality, neighborhood quietness, and ideal tenants..."
                    className="w-full p-3.5 text-sm border border-slate-200 rounded-lg focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
                  />
                </div>
              </div>
            </section>

            {/* Section 2: Property Images */}
            <section className="bg-white border border-slate-200/90 rounded-xl p-6 space-y-5">
              <div className="space-y-1">
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  02. Property Photos
                </h2>
                <p className="text-xs text-slate-500">
                  Upload photos from your computer, paste an image URL, or pick from sample room interiors. The first photo becomes the listing cover.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col items-center justify-center gap-2 p-5 border border-dashed border-slate-300 rounded-xl bg-slate-50/70 hover:bg-slate-50 hover:border-teal-700 transition-colors cursor-pointer text-center">
                  <Upload className="w-5 h-5 text-teal-800" aria-hidden="true" />
                  <span className="text-sm font-semibold text-slate-800">Upload PG Photos</span>
                  <span className="text-xs text-slate-500">JPG, PNG, or WebP (auto-optimized)</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileUpload}
                    className="sr-only"
                  />
                </label>

                <div className="flex flex-col justify-between p-4 border border-slate-200 rounded-xl bg-white space-y-2.5">
                  <label htmlFor="custom-img-url" className="text-xs font-medium text-slate-600">
                    Or add image via URL
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="custom-img-url"
                      type="url"
                      value={customImageUrl}
                      onChange={(e) => setCustomImageUrl(e.target.value)}
                      placeholder="https://example.com/room.jpg"
                      className="flex-1 h-10 px-3 text-sm border border-slate-200 rounded-lg focus:border-teal-700 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddImageUrl}
                      className="px-3.5 h-10 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                  {uploadStatus && (
                    <p className="text-xs text-teal-800 font-medium">{uploadStatus}</p>
                  )}
                </div>
              </div>

              {/* Current Selected Photos */}
              {form.images.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-slate-600">
                    Selected photos ({form.images.length} / 6)
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {form.images.map((imgUrl, idx) => (
                      <div
                        key={`${imgUrl.slice(0, 40)}-${idx}`}
                        className="relative group aspect-[4/3] rounded-lg overflow-hidden border border-slate-200 bg-slate-100"
                      >
                        <ResilientImage
                          src={imgUrl}
                          alt={`Property upload ${idx + 1}`}
                          fallbackTitle={`Photo ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 to-transparent p-2 flex items-center justify-between gap-2">
                          {idx === 0 ? (
                            <span className="text-[11px] font-semibold text-white">Cover Photo</span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => makeCoverImage(idx)}
                              className="text-[11px] font-medium text-white/90 hover:text-white underline cursor-pointer"
                            >
                              Set as cover
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => removeImage(idx)}
                            aria-label={`Remove photo ${idx + 1}`}
                            className="p-1 text-white/90 hover:text-rose-300 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Quick Architectural Sample Picker */}
              <div className="pt-2 border-t border-slate-100 space-y-2.5">
                <p className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                  <ImagePlus className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                  <span>Quick sample interior photos (click to toggle)</span>
                </p>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {PRESET_GALLERY_IMAGES.map((preset) => {
                    const selected = form.images.includes(preset.url);
                    return (
                      <button
                        key={preset.url}
                        type="button"
                        onClick={() => togglePresetImage(preset.url)}
                        className={`relative aspect-[4/3] rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                          selected ? 'border-teal-800' : 'border-transparent opacity-75 hover:opacity-100'
                        }`}
                        title={preset.label}
                      >
                        <ResilientImage
                          src={preset.url}
                          alt={preset.label}
                          fallbackTitle={preset.label}
                          className="w-full h-full object-cover"
                        />
                        {selected && (
                          <span className="absolute top-1 right-1 w-5 h-5 rounded-full bg-teal-800 text-white flex items-center justify-center">
                            <Check className="w-3 h-3" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Section 3: Room Sharing, Rent & Policies */}
            <section className="bg-white border border-slate-200/90 rounded-xl p-6 space-y-5">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                03. Room Tariff, Gender & Meal Policy
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label htmlFor="pg-gender" className="block text-xs font-medium text-slate-600 mb-1.5">
                    Gender Policy
                  </label>
                  <select
                    id="pg-gender"
                    value={form.genderPolicy}
                    onChange={(e) => setForm({ ...form, genderPolicy: e.target.value as GenderPolicy })}
                    className="w-full h-11 px-3 text-sm bg-white border border-slate-200 rounded-lg focus:border-teal-700 focus:outline-none"
                  >
                    <option value="Co-ed">Co-ed</option>
                    <option value="Men">Men</option>
                    <option value="Women">Women</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="pg-food" className="block text-xs font-medium text-slate-600 mb-1.5">
                    Food / Meals
                  </label>
                  <select
                    id="pg-food"
                    value={form.foodOption}
                    onChange={(e) => setForm({ ...form, foodOption: e.target.value as FoodOption })}
                    className="w-full h-11 px-3 text-sm bg-white border border-slate-200 rounded-lg focus:border-teal-700 focus:outline-none"
                  >
                    <option value="Meals Included">Meals Included</option>
                    <option value="Meals Optional">Meals Optional</option>
                    <option value="Self-Cooking Pantry">Self-Cooking Pantry</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="pg-deposit" className="block text-xs font-medium text-slate-600 mb-1.5">
                    Security Deposit (₹)
                  </label>
                  <input
                    id="pg-deposit"
                    type="number"
                    min={0}
                    step={500}
                    value={form.securityDeposit}
                    onChange={(e) => setForm({ ...form, securityDeposit: e.target.value })}
                    className="w-full h-11 px-3.5 text-sm tabular-nums border border-slate-200 rounded-lg focus:border-teal-700 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="pg-notice" className="block text-xs font-medium text-slate-600 mb-1.5">
                    Notice Period (Days)
                  </label>
                  <input
                    id="pg-notice"
                    type="number"
                    min={0}
                    max={90}
                    value={form.noticePeriodDays}
                    onChange={(e) => setForm({ ...form, noticePeriodDays: e.target.value })}
                    className="w-full h-11 px-3.5 text-sm tabular-nums border border-slate-200 rounded-lg focus:border-teal-700 focus:outline-none"
                  />
                </div>
              </div>

              {/* Room sharing rows */}
              <div className="space-y-3 pt-2">
                <p className="text-xs font-medium text-slate-600">
                  Available room configurations & monthly rent
                </p>
                {(['Single', 'Double', 'Triple'] as SharingType[]).map((type) => {
                  const room = form.rooms[type];
                  return (
                    <div
                      key={type}
                      className={`grid grid-cols-1 sm:grid-cols-12 gap-3 items-center p-3.5 rounded-lg border transition-colors ${
                        room.enabled
                          ? 'bg-slate-50/70 border-slate-200'
                          : 'bg-white border-slate-100 opacity-65'
                      }`}
                    >
                      <label className="sm:col-span-4 inline-flex items-center gap-2.5 text-sm font-semibold text-slate-800 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={room.enabled}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              rooms: {
                                ...form.rooms,
                                [type]: { ...room, enabled: e.target.checked },
                              },
                            })
                          }
                          className="w-4 h-4 rounded border-slate-300 text-teal-800 focus:ring-teal-700 cursor-pointer"
                        />
                        <span>{type} Occupancy</span>
                      </label>

                      <div className="sm:col-span-4">
                        <label className="block text-[11px] text-slate-500 mb-1">
                          Monthly Rent (₹)
                        </label>
                        <input
                          type="number"
                          min={1000}
                          step={500}
                          disabled={!room.enabled}
                          value={room.monthlyRent}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              rooms: {
                                ...form.rooms,
                                [type]: { ...room, monthlyRent: e.target.value },
                              },
                            })
                          }
                          className="w-full h-9 px-3 text-sm tabular-nums bg-white border border-slate-200 rounded-md disabled:bg-slate-100"
                        />
                      </div>

                      <div className="sm:col-span-4">
                        <label className="block text-[11px] text-slate-500 mb-1">
                          Available Beds
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={50}
                          disabled={!room.enabled}
                          value={room.availableBeds}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              rooms: {
                                ...form.rooms,
                                [type]: { ...room, availableBeds: e.target.value },
                              },
                            })
                          }
                          className="w-full h-9 px-3 text-sm tabular-nums bg-white border border-slate-200 rounded-md disabled:bg-slate-100"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Amenities */}
              <div className="space-y-2.5 pt-2">
                <p className="text-xs font-medium text-slate-600">Amenities included</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {ALL_AMENITIES.map((amenity) => {
                    const checked = form.amenities.includes(amenity);
                    return (
                      <button
                        key={amenity}
                        type="button"
                        onClick={() => toggleAmenity(amenity)}
                        aria-pressed={checked}
                        className={`px-3 py-2 text-xs font-medium rounded-lg border text-left transition-colors cursor-pointer ${
                          checked
                            ? 'bg-teal-50 border-teal-700 text-teal-900'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {amenity}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* House rules */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <label htmlFor="pg-gate" className="block text-xs font-medium text-slate-600 mb-1.5">
                    Gate Timings
                  </label>
                  <input
                    id="pg-gate"
                    type="text"
                    value={form.gateTimings}
                    onChange={(e) => setForm({ ...form, gateTimings: e.target.value })}
                    className="w-full h-10 px-3 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label htmlFor="pg-visitors" className="block text-xs font-medium text-slate-600 mb-1.5">
                    Visitors Policy
                  </label>
                  <input
                    id="pg-visitors"
                    type="text"
                    value={form.visitorsPolicy}
                    onChange={(e) => setForm({ ...form, visitorsPolicy: e.target.value })}
                    className="w-full h-10 px-3 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label htmlFor="pg-smoking" className="block text-xs font-medium text-slate-600 mb-1.5">
                    Smoking Policy
                  </label>
                  <input
                    id="pg-smoking"
                    type="text"
                    value={form.smokingPolicy}
                    onChange={(e) => setForm({ ...form, smokingPolicy: e.target.value })}
                    className="w-full h-10 px-3 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
            </section>

            {/* Section 4: Landlord Contact */}
            <section className="bg-white border border-slate-200/90 rounded-xl p-6 space-y-4">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                04. Landlord Contact Information
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="ll-name" className="block text-xs font-medium text-slate-600 mb-1.5">
                    Landlord / Caretaker Name
                  </label>
                  <input
                    id="ll-name"
                    type="text"
                    required
                    value={form.landlordName}
                    onChange={(e) => setForm({ ...form, landlordName: e.target.value })}
                    placeholder="e.g. Vikram Nair"
                    className="w-full h-11 px-3.5 text-sm border border-slate-200 rounded-lg focus:border-teal-700 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="ll-phone" className="block text-xs font-medium text-slate-600 mb-1.5">
                    Phone Number
                  </label>
                  <input
                    id="ll-phone"
                    type="tel"
                    required
                    value={form.landlordPhone}
                    onChange={(e) => setForm({ ...form, landlordPhone: e.target.value })}
                    placeholder="+91 98XXX XXXXX"
                    className="w-full h-11 px-3.5 text-sm border border-slate-200 rounded-lg focus:border-teal-700 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="ll-email" className="block text-xs font-medium text-slate-600 mb-1.5">
                    Contact Email
                  </label>
                  <input
                    id="ll-email"
                    type="email"
                    value={form.landlordEmail}
                    onChange={(e) => setForm({ ...form, landlordEmail: e.target.value })}
                    placeholder="owner@residence.com"
                    className="w-full h-11 px-3.5 text-sm border border-slate-200 rounded-lg focus:border-teal-700 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="ll-hours" className="block text-xs font-medium text-slate-600 mb-1.5">
                    Preferred Contact Hours
                  </label>
                  <input
                    id="ll-hours"
                    type="text"
                    value={form.responseHours}
                    onChange={(e) => setForm({ ...form, responseHours: e.target.value })}
                    placeholder="9:00 AM – 8:00 PM"
                    className="w-full h-11 px-3.5 text-sm border border-slate-200 rounded-lg focus:border-teal-700 focus:outline-none"
                  />
                </div>
              </div>
            </section>

            <div className="flex items-center justify-end gap-3">
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-teal-800 hover:bg-teal-900 rounded-lg transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>{editingId ? 'Save Listing Changes' : 'Publish PG Listing'}</span>
              </button>
            </div>
          </form>

          {/* Right: Live Listing Card Preview */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
            <p className="text-xs font-medium text-slate-500">Live tenant card preview</p>
            <div className="bg-white border border-slate-200/90 rounded-xl overflow-hidden">
              <div className="aspect-[4/3] w-full bg-slate-100 overflow-hidden">
                <ResilientImage
                  src={form.images[0] || ''}
                  alt={form.title || 'New PG preview'}
                  fallbackTitle={form.title || 'Add a cover photo'}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <span className="font-medium text-slate-700">{form.city}</span>
                  <span>·</span>
                  <span>{form.genderPolicy}</span>
                  <span>·</span>
                  <span>{form.foodOption}</span>
                </div>
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  {form.title.trim() || 'Your PG Residence Name'}
                </h3>
                <p className="text-sm text-slate-600 line-clamp-1">
                  {form.locality.trim() || 'Locality'} — {form.landmark.trim() || 'Nearest landmark'}
                </p>
                <div className="pt-3 border-t border-slate-100 flex items-baseline justify-between">
                  <div>
                    <span className="text-lg font-bold text-slate-900 tabular-nums">
                      {previewStartingRent ? formatINR(previewStartingRent) : '₹0'}
                    </span>
                    <span className="text-xs text-slate-500"> / month onwards</span>
                  </div>
                  <span className="text-xs text-slate-500 tabular-nums">
                    Deposit {formatINR(Number(form.securityDeposit) || 0)}
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      ) : (
        /* Manage Listings View */
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-slate-600">
              All properties stored in your local session database. Edit room tariffs, toggle occupancy availability, or remove listings anytime.
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onResetDemoData}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset Demo Data</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setSubTab('create');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-teal-800 hover:bg-teal-900 rounded-lg transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add New PG</span>
              </button>
            </div>
          </div>

          <div className="bg-white border border-slate-200/90 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                    <th className="py-3.5 px-5">Property</th>
                    <th className="py-3.5 px-4">Location</th>
                    <th className="py-3.5 px-4">Starting Rent</th>
                    <th className="py-3.5 px-4">Beds</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {listings.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3.5">
                          <div className="w-16 h-12 rounded-md overflow-hidden bg-slate-100 shrink-0">
                            <ResilientImage
                              src={item.images[0] || ''}
                              alt={item.title}
                              fallbackTitle={item.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900">{item.title}</p>
                            <p className="text-xs text-slate-500">
                              {item.genderPolicy} · {item.landlord.name}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-slate-600">
                        <p className="font-medium text-slate-800">{item.locality}</p>
                        <p className="text-xs text-slate-500">{item.city}</p>
                      </td>
                      <td className="py-4 px-4 font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                        {formatINR(getStartingRent(item))} / mo
                      </td>
                      <td className="py-4 px-4 text-slate-600 tabular-nums">
                        {getTotalAvailableBeds(item)}
                      </td>
                      <td className="py-4 px-4">
                        <button
                          type="button"
                          onClick={() => onToggleAvailability(item.id)}
                          className={`text-xs font-semibold underline-offset-4 hover:underline cursor-pointer ${
                            item.availableNow ? 'text-teal-800' : 'text-amber-700'
                          }`}
                        >
                          {item.availableNow ? 'Available' : 'Full (Waitlist)'}
                        </button>
                      </td>
                      <td className="py-4 px-5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onSelectListing(item)}
                            title="View public page"
                            className="p-2 text-slate-500 hover:text-slate-900 rounded-md hover:bg-slate-100 cursor-pointer"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => loadListingForEdit(item)}
                            title="Edit listing"
                            className="p-2 text-slate-500 hover:text-teal-800 rounded-md hover:bg-slate-100 cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>

                          {confirmDeleteId === item.id ? (
                            <div className="inline-flex items-center gap-1.5 pl-1">
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteListing(item.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="px-2.5 py-1 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-md cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              title="Delete listing"
                              className="p-2 text-slate-500 hover:text-rose-700 rounded-md hover:bg-rose-50 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
