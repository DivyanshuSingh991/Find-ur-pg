import { Heart, MapPin } from 'lucide-react';
import { PGListing } from '../types/pg';
import { formatINR, getStartingRent, getTotalAvailableBeds } from '../data/seedListings';
import { ResilientImage } from './ResilientImage';

interface ListingCardProps {
  listing: PGListing;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onSelect: (listing: PGListing) => void;
}

export function ListingCard({
  listing,
  isSaved,
  onToggleSave,
  onSelect,
}: ListingCardProps) {
  const startingRent = getStartingRent(listing);
  const availableBeds = getTotalAvailableBeds(listing);
  const sharingSummary = listing.roomOptions.map((r) => r.type).join(' / ');
  const topHighlights = listing.amenities.slice(0, 3);

  return (
    <article className="group bg-white border border-slate-200/90 rounded-xl overflow-hidden transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md flex flex-col">
      {/* 4:3 architectural photography container */}
      <div className="relative aspect-[4/3] w-full bg-slate-100 overflow-hidden">
        <button
          type="button"
          onClick={() => onSelect(listing)}
          className="block w-full h-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-teal-800"
          aria-label={`View details for ${listing.title}`}
        >
          <ResilientImage
            src={listing.images[0] || ''}
            alt={`${listing.title} in ${listing.locality}, ${listing.city}`}
            fallbackTitle={listing.title}
            className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          />
        </button>

        {/* Shortlist action button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(listing.id);
          }}
          aria-label={isSaved ? `Remove ${listing.title} from saved` : `Save ${listing.title}`}
          aria-pressed={isSaved}
          className={`absolute top-3 right-3 w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800 ${
            isSaved
              ? 'bg-white text-rose-600 shadow-sm'
              : 'bg-white/90 text-slate-700 hover:bg-white hover:text-slate-900 shadow-sm'
          }`}
        >
          <Heart className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} strokeWidth={2} />
        </button>

        {!listing.availableNow && (
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/40 to-transparent px-4 py-2.5">
            <span className="text-xs font-medium text-white">Currently Full — Waitlist Open</span>
          </div>
        )}
      </div>

      {/* Card body: zero pill enclosures, clean typographic metadata */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          {/* Quiet unboxed metadata kicker */}
          <div className="flex items-center flex-wrap gap-1.5 text-xs text-slate-500">
            <span className="font-medium text-slate-700">{listing.city}</span>
            <span aria-hidden="true">·</span>
            <span>{listing.genderPolicy}</span>
            <span aria-hidden="true">·</span>
            <span>{listing.foodOption}</span>
          </div>

          <button
            type="button"
            onClick={() => onSelect(listing)}
            className="block text-left cursor-pointer group/title focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800"
          >
            <h3 className="font-display text-lg font-semibold text-slate-900 leading-snug group-hover/title:text-teal-800 transition-colors">
              {listing.title}
            </h3>
          </button>

          <p className="flex items-start gap-1.5 text-sm text-slate-600 leading-snug">
            <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
            <span className="line-clamp-1">
              {listing.locality} — {listing.landmark}
            </span>
          </p>
        </div>

        <div className="pt-3.5 border-t border-slate-100 space-y-2.5">
          <div className="flex items-baseline justify-between gap-3">
            <div>
              <span className="text-lg font-bold text-slate-900 tabular-nums">
                {formatINR(startingRent)}
              </span>
              <span className="text-xs text-slate-500"> / month onwards</span>
            </div>
            <span className="text-xs text-slate-600 whitespace-nowrap shrink-0 tabular-nums">
              {listing.availableNow
                ? `${availableBeds} ${availableBeds === 1 ? 'bed' : 'beds'} open`
                : 'Waitlist'}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
            <span className="truncate">
              {sharingSummary} · {topHighlights.join(' · ')}
            </span>
            <button
              type="button"
              onClick={() => onSelect(listing)}
              className="font-semibold text-teal-800 hover:text-teal-950 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800"
            >
              View details
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
