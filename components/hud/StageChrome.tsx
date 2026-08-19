export default function StageChrome() {
  return (
    <>
      <div className="desk-scanline" aria-hidden="true" />
      <div className="desk-noise" aria-hidden="true" />
      <div className="desk-edge-ticks" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
        <span />
        <span className="is-pulse" />
        <span />
        <span />
      </div>
      <div className="desk-stage" aria-hidden="true">
        <div className="desk-stage-ring">
          <span className="desk-bracket desk-bracket-out tl" />
          <span className="desk-bracket desk-bracket-out tr" />
          <span className="desk-bracket desk-bracket-out bl" />
          <span className="desk-bracket desk-bracket-out br" />
          <span className="desk-bracket desk-bracket-in tl" />
          <span className="desk-bracket desk-bracket-in tr" />
          <span className="desk-bracket desk-bracket-in bl" />
          <span className="desk-bracket desk-bracket-in br" />
          <span className="desk-mid top" />
          <span className="desk-mid bottom" />
          <span className="desk-mid left" />
          <span className="desk-mid right" />
          <div className="desk-sim-readout top-left">
            <div>SYS.CORE_LOAD · SIM</div>
            <div>THERMAL_STATE · SIM</div>
          </div>
          <div className="desk-sim-readout bottom-right">
            <div>AZIMUTH · SIM</div>
            <div>ELEVATION · SIM</div>
          </div>
        </div>
      </div>
      <footer className="desk-foot">
        <div className="desk-keys">DRAG: ORBIT | SCROLL: ZOOM | R: RESET | O: RAIL | /: TYPE | HOLD SPACE: TALK | ESC: STOP</div>
        <div className="desk-foot-links">
          <span>TELEMETRY · SIM</span>
          <span>DIAGNOSTICS · SIM</span>
          <span className="is-active">
            LOGS · SIM
            <i />
          </span>
        </div>
      </footer>
    </>
  );
}
