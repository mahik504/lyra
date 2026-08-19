import LyraOrb from "@/components/orb/LyraOrb";
import OperatorHud from "@/components/hud/OperatorHud";

export default function Home() {
  return (
    <>
      <LyraOrb state="STANDBY" />
      <OperatorHud />
    </>
  );
}
