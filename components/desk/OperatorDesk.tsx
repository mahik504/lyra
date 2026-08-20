"use client";

import { useCallback, useRef, useState } from "react";
import ShaderGrid from "@/components/fx/ShaderGrid";
import LyraOrb from "@/components/orb/LyraOrb";
import TopBar from "@/components/hud/TopBar";
import OperatorsRail, { useOperatorsToggle } from "@/components/hud/OperatorsRail";
import StageChrome from "@/components/hud/StageChrome";
import ChatWorkspace, { useChatToggle } from "@/components/chat/ChatWorkspace";
import ApprovalCard from "@/components/approval/ApprovalCard";
import LyraProvider, { useLyra } from "@/components/lyra/LyraProvider";

export default function OperatorDesk() {
  return (
    <LyraProvider>
      <OperatorDeskInner />
    </LyraProvider>
  );
}

function OperatorDeskInner() {
  const { session, setMode } = useLyra();
  const [brainReady, setBrainReady] = useState(false);
  const [brainOnline, setBrainOnline] = useState(false);
  const { open, toggle } = useOperatorsToggle(true);
  const chat = useChatToggle(true);
  const inputRef = useRef<HTMLInputElement>(null);

  const onBrain = useCallback((ready: boolean, online: boolean) => {
    setBrainReady(ready);
    setBrainOnline(online);
  }, []);

  return (
    <div className={`desk ${open ? "rail-open" : "rail-closed"} ${chat.open ? "chat-open" : "chat-closed"}`}>
      <ShaderGrid />
      <LyraOrb state={session.orb} voiceCapturing={session.voiceCapturing} />
      <StageChrome />
      <TopBar
        orbState={session.orb}
        activity={session.activity}
        mode={session.mode}
        onMode={setMode}
        brainReady={brainReady}
        brainOnline={brainOnline}
      />
      <OperatorsRail open={open} onToggle={toggle} onInitialize={() => inputRef.current?.focus()} onBrain={onBrain} />
      <ChatWorkspace open={chat.open} onToggle={chat.toggle} inputRef={inputRef} />
      <ApprovalCard />
    </div>
  );
}
