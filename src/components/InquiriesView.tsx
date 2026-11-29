import { useState, FormEvent } from 'react';
import { MessageSquare, Send, Calendar, Phone, Mail, ExternalLink } from 'lucide-react';
import { InquiryStatus, PGListing, TenantInquiry } from '../types/pg';

interface InquiriesViewProps {
  inquiries: TenantInquiry[];
  listings: PGListing[];
  onUpdateStatus: (inquiryId: string, status: InquiryStatus) => void;
  onAddReply: (inquiryId: string, text: string) => void;
  onOpenListing: (listing: PGListing) => void;
  onBrowseAll: () => void;
}

const STATUS_TABS: (InquiryStatus | 'All')[] = [
  'All',
  'New',
  'Contacted',
  'Visit Scheduled',
  'Archived',
];

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

export function InquiriesView({
  inquiries,
  listings,
  onUpdateStatus,
  onAddReply,
  onOpenListing,
  onBrowseAll,
}: InquiriesViewProps) {
  const [statusFilter, setStatusFilter] = useState<InquiryStatus | 'All'>('All');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const filtered =
    statusFilter === 'All'
      ? inquiries
      : inquiries.filter((inq) => inq.status === statusFilter);

  const handleReplySubmit = (e: FormEvent, inquiryId: string) => {
    e.preventDefault();
    const text = (replyDrafts[inquiryId] || '').trim();
    if (!text) return;
    onAddReply(inquiryId, text);
    setReplyDrafts((prev) => ({ ...prev, [inquiryId]: '' }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl font-bold text-slate-900 tracking-tight">
            Direct Inquiries
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Every direct message sent from a PG property page appears here. Landlords can track visit requests, update inquiry statuses, and reply directly.
          </p>
        </div>

        <div className="inline-flex flex-wrap items-center p-1 bg-slate-100 rounded-lg self-start sm:self-auto">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                statusFilter === tab
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200/90 rounded-xl p-12 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h2 className="font-display text-xl font-semibold text-slate-900">
              No inquiries in this view
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Open any PG listing and submit the Contact Landlord form to create a direct inquiry thread.
            </p>
          </div>
          <button
            type="button"
            onClick={onBrowseAll}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-teal-800 hover:bg-teal-900 rounded-lg transition-colors cursor-pointer"
          >
            Browse PG Listings
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {filtered.map((inq) => {
            const matchedListing = listings.find((l) => l.id === inq.listingId);
            return (
              <article
                key={inq.id}
                className="bg-white border border-slate-200/90 rounded-xl p-6 space-y-5"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-slate-100 pb-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-medium text-slate-700">
                        {inq.id.toUpperCase()}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>Received {formatDate(inq.createdAt)}</span>
                      <span aria-hidden="true">·</span>
                      <span>Landlord: {inq.landlordName}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="font-display text-xl font-semibold text-slate-900">
                        {inq.listingTitle}
                      </h2>
                      {matchedListing && (
                        <button
                          type="button"
                          onClick={() => onOpenListing(matchedListing)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-teal-800 hover:text-teal-950 cursor-pointer"
                        >
                          <span>View PG</span>
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">{inq.listingLocation}</p>
                  </div>

                  <div className="flex items-center gap-2.5 self-start">
                    <label htmlFor={`status-${inq.id}`} className="text-xs text-slate-500">
                      Status
                    </label>
                    <select
                      id={`status-${inq.id}`}
                      value={inq.status}
                      onChange={(e) => onUpdateStatus(inq.id, e.target.value as InquiryStatus)}
                      className="h-9 px-3 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:border-teal-700 focus:outline-none cursor-pointer"
                    >
                      <option value="New">New</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Visit Scheduled">Visit Scheduled</option>
                      <option value="Archived">Archived</option>
                    </select>
                  </div>
                </div>

                {/* Tenant details + Message */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-4 space-y-2 text-sm">
                    <p className="font-semibold text-slate-900">{inq.tenantName}</p>
                    <p className="flex items-center gap-2 text-xs text-slate-600 tabular-nums">
                      <Phone className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                      <span>{inq.tenantPhone}</span>
                    </p>
                    <p className="flex items-center gap-2 text-xs text-slate-600">
                      <Mail className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                      <span>{inq.tenantEmail}</span>
                    </p>
                    <p className="flex items-center gap-2 text-xs text-slate-600 tabular-nums">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                      <span>
                        {inq.preferredSharing} room · Move-in {inq.moveInDate}
                      </span>
                    </p>
                  </div>

                  <div className="lg:col-span-8 space-y-4">
                    <div className="p-4 bg-slate-50/80 border border-slate-200/70 rounded-lg">
                      <p className="text-xs font-medium text-slate-500 mb-1">Tenant message</p>
                      <p className="text-sm text-slate-800 leading-relaxed">{inq.message}</p>
                    </div>

                    {inq.replies.length > 0 && (
                      <div className="space-y-2.5">
                        {inq.replies.map((reply) => (
                          <div
                            key={reply.id}
                            className="p-3.5 bg-teal-50/50 border border-teal-200/70 rounded-lg"
                          >
                            <div className="flex items-center justify-between text-xs text-teal-900/70 mb-1">
                              <span className="font-semibold text-teal-950">
                                {reply.sender} reply
                              </span>
                              <span>{formatDate(reply.sentAt)}</span>
                            </div>
                            <p className="text-sm text-slate-800 leading-relaxed">{reply.text}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    <form
                      onSubmit={(e) => handleReplySubmit(e, inq.id)}
                      className="flex items-center gap-2"
                    >
                      <input
                        type="text"
                        value={replyDrafts[inq.id] || ''}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({ ...prev, [inq.id]: e.target.value }))
                        }
                        placeholder="Write a landlord reply or confirm visit timing..."
                        className="flex-1 h-10 px-3.5 text-sm border border-slate-200 rounded-lg focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
                      />
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 h-10 px-4 text-xs font-semibold text-white bg-teal-800 hover:bg-teal-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Send Reply</span>
                      </button>
                    </form>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
