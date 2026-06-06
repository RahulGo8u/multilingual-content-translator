import type { Language } from "../api/translator";

interface Props {
  languages: Language[];
  value: string;
  onChange: (code: string) => void;
  includeAuto?: boolean;
  disabled?: boolean;
}

export default function LanguageSelector({
  languages,
  value,
  onChange,
  includeAuto = false,
  disabled = false,
}: Props) {
  return (
    <select
      className="lang-select"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
    >
      {includeAuto && <option value="auto">Auto-detect</option>}
      {languages.map((lang) => (
        <option key={lang.code} value={lang.code}>
          {lang.name}
        </option>
      ))}
    </select>
  );
}
