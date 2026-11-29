import React, { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import AdminNavbar from "../../../shared/components/AdminNavbar";
import StudentNavbar from "../../../shared/components/StudentNavbar";
import { getStoredUser } from "../../../shared/utils/api";
import { GAME_LEVELS, GAMES, getGameLevelLabel, getGamesForLevel } from "../gameCatalog";
import "./GamesPage.css";

const WeatherMemoryMatch = lazy(() => import("../components/WeatherMemoryMatch"));
const IeltsSentenceBuilder = lazy(() => import("../components/IeltsSentenceBuilder"));
const GAME_COMPONENTS = {
  "ielts-sentence-builder": IeltsSentenceBuilder,
  "weather-memory-match": WeatherMemoryMatch,
};

const isTeacherShell = () => ["admin", "teacher"].includes(getStoredUser()?.role);

const GamesPage = () => {
  const { gameId } = useParams();
  const [activeLevel, setActiveLevel] = useState("all");
  const [expandedLevel, setExpandedLevel] = useState("orange");
  const teacherShell = isTeacherShell();
  const ShellNavbar = teacherShell ? AdminNavbar : StudentNavbar;
  const game = GAMES.find((item) => item.id === gameId);
  const GameComponent = gameId ? GAME_COMPONENTS[gameId] : null;
  const games = useMemo(() => getGamesForLevel(GAMES, activeLevel), [activeLevel]);
  const activeLevelLabel = useMemo(() => {
    if (activeLevel === "all") return "All games";
    const parent = GAME_LEVELS.find((level) => (
      level.id === activeLevel || level.children?.some((child) => child.id === activeLevel)
    ));
    if (!parent) return "All games";
    const child = parent.children?.find((item) => item.id === activeLevel);
    return child ? `${parent.label} · ${child.label}` : parent.label;
  }, [activeLevel]);

  useEffect(() => {
    document.title = game ? `${game.title} | Games` : "Games";
  }, [game]);

  if (gameId && game && GameComponent) {
    return (
      <>
        <ShellNavbar />
        <main className="games-page games-page--play">
          <div className="games-page__playHeader">
            <Link className="games-page__backLink" to="/games">
              <span aria-hidden="true">←</span> All games
            </Link>
            <span className="games-page__playLevel">{getGameLevelLabel(game)}</span>
          </div>
          <Suspense fallback={<div className="games-page__loading" role="status">Loading game…</div>}>
            <GameComponent />
          </Suspense>
        </main>
      </>
    );
  }

  if (gameId) {
    return (
      <>
        <ShellNavbar />
        <main className="games-page">
          <section className="games-page__notFound">
            <span className="games-page__notFoundIcon" aria-hidden="true">🎮</span>
            <h1>Game not found</h1>
            <p>This game may have moved or is not available yet.</p>
            <Link className="games-page__primaryLink" to="/games">Browse games</Link>
          </section>
        </main>
      </>
    );
  }

  return (
    <>
      <ShellNavbar />
      <main className="games-page">
        <header className="games-page__hero">
          <div>
            <span className="games-page__eyebrow">PLAY · PRACTISE · LEARN</span>
            <h1>Games</h1>
            <p>Short, friendly games to build your English skills.</p>
          </div>
          <div className="games-page__heroArt" aria-hidden="true">
            <span>✦</span>
            <span>🎮</span>
            <span>✧</span>
          </div>
        </header>

        <div className="games-page__layout">
          <nav className="games-levels" aria-label="Game levels">
            <div className="games-levels__heading">Browse by level</div>
            <button
              type="button"
              className={`games-levels__item${activeLevel === "all" ? " is-active" : ""}`}
              aria-current={activeLevel === "all" ? "page" : undefined}
              onClick={() => setActiveLevel("all")}
            >
              <span className="games-levels__itemIcon" aria-hidden="true">✦</span>
              <span>All games</span>
              <span className="games-levels__count">{GAMES.length}</span>
            </button>

            {GAME_LEVELS.map((level) => {
              const levelGames = getGamesForLevel(GAMES, level.id);
              return (
                <React.Fragment key={level.id}>
                  <button
                    type="button"
                    className={`games-levels__item${activeLevel === level.id ? " is-active" : ""}`}
                    aria-current={activeLevel === level.id ? "page" : undefined}
                    aria-expanded={level.children ? expandedLevel === level.id : undefined}
                    onClick={() => {
                      setActiveLevel(level.id);
                      if (level.children) {
                        setExpandedLevel((previous) => previous === level.id ? null : level.id);
                      }
                    }}
                  >
                    <span className="games-levels__itemIcon" aria-hidden="true">
                      {level.id === "orange" ? "◈" : "○"}
                    </span>
                    <span>{level.label}</span>
                    <span className="games-levels__count">{levelGames.length}</span>
                    {level.children && (
                      <span className={`games-levels__chevron${expandedLevel === level.id ? " is-open" : ""}`} aria-hidden="true">
                        ⌄
                      </span>
                    )}
                  </button>
                  {level.children && expandedLevel === level.id && (
                    <div className="games-levels__children">
                      {level.children.map((child) => {
                        const childGames = getGamesForLevel(GAMES, child.id);
                        return (
                          <button
                            key={child.id}
                            type="button"
                            className={`games-levels__child${activeLevel === child.id ? " is-active" : ""}`}
                            aria-current={activeLevel === child.id ? "page" : undefined}
                            onClick={() => setActiveLevel(child.id)}
                          >
                            <span className="games-levels__childDot" aria-hidden="true" />
                            <span>{child.label}</span>
                            <span className="games-levels__count">{childGames.length}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </nav>

          <section className="games-library" aria-label="Game library">
            <div className="games-library__header">
              <div>
                <span className="games-library__eyebrow">GAME LIBRARY</span>
                <h2>{activeLevelLabel}</h2>
                <p>
                  {games.length
                    ? `${games.length} ${games.length === 1 ? "game" : "games"} ready to play`
                    : "New games are on the way."}
                </p>
              </div>
              <span className="games-library__count" aria-label={`${games.length} games`}>
                {String(games.length).padStart(2, "0")}
              </span>
            </div>

            {games.length ? (
              <div className="games-grid">
                {games.map((item) => (
                  <article className="game-card" key={item.id}>
                    <Link
                      className="game-card__link"
                      to={`/games/${item.id}`}
                      aria-label={`Play ${item.title}`}
                    >
                      <div className="game-card__imageWrap">
                        {item.image ? (
                          <img src={item.image} alt={item.imageAlt} className="game-card__image" />
                        ) : (
                          <div className="game-card__placeholder">
                            <span aria-hidden="true">{item.previewEmoji || "🧩"}</span>
                            <span>{item.previewLabel || item.activityLabel}</span>
                          </div>
                        )}
                        <span className="game-card__playIcon" aria-hidden="true">▶</span>
                        <span className="game-card__level">{getGameLevelLabel(item)}</span>
                      </div>
                      <div className="game-card__content">
                        <div className="game-card__titleRow">
                          <h3>{item.title}</h3>
                          <span className="game-card__arrow" aria-hidden="true">↗</span>
                        </div>
                        <p>{item.description}</p>
                        <div className="game-card__meta">
                          <span>{item.pairCount ? `${item.pairCount} pairs` : `${item.questionCount} questions`}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.activityLabel || "Memory"}</span>
                        </div>
                      </div>
                    </Link>
                  </article>
                ))}
              </div>
            ) : (
              <div className="games-empty">
                <span className="games-empty__icon" aria-hidden="true">🧩</span>
                <h3>No games here yet</h3>
                <p>We’re preparing more games for this level. Check back soon.</p>
                <button type="button" onClick={() => setActiveLevel("all")}>View all games</button>
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  );
};

export default GamesPage;
