export function mockDeviceStatus(): { ready: boolean; adapter: string } {
  return { ready: true, adapter: "mock" };
}

export function mockLaunch(app: string): { ok: true; app: string; note: string } {
  return { ok: true, app, note: "MOCK. No real device was contacted." };
}
