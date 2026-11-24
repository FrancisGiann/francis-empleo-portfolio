import { useEffect } from "react";
import { useKonami } from "@/hooks/use-konami";
import { ArcadeStation } from "./ArcadeStation";
import { arcadeAudio } from "./arcadeAudio";

export function ArcadeOverworld() {
  const { toggle } = useKonami();

  // 8-bit Background Music: start on mount if audio is enabled, stop on unmount
  useEffect(() => {
    if (arcadeAudio.enabled) {
      arcadeAudio.startBgm();
    }
    return () => {
      arcadeAudio.stopBgm();
    };
  }, []);

  return <ArcadeStation onExit={() => toggle("direct")} />;
}
