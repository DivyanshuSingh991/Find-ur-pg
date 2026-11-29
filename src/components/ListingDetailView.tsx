import { useState, FormEvent } from 'react';
import {
  ArrowLeft,
  Heart,
  MapPin,
  Phone,
  Mail,
  Clock,
  Check,
  Copy,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
} from 'lucide-react';
import { PGListing, SharingType, TenantInquiry } from '../types/pg';
import { formatINR, getTotalAvailableBeds } from '../data/seedListings';
import { ResilientImage } from './ResilientImage';

interface ListingDetailViewProps {
  listing: PGListing;
  isSaved: boolean;
  onBack: () => void;
  onToggleSave: (id: string) => void;
  onSubmitInquiry: (inquiry: Omit<TenantInquiry, 'id' | 'status' | 'createdAt' | 'replies'>) => TenantInquiry;
  onGoToInquiries: () => void;
}

export function ListingDetailView({
  listing,
  isSaved,
  onBack,
  onToggleSave,
  onSubmitInquiry,
  onGoToInquiries,
}: ListingDetailViewProps) {
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [selectedSharing, setSelectedSharing] = useState<SharingType>(
    listing.roomOptions[0]?.type || 'Single'
  );
  const [showPhone, setShowPhone] = useState(false);
  const [copiedField, setCopiedField] = useState<'phone' | 'email' | null>(null);

  // Direct contact form state
  const [tenantName, setTenantName] = useState('');
  const [tenantPhone, setTenantPhone] = useState('');
  const [tenantEmail, setTenantEmail] = useState('');
  const [moveInDate, setMoveInDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().split('T')[0];
  });
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState('');
  const [submittedInquiry, setSubmittedInquiry] = useState<TenantInquiry | null>(null);

  const photos = listing.images.length > 0 ? listing.images : [''];
  const currentRoom =
    listing.roomOptions.find((r) => r.type === selectedSharing) || listing.roomOptions[0];
  const totalBeds = getTotalAvailableBeds(listing);

  const mapsQuery = encodeURIComponent(`${listing.address}, ${listing.city}`);
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;

  const handleCopy = async (value: string, field: 'phone' | 'email') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      setShowPhone(true);
    }
  };

  const handleInquirySubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!tenantName.trim() || !tenantPhone.trim() || !message.trim()) {
      setFormError('Please enter your name, phone number, and a short message for the landlord.');
      return;
    }
    setFormError('');
    const created = onSubmitInquiry({
      listingId: listing.id,
      listingTitle: listing.title,
      listingLocation: `${listing.locality}, ${listing.city}`,
      landlordName: listing.landlord.name,
      tenantName: tenantName.trim(),
      tenantPhone: tenantPhone.trim(),
      tenantEmail: tenantEmail.trim() || 'Not provided',
      preferredSharing: selectedSharing,
      moveInDate,
      message: message.trim(),
    });
    setSubmittedInquiry(created);
    setTenantName('');
    setTenantPhone('');
    setTenantEmail('');
    setMessage('');
  };

  const handlePrevPhoto = () => {
    setActivePhotoIndex((prev) => (prev === 0 ? photos.length - 1 : prev - 1));
  };

  const handleNextPhoto = () => {
    setActivePhotoIndex((prev) => (prev === photos.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top breadcrumb bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to all PG listings</span>
        </button>

        <button
          type="button"
          onClick={() => onToggleSave(listing.id)}
          className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border transition-colors cursor-pointer ${
            isSaved
              ? 'bg-rose-50 border-rose-200 text-rose-700'
              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Heart className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
          <span>{isSaved ? 'Saved to Shortlist' : 'Save Listing'}</span>
        </button>
      </div>

      {/* Main 2-column detail layout: Left property gallery & specs, Right sticky contact module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Gallery + Details */}
        <div className="lg:col-span-8 space-y-8">
          {/* Header summary */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
              <span className="font-medium text-teal-800">{listing.city}</span>
              <span aria-hidden="true">·</span>
              <span>{listing.locality}</span>
              <span aria-hidden="true">·</span>
              <span>{listing.genderPolicy}</span>
              <span aria-hidden="true">·</span>
              <span>{listing.foodOption}</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight text-balance">
              {listing.title}
            </h1>
            <p className="flex items-start gap-2 text-sm text-slate-600">
              <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{listing.address}</span>
            </p>
          </div>

          {/* Interactive Photo Gallery */}
          <div className="space-y-3">
            <div className="relative aspect-[16/10] w-full bg-slate-100 rounded-xl overflow-hidden border border-slate-200/80">
              <ResilientImage
                src={photos[activePhotoIndex] || ''}
                alt={`${listing.title} — photo ${activePhotoIndex + 1}`}
                fallbackTitle={listing.title}
                loading="eager"
                className="w-full h-full object-cover"
              />
              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrevPhoto}
                    aria-label="Previous photo"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-slate-800 flex items-center justify-center shadow-sm transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextPhoto}
                    aria-label="Next photo"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-slate-800 flex items-center justify-center shadow-sm transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                  <div className="absolute bottom-3 right-3 px-3 py-1 rounded-md bg-slate-950/75 text-xs font-medium text-white tabular-nums">
                    {activePhotoIndex + 1} / {photos.length}
                  </div>
                </>
              )}
            </div>

            {photos.length > 1 && (
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5">
                {photos.map((photo, idx) => (
                  <button
                    key={`${photo}-${idx}`}
                    type="button"
                    onClick={() => setActivePhotoIndex(idx)}
                    className={`aspect-[4/3] rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                      idx === activePhotoIndex
                        ? 'border-teal-800 opacity-100'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <ResilientImage
                      src={photo}
                      alt={`${listing.title} thumbnail ${idx + 1}`}
                      fallbackTitle={`Photo ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* About Property */}
          <section className="bg-white border border-slate-200/90 rounded-xl p-6 space-y-3">
            <h2 className="font-display text-xl font-semibold text-slate-900">
              About this residence
            </h2>
            <p className="text-slate-600 text-[15px] leading-relaxed max-w-prose">
              {listing.description}
            </p>
            <div className="pt-4 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-xs text-slate-500">Security Deposit</p>
                <p className="font-semibold text-slate-900 tabular-nums mt-0.5">
                  {formatINR(listing.securityDeposit)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Notice Period</p>
                <p className="font-semibold text-slate-900 tabular-nums mt-0.5">
                  {listing.noticePeriodDays} days
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Meal Plan</p>
                <p className="font-semibold text-slate-900 mt-0.5">{listing.foodOption}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Availability</p>
                <p className="font-semibold text-slate-900 tabular-nums mt-0.5">
                  {listing.availableNow ? `${totalBeds} beds open` : 'Waitlist only'}
                </p>
              </div>
            </div>
          </section>

          {/* Room Sharing & Rent Table */}
          <section className="bg-white border border-slate-200/90 rounded-xl p-6 space-y-4">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="font-display text-xl font-semibold text-slate-900">
                Room options & monthly rent
              </h2>
              <span className="text-xs text-slate-500">Select a room to prefill your inquiry</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                    <th className="py-3 pr-4">Sharing Type</th>
                    <th className="py-3 px-4">Monthly Rent</th>
                    <th className="py-3 px-4">Deposit</th>
                    <th className="py-3 px-4">Open Beds</th>
                    <th className="py-3 pl-4 text-right">Select</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {listing.roomOptions.map((room) => {
                    const isSelected = room.type === selectedSharing;
                    return (
                      <tr
                        key={room.type}
                        onClick={() => setSelectedSharing(room.type)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-teal-50/60' : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="py-3.5 pr-4 font-semibold text-slate-900">
                          {room.type} Occupancy
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-slate-900 tabular-nums">
                          {formatINR(room.monthlyRent)} / mo
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 tabular-nums">
                          {formatINR(listing.securityDeposit)}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 tabular-nums">
                          {room.availableBeds} {room.availableBeds === 1 ? 'bed' : 'beds'}
                        </td>
                        <td className="py-3.5 pl-4 text-right">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedSharing(room.type);
                            }}
                            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-teal-800 text-white'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            }`}
                          >
                            {isSelected ? 'Selected' : 'Choose'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Included Amenities */}
          <section className="bg-white border border-slate-200/90 rounded-xl p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-slate-900">
              Included amenities
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-sm text-slate-700">
              {listing.amenities.map((amenity) => (
                <li key={amenity} className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" />
                  <span>{amenity}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Location & House Rules */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <section className="bg-white border border-slate-200/90 rounded-xl p-6 space-y-3">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Location & transit
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed">{listing.address}</p>
              <p className="text-sm text-slate-500">
                <span className="font-medium text-slate-700">Landmark: </span>
                {listing.landmark}
              </p>
              <div className="pt-2">
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-800 hover:text-teal-950 transition-colors"
                >
                  <span>Open address on Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </section>

            <section className="bg-white border border-slate-200/90 rounded-xl p-6 space-y-3">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                House rules
              </h2>
              <dl className="space-y-2.5 text-sm">
                <div>
                  <dt className="text-xs text-slate-500">Entry & Gate Timings</dt>
                  <dd className="text-slate-800 mt-0.5">{listing.houseRules.gateTimings}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Visitors</dt>
                  <dd className="text-slate-800 mt-0.5">{listing.houseRules.visitorsPolicy}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Smoking Policy</dt>
                  <dd className="text-slate-800 mt-0.5">{listing.houseRules.smokingPolicy}</dd>
                </div>
              </dl>
            </section>
          </div>
        </div>

        {/* Right Column: Contiguous Sticky Contact & Direct Inquiry Module */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
          <div className="bg-white border border-slate-200/90 rounded-xl p-6 space-y-6">
            {/* Selected Pricing Summary */}
            <div className="pb-5 border-b border-slate-100 space-y-1">
              <p className="text-xs font-medium text-slate-500">
                {currentRoom ? `${currentRoom.type} occupancy rent` : 'Monthly rent'}
              </p>
              <div className="flex items-baseline gap-2">
                <span className="font-display text-3xl font-bold text-slate-900 tabular-nums">
                  {formatINR(currentRoom?.monthlyRent || 0)}
                </span>
                <span className="text-sm text-slate-500">/ month</span>
              </div>
              <p className="text-xs text-slate-500 tabular-nums">
                Deposit {formatINR(listing.securityDeposit)} · {listing.noticePeriodDays}-day notice · Zero brokerage
              </p>
            </div>

            {/* Direct Landlord Contact Block */}
            <div className="pb-5 border-b border-slate-100 space-y-3">
              <div>
                <p className="text-xs text-slate-500">Direct landlord contact</p>
                <p className="font-semibold text-slate-900 text-base mt-0.5">
                  {listing.landlord.name}
                </p>
                <p className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Available {listing.landlord.responseHours}</span>
                </p>
              </div>

              <div className="space-y-2">
                {showPhone ? (
                  <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                    <a
                      href={`tel:${listing.landlord.phone.replace(/\s+/g, '')}`}
                      className="text-sm font-semibold text-slate-900 tabular-nums hover:text-teal-800"
                    >
                      {listing.landlord.phone}
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopy(listing.landlord.phone, 'phone')}
                      className="inline-flex items-center gap-1 text-xs font-medium text-teal-800 hover:text-teal-950 cursor-pointer"
                    >
                      {copiedField === 'phone' ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowPhone(true)}
                    className="w-full h-11 px-4 inline-flex items-center justify-center gap-2 text-sm font-semibold text-teal-900 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-lg transition-colors cursor-pointer"
                  >
                    <Phone className="w-4 h-4" aria-hidden="true" />
                    <span>Show Landlord Phone Number</span>
                  </button>
                )}

                <div className="flex items-center justify-between gap-2 px-3.5 py-2 text-xs text-slate-600 bg-slate-50/70 rounded-lg border border-slate-100">
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                    <span className="truncate">{listing.landlord.email}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(listing.landlord.email, 'email')}
                    className="text-teal-800 hover:text-teal-950 font-medium shrink-0 cursor-pointer"
                  >
                    {copiedField === 'email' ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>
            </div>

            {/* Direct Message / Visit Request Form */}
            {submittedInquiry ? (
              <div className="p-4 bg-teal-50/70 border border-teal-200 rounded-lg space-y-3">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-teal-800 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-teal-950">
                      Inquiry sent to {listing.landlord.name}
                    </p>
                    <p className="text-xs text-teal-900/80">
                      Reference <span className="font-mono font-medium">{submittedInquiry.id.toUpperCase()}</span> — Requesting{' '}
                      {submittedInquiry.preferredSharing} occupancy from {submittedInquiry.moveInDate}.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={onGoToInquiries}
                    className="px-3.5 py-2 text-xs font-semibold text-white bg-teal-800 hover:bg-teal-900 rounded-md transition-colors cursor-pointer"
                  >
                    View in Inquiries
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubmittedInquiry(null)}
                    className="text-xs font-medium text-teal-900 hover:underline cursor-pointer"
                  >
                    Send another message
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleInquirySubmit} className="space-y-3.5">
                <h3 className="font-display text-base font-semibold text-slate-900">
                  Message landlord or schedule a visit
                </h3>

                {formError && (
                  <p role="alert" className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                    {formError}
                  </p>
                )}

                <div>
                  <label htmlFor="inq-name" className="block text-xs font-medium text-slate-600 mb-1">
                    Your Full Name
                  </label>
                  <input
                    id="inq-name"
                    type="text"
                    required
                    value={tenantName}
                    onChange={(e) => setTenantName(e.target.value)}
                    placeholder="e.g. Priya Sharma"
                    className="w-full h-10 px-3 text-sm border border-slate-200 rounded-lg focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="inq-phone" className="block text-xs font-medium text-slate-600 mb-1">
                      Phone Number
                    </label>
                    <input
                      id="inq-phone"
                      type="tel"
                      required
                      value={tenantPhone}
                      onChange={(e) => setTenantPhone(e.target.value)}
                      placeholder="+91 98XXX XXXXX"
                      className="w-full h-10 px-3 text-sm border border-slate-200 rounded-lg focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
                    />
                  </div>
                  <div>
                    <label htmlFor="inq-date" className="block text-xs font-medium text-slate-600 mb-1">
                      Move-in Date
                    </label>
                    <input
                      id="inq-date"
                      type="date"
                      value={moveInDate}
                      onChange={(e) => setMoveInDate(e.target.value)}
                      className="w-full h-10 px-3 text-sm border border-slate-200 rounded-lg focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="inq-email" className="block text-xs font-medium text-slate-600 mb-1">
                      Email (optional)
                    </label>
                    <input
                      id="inq-email"
                      type="email"
                      value={tenantEmail}
                      onChange={(e) => setTenantEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full h-10 px-3 text-sm border border-slate-200 rounded-lg focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
                    />
                  </div>
                  <div>
                    <label htmlFor="inq-sharing" className="block text-xs font-medium text-slate-600 mb-1">
                      Preferred Room
                    </label>
                    <select
                      id="inq-sharing"
                      value={selectedSharing}
                      onChange={(e) => setSelectedSharing(e.target.value as SharingType)}
                      className="w-full h-10 px-3 text-sm border border-slate-200 rounded-lg bg-white focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
                    >
                      {listing.roomOptions.map((r) => (
                        <option key={r.type} value={r.type}>
                          {r.type} ({formatINR(r.monthlyRent)})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="inq-msg" className="block text-xs font-medium text-slate-600 mb-1">
                    Message
                  </label>
                  <textarea
                    id="inq-msg"
                    rows={3}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Ask about room availability, meal timings, or request a visit slot..."
                    className="w-full p-3 text-sm border border-slate-200 rounded-lg focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full h-11 px-4 text-sm font-semibold text-white bg-teal-800 hover:bg-teal-900 rounded-lg transition-colors cursor-pointer"
                >
                  Send Direct Inquiry
                </button>
              </form>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
