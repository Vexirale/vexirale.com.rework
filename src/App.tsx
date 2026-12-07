import { useEffect, useMemo, useState } from "react";
import { siteConfig } from "./config";
import { useLanyard } from "./hooks/useLanyard";
import { useAlbumColor } from "./hooks/useAlbumColor";
import { useDocumentTitle } from "./hooks/useDocumentTitle";
import { selectFeaturedActivity } from "./lib/activity";
import { Background } from "./components/Background";
import { Maintenance } from "./components/Maintenance";
import { Portfolio } from "./components/Portfolio";
import { PerfToast } from "./components/PerfToast";
import { TikTokFinder } from "./pages/TikTokFinder";

export default function App() {
  const [path] = useState(() => window.location.pathname.replace(/\/+$/, "") || "/");
  const maintenance = siteConfig.maintenance.enabled;

  // Real backdrop-filter blur is opt-in (it's the main FPS cost). Panels are
  // faux-frosted by default; this re-enables true blur when configured.
  useEffect(() => {
    document.documentElement.classList.toggle(
      "live-blur",
      siteConfig.enableLiveBlur,
    );
  }, []);

  const { data, loading } = useLanyard(siteConfig.discordUserId);

  // Single featured activity, by priority Spotify > Watching > Playing.
  const featured = useMemo(() => selectFeaturedActivity(data), [data]);

  // Live accent: album-art color while Spotify plays, else the static accent.
  const albumArt = featured?.kind === "spotify" ? featured.image : null;
  const accent = useAlbumColor(albumArt, siteConfig.accentColor);

  // Reflect activity in the tab title (debounced; reverts when idle). Kept to
  // the plain site name while in maintenance.
  useDocumentTitle(maintenance ? null : featured);

  if (path === "/tiktok") {
    return (
      <>
        <Background albumArt={null} />
        <TikTokFinder />
      </>
    );
  }

  return (
    <>
      <Background albumArt={albumArt} />
      <PerfToast />

      {maintenance ? (
        <Maintenance accent={accent} />
      ) : (
        <Portfolio
          data={data}
          loading={loading}
          featured={featured}
          accent={accent}
        />
      )}
    </>
  );
}
