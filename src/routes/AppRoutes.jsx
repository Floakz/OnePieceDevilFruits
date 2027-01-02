// routes/AppRoutes.jsx
import { Routes, Route, Navigate } from "react-router-dom";
import { useLocation } from "react-router-dom";
import { lazy, Suspense, useEffect, useRef } from "react";
import AllFruitsPage from "../pages/fruits/AllFruitsPage.jsx";
import ScrollToTop from "../Components/ScrollToTop.jsx";
import { POLL_ENABLED, POLL_RESULTS_PATH } from "../lib/pollConfig.js";
import PollPrompt from "../pages/poll/PollPrompt.jsx";
import { LEGAL_DOCUMENTS } from "../lib/legalDocuments.js";

const ParameciaFruits = lazy(() => import("../pages/fruits/paramecia/ParameciaFruits.jsx"));
const LogiaFruits = lazy(() => import("../pages/fruits/logia/LogiaFruits.jsx"));
const ZoanFruits = lazy(() => import("../pages/fruits/zoan/ZoanFruits.jsx"));
const CommunityFruits = lazy(() => import("../pages/fruits/community/CommunityFruits.jsx"));
const CommunityFruitPage = lazy(() => import("../pages/fruits/community/CommunityFruitPage.jsx"));
const ExpandedFruit = lazy(() => import("../pages/fruits/expanded/ExpandedFruit.jsx"));
const CharactersPage = lazy(() => import("../pages/characters/CharactersPage.jsx"));
const CharacterPage = lazy(() => import("../pages/characters/CharacterPage.jsx"));
const FruitFinderPage = lazy(() => import("../pages/games/FruitFinderPage.jsx"));
const FruitGuesser = lazy(() => import("../pages/games/FruitGuesser.jsx"));
const AgeGuesser = lazy(() => import("../pages/games/AgeGuesser.jsx"));
const HeightGuesser = lazy(() => import("../pages/games/HeightGuesser.jsx"));
const CrewWars = lazy(() => import("../pages/games/CrewWars.jsx"));
const BlindRanking = lazy(() => import("../pages/games/BlindRanking.jsx"));
const PageNotFound = lazy(() => import("../pages/error/pageNotFound.jsx"));
const GrandRun = lazy(() => import("../pages/games/GrandRun.jsx"));
const DailyFight = lazy(() => import("../pages/games/dailyFight/dailyFight.jsx"));
const Quizzes = lazy(() => import("../pages/games/quizzes/Quizzes.jsx"));
const ExpandedQuizz = lazy(() => import("../pages/games/quizzes/expandedQuizz.jsx"));
const PollLanding = lazy(() => import("../pages/poll/PollLanding.jsx"));
const PollVote = lazy(() => import("../pages/poll/PollVote.jsx"));
const PollThanks = lazy(() => import("../pages/poll/PollThanks.jsx"));
const PollResults = lazy(() => import("../pages/poll/PollResults.jsx"));
const PrivacyPolicy = lazy(() => import("../pages/legal/PrivacyPolicy.jsx"));
const TermsOfService = lazy(() => import("../pages/legal/TermsOfService.jsx"));
const LegalNotice = lazy(() => import("../pages/legal/LegalNotice.jsx"));

function ClarityTracker() {
    const location = useLocation();
    const lastPathRef = useRef("");

    useEffect(() => {
        // evita duplicados na mesma rota (ex: StrictMode)
        const pathKey = location.pathname + location.search + location.hash;
        if (lastPathRef.current === pathKey) return;
        lastPathRef.current = pathKey;

        let tries = 0;
        const iv = setInterval(() => {
            tries++;
            if (typeof window !== "undefined" && typeof window.clarity === "function") {
                try {
                    window.clarity("trackPageview");
                } catch {
                    // se a lib ainda estiver a inicializar, ignora
                } finally {
                    clearInterval(iv);
                }
            }
            if (tries > 20) clearInterval(iv); // ~5s de tentativas
        }, 250);

        return () => clearInterval(iv);
    }, [location.pathname, location.search, location.hash]);

    return null;
}


export default function AppRoutes() {
    const location = useLocation();
    const isPollResultsRoute = location.pathname === POLL_RESULTS_PATH
        || location.pathname === `${POLL_RESULTS_PATH}/`;


    return (
        <>
            <ClarityTracker />
            <ScrollToTop />
            {POLL_ENABLED && !isPollResultsRoute && <PollPrompt />}
            <Suspense fallback={<div className="routeLoader" role="status">Loading…</div>}>
            <Routes>
                {/* Home = All */}
                <Route path="/" element={<AllFruitsPage />} />

                {/* Categorias */}
                <Route path="/paramecia" element={<ParameciaFruits />} />
                <Route path="/logia" element={<LogiaFruits />} />
                <Route path="/zoan" element={<ZoanFruits />} />
                <Route path="/community" element={<CommunityFruits />} />
                <Route path="/community/:slug" element={<CommunityFruitPage />} />

                {/* Fruit Expanded */}
                <Route path="/fruit/:id" element={<ExpandedFruit />} />
                <Route path="/characters" element={<CharactersPage />} />
                <Route path="/characters/page/:page" element={<CharactersPage />} />
                <Route path="/characters/:slug" element={<CharacterPage />} />


                {/* Jogos */}
                <Route path="/fruit-finder" element={<FruitFinderPage />} />
                <Route path="/fruit-guesser" element={<FruitGuesser />} />
                <Route path="/age-guesser" element={<AgeGuesser />} />
                <Route path="/height-guesser" element={<HeightGuesser />} />
                <Route path="/crew-wars" element={<CrewWars />} />
                <Route path="/blind-ranking" element={<BlindRanking />} />
                <Route path="/game" element={<Navigate to="/blind-ranking/" replace />} />
                <Route path="/grand-run" element={<GrandRun />} />
                <Route path="/daily-fight" element={<DailyFight />} />

                {/* Quizzes */}
                <Route path="/quizzes" element={<Quizzes />} />
                <Route path="/quizzes/:slug" element={<ExpandedQuizz />} />
                <Route path={LEGAL_DOCUMENTS.privacyPolicy.path} element={<PrivacyPolicy />} />
                <Route path={LEGAL_DOCUMENTS.termsOfService.path} element={<TermsOfService />} />
                <Route path={LEGAL_DOCUMENTS.legalNotice.path} element={<LegalNotice />} />

                {/* Community poll */}
                {POLL_ENABLED ? (
                    <>
                        <Route path="/poll" element={<PollLanding />} />
                        <Route path="/poll/vote" element={<PollVote />} />
                        <Route path="/poll/thanks" element={<PollThanks />} />
                    </>
                ) : (
                    <Route path="/poll/*" element={<Navigate to={`${POLL_RESULTS_PATH}/`} replace />} />
                )}
                <Route path={POLL_RESULTS_PATH} element={<PollResults />} />

                {/* Redirecionar aliases antigos, se existirem */}
                <Route path="/fruits" element={<Navigate to="/" replace />} />

                {/* 404 */}
                <Route path="*" element={<PageNotFound />} />
            </Routes>
            </Suspense>
        </>
    );
}
