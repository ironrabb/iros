import { useRef } from "react";

interface SearchFieldProps {
  label: string;
  onSearch: (text: string) => void;
}

/** Reports the text when the typing stops */
export default function SearchField({ label, onSearch }: SearchFieldProps) {
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  return (
    <input
      name="search"
      type="search"
      aria-label={label}
      placeholder={label}
      maxLength={50}
      onChange={(event) => {
        const text = event.target.value.trim();
        clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => onSearch(text), 300);
      }}
    />
  );
}
