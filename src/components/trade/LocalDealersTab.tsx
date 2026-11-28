import React, { useMemo, useState } from 'react';
import { useBullion } from '../../context/BullionContext';
import { useI18n } from '../../i18n/I18nContext';
import { formatMoney } from '../../utils/format';
import {
  buildExternalDirectoryUrls,
  fetchNearbyBullionDealers,
  geocodeLocationQuery,
  type DealerLocation,
  type LocalDealer,
} from '../../engines/dealerLocator';

const RADIUS_OPTIONS = [10, 25, 50, 100] as const;

export const LocalDealersTab: React.FC = () => {
  const { quotes, settings, fxRates, setSubView } = useBullion();
  const { t } = useI18n();

  const [query, setQuery] = useState('');
  const [radiusMi, setRadiusMi] = useState<number>(25);
  const [hidePawn, setHidePawn] = useState<boolean>(false);
  const [location, setLocation] = useState<DealerLocation | null>(null);
  const [dealers, setDealers] = useState<LocalDealer[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<string>(
    'Use GPS or type any city / ZIP to locate nearby bullion dealers, coin shops & Costco warehouses.'
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const gSpot = quotes.gold.price ?? 3500;
  const sSpot = quotes.silver.price ?? 40;

  const visibleDealers = useMemo(() => {
    if (!hidePawn) return dealers;
    return dealers.filter((d) => d.tier !== 'pawn');
  }, [hidePawn, dealers]);

  const externalUrls = useMemo(() => buildExternalDirectoryUrls(location), [location]);

  const runSearchAt = async (loc: DealerLocation, nextRadius: number) => {
    setLocation(loc);
    setLoading(true);
    setErrorMsg(null);
    setStatusMsg(`Searching bullion dealers, coin shops & Costco warehouses within ${nextRadius} mi of ${loc.label}…`);
    try {
      const found = await fetchNearbyBullionDealers(loc.lat, loc.lon, nextRadius);
      setDealers(found);
      if (found.length === 0) {
        setStatusMsg(
          `No OpenStreetMap listings within ${nextRadius} mi of ${loc.label}. Try a wider radius or click More on Google Maps above.`
        );
      } else {
        const desks = found.filter((d) => d.tier === 'verified_desk' || d.tier === 'bullion').length;
        const costcos = found.filter((d) => d.tier === 'costco').length;
        const parts: string[] = [];
        if (desks > 0) parts.push(`${desks} bullion/coin specialist${desks === 1 ? '' : 's'}`);
        if (costcos > 0) parts.push(`${costcos} Costco warehouse${costcos === 1 ? '' : 's'}`);
        const detail = parts.length ? ` (${parts.join(' · ')})` : '';
        setStatusMsg(
          `Found ${found.length} nearby location${found.length === 1 ? '' : 's'}${detail} near ${loc.label}.`
        );
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Search failed';
      setErrorMsg(`Directory temporarily busy (${msg}). Try More on Google Maps above or retry.`);
      setStatusMsg('Use More on Google Maps above or retry your search.');
    } finally {
      setLoading(false);
    }
  };

  const handleCitySearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      setErrorMsg('Enter a city, state, or ZIP code (e.g. "Austin, TX" or "90210").');
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    setStatusMsg(`Locating "${trimmed}"…`);
    try {
      const loc = await geocodeLocationQuery(trimmed);
      if (!loc) {
        setErrorMsg(`Could not find location "${trimmed}". Try adding a state or country.`);
        setLoading(false);
        return;
      }
      await runSearchAt(loc, radiusMi);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Geocoding failed';
      setErrorMsg(`Could not look up "${trimmed}" (${msg}).`);
      setLoading(false);
    }
  };

  const handleUseGps = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setErrorMsg('Browser GPS is unavailable here — type your city or ZIP code instead.');
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    setStatusMsg('Requesting one-time GPS coordinates from your device…');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc: DealerLocation = {
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          label: `${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)}`,
        };
        void runSearchAt(loc, radiusMi);
      },
      (geoErr) => {
        setLoading(false);
        setErrorMsg(
          geoErr.code === 1
            ? 'Location permission was declined — type any city or ZIP code instead.'
            : 'Could not lock GPS signal — type any city or ZIP code instead.'
        );
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 180_000 }
    );
  };

  const handleRadiusChange = (nextR: number) => {
    setRadiusMi(nextR);
    if (location && !loading) {
      void runSearchAt(location, nextR);
    }
  };

  return (
    <div className="sub-tab-stack">
      {/* 1. Nearest Bullion Dealers & Costco Locator */}
      <section className="panel" id="panel-local-dealers" aria-label="Nearest Bullion Dealers Locator">
        <div className="panel-header" style={{ flexWrap: 'wrap', gap: 8 }}>
          <div>
            <h2 className="panel-title">{t('Nearest Bullion Dealers & Costco')}</h2>
            <p className="panel-subtitle">
              {t('Private on-demand locator — finds coin shops, verified bullion desks & Costco warehouses near you')}
            </p>
          </div>
          <span className={`badge-pill ${visibleDealers.length > 0 ? 'bullish' : 'neutral'} mono`}>
            {loading ? 'Searching…' : visibleDealers.length > 0 ? `${visibleDealers.length} Found` : 'GPS / ZIP Ready'}
          </span>
        </div>

        {/* Search Input + GPS Button */}
        <form
          onSubmit={(e) => void handleCitySearch(e)}
          style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}
        >
          <input
            type="text"
            id="dealer-location-input"
            className="text-input"
            style={{ flex: '1 1 190px' }}
            placeholder="City, State, or ZIP (e.g. Austin, TX)"
            aria-label="City, state, or ZIP code"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            maxLength={120}
          />
          <button
            type="submit"
            id="btn-dealer-search"
            className="chip-toggle active"
            disabled={loading}
          >
            {loading ? 'Searching…' : t('Find Dealers')}
          </button>
          <button
            type="button"
            id="btn-dealer-gps"
            className="chip-toggle"
            disabled={loading}
            onClick={handleUseGps}
          >
            {t('Use My Location')}
          </button>
        </form>

        {/* Radius Pills + Hide Pawn Filter */}
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, alignItems: 'center' }} role="group" aria-label="Search radius">
            <span className="stat-label" style={{ margin: '0 4px 0 0' }}>Radius:</span>
            {RADIUS_OPTIONS.map((r) => (
              <button
                key={r}
                type="button"
                className={`chip-toggle${radiusMi === r ? ' active' : ''}`}
                onClick={() => handleRadiusChange(r)}
              >
                {`${r} mi`}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              type="button"
              id="btn-dealer-bullion-only"
              className={`chip-toggle${hidePawn ? ' active' : ''}`}
              aria-pressed={hidePawn}
              onClick={() => setHidePawn((prev) => !prev)}
            >
              {hidePawn ? 'Pawn Shops Hidden ✓' : 'Hide Pawn Shops'}
            </button>
            <a
              href={externalUrls.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="chip-toggle"
              style={{ textDecoration: 'none' }}
            >
              More on Google Maps ↗
            </a>
          </div>
        </div>

        {errorMsg && (
          <div
            className="stat-box"
            role="alert"
            style={{ marginBottom: 10, borderColor: 'rgba(239, 68, 68, 0.45)', color: 'var(--down)' }}
          >
            {errorMsg}
          </div>
        )}
        <p className="panel-note" id="dealer-status-note" style={{ marginBottom: visibleDealers.length ? 12 : 0 }}>
          {statusMsg}
        </p>

        {/* Nearest-First Dealer Cards */}
        {visibleDealers.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {visibleDealers.slice(0, 20).map((d) => {
              const isCostco = d.tier === 'costco';
              const isTopBullion = d.tier === 'verified_desk' || d.tier === 'bullion';
              return (
                <div
                  key={d.id}
                  className="stat-box"
                  style={{
                    borderColor: isCostco
                      ? 'rgba(56, 189, 248, 0.38)'
                      : isTopBullion
                        ? 'rgba(34, 197, 94, 0.30)'
                        : undefined,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: 10,
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ flex: '1 1 220px', minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: 13 }}>{d.name}</strong>
                      <span
                        className={`badge-pill ${isTopBullion ? 'bullish' : 'neutral'}`}
                        style={{
                          fontSize: 10,
                          ...(isCostco
                            ? {
                                background: 'rgba(56, 189, 248, 0.14)',
                                borderColor: 'rgba(56, 189, 248, 0.40)',
                                color: '#38bdf8',
                              }
                            : {}),
                        }}
                      >
                        {d.categoryLabel}
                      </span>
                    </div>
                    <div className="panel-subtitle" style={{ marginTop: 3 }}>{d.address}</div>
                    {isCostco && (
                      <div className="panel-subtitle" style={{ fontSize: 10.5, marginTop: 2 }}>
                        1 oz Gold Bars &amp; Silver Coin Tubes (warehouse stock varies · check online drops)
                      </div>
                    )}
                    {d.hours && (
                      <div className="panel-subtitle mono" style={{ fontSize: 10.5, marginTop: 2 }}>
                        {d.hours}
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                    <span className="mono" style={{ fontSize: 12, fontWeight: 700, color: 'var(--up)' }}>
                      {`${d.distanceMi} mi (${d.distanceKm} km) · ${d.bearing}`}
                    </span>
                    <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                      <a
                        href={d.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="chip-toggle active"
                        style={{ textDecoration: 'none', fontSize: 11, padding: '3px 8px' }}
                      >
                        Directions ↗
                      </a>
                      {d.phone && (
                        <a
                          href={`tel:${d.phone.replace(/[^+0-9]/g, '')}`}
                          className="chip-toggle"
                          style={{ textDecoration: 'none', fontSize: 11, padding: '3px 8px' }}
                        >
                          Call
                        </a>
                      )}
                      {d.website && (
                        <a
                          href={d.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="chip-toggle"
                          style={{ textDecoration: 'none', fontSize: 11, padding: '3px 8px' }}
                        >
                          {isCostco ? 'Costco Bullion ↗' : 'Web ↗'}
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 2. Live Spot Walk-In Cheat Sheet */}
      <section className="panel" aria-label="Dealer Walk-In Spot Guide">
        <div className="panel-header" style={{ flexWrap: 'wrap', gap: 8 }}>
          <div>
            <h2 className="panel-title">{t('Walk-In Spot Reference')}</h2>
            <p className="panel-subtitle">
              {t('Bring live melt values and typical counter ranges when visiting a local dealer or Costco')}
            </p>
          </div>
          <button
            type="button"
            className="chip-toggle active"
            onClick={() => setSubView('trade', 'grader')}
          >
            {t('Grade a Quote →')}
          </button>
        </div>

        <div className="stats-row">
          <div className="stat-box">
            <div className="stat-label">Costco 1 oz Gold Bar</div>
            <div className="stat-value mono">
              {`${formatMoney(gSpot * 1.01, 0, settings.currency, fxRates)}–${formatMoney(gSpot * 1.03, 0, settings.currency, fxRates)}`}
            </div>
            <div className="panel-subtitle mono">+1%–3% (less cash back)</div>
          </div>
          <div className="stat-box">
            <div className="stat-label">LCS Gold 1 oz Coin</div>
            <div className="stat-value mono">
              {`${formatMoney(gSpot * 1.02, 0, settings.currency, fxRates)}–${formatMoney(gSpot * 1.05, 0, settings.currency, fxRates)}`}
            </div>
            <div className="panel-subtitle mono">{`Spot ${formatMoney(gSpot, 0, settings.currency, fxRates)} (+2%–5%)`}</div>
          </div>
          <div className="stat-box">
            <div className="stat-label">Silver Rounds / Bars</div>
            <div className="stat-value mono">
              {`${formatMoney(sSpot * 1.04, 2, settings.currency, fxRates)}–${formatMoney(sSpot * 1.08, 2, settings.currency, fxRates)}`}
            </div>
            <div className="panel-subtitle mono">{`Spot ${formatMoney(sSpot, 2, settings.currency, fxRates)} (+4%–8%)`}</div>
          </div>
          <div className="stat-box">
            <div className="stat-label">Silver Eagles (ASE)</div>
            <div className="stat-value mono">
              {`${formatMoney(sSpot * 1.08, 2, settings.currency, fxRates)}–${formatMoney(sSpot * 1.16, 2, settings.currency, fxRates)}`}
            </div>
            <div className="panel-subtitle mono">+8%–16% typical LCS</div>
          </div>
        </div>
      </section>
    </div>
  );
};
