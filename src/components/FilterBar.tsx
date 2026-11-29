import { useState } from 'react';
import { Search, SlidersHorizontal, RotateCcw, ChevronDown, ChevronUp } from 'lucide-react';
import {
  AmenityKey,
  FilterState,
  GenderPolicy,
  SharingType,
  SortOption,
} from '../types/pg';
import { ALL_AMENITIES, formatINR } from '../data/seedListings';

interface FilterBarProps {
  filters: FilterState;
  availableCities: string[];
  totalResults: number;
  onChange: (next: FilterState) => void;
  onReset: () => void;
}

const GENDER_OPTIONS: (GenderPolicy | 'All')[] = ['All', 'Men', 'Women', 'Co-ed'];
const SHARING_OPTIONS: (SharingType | 'All')[] = ['All', 'Single', 'Double', 'Triple'];
const RENT_CEILINGS = [10000, 15000, 20000, 25000, 35000];

export function FilterBar({
  filters,
  availableCities,
  totalResults,
  onChange,
  onReset,
}: FilterBarProps) {
  const [showAmenities, setShowAmenities] = useState(false);

  const activeFilterCount =
    (filters.query.trim() ? 1 : 0) +
    (filters.city !== 'All' ? 1 : 0) +
    (filters.gender !== 'All' ? 1 : 0) +
    (filters.sharing !== 'All' ? 1 : 0) +
    (filters.maxRent < 35000 ? 1 : 0) +
    (filters.foodIncludedOnly ? 1 : 0) +
    (filters.availableOnly ? 1 : 0) +
    filters.amenities.length;

  const toggleAmenity = (amenity: AmenityKey) => {
    const exists = filters.amenities.includes(amenity);
    const nextAmenities = exists
      ? filters.amenities.filter((a) => a !== amenity)
      : [...filters.amenities, amenity];
    onChange({ ...filters, amenities: nextAmenities });
  };

  return (
    <section
      aria-label="Filter PG listings"
      className="bg-white border border-slate-200/90 rounded-xl p-5 sm:p-6 space-y-5"
    >
      {/* Row 1: Search, City, Budget Ceiling, Sort */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-5 relative">
          <label htmlFor="pg-filter-search" className="block text-xs font-medium text-slate-600 mb-1.5">
            Search location, landmark, or PG name
          </label>
          <div className="relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="pg-filter-search"
              type="text"
              value={filters.query}
              onChange={(e) => onChange({ ...filters, query: e.target.value })}
              placeholder="e.g. Koramangala, Baner, Metro, Cedar Grove..."
              className="w-full h-11 pl-10 pr-4 text-sm bg-slate-50/70 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15 transition-colors"
            />
          </div>
        </div>

        <div className="md:col-span-2">
          <label htmlFor="pg-filter-city" className="block text-xs font-medium text-slate-600 mb-1.5">
            City
          </label>
          <select
            id="pg-filter-city"
            value={filters.city}
            onChange={(e) => onChange({ ...filters, city: e.target.value })}
            className="w-full h-11 px-3 text-sm bg-slate-50/70 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15 cursor-pointer"
          >
            <option value="All">All Cities</option>
            {availableCities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label htmlFor="pg-filter-rent" className="block text-xs font-medium text-slate-600 mb-1.5">
            Max Monthly Rent
          </label>
          <select
            id="pg-filter-rent"
            value={filters.maxRent}
            onChange={(e) => onChange({ ...filters, maxRent: Number(e.target.value) })}
            className="w-full h-11 px-3 text-sm bg-slate-50/70 border border-slate-200 rounded-lg text-slate-900 tabular-nums focus:bg-white focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15 cursor-pointer"
          >
            {RENT_CEILINGS.map((ceiling) => (
              <option key={ceiling} value={ceiling}>
                {ceiling === 35000 ? 'Any Budget' : `Up to ${formatINR(ceiling)}`}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <label htmlFor="pg-filter-sort" className="block text-xs font-medium text-slate-600 mb-1.5">
            Sort By
          </label>
          <select
            id="pg-filter-sort"
            value={filters.sortBy}
            onChange={(e) => onChange({ ...filters, sortBy: e.target.value as SortOption })}
            className="w-full h-11 px-3 text-sm bg-slate-50/70 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15 cursor-pointer"
          >
            <option value="newest">Newest Listed</option>
            <option value="rent-asc">Monthly Rent: Low to High</option>
            <option value="rent-desc">Monthly Rent: High to Low</option>
            <option value="deposit-asc">Security Deposit: Low to High</option>
          </select>
        </div>
      </div>

      {/* Row 2: Interactive segmented filters for Gender, Sharing, Meals, Availability, Amenities */}
      <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          {/* Gender segmented control */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">Gender</span>
            <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg">
              {GENDER_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => onChange({ ...filters, gender: opt })}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filters.gender === opt
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* Room Sharing segmented control */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">Sharing</span>
            <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg">
              {SHARING_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => onChange({ ...filters, sharing: opt })}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filters.sharing === opt
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* Meals Included & Available Now checkboxes */}
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={filters.foodIncludedOnly}
              onChange={(e) => onChange({ ...filters, foodIncludedOnly: e.target.checked })}
              className="w-4 h-4 rounded border-slate-300 text-teal-800 focus:ring-teal-700 cursor-pointer"
            />
            Meals included
          </label>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={filters.availableOnly}
              onChange={(e) => onChange({ ...filters, availableOnly: e.target.checked })}
              className="w-4 h-4 rounded border-slate-300 text-teal-800 focus:ring-teal-700 cursor-pointer"
            />
            Available now
          </label>
        </div>

        {/* Amenities toggle + Result count + Reset */}
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setShowAmenities((prev) => !prev)}
            aria-expanded={showAmenities}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              Amenities{filters.amenities.length > 0 ? ` (${filters.amenities.length})` : ''}
            </span>
            {showAmenities ? (
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>

          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-800 hover:text-teal-950 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset ({activeFilterCount})</span>
            </button>
          )}

          <span className="text-xs text-slate-500 tabular-nums whitespace-nowrap shrink-0">
            {totalResults} {totalResults === 1 ? 'residence' : 'residences'}
          </span>
        </div>
      </div>

      {/* Expandable Amenities Filter Panel */}
      {showAmenities && (
        <div className="pt-4 border-t border-slate-100">
          <p className="text-xs font-medium text-slate-600 mb-3">
            Require specific amenities
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
            {ALL_AMENITIES.map((amenity) => {
              const selected = filters.amenities.includes(amenity);
              return (
                <button
                  key={amenity}
                  type="button"
                  onClick={() => toggleAmenity(amenity)}
                  aria-pressed={selected}
                  className={`px-3 py-2 text-xs font-medium rounded-lg border text-left transition-colors cursor-pointer ${
                    selected
                      ? 'bg-teal-50 border-teal-700 text-teal-900'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {amenity}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
