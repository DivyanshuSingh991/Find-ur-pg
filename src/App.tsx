import { useState, useMemo, useEffect, useRef, FormEvent } from 'react';
import { Search, ArrowRight, RotateCcw, Check } from 'lucide-react';
import {
  FilterState,
  InquiryStatus,
  PGListing,
  TenantInquiry,
  ViewTab,
} from './types/pg';
import {
  HERO_IMAGE_PATH,
  getStartingRent,
  getTotalAvailableBeds,
  loadInquiries,
  loadListings,
  loadSavedIds,
  resetDummyDatabase,
  saveInquiries,
  saveListings,
  saveSavedIds,
} from './data/seedListings';
import { Navbar } from './components/Navbar';
import { FilterBar } from './components/FilterBar';
import { ListingCard } from './components/ListingCard';
import { ListingDetailView } from './components/ListingDetailView';
import { LandlordPortalView } from './components/LandlordPortalView';
import { SavedListingsView } from './components/SavedListingsView';
import { InquiriesView } from './components/InquiriesView';
import { ResilientImage } from './components/ResilientImage';

const DEFAULT_FILTERS: FilterState = {
  query: '',
  city: 'All',
  gender: 'All',
  sharing: 'All',
  maxRent: 35000,
  foodIncludedOnly: false,
  availableOnly: false,
  amenities: [],
  sortBy: 'newest',
};

export default function App() {
  const [listings, setListings] = useState<PGListing[]>(() => loadListings());
  const [inquiries, setInquiries] = useState<TenantInquiry[]>(() => loadInquiries());
  const [savedIds, setSavedIds] = useState<string[]>(() => loadSavedIds());

  const [activeTab, setActiveTab] = useState<ViewTab>('browse');
  const [selectedListingId, setSelectedListingId] = useState<string | null>(null);
  const [landlordInitialSubTab, setLandlordInitialSubTab] = useState<'create' | 'manage'>('create');
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [heroSearchInput, setHeroSearchInput] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const listingsSectionRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveListings(listings);
  }, [listings]);

  useEffect(() => {
    saveInquiries(inquiries);
  }, [inquiries]);

  useEffect(() => {
    saveSavedIds(savedIds);
  }, [savedIds]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  const availableCities = useMemo(() => {
    const citySet = new Set(listings.map((l) => l.city));
    return Array.from(citySet).sort();
  }, [listings]);

  const filteredListings = useMemo(() => {
    const q = filters.query.trim().toLowerCase();

    const matched = listings.filter((item) => {
      if (q) {
        const searchable = [
          item.title,
          item.city,
          item.locality,
          item.address,
          item.landmark,
          item.description,
          item.landlord.name,
        ]
          .join(' ')
          .toLowerCase();
        if (!searchable.includes(q)) return false;
      }

      if (filters.city !== 'All' && item.city !== filters.city) return false;
      if (filters.gender !== 'All' && item.genderPolicy !== filters.gender) return false;

      if (filters.sharing !== 'All') {
        const hasSharing = item.roomOptions.some((r) => r.type === filters.sharing);
        if (!hasSharing) return false;
      }

      if (filters.maxRent < 35000) {
        const relevantRent =
          filters.sharing !== 'All'
            ? item.roomOptions.find((r) => r.type === filters.sharing)?.monthlyRent ??
              getStartingRent(item)
            : getStartingRent(item);
        if (relevantRent > filters.maxRent) return false;
      }

      if (filters.foodIncludedOnly && item.foodOption !== 'Meals Included') return false;
      if (filters.availableOnly && !item.availableNow) return false;

      if (filters.amenities.length > 0) {
        const hasAll = filters.amenities.every((a) => item.amenities.includes(a));
        if (!hasAll) return false;
      }

      return true;
    });

    return [...matched].sort((a, b) => {
      switch (filters.sortBy) {
        case 'rent-asc':
          return getStartingRent(a) - getStartingRent(b);
        case 'rent-desc':
          return getStartingRent(b) - getStartingRent(a);
        case 'deposit-asc':
          return a.securityDeposit - b.securityDeposit;
        case 'newest':
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });
  }, [listings, filters]);

  const selectedListing = useMemo(
    () => (selectedListingId ? listings.find((l) => l.id === selectedListingId) || null : null),
    [listings, selectedListingId]
  );

  const savedListings = useMemo(
    () => listings.filter((l) => savedIds.includes(l.id)),
    [listings, savedIds]
  );

  const newInquiriesCount = useMemo(
    () => inquiries.filter((i) => i.status === 'New').length,
    [inquiries]
  );

  const totalOpenBeds = useMemo(
    () => listings.reduce((sum, l) => sum + (l.availableNow ? getTotalAvailableBeds(l) : 0), 0),
    [listings]
  );

  const handleNavigate = (tab: ViewTab) => {
    setSelectedListingId(null);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenLandlordCreate = () => {
    setSelectedListingId(null);
    setLandlordInitialSubTab('create');
    setActiveTab('landlord');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectListing = (listing: PGListing) => {
    setSelectedListingId(listing.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleSave = (id: string) => {
    setSavedIds((prev) => {
      const exists = prev.includes(id);
      showToast(exists ? 'Removed from saved PGs' : 'Saved to your shortlist');
      return exists ? prev.filter((item) => item !== id) : [...prev, id];
    });
  };

  const handleHeroSearch = (e: FormEvent) => {
    e.preventDefault();
    setFilters((prev) => ({ ...prev, query: heroSearchInput }));
    listingsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleQuickCitySelect = (city: string) => {
    setFilters((prev) => ({ ...prev, city }));
    listingsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSaveListing = (listing: PGListing, isEdit: boolean) => {
    setListings((prev) => {
      if (isEdit) {
        return prev.map((item) => (item.id === listing.id ? listing : item));
      }
      return [listing, ...prev];
    });
    showToast(isEdit ? `Updated "${listing.title}"` : `Published "${listing.title}"`);
  };

  const handleDeleteListing = (id: string) => {
    const target = listings.find((l) => l.id === id);
    setListings((prev) => prev.filter((item) => item.id !== id));
    setSavedIds((prev) => prev.filter((itemId) => itemId !== id));
    if (selectedListingId === id) setSelectedListingId(null);
    showToast(target ? `Deleted "${target.title}"` : 'Listing deleted');
  };

  const handleToggleAvailability = (id: string) => {
    setListings((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, availableNow: !item.availableNow } : item
      )
    );
    showToast('Updated property availability');
  };

  const handleSubmitInquiry = (
    draft: Omit<TenantInquiry, 'id' | 'status' | 'createdAt' | 'replies'>
  ): TenantInquiry => {
    const created: TenantInquiry = {
      ...draft,
      id: `inq-${Date.now().toString().slice(-5)}`,
      status: 'New',
      createdAt: new Date().toISOString(),
      replies: [],
    };
    setInquiries((prev) => [created, ...prev]);
    showToast(`Direct inquiry sent to ${draft.landlordName}`);
    return created;
  };

  const handleUpdateInquiryStatus = (inquiryId: string, status: InquiryStatus) => {
    setInquiries((prev) =>
      prev.map((inq) => (inq.id === inquiryId ? { ...inq, status } : inq))
    );
    showToast(`Inquiry marked as ${status}`);
  };

  const handleAddInquiryReply = (inquiryId: string, text: string) => {
    setInquiries((prev) =>
      prev.map((inq) =>
        inq.id === inquiryId
          ? {
              ...inq,
              status: inq.status === 'New' ? 'Contacted' : inq.status,
              replies: [
                ...inq.replies,
                {
                  id: `rep-${Date.now()}`,
                  sender: 'Landlord',
                  text,
                  sentAt: new Date().toISOString(),
                },
              ],
            }
          : inq
      )
    );
    showToast('Reply added to inquiry thread');
  };

  const handleResetDemoData = () => {
    const fresh = resetDummyDatabase();
    setListings(fresh.listings);
    setInquiries(fresh.inquiries);
    setSavedIds(fresh.savedIds);
    setFilters(DEFAULT_FILTERS);
    setHeroSearchInput('');
    showToast('Demo listings and inquiries restored');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-slate-900">
      <Navbar
        activeTab={activeTab}
        savedCount={savedIds.length}
        newInquiriesCount={newInquiriesCount}
        onNavigate={handleNavigate}
        onListProperty={handleOpenLandlordCreate}
      />

      <main className="flex-1">
        {selectedListing ? (
          <ListingDetailView
            listing={selectedListing}
            isSaved={savedIds.includes(selectedListing.id)}
            onBack={() => setSelectedListingId(null)}
            onToggleSave={handleToggleSave}
            onSubmitInquiry={handleSubmitInquiry}
            onGoToInquiries={() => handleNavigate('inquiries')}
          />
        ) : activeTab === 'saved' ? (
          <SavedListingsView
            listings={savedListings}
            onToggleSave={handleToggleSave}
            onSelectListing={handleSelectListing}
            onBrowseAll={() => handleNavigate('browse')}
          />
        ) : activeTab === 'landlord' ? (
          <LandlordPortalView
            listings={listings}
            initialSubTab={landlordInitialSubTab}
            onSaveListing={handleSaveListing}
            onDeleteListing={handleDeleteListing}
            onToggleAvailability={handleToggleAvailability}
            onSelectListing={handleSelectListing}
            onResetDemoData={handleResetDemoData}
          />
        ) : activeTab === 'inquiries' ? (
          <InquiriesView
            inquiries={inquiries}
            listings={listings}
            onUpdateStatus={handleUpdateInquiryStatus}
            onAddReply={handleAddInquiryReply}
            onOpenListing={handleSelectListing}
            onBrowseAll={() => handleNavigate('browse')}
          />
        ) : (
          /* Default Browse View */
          <>
            {/* Section 1: Split Architectural Hero */}
            <section className="bg-white border-b border-slate-200/80">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
                  {/* Left column: Value prop + quick search */}
                  <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
                    <div className="space-y-4">
                      <p className="text-xs font-semibold text-teal-800 tracking-wide">
                        Direct PG rentals across Indian metro hubs
                      </p>
                      <h1 className="font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold text-slate-900 leading-[1.08] tracking-tight text-balance">
                        Find a sunlit, verified PG without middlemen.
                      </h1>
                      <p className="text-base text-slate-600 leading-relaxed max-w-xl">
                        Filter residences by city, monthly rent, meal plan, and occupancy type. Inspect room tariffs transparently and reach landlords directly.
                      </p>
                    </div>

                    {/* Direct search bar */}
                    <form
                      onSubmit={handleHeroSearch}
                      className="flex flex-col sm:flex-row gap-2.5 max-w-xl"
                    >
                      <div className="relative flex-1">
                        <Search
                          className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                          aria-hidden="true"
                        />
                        <input
                          type="text"
                          value={heroSearchInput}
                          onChange={(e) => setHeroSearchInput(e.target.value)}
                          placeholder="Search Koramangala, Baner, Bandra, Metro..."
                          aria-label="Search PGs by locality, city, or landmark"
                          className="w-full h-12 pl-10 pr-4 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
                        />
                      </div>
                      <button
                        type="submit"
                        className="h-12 px-6 text-sm font-semibold text-white bg-teal-800 hover:bg-teal-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Search PGs
                      </button>
                    </form>

                    {/* Quick city links as clean text */}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
                      <span>Popular hubs:</span>
                      {availableCities.slice(0, 5).map((city) => (
                        <button
                          key={city}
                          type="button"
                          onClick={() => handleQuickCitySelect(city)}
                          className="font-medium text-slate-700 hover:text-teal-800 underline-offset-4 hover:underline transition-colors cursor-pointer"
                        >
                          {city}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Right column: Full-height architectural lounge image */}
                  <div className="lg:col-span-6">
                    <div className="aspect-[16/10] lg:aspect-auto lg:h-full min-h-[280px] rounded-xl overflow-hidden border border-slate-200/80 bg-slate-100">
                      <ResilientImage
                        src={HERO_IMAGE_PATH}
                        alt="Sunlit shared co-living PG lounge with oak study tables and large windows"
                        fallbackTitle="Find Your PG Residences"
                        loading="eager"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>

                {/* Full-width 4-column summary strip below hero split */}
                <div className="pt-8 border-t border-slate-100 grid grid-cols-2 lg:grid-cols-4 gap-6">
                  <div>
                    <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                      {listings.length}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">Active PG residences listed</p>
                  </div>
                  <div>
                    <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                      {totalOpenBeds}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">Open beds ready for move-in</p>
                  </div>
                  <div>
                    <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                      {availableCities.length}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">Metro cities covered</p>
                  </div>
                  <div>
                    <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                      0%
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">Brokerage — direct landlord contact</p>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 2: Filter & Browse PG Collection */}
            <div
              ref={listingsSectionRef}
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8"
            >
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-1">
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                    Explore available PG rentals
                  </h2>
                  <p className="text-sm text-slate-600">
                    Click any residence to inspect full room tariffs, location details, and message the landlord directly.
                  </p>
                </div>
              </div>

              <FilterBar
                filters={filters}
                availableCities={availableCities}
                totalResults={filteredListings.length}
                onChange={setFilters}
                onReset={() => {
                  setFilters(DEFAULT_FILTERS);
                  setHeroSearchInput('');
                }}
              />

              {filteredListings.length === 0 ? (
                <div className="bg-white border border-slate-200/90 rounded-xl p-12 text-center space-y-4">
                  <h3 className="font-display text-xl font-semibold text-slate-900">
                    No PG listings match your current filters
                  </h3>
                  <p className="text-sm text-slate-600 max-w-md mx-auto">
                    Try widening your monthly budget ceiling, removing a required amenity, or clearing your search keyword.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setFilters(DEFAULT_FILTERS);
                      setHeroSearchInput('');
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-teal-800 hover:bg-teal-900 rounded-lg transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    <span>Reset all filters</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-7">
                  {filteredListings.map((listing) => (
                    <ListingCard
                      key={listing.id}
                      listing={listing}
                      isSaved={savedIds.includes(listing.id)}
                      onToggleSave={handleToggleSave}
                      onSelect={handleSelectListing}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Section 3: Landlord Callout */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
              <div className="bg-white border border-slate-200/90 rounded-xl p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-2 max-w-2xl">
                  <p className="text-xs font-semibold text-teal-800">For property owners & wardens</p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
                    Have vacant beds? Publish your PG in minutes.
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Upload room photos, set Single, Double, or Triple sharing rents, specify house rules, and receive direct visit inquiries from verified prospective tenants.
                  </p>
                </div>
                <div className="shrink-0">
                  <button
                    type="button"
                    onClick={handleOpenLandlordCreate}
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-teal-800 hover:bg-teal-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Post Your PG Listing</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="bg-white border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="font-display text-sm font-bold text-slate-900">Find Your PG</span>
            <span aria-hidden="true">·</span>
            <span>Direct PG discovery & landlord listing directory</span>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => handleNavigate('browse')}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Browse PGs
            </button>
            <button
              type="button"
              onClick={handleOpenLandlordCreate}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              List Your PG
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('inquiries')}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Inquiries
            </button>
            <button
              type="button"
              onClick={handleResetDemoData}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Reset Demo Data
            </button>
          </div>
        </div>
      </footer>

      {/* Subtle Toast Confirmation */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3 bg-slate-900 text-white text-sm font-medium rounded-lg shadow-lg"
        >
          <Check className="w-4 h-4 text-teal-400 shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
