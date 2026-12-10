import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import { get, RateLimitError, type Section } from "@/lib/api";
import { Header } from "@/components/Header";
import { Row } from "@/components/Poster";
import { BottomNav } from "@/components/BottomNav";
import { TrackerOverview } from "@/components/TrackerOverview";
import { getTab, sectionsForTab } from "@/lib/tabs";
import { animeCollections, uniqueItems } from "@/lib/recommendations";
import { CommunityAnimeShelf } from "@/components/CommunityAnimeShelf";

async function optional<T>(path: string, fallback: T): Promise<T> {
  try { return await get<T>(path); } catch { return fallback; }
}

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { tab?: string } => (typeof search["tab"] === "string" ? { tab: search["tab"] } : {}),
  head: () => ({
    meta: [
      { title: "Felix Movies — Movies, series & anime" },
      { name: "description", content: "Discover your next favorite movie, series, or anime on Felix Movies." },
      { property: "og:title", content: "Felix Movies — Movies, series & anime" },
      { property: "og:description", content: "Explore a premium library of movies, series, and anime." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  const tab = Route.useSearch().tab ?? "trending";
  const source = getTab(tab).source;
  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ["feed", source],
    queryFn: async (): Promise<{ sections: Section[] }> => {
      if (source === "movie") {
        const [tabMovie, movies] = await Promise.all([
          get<{ sections: Section[] }>("/tab/movie"),
          optional<{ sections: Section[] }>("/movies", { sections: [] }),
        ]);
        return { sections: [...tabMovie.sections, ...movies.sections] };
      }
      if (source === "anime") {
        const [home, trend, animation, curated] = await Promise.all([
          optional<{ sections: Section[] }>("/home", { sections: [] }),
          optional<Section>("/anime", { section: "Anime", count: 0, movies: [] }),
          optional<{ sections: Section[] }>("/animation", { sections: [] }),
          optional<{ sections: Section[] }>("/curated-anime", { sections: [] }),
        ]);
        const top = home.sections.filter((section) => /anime/i.test(section.section));
        const trending = uniqueItems(trend.movies ?? []);
        const curatedMovies = curated.sections.flatMap((section) => section.movies);
        const banner = { section: "Banner", count: 0, movies: uniqueItems([...curatedMovies, ...trending, ...top.flatMap((section) => section.movies)]).slice(0, 8) };
        const collectionData = animeCollections(home.sections, trending);
        const liveAnimation = animation.sections.flatMap((section) => section.movies).length ? animation.sections : [];
        const seen = new Set<string>();
        const shelves = [...collectionData, ...liveAnimation, ...top].filter((section) => {
          if (seen.has(section.section)) return false;
          seen.add(section.section);
          return section.movies.length > 0;
        });
        return { sections: [banner, ...shelves] };
      }
      const [home, movies, anime, tv] = await Promise.all([
        get<{ sections: Section[] }>("/home"),
        optional<{ sections: Section[] }>("/movies", { sections: [] }),
        optional<{ sections: Section[] }>("/animation", { sections: [] }),
        optional<{ sections: Section[] }>("/tv-series", { sections: [] }),
      ]);
      return { sections: [...home.sections, ...movies.sections, ...tv.sections, ...anime.sections] };
    },
    staleTime: 5 * 60_000,
  });
  const rest = sectionsForTab(tab, data?.sections ?? []);
  const ownBanner = data?.sections.find((section) => section.section === "Banner")?.movies ?? [];
  const banner = getTab(tab).match ? rest[0]?.movies.slice(0, 8) ?? [] : ownBanner;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  useEffect(() => {
    if (banner.length < 2 || paused) return;
    const timer = setInterval(() => setIndex((current) => (current + 1) % banner.length), 6000);
    return () => clearInterval(timer);
  }, [banner.length, paused]);
  useEffect(() => { setIndex(0); setPaused(false); }, [tab]);
  const hero = banner[index] ?? banner[0];
  const moveSlide = (direction: number) => {
    if (banner.length > 1) setIndex((current) => (current + direction + banner.length) % banner.length);
  };

  return (
    <div className="app-page">
      <Header tabs active={tab} />
      <main className="app-content">
        {isLoading && <div className="route-panel mt-6 animate-pulse text-sm text-muted-foreground">Loading your next favorites…</div>}
        {error && !data && (
          <div className="route-panel mt-6 text-center">
            <p className="text-sm text-muted-foreground">{error instanceof RateLimitError ? error.message : "Couldn't load titles right now."}</p>
            {!(error instanceof RateLimitError) && <button onClick={() => refetch()} disabled={isFetching} className="btn-primary mt-4">{isFetching ? "Loading…" : "Try again"}</button>}
          </div>
        )}

        {hero && (
          <section
            className="spotlight-carousel mt-5"
            role="region"
            aria-label="Today's spotlight carousel"
            aria-roledescription="carousel"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocusCapture={() => setPaused(true)}
            onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPaused(false); }}
            onTouchStart={(event) => { touchStartX.current = event.touches[0]?.clientX ?? null; }}
            onTouchEnd={(event) => {
              const start = touchStartX.current;
              const end = event.changedTouches[0]?.clientX;
              if (start !== null && end !== undefined && Math.abs(end - start) > 40) moveSlide(end < start ? 1 : -1);
              touchStartX.current = null;
            }}
          >
            <div key={hero.slug} className="spotlight-slide" aria-live="polite">
              <img className="spotlight-backdrop" src={hero.poster_url} alt="" aria-hidden="true" />
              <div className="spotlight-shade" />
              <div className="spotlight-content">
                <p className="spotlight-kicker">{tab === "anime" ? "ANIME SPOTLIGHT" : "TODAY'S SPOTLIGHT"}{hero.badge ? ` · ${hero.badge}` : ""}</p>
                <h1>{hero.name}</h1>
                <p className="spotlight-description">A featured pick, ready when you are.</p>
                <Link to="/title/$slug" params={{ slug: hero.slug }} className="btn-primary spotlight-cta">Explore title <Play className="h-4 w-4 fill-current" /></Link>
              </div>
              <img className="spotlight-poster" src={hero.poster_url} alt={hero.name} />
              {banner.length > 1 && (
                <div className="spotlight-controls" aria-label="Spotlight controls">
                  <button type="button" className="spotlight-arrow" onClick={() => moveSlide(-1)} aria-label="Previous spotlight"><ChevronLeft className="h-4 w-4" /></button>
                  <div className="spotlight-dots" role="group" aria-label="Choose a spotlight">
                    {banner.map((item, slide) => <button key={item.slug} type="button" className={slide === index ? "spotlight-dot is-active" : "spotlight-dot"} onClick={() => setIndex(slide)} aria-label={`Show slide ${slide + 1}: ${item.name}`} aria-current={slide === index ? "true" : undefined} />)}
                  </div>
                  <span className="spotlight-count">{String(index + 1).padStart(2, "0")} / {String(banner.length).padStart(2, "0")}</span>
                  <button type="button" className="spotlight-arrow" onClick={() => moveSlide(1)} aria-label="Next spotlight"><ChevronRight className="h-4 w-4" /></button>
                </div>
              )}
            </div>
          </section>
        )}

        <TrackerOverview />

        <CommunityAnimeShelf enabled={tab === "anime"} />

        {rest.map((section) => <Row key={section.section} section={section.section} title={section.section} items={section.movies} />)}
      </main>
      <BottomNav />
    </div>
  );
}
