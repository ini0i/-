import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/AppShell";
import { ArenaPage } from "./pages/Arena";
import { BattleSetupPage } from "./pages/BattleSetup";
import { BriefingPage } from "./pages/Briefing";
import { HomePage } from "./pages/Home";
import { MePage } from "./pages/Me";
import { RankPage } from "./pages/Rank";
import { StancePage } from "./pages/Stance";
import { StartPage } from "./pages/Start";
import { TodayFeedPage } from "./pages/TodayFeed";
import { TopicSelectPage } from "./pages/TopicSelect";
import { VerdictPage } from "./pages/Verdict";
import { paths } from "./paths";
import { useSession } from "./state/session";

function RequireProfile() {
  const { isOnboarded } = useSession();
  if (!isOnboarded) return <Navigate to={paths.start} replace />;
  return <Outlet />;
}

export function AppRouter() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path={paths.start} element={<StartPage />} />
        <Route element={<RequireProfile />}>
          <Route path={paths.home} element={<HomePage />} />
          <Route path={paths.today} element={<TodayFeedPage />} />
          <Route path={paths.rank} element={<RankPage />} />
          <Route path={paths.me} element={<MePage />} />
          <Route path={paths.battle} element={<BattleSetupPage />} />
          <Route path={paths.topic} element={<TopicSelectPage />} />
          <Route path={paths.briefing} element={<BriefingPage />} />
          <Route path={paths.stance} element={<StancePage />} />
          <Route path={paths.arena} element={<ArenaPage />} />
          <Route path={paths.verdict} element={<VerdictPage />} />
        </Route>
        <Route path="*" element={<Navigate to={paths.home} replace />} />
      </Route>
    </Routes>
  );
}
