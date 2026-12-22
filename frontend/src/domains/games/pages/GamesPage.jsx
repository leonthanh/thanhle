import React, { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import AdminNavbar from "../../../shared/components/AdminNavbar";
import StudentNavbar from "../../../shared/components/StudentNavbar";
import { getStoredUser } from "../../../shared/utils/api";
import { GAME_LEVELS, GAMES, getGameLevelLabel, getGamesForLevel, getVisibleGames } from "../gameCatalog";
import ProgressPanel from "../rewards/ProgressPanel";
import heroBanner from "../assets/games-banner.webp";
import GameIcon from "../ui/GameIcon";
import "./GamesPage.css";

const WeatherMemoryMatch = lazy(() => import("../components/WeatherMemoryMatch"));
const IeltsSentenceBuilder = lazy(() => import("../components/IeltsSentenceBuilder"));
const VocabMatch = lazy(() => import("../components/VocabMatch"));
const GapFillQuiz = lazy(() => import("../components/GapFillQuiz"));
const SpellingScramble = lazy(() => import("../components/SpellingScramble"));
const MistakeReview = lazy(() => import("../components/MistakeReview"));
// Dùng lại cùng một component cho Band 4-5, chỉ khác bộ từ vựng (prop band).
const forBand = (loader, band) => lazy(() => loader().then((module) => {
  const Component = module.default;
  return { default: () => <Component band={band} /> };
}));
const Ix45Match = forBand(() => import("../components/VocabMatch"), "ix45");
const Ix45GapFill = forBand(() => import("../components/GapFillQuiz"), "ix45");
const Ix45Spelling = forBand(() => import("../components/SpellingScramble"), "ix45");
const Ix45MistakeReview = forBand(() => import("../components/MistakeReview"), "ix45");
const Ix56Match = forBand(() => import("../components/VocabMatch"), "ix56");
const Ix56GapFill = forBand(() => import("../components/GapFillQuiz"), "ix56");
const Ix56Spelling = forBand(() => import("../components/SpellingScramble"), "ix56");
const Ix56MistakeReview = forBand(() => import("../components/MistakeReview"), "ix56");
const Ix67Match = forBand(() => import("../components/VocabMatch"), "ix67");
const Ix67GapFill = forBand(() => import("../components/GapFillQuiz"), "ix67");
const Ix67Spelling = forBand(() => import("../components/SpellingScramble"), "ix67");
const Ix67MistakeReview = forBand(() => import("../components/MistakeReview"), "ix67");
const ChristmasISpy = lazy(() => import("../components/ChristmasISpy"));
const GatewayMatch = forBand(() => import("../components/VocabMatch"), "gwb1");
const GatewayGapFill = forBand(() => import("../components/GapFillQuiz"), "gwb1");
const GatewaySpelling = forBand(() => import("../components/SpellingScramble"), "gwb1");
const GatewayMistakeReview = forBand(() => import("../components/MistakeReview"), "gwb1");
const GrammarBuilder = lazy(() => import("../components/GrammarBuilder"));
const BuildAMonster = lazy(() => import("../components/BuildAMonster"));
const SnowyMemoryGame = lazy(() => import("../components/SnowyMemoryGame"));
const StartersExam = lazy(() => import("../components/StartersExam"));
const MoversExam = lazy(() => import("../components/MoversExam"));
const FlyersExam = lazy(() => import("../components/FlyersExam"));
const KetExam = lazy(() => import("../components/KetExam"));
const PetExam = lazy(() => import("../components/PetExam"));
// Game ngữ pháp: bộ câu nạp riêng theo từng sách (loadUnits trả về mảng unit).
const grammarFor = (gameId, band, label, loadUnits) =>
  lazy(() =>
    Promise.all([import("../components/GrammarBuilder"), loadUnits()]).then(([builder, units]) => {
      const Builder = builder.default;
      const Component = () => <Builder gameId={gameId} band={band} label={label} units={units} />;
      return { default: Component };
    })
  );
const Ms1Grammar = grammarFor("ms1-grammar", "ms1", "Mindset for IX 1", () => import("../mindsetGrammarData").then((d) => d.MINDSET1_GRAMMAR_UNITS));
const Ms2Grammar = grammarFor("ms2-grammar", "ms2", "Mindset for IX 2", () => import("../mindsetGrammarData").then((d) => d.MINDSET2_GRAMMAR_UNITS));
const Ms3Grammar = grammarFor("ms3-grammar", "ms3", "Mindset for IX 3", () => import("../mindsetGrammarData").then((d) => d.MINDSET3_GRAMMAR_UNITS));
const Pr1Grammar = grammarFor("pr1-grammar", "pr1", "Prepare 1", () => import("../prepare1GrammarData").then((d) => d.PREPARE1_GRAMMAR_UNITS));
const Pr1Match = forBand(() => import("../components/VocabMatch"), "pr1");
const Pr1GapFill = forBand(() => import("../components/GapFillQuiz"), "pr1");
const Pr1Spelling = forBand(() => import("../components/SpellingScramble"), "pr1");
const Pr1MistakeReview = forBand(() => import("../components/MistakeReview"), "pr1");
const Pr2Grammar = grammarFor("pr2-grammar", "pr2", "Prepare 2", () => import("../prepare2GrammarData").then((d) => d.PREPARE2_GRAMMAR_UNITS));
const Pr2Match = forBand(() => import("../components/VocabMatch"), "pr2");
const Pr2GapFill = forBand(() => import("../components/GapFillQuiz"), "pr2");
const Pr2Spelling = forBand(() => import("../components/SpellingScramble"), "pr2");
const Pr2MistakeReview = forBand(() => import("../components/MistakeReview"), "pr2");
const Pr3Grammar = grammarFor("pr3-grammar", "pr3", "Prepare 3", () => import("../prepare3GrammarData").then((d) => d.PREPARE3_GRAMMAR_UNITS));
const Pr3Match = forBand(() => import("../components/VocabMatch"), "pr3");
const Pr3GapFill = forBand(() => import("../components/GapFillQuiz"), "pr3");
const Pr3Spelling = forBand(() => import("../components/SpellingScramble"), "pr3");
const Pr3MistakeReview = forBand(() => import("../components/MistakeReview"), "pr3");
const Pr4Grammar = grammarFor("pr4-grammar", "pr4", "Prepare 4", () => import("../prepare4GrammarData").then((d) => d.PREPARE4_GRAMMAR_UNITS));
const Pr4Match = forBand(() => import("../components/VocabMatch"), "pr4");
const Pr4GapFill = forBand(() => import("../components/GapFillQuiz"), "pr4");
const Pr4Spelling = forBand(() => import("../components/SpellingScramble"), "pr4");
const Pr4MistakeReview = forBand(() => import("../components/MistakeReview"), "pr4");
const Pr5Grammar = grammarFor("pr5-grammar", "pr5", "Prepare 5", () => import("../prepare5GrammarData").then((d) => d.PREPARE5_GRAMMAR_UNITS));
const Pr5Match = forBand(() => import("../components/VocabMatch"), "pr5");
const Pr5GapFill = forBand(() => import("../components/GapFillQuiz"), "pr5");
const Pr5Spelling = forBand(() => import("../components/SpellingScramble"), "pr5");
const Pr5MistakeReview = forBand(() => import("../components/MistakeReview"), "pr5");
const Ms1Match = forBand(() => import("../components/VocabMatch"), "ms1");
const Ms1GapFill = forBand(() => import("../components/GapFillQuiz"), "ms1");
const Ms1Spelling = forBand(() => import("../components/SpellingScramble"), "ms1");
const Ms1MistakeReview = forBand(() => import("../components/MistakeReview"), "ms1");
const Ms2Match = forBand(() => import("../components/VocabMatch"), "ms2");
const Ms2GapFill = forBand(() => import("../components/GapFillQuiz"), "ms2");
const Ms2Spelling = forBand(() => import("../components/SpellingScramble"), "ms2");
const Ms2MistakeReview = forBand(() => import("../components/MistakeReview"), "ms2");
const Ms3Match = forBand(() => import("../components/VocabMatch"), "ms3");
const Ms3GapFill = forBand(() => import("../components/GapFillQuiz"), "ms3");
const Ms3Spelling = forBand(() => import("../components/SpellingScramble"), "ms3");
const Ms3MistakeReview = forBand(() => import("../components/MistakeReview"), "ms3");
const OstGrammar = grammarFor("ost-grammar", "ost", "Orange Starters", () => import("../orangeStartersGrammarData").then((d) => d.ORANGE_STARTERS_GRAMMAR_UNITS));
const OstMatch = forBand(() => import("../components/VocabMatch"), "ost");
const OstGapFill = forBand(() => import("../components/GapFillQuiz"), "ost");
const OstSpelling = forBand(() => import("../components/SpellingScramble"), "ost");
const OstMistakeReview = forBand(() => import("../components/MistakeReview"), "ost");
const OmvGrammar = grammarFor("omv-grammar", "omv", "Orange Movers", () => import("../orangeMoversGrammarData").then((d) => d.ORANGE_MOVERS_GRAMMAR_UNITS));
const OmvMatch = forBand(() => import("../components/VocabMatch"), "omv");
const OmvGapFill = forBand(() => import("../components/GapFillQuiz"), "omv");
const OmvSpelling = forBand(() => import("../components/SpellingScramble"), "omv");
const OmvMistakeReview = forBand(() => import("../components/MistakeReview"), "omv");
const OflGrammar = grammarFor("ofl-grammar", "ofl", "Orange Flyers", () => import("../orangeFlyersGrammarData").then((d) => d.ORANGE_FLYERS_GRAMMAR_UNITS));
const OflMatch = forBand(() => import("../components/VocabMatch"), "ofl");
const OflGapFill = forBand(() => import("../components/GapFillQuiz"), "ofl");
const OflSpelling = forBand(() => import("../components/SpellingScramble"), "ofl");
const OflMistakeReview = forBand(() => import("../components/MistakeReview"), "ofl");
const OkeGrammar = grammarFor("oke-grammar", "oke", "Orange KET", () => import("../orangeKetGrammarData").then((d) => d.ORANGE_KET_GRAMMAR_UNITS));
const OkeMatch = forBand(() => import("../components/VocabMatch"), "oke");
const OkeGapFill = forBand(() => import("../components/GapFillQuiz"), "oke");
const OkeSpelling = forBand(() => import("../components/SpellingScramble"), "oke");
const OkeMistakeReview = forBand(() => import("../components/MistakeReview"), "oke");
const OpeGrammar = grammarFor("ope-grammar", "ope", "Orange PET", () => import("../orangePetGrammarData").then((d) => d.ORANGE_PET_GRAMMAR_UNITS));
const OpeMatch = forBand(() => import("../components/VocabMatch"), "ope");
const OpeGapFill = forBand(() => import("../components/GapFillQuiz"), "ope");
const OpeSpelling = forBand(() => import("../components/SpellingScramble"), "ope");
const OpeMistakeReview = forBand(() => import("../components/MistakeReview"), "ope");
const GAME_COMPONENTS = {
  "ost-vocab-match": OstMatch,
  "ost-gap-fill": OstGapFill,
  "ost-spelling": OstSpelling,
  "ost-mistake-review": OstMistakeReview,
  "ost-grammar": OstGrammar,
  "omv-vocab-match": OmvMatch,
  "omv-gap-fill": OmvGapFill,
  "omv-spelling": OmvSpelling,
  "omv-mistake-review": OmvMistakeReview,
  "omv-grammar": OmvGrammar,
  "ofl-vocab-match": OflMatch,
  "ofl-gap-fill": OflGapFill,
  "ofl-spelling": OflSpelling,
  "ofl-mistake-review": OflMistakeReview,
  "ofl-grammar": OflGrammar,
  "oke-vocab-match": OkeMatch,
  "oke-gap-fill": OkeGapFill,
  "oke-spelling": OkeSpelling,
  "oke-mistake-review": OkeMistakeReview,
  "oke-grammar": OkeGrammar,
  "ope-vocab-match": OpeMatch,
  "ope-gap-fill": OpeGapFill,
  "ope-spelling": OpeSpelling,
  "ope-mistake-review": OpeMistakeReview,
  "ope-grammar": OpeGrammar,
  "pr1-vocab-match": Pr1Match,
  "pr1-gap-fill": Pr1GapFill,
  "pr1-spelling": Pr1Spelling,
  "pr1-mistake-review": Pr1MistakeReview,
  "pr1-grammar": Pr1Grammar,
  "pr2-vocab-match": Pr2Match,
  "pr2-gap-fill": Pr2GapFill,
  "pr2-spelling": Pr2Spelling,
  "pr2-mistake-review": Pr2MistakeReview,
  "pr2-grammar": Pr2Grammar,
  "pr3-vocab-match": Pr3Match,
  "pr3-gap-fill": Pr3GapFill,
  "pr3-spelling": Pr3Spelling,
  "pr3-mistake-review": Pr3MistakeReview,
  "pr3-grammar": Pr3Grammar,
  "pr4-vocab-match": Pr4Match,
  "pr4-gap-fill": Pr4GapFill,
  "pr4-spelling": Pr4Spelling,
  "pr4-mistake-review": Pr4MistakeReview,
  "pr4-grammar": Pr4Grammar,
  "pr5-vocab-match": Pr5Match,
  "pr5-gap-fill": Pr5GapFill,
  "pr5-spelling": Pr5Spelling,
  "pr5-mistake-review": Pr5MistakeReview,
  "pr5-grammar": Pr5Grammar,
  "ms1-grammar": Ms1Grammar,
  "ms2-grammar": Ms2Grammar,
  "ms3-grammar": Ms3Grammar,
  "ms2-vocab-match": Ms2Match,
  "ms2-gap-fill": Ms2GapFill,
  "ms2-spelling": Ms2Spelling,
  "ms2-mistake-review": Ms2MistakeReview,
  "ms3-vocab-match": Ms3Match,
  "ms3-gap-fill": Ms3GapFill,
  "ms3-spelling": Ms3Spelling,
  "ms3-mistake-review": Ms3MistakeReview,
  "ms1-vocab-match": Ms1Match,
  "ms1-gap-fill": Ms1GapFill,
  "ms1-spelling": Ms1Spelling,
  "ms1-mistake-review": Ms1MistakeReview,
  "monster-body-parts": BuildAMonster,
  "snowy-memory-game": SnowyMemoryGame,
  "starters-exam": StartersExam,
  "movers-exam": MoversExam,
  "flyers-exam": FlyersExam,
  "ket-exam": KetExam,
  "pet-exam": PetExam,
  "gwb1-grammar": GrammarBuilder,
  "gwb1-vocab-match": GatewayMatch,
  "gwb1-gap-fill": GatewayGapFill,
  "gwb1-spelling": GatewaySpelling,
  "gwb1-mistake-review": GatewayMistakeReview,
  "christmas-i-spy": ChristmasISpy,
  "ix67-vocab-match": Ix67Match,
  "ix67-gap-fill": Ix67GapFill,
  "ix67-spelling": Ix67Spelling,
  "ix67-mistake-review": Ix67MistakeReview,
  "ix56-vocab-match": Ix56Match,
  "ix56-gap-fill": Ix56GapFill,
  "ix56-spelling": Ix56Spelling,
  "ix56-mistake-review": Ix56MistakeReview,
  "ix45-vocab-match": Ix45Match,
  "ix45-gap-fill": Ix45GapFill,
  "ix45-spelling": Ix45Spelling,
  "ix45-mistake-review": Ix45MistakeReview,
  "ix35-mistake-review": MistakeReview,
  "ix35-vocab-match": VocabMatch,
  "ix35-gap-fill": GapFillQuiz,
  "ix35-spelling": SpellingScramble,
  "ielts-sentence-builder": IeltsSentenceBuilder,
  "weather-memory-match": WeatherMemoryMatch,
};

const LEVEL_ICONS = {
  ix: "graduation",
  gateway: "landmark",
  prepare: "book",
  orange: "star",
  general: "globe",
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
              <GameIcon name="arrow-right" size={16} className="gi--flip" /> All games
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
            <span className="games-page__notFoundIcon" aria-hidden="true"><GameIcon name="gamepad" size={38} /></span>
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
        <header className="games-page__hero" style={{ "--hero-img": `url(${heroBanner})` }}>
          <div>
            <span className="games-page__eyebrow">PLAY · PRACTISE · LEARN</span>
            <h1>Games</h1>
            <p>Short, friendly games to build your English skills.</p>
          </div>
          <div className="games-page__heroArt" aria-hidden="true">
            <span><GameIcon name="sparkles" size={18} /></span>
            <span><GameIcon name="gamepad" size={34} /></span>
            <span><GameIcon name="star" size={16} /></span>
          </div>
        </header>

        <ProgressPanel />

        <div className="games-page__layout">
          <nav className="games-levels" aria-label="Game levels">
            <div className="games-levels__heading">
              <GameIcon name="grid" size={14} /> Browse by level
            </div>
            <button
              type="button"
              className={`games-levels__item${activeLevel === "all" ? " is-active" : ""}`}
              aria-current={activeLevel === "all" ? "page" : undefined}
              onClick={() => setActiveLevel("all")}
            >
              <span className="games-levels__itemIcon games-levels__itemIcon--all" aria-hidden="true">
                <GameIcon name="grid" size={16} />
              </span>
              <span>All games</span>
              <span className="games-levels__count">{getVisibleGames(GAMES).length}</span>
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
                    <span className={`games-levels__itemIcon games-levels__itemIcon--${level.id}`} aria-hidden="true">
                      <GameIcon name={LEVEL_ICONS[level.id] || "star"} size={16} />
                    </span>
                    <span>{level.label}</span>
                    <span className="games-levels__count">{levelGames.length}</span>
                    {level.children && (
                      <span className={`games-levels__chevron${expandedLevel === level.id ? " is-open" : ""}`} aria-hidden="true">
                        <GameIcon name="chevron-down" size={16} strokeWidth={2.4} />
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
                      <div className={`game-card__imageWrap game-card__imageWrap--${item.accent || "violet"}`}>
                        {item.image ? (
                          <img src={item.image} alt={item.imageAlt} className="game-card__image" />
                        ) : (
                          <div className="game-card__placeholder">
                            <span className="game-card__shape game-card__shape--a" aria-hidden="true" />
                            <span className="game-card__shape game-card__shape--b" aria-hidden="true" />
                            <span className="game-card__shape game-card__shape--c" aria-hidden="true" />
                            <span className="game-card__badge" aria-hidden="true">
                              <GameIcon name={item.icon || "puzzle"} size={46} />
                            </span>
                            <span className="game-card__caption">{item.previewLabel || item.activityLabel}</span>
                          </div>
                        )}
                        <span className="game-card__playIcon" aria-hidden="true"><GameIcon name="play" size={16} /></span>
                        <span className="game-card__level">{getGameLevelLabel(item)}</span>
                      </div>
                      <div className="game-card__content">
                        <div className="game-card__titleRow">
                          <h3>{item.title}</h3>
                          <span className="game-card__arrow" aria-hidden="true"><GameIcon name="arrow-up-right" size={18} /></span>
                        </div>
                        <p>{item.description}</p>
                        <div className="game-card__meta">
                          <span className="game-card__metaItem">
                            <GameIcon name="list" size={14} />
                            <span>{item.countLabel || (item.pairCount ? `${item.pairCount} pairs` : `${item.questionCount} questions`)}</span>
                          </span>
                          <span className="game-card__tag">{item.activityLabel || "Memory"}</span>
                        </div>
                      </div>
                    </Link>
                  </article>
                ))}
              </div>
            ) : (
              <div className="games-empty">
                <span className="games-empty__icon" aria-hidden="true"><GameIcon name="puzzle" size={34} /></span>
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
