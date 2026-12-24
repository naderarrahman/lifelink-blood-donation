"use client";
import { DISTRICTS, upazilasFor } from "@/lib/geo";
import { inputCls } from "@/components/ui";

interface Props { district: string; upazila: string; onDistrict: (v: string) => void; onUpazila: (v: string) => void; disabled?: boolean; idPrefix?: string; labels?: [string, string]; required?: boolean }
export function LocationSelects({ district, upazila, onDistrict, onUpazila, disabled, idPrefix = "loc", labels = ["District", "Upazila / Thana"], required = true }: Props) {
  const ups = upazilasFor(district);
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="space-y-1.5">
        <label htmlFor={`${idPrefix}-district`} className="text-sm font-medium">{labels[0]}</label>
        <select id={`${idPrefix}-district`} className={inputCls} value={district} disabled={disabled} required={required}
          onChange={(e) => { onDistrict(e.target.value); onUpazila(""); }}>
          <option value="">Select district</option>
          {DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>
      <div className="space-y-1.5">
        <label htmlFor={`${idPrefix}-upazila`} className="text-sm font-medium">{labels[1]}</label>
        <select id={`${idPrefix}-upazila`} className={inputCls} value={upazila} disabled={disabled || !district} required={required} onChange={(e) => onUpazila(e.target.value)}>
          <option value="">{district ? "Select upazila" : "Choose a district first"}</option>
          {ups.map((u) => <option key={u} value={u}>{u}</option>)}
        </select>
      </div>
    </div>
  );
}
