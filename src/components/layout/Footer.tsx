import { Link } from 'react-router-dom';
import { Clock, Instagram, MapPin, Phone } from 'lucide-react';
import { useSalon } from '../../store/SalonContext';
import { LOGOS } from '../../lib/media';

export function Footer() {
  const { branches, activeBranch, setActiveBranchId } = useSalon();

  return (
    <footer className="bg-[#181A1A] text-[#FAF8F4]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-12 lg:gap-12">
          {/* Brand Column */}
          <div className="col-span-2 lg:col-span-4">
            <img
              src={LOGOS.fullLight}
              alt="ANIQ Unisex Salon & Tattoos"
              className="h-20 w-auto object-contain lg:h-24"
            />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#CFCBC3] lg:mt-5">
              Look good, feel perfect. Hair craft, private women’s parlour, spa recovery, and sterile custom tattoos across three Telangana branches.
            </p>
            <div className="mt-5 flex items-center gap-3 lg:mt-6">
              <a
                href={activeBranch.instagram}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#FAF8F4]/15 px-3.5 text-sm text-[#FAF8F4] transition-colors hover:border-[#DFC07D]/60 hover:text-[#DFC07D]"
              >
                <Instagram className="h-4 w-4" strokeWidth={1.6} />
                @aniqstudio_kothapet
              </a>
            </div>
          </div>

          {/* Explore — Left half on mobile */}
          <div className="min-w-0 lg:col-span-2">
            <h3 className="font-sans text-sm font-medium text-[#DFC07D]">Explore</h3>
            <ul className="mt-3.5 space-y-2.5 text-sm text-[#CFCBC3] lg:mt-4">
              <li><Link to="/studio" className="transition-colors hover:text-white">Style Studio</Link></li>
              <li><Link to="/services" className="transition-colors hover:text-white">Services &amp; Menu</Link></li>
              <li><Link to="/packages" className="transition-colors hover:text-white">Combos &amp; Passes</Link></li>
              <li><Link to="/branches" className="transition-colors hover:text-white">Branches &amp; Galleries</Link></li>
              <li><Link to="/reservations" className="transition-colors hover:text-white">Reservations &amp; Passes</Link></li>
            </ul>
          </div>

          {/* Branches — Right half beside Explore on mobile */}
          <div className="min-w-0 lg:col-span-3">
            <h3 className="font-sans text-sm font-medium text-[#DFC07D]">Branches</h3>
            <ul className="mt-3.5 space-y-3 text-sm text-[#CFCBC3] lg:mt-4">
              {branches.map((b) => (
                <li key={b.id}>
                  <button
                    type="button"
                    onClick={() => setActiveBranchId(b.id)}
                    className={`text-left transition-colors hover:text-white ${
                      b.id === activeBranch.id ? 'font-medium text-white' : ''
                    }`}
                  >
                    {b.name} {b.id === activeBranch.id ? '· Active' : ''}
                  </button>
                  <p className="text-xs text-[#9E9B95]">{b.hoursLabel}</p>
                </li>
              ))}
            </ul>
          </div>

          {/* Active Branch Contact — Full width below on mobile, 4th col on desktop */}
          <div className="col-span-2 lg:col-span-3">
            <h3 className="font-sans text-sm font-medium text-[#DFC07D]">
              Visit {activeBranch.name}
            </h3>
            <div className="mt-4 space-y-3 text-sm text-[#CFCBC3]">
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#DFC07D]" strokeWidth={1.6} />
                <span>{activeBranch.address}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#DFC07D]" strokeWidth={1.6} />
                <a href={`tel:${activeBranch.phone}`} className="tabular-nums hover:text-white">
                  {activeBranch.phoneDisplay}
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-[#DFC07D]" strokeWidth={1.6} />
                <span>{activeBranch.hoursLabel}</span>
              </p>
            </div>
          </div>
        </div>

        <div className="brass-hairline my-10 h-px w-full" />

        <div className="flex flex-col justify-between gap-3 text-xs text-[#9E9B95] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} ANIQ Unisex Salon, Spa &amp; Tattoos. Pay at salon · Demo preview.</p>
          <p>Prices shown from Kothapet catalogue; confirm final customization quote in studio.</p>
        </div>
      </div>
    </footer>
  );
}
