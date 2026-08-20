"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface SettingsPayload {
  llm: {
    baseUrl: string | null;
    keyPresent: boolean;
    modelId: string | null;
    probe: string;
    pingMs: number | null;
  };
  vault: { set: boolean; path: string | null };
  disk: { root: string; note: string };
  mcp: { configured: boolean; url: string | null };
  github: { tokenPresent: boolean };
  brave: { present: boolean };
  ledger: { driver: string; events: { ts: number; type: string; sessionId: string }[] };
  tools: { count: number; names: string[] };
  voice: { engine: string; pick: string };
  deviceLink: { status: string; note: string };
  spotify: { status: string; note: string };
  osAlarm: { status: string; note: string };
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="settings-row">
      <span>{k}</span>
      <span>{v}</span>
    </div>
  );
}

export default function SettingsPage() {
  const [data, setData] = useState<SettingsPayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void fetch("/api/lyra/settings")
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("settings-failed"))))
      .then((payload: SettingsPayload) => setData(payload))
      .catch(() => setError("Could not load settings."));
  }, []);

  return (
    <main className="settings">
      <header className="settings-head">
        <div>
          <p className="settings-kicker">LYRA</p>
          <h1>SETTINGS</h1>
        </div>
        <Link href="/" className="settings-back">
          BACK TO DESK
        </Link>
      </header>

      {error ? <p className="settings-error">{error}</p> : null}
      {!data && !error ? <p className="settings-muted">Loading connections…</p> : null}

      {data ? (
        <div className="settings-grid">
          <section>
            <h2>MODEL</h2>
            <Row k="BASE" v={data.llm.baseUrl ?? "UNSET"} />
            <Row k="KEY" v={data.llm.keyPresent ? "PRESENT" : "MISSING"} />
            <Row k="ID" v={data.llm.modelId ?? "—"} />
            <Row k="PROBE" v={data.llm.probe.toUpperCase()} />
            <Row k="PING" v={data.llm.pingMs != null ? `${data.llm.pingMs} ms` : "—"} />
          </section>
          <section>
            <h2>BRAIN / DISK</h2>
            <Row k="VAULT" v={data.vault.set ? data.vault.path ?? "SET" : "UNSET"} />
            <Row k="DISK ROOT" v={data.disk.root} />
            <p className="settings-note">{data.disk.note}</p>
          </section>
          <section>
            <h2>CONNECTIONS</h2>
            <Row k="MCP" v={data.mcp.configured ? data.mcp.url ?? "HTTP" : "UNSET"} />
            <Row k="GITHUB" v={data.github.tokenPresent ? "TOKEN" : "PUBLIC"} />
            <Row k="WEB" v={data.brave.present ? "BRAVE" : "DUCKDUCKGO"} />
            <Row k="VOICE" v={`${data.voice.engine} · ${data.voice.pick}`} />
            <Row k="SPOTIFY" v={data.spotify.status.toUpperCase()} />
            <Row k="DEVICE LINK" v={data.deviceLink.status.toUpperCase()} />
            <Row k="OS ALARM" v={data.osAlarm.status.toUpperCase()} />
            <p className="settings-note">{data.deviceLink.note}</p>
            <p className="settings-note">{data.spotify.note}</p>
            <p className="settings-note">{data.osAlarm.note}</p>
          </section>
          <section>
            <h2>TOOLS · {data.tools.count}</h2>
            <p className="settings-note">{data.tools.names.join(" · ") || "None registered."}</p>
            <Row k="LEDGER" v={data.ledger.driver.toUpperCase()} />
          </section>
          <section className="settings-wide">
            <h2>TASK HISTORY</h2>
            {data.ledger.events.length === 0 ? (
              <p className="settings-muted">No ledger events yet.</p>
            ) : (
              <ul className="settings-log">
                {data.ledger.events.map((event, index) => (
                  <li key={`${event.ts}-${index}`}>
                    <span>{new Date(event.ts).toLocaleString()}</span>
                    <span>{event.type}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      ) : null}
    </main>
  );
}
