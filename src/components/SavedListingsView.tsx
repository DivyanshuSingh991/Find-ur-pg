import { Heart, ArrowRight } from 'lucide-react';
import { PGListing } from '../types/pg';
import { formatINR, getStartingRent, getTotalAvailableBeds } from '../data/seedListings';
import { ListingCard } from './ListingCard';

interface SavedListingsViewProps {
  listings: PGListing[];
  onToggleSave: (id: string) => void;
  onSelectListing: (listing: PGListing) => void;
  onBrowseAll: () => void;
}

export function SavedListingsView({
  listings,
  onToggleSave,
  onSelectListing,
  onBrowseAll,
}: SavedListingsViewProps) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="space-y-1.5 border-b border-slate-200 pb-6">
        <h1 className="font-display text-3xl font-bold text-slate-900 tracking-tight">
          Saved PGs
        </h1>
        <p className="text-sm text-slate-600">
          Compare rent, deposit, meals, and commute landmarks across your shortlisted residences before contacting landlords.
        </p>
      </div>

      {listings.length === 0 ? (
        <div className="bg-white border border-slate-200/90 rounded-xl p-12 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
            <Heart className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h2 className="font-display text-xl font-semibold text-slate-900">
              No saved listings yet
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Tap the heart icon on any PG card to shortlist residences and compare their monthly tariffs side-by-side here.
            </p>
          </div>
          <button
            type="button"
            onClick={onBrowseAll}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-teal-800 hover:bg-teal-900 rounded-lg transition-colors cursor-pointer"
          >
            <span>Browse PG Listings</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-7">
            {listings.map((item) => (
              <ListingCard
                key={item.id}
                listing={item}
                isSaved
                onToggleSave={onToggleSave}
                onSelect={onSelectListing}
              />
            ))}
          </div>

          {/* Side-by-side comparison table */}
          {listings.length >= 2 && (
            <section className="bg-white border border-slate-200/90 rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200">
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  Side-by-side comparison
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                      <th className="py-3 px-6">Residence</th>
                      <th className="py-3 px-4">Location</th>
                      <th className="py-3 px-4">Starting Rent</th>
                      <th className="py-3 px-4">Deposit</th>
                      <th className="py-3 px-4">Gender</th>
                      <th className="py-3 px-4">Meals</th>
                      <th className="py-3 px-4">Open Beds</th>
                      <th className="py-3 px-6 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {listings.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/60">
                        <td className="py-3.5 px-6 font-semibold text-slate-900">{item.title}</td>
                        <td className="py-3.5 px-4 text-slate-600">
                          {item.locality}, {item.city}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-slate-900 tabular-nums">
                          {formatINR(getStartingRent(item))}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 tabular-nums">
                          {formatINR(item.securityDeposit)}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600">{item.genderPolicy}</td>
                        <td className="py-3.5 px-4 text-slate-600">{item.foodOption}</td>
                        <td className="py-3.5 px-4 text-slate-600 tabular-nums">
                          {getTotalAvailableBeds(item)}
                        </td>
                        <td className="py-3.5 px-6 text-right">
                          <button
                            type="button"
                            onClick={() => onSelectListing(item)}
                            className="text-xs font-semibold text-teal-800 hover:text-teal-950 cursor-pointer"
                          >
                            Contact landlord
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
