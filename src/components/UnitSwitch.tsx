import { WIND_UNITS, type WindUnit } from '../wind/wind';

export function UnitSwitch({ unit, onChange }: { unit: WindUnit; onChange: (unit: WindUnit) => void }) {
  return (
    <div className="unit-switch" role="group" aria-label="Wind units">
      {WIND_UNITS.map(u => (
        <button key={u} type="button" aria-pressed={u === unit} onClick={() => onChange(u)}>
          {u}
        </button>
      ))}
    </div>
  );
}
