export default function Hud({ hud, paused, onPause }) {
  const { score, lives, level, energy, power } = hud;
  return (
    <div className="hud">
      <div className="hud-row">
        <span>⭐ {score}</span>
        <span>Nível {level}</span>
        <span>{'💚'.repeat(Math.max(0, lives))}</span>
        <button className="btn small" onClick={onPause}>{paused ? '▶' : '⏸'}</button>
      </div>
      <div className="hud-row">
        <div className="energy" title="Energia especial (E)">
          <div className={`energy-fill ${energy >= 100 ? 'full' : ''}`} style={{ width: `${energy}%` }} />
        </div>
        <span>Poder {'✦'.repeat(power)}</span>
      </div>
    </div>
  );
}
