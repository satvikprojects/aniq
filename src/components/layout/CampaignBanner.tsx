import { Link } from 'react-router-dom';
import { ArrowRight, X } from 'lucide-react';
import { useSalon } from '../../store/SalonContext';

export function CampaignBanner() {
  const { activeCampaign, setDemoShowCampaign } = useSalon();

  if (!activeCampaign) return null;

  return (
    <div className="relative z-50 bg-[#9E2F2B] text-[#FAF8F4]">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-1.5 sm:px-6 sm:py-2 lg:px-8">
        <div className="flex min-w-0 flex-1 items-center justify-center gap-x-3 text-center text-[11px] leading-snug sm:text-[13px] lg:text-sm">
          <span className="hidden shrink-0 rounded bg-[#FAF8F4]/15 px-2 py-0.5 font-mono text-[11px] font-medium sm:inline-block">
            {activeCampaign.badge}
          </span>
          <p className="truncate font-medium">
            {activeCampaign.title} — {activeCampaign.shortLine}
          </p>
          <Link
            to="/packages"
            className="hidden shrink-0 items-center gap-1 underline underline-offset-4 transition-opacity hover:opacity-80 md:inline-flex"
          >
            Claim <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
          </Link>
        </div>
        <button
          type="button"
          onClick={() => setDemoShowCampaign(false)}
          aria-label="Hide offer banner"
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#FAF8F4]/80 transition-colors hover:bg-[#FAF8F4]/15 hover:text-[#FAF8F4]"
        >
          <X className="h-4 w-4" strokeWidth={1.6} />
        </button>
      </div>
    </div>
  );
}
