/** Placeholder only. Never report this as READY on the HUD. */
export function mockDeviceStatus(): { ready: boolean; adapter: string } {
  return { ready: false, adapter: "unavailable" };
}

export function mockLaunch(app: string): { ok: false; app: string; note: string } {
  return { ok: false, app, note: "DEVICE LINK · UNAVAILABLE. No phone or laptop was contacted." };
}
