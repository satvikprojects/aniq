import { Link } from 'react-router-dom';
import { CalendarCheck, MessageCircle, Phone } from 'lucide-react';
import { useSalon } from '../../store/SalonContext';

export function MobileActionBar() {
  const { activeBranch, totalItemsCount } = useSalon();

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#151F1D]/10 bg-[#FAF8F4]/96 px-3 py-2 backdrop-blur-md md:hidden">
      <div className="grid grid-cols-3 gap-2">
        <a
          href={`tel:${activeBranch.phone}`}
          className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-[#151F1D]/12 bg-white text-sm font-medium text-[#151F1D]"
        >
          <Phone className="h-4 w-4 text-[#0F4C45]" strokeWidth={1.6} />
          Call
        </a>
        <a
          href={`https://wa.me/${activeBranch.whatsapp}`}
          target="_blank"
          rel="noreferrer"
          className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-[#151F1D]/12 bg-white text-sm font-medium text-[#151F1D]"
        >
          <MessageCircle className="h-4 w-4 text-[#0F4C45]" strokeWidth={1.6} />
          WhatsApp
        </a>
        <Link
          to="/reservations"
          className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-[#0F4C45] text-sm font-medium text-white"
        >
          <CalendarCheck className="h-4 w-4 text-[#DFC07D]" strokeWidth={1.6} />
          Reserve {totalItemsCount > 0 ? `(${totalItemsCount})` : ''}
        </Link>
      </div>
    </div>
  );
}
