"use client";

import dynamic from "next/dynamic";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  geoCentroid,
  geoNaturalEarth1,
  geoPath,
} from "d3-geo";
import isoCountries from "i18n-iso-countries";
import enLocale from "i18n-iso-countries/langs/en.json";
import { feature } from "topojson-client";

isoCountries.registerLocale(enLocale);

const Globe = dynamic(() => import("react-globe.gl"), {
  ssr: false,
});

function getCountryCode(country) {
  const isoCode =
    country.properties?.ISO_A2 ||
    country.properties?.isoAlpha2;

  if (isoCode && isoCode !== "-99") {
    return isoCode.toUpperCase();
  }

  if (!country.id) return null;

  return isoCountries.numericToAlpha2(
    String(country.id).padStart(3, "0")
  );
}

function getFlagEmoji(code) {
  if (!code || code.length !== 2) return "World";

  return String.fromCodePoint(
    ...code
      .toUpperCase()
      .split("")
      .map((char) => 127397 + char.charCodeAt(0))
  );
}

function getCountryName(code, fallback) {
  return (
    isoCountries.getName(code, "en") ||
    fallback ||
    code
  );
}

function CountryStatsCard({ country, stat, winrate }) {
  return (
    <>
      <p className="text-5xl">
        {country?.flag || "World"}
      </p>

      <h3 className="text-2xl font-bold mt-3">
        {country?.name || "Unknown country"}
      </h3>

      <div className="mt-5 space-y-2 text-zinc-300">
        {stat ? (
          <>
            <p>Wins: {stat.wins}</p>
            <p>Losses: {stat.losses}</p>
            <p>Draws: {stat.draws}</p>
            <p>Winrate: {winrate}%</p>
          </>
        ) : (
          <p className="text-zinc-400">
            No games played yet.
          </p>
        )}
      </div>
    </>
  );
}

function WorldMap({
  countries,
  hovered,
  selected,
  activeCountry,
  isMobile,
  getCapColor,
  getStroke,
  onHover,
  onSelect,
}) {
  const width = isMobile ? 360 : 900;
  const height = isMobile ? 360 : 560;

  const projection = useMemo(
    () =>
      geoNaturalEarth1().fitExtent(
        [
          [8, 8],
          [width - 8, height - 8],
        ],
        { type: "Sphere" }
      ),
    [height, width]
  );

  const path = useMemo(
    () => geoPath(projection),
    [projection]
  );

  const projectedCenter = activeCountry
    ? projection([
        activeCountry.lng,
        activeCountry.lat,
      ])
    : null;

  const zoom =
    projectedCenter && !isMobile ? 1.55 : projectedCenter ? 1.28 : 1;

  const transform = projectedCenter
    ? `translate(${width / 2} ${height / 2}) scale(${zoom}) translate(${-projectedCenter[0]} ${-projectedCenter[1]})`
    : "translate(0 0) scale(1)";

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="relative z-10 h-full w-full max-w-5xl"
      role="img"
      aria-label="2D country matchup map"
      onMouseLeave={() => onHover(null)}
    >
      <rect
        width={width}
        height={height}
        fill="rgba(2,6,23,0.45)"
      />

      <g
        transform={transform}
        style={{
          transition:
            "transform 950ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        {countries.map((country) => {
          const code = country.properties?.isoAlpha2;
          const isActive =
            code &&
            (code === hovered || code === selected);

          return (
            <path
              key={country.id || country.properties?.name}
              d={path(country) || ""}
              fill={getCapColor(code)}
              stroke={getStroke(code)}
              strokeWidth={isActive ? 1.1 : 0.45}
              vectorEffect="non-scaling-stroke"
              className={
                code
                  ? "cursor-pointer transition-colors duration-200"
                  : "transition-colors duration-200"
              }
              onMouseEnter={() => {
                if (!isMobile && code) onHover(code);
              }}
              onClick={() => {
                if (code) onSelect(code);
              }}
            />
          );
        })}
      </g>
    </svg>
  );
}

export default function GlobeSection({ data }) {
  const globeRef = useRef();

  const [countries, setCountries] = useState([]);
  const [hovered, setHovered] = useState(null);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [isMobile, setIsMobile] = useState(false);
  const [viewMode, setViewMode] = useState("globe");

  const statsMap = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(data?.country_stats || {}).map(
          ([code, stats]) => [
            code.toUpperCase(),
            stats,
          ]
        )
      ),
    [data]
  );

  useEffect(() => {
    fetch("//unpkg.com/world-atlas/countries-110m.json")
      .then((res) => res.json())
      .then((worldData) => {
        const geo = feature(
          worldData,
          worldData.objects.countries
        ).features.map((item) => {
          const code = getCountryCode(item);
          const [lng, lat] = geoCentroid(item);

          return {
            ...item,
            properties: {
              ...item.properties,
              isoAlpha2: code,
              centerLat: lat,
              centerLng: lng,
            },
          };
        });

        setCountries(geo);
      });
  }, []);

  useEffect(() => {
    const check = () =>
      setIsMobile(window.innerWidth < 768);

    check();
    window.addEventListener("resize", check);

    return () =>
      window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    if (!globeRef.current) return;

    const controls = globeRef.current.controls();

    controls.autoRotate = false;
    controls.enableZoom = true;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.16;
    controls.rotateSpeed = 0.28;
    controls.zoomSpeed = 0.55;
    controls.panSpeed = 0.35;
  }, [countries]);

  const countryIndex = useMemo(() => {
    const seen = new Set();
    const entries = countries
      .map((item) => {
        const code = item.properties?.isoAlpha2;
        if (!code || seen.has(code)) return null;

        seen.add(code);

        return [
          code,
          {
            code,
            feature: item,
            name: getCountryName(
              code,
              item.properties?.name
            ),
            flag: getFlagEmoji(code),
            lat: item.properties?.centerLat,
            lng: item.properties?.centerLng,
          },
        ];
      })
      .filter(Boolean);

    return new Map(entries);
  }, [countries]);

  const searchableCountries = useMemo(
    () =>
      Array.from(countryIndex.values()).sort((a, b) =>
        a.name.localeCompare(b.name)
      ),
    [countryIndex]
  );

  const filteredCountries = searchableCountries
    .filter((country) =>
      country.name
        .toLowerCase()
        .includes(search.toLowerCase())
    )
    .slice(0, 8);

  const activeCode = isMobile
    ? selected
    : hovered || selected;

  const activeCountry = activeCode
    ? countryIndex.get(activeCode)
    : null;

  const stat = activeCode
    ? statsMap[activeCode]
    : null;

  const totalGames = stat
    ? stat.wins + stat.losses + stat.draws
    : 0;

  const winrate =
    totalGames > 0
      ? Math.round((stat.wins / totalGames) * 100)
      : 0;

  const flyTo = useCallback((code) => {
    const country = countryIndex.get(code);

    if (
      !country ||
      !Number.isFinite(country.lat) ||
      !Number.isFinite(country.lng) ||
      !globeRef.current
    ) {
      return;
    }

    globeRef.current.pointOfView(
      {
        lat: country.lat,
        lng: country.lng,
        altitude: isMobile ? 1.8 : 1.45,
      },
      1200
    );
  }, [countryIndex, isMobile]);

  useEffect(() => {
    if (viewMode !== "globe" || !selected) return;

    const timeout = setTimeout(() => {
      flyTo(selected);
    }, 120);

    return () => clearTimeout(timeout);
  }, [flyTo, selected, viewMode]);

  const getCapColor = (code) => {
    if (!code) {
      return "rgba(255,255,255,0.01)";
    }

    if (hovered === code) {
      return "rgba(255,215,0,0.95)";
    }

    if (selected === code) {
      return "rgba(255,235,59,0.95)";
    }

    if (statsMap[code]) {
      return "rgba(255,255,255,0.05)";
    }

    return "rgba(255,255,255,0.01)";
  };

  const getStroke = (code) => {
    if (!code) {
      return "rgba(255,255,255,0.18)";
    }

    if (hovered === code) {
      return "rgba(255,255,170,1)";
    }

    if (selected === code) {
      return "rgba(255,255,255,1)";
    }

    return "rgba(255,255,255,0.18)";
  };

  const getAltitude = (code) => {
    if (!code) return 0.008;
    if (hovered === code) return 0.025;
    if (selected === code) return 0.022;
    return 0.008;
  };

  const selectCountry = (code) => {
    setSelected(code);
    setHovered(null);
    flyTo(code);
  };

  return (
    <section className="mt-8 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-5 md:p-8 overflow-hidden">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <p className="text-xs tracking-[0.35em] uppercase text-indigo-400">
            Global Intelligence
          </p>

          <h2 className="text-3xl md:text-4xl font-bold mt-2">
            Country Matchup Globe
          </h2>
        </div>

        <div className="flex w-full flex-col gap-3 md:w-auto md:flex-row md:items-center">
          <button
            type="button"
            onClick={() => {
              setHovered(null);
              setViewMode((current) =>
                current === "globe" ? "map" : "globe"
              );
            }}
            className="rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm font-semibold text-white hover:bg-white/10 transition"
          >
            {viewMode === "globe" ? "2D Map" : "3D Globe"}
          </button>

          <div className="relative w-full md:w-80">
            <input
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search country..."
              className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 outline-none"
            />

            {search && (
              <div className="absolute top-full mt-2 w-full rounded-xl border border-white/10 bg-[#101018] overflow-hidden z-50">
                {filteredCountries.map((country) => (
                  <button
                    key={country.code}
                    onClick={() => {
                      selectCountry(country.code);
                      setSearch("");
                    }}
                    className="w-full text-left px-4 py-3 hover:bg-white/10 transition"
                  >
                    {country.flag} {country.name}
                  </button>
                ))}

                {filteredCountries.length === 0 && (
                  <div className="px-4 py-3 text-sm text-zinc-400">
                    No countries found
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="relative h-[430px] md:h-[700px] flex items-center justify-center">
        <div className="absolute w-[350px] h-[350px] md:w-[620px] md:h-[620px] rounded-full bg-indigo-600/20 blur-[140px]" />

        {!isMobile && activeCode && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-72 rounded-2xl border border-white/10 bg-black/60 backdrop-blur-xl p-6">
            <CountryStatsCard
              country={activeCountry}
              stat={stat}
              winrate={winrate}
            />
          </div>
        )}

        {viewMode === "globe" ? (
          <Globe
            ref={globeRef}
            width={isMobile ? 340 : 900}
            height={isMobile ? 420 : 700}
            backgroundColor="rgba(0,0,0,0)"
            globeImageUrl="//unpkg.com/three-globe/example/img/earth-dark.jpg"
            bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
            polygonsData={countries}
            polygonCapColor={(country) =>
              getCapColor(country.properties?.isoAlpha2)
            }
            polygonSideColor={() =>
              "rgba(255,255,255,0.02)"
            }
            polygonStrokeColor={(country) =>
              getStroke(country.properties?.isoAlpha2)
            }
            polygonAltitude={(country) =>
              getAltitude(country.properties?.isoAlpha2)
            }
            polygonsTransitionDuration={220}
            onPolygonHover={(country) => {
              if (isMobile) return;

              setHovered(
                country?.properties?.isoAlpha2 || null
              );
            }}
            onPolygonClick={(country) => {
              const code =
                country?.properties?.isoAlpha2;
              if (code) selectCountry(code);
            }}
          />
        ) : (
          <WorldMap
            countries={countries}
            hovered={hovered}
            selected={selected}
            activeCountry={activeCountry}
            isMobile={isMobile}
            getCapColor={getCapColor}
            getStroke={getStroke}
            onHover={setHovered}
            onSelect={selectCountry}
          />
        )}
      </div>

      {isMobile && activeCode && (
        <div className="mt-4 rounded-2xl border border-white/10 bg-black/50 p-5">
          <CountryStatsCard
            country={activeCountry}
            stat={stat}
            winrate={winrate}
          />
        </div>
      )}
    </section>
  );
}
