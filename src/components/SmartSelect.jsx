import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  Facebook,
  FileText,
  Instagram,
  Linkedin,
  Play,
  Search,
  Youtube,
} from "lucide-react";

const platformIcons = {
  Instagram,
  LinkedIn: Linkedin,
  Facebook,
  YouTube: Youtube,
};

const typeIcons = {
  Post: FileText,
  Story: FileText,
  Reel: Play,
  Carousel: FileText,
  Video: Play,
  Static: FileText,
  "Broadcast Message": FileText,
};

const statusColors = {
  Pending: "bg-amber-500",
  "In Progress": "bg-blue-500",
  "For Approval": "bg-violet-500",
  Approved: "bg-teal-500",
  Done: "bg-emerald-500",
  Delayed: "bg-red-500",
  Cancelled: "bg-gray-400",
};

function getIcon(type, value) {
  if (type === "platform") {
    return platformIcons[value] || FileText;
  }

  if (type === "type") {
    return typeIcons[value] || FileText;
  }

  return null;
}

function getDescription(type, value) {
  if (type === "platform") {
    const descriptions = {
      Instagram: "Social media",
      LinkedIn: "Professional network",
      Facebook: "Social media",
      YouTube: "Video platform",
    };

    return descriptions[value] || "";
  }

  if (type === "type") {
    const descriptions = {
      Post: "Standard content post",
      Story: "Short-lived content",
      Reel: "Short-form video",
      Carousel: "Multiple slides",
      Video: "Video content",
      Static: "Single visual",
      "Broadcast Message": "Direct broadcast",
    };

    return descriptions[value] || "";
  }

  return "";
}

export default function SmartSelect({
  value,
  onChange,
  options = [],
  placeholder = "Select...",
  type = "default",
  label,
  disabled = false,
  searchable = true,
  className = "",
  error = false,
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const wrapperRef = useRef(null);
  const searchRef = useRef(null);

  const selectedOption = options.find((option) => option.value === value);

  const filteredOptions = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return options;

    return options.filter((option) =>
      option.label.toLowerCase().includes(query),
    );
  }, [options, search]);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (!wrapperRef.current?.contains(event.target)) {
        setOpen(false);
        setSearch("");
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  useEffect(() => {
    if (open && searchable) {
      requestAnimationFrame(() => {
        searchRef.current?.focus();
      });
    }
  }, [open, searchable]);

  const handleSelect = (option) => {
    onChange(option.value);
    setOpen(false);
    setSearch("");
  };

  const handleKeyDown = (event) => {
    if (disabled) return;

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setOpen((prev) => !prev);
    }

    if (event.key === "Escape") {
      setOpen(false);
      setSearch("");
    }
  };

  const SelectedIcon =
    selectedOption && getIcon(type, selectedOption.value);

  return (
    <div ref={wrapperRef} className={`relative w-full ${className}`}>
      {label ? (
        <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {label}
        </label>
      ) : null}

      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => {
          setOpen((prev) => !prev);
          setSearch("");
        }}
        onKeyDown={handleKeyDown}
        className={`
          group flex h-11 w-full items-center justify-between gap-3
          rounded-xl border bg-surface px-3.5 text-left text-sm
          transition-all duration-200
          ${
            error
              ? "border-destructive focus:ring-4 focus:ring-destructive/10"
              : open
                ? "border-ring ring-4 ring-ring/10"
                : "border-input hover:border-border-strong"
          }
          ${
            disabled
              ? "cursor-not-allowed opacity-50"
              : "cursor-pointer"
          }
        `}
      >
        <span className="flex min-w-0 items-center gap-2.5">
          {selectedOption && type === "status" ? (
            <span
              className={`size-2 shrink-0 rounded-full ${
                statusColors[selectedOption.value] || "bg-gray-400"
              }`}
            />
          ) : SelectedIcon ? (
            <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-primary-soft text-accent-foreground">
              <SelectedIcon className="size-3.5" />
            </span>
          ) : null}

          <span
            className={`truncate ${
              selectedOption
                ? "text-foreground"
                : "text-muted-foreground"
            }`}
          >
            {selectedOption?.label || placeholder}
          </span>
        </span>

        <ChevronDown
          className={`
            size-4 shrink-0 text-muted-foreground
            transition-transform duration-200
            ${open ? "rotate-180 text-foreground" : ""}
          `}
        />
      </button>

      {open ? (
        <div
          className="
            absolute left-0 right-0 z-50 mt-2
            overflow-hidden rounded-2xl border border-border
            bg-surface shadow-xl
            animate-in fade-in slide-in-from-top-2
            duration-150
          "
          role="listbox"
        >
          {searchable && options.length > 5 ? (
            <div className="border-b border-border p-2.5">
              <div className="flex h-9 items-center gap-2 rounded-lg bg-muted/60 px-3">
                <Search className="size-3.5 text-muted-foreground" />

                <input
                  ref={searchRef}
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search..."
                  className="
                    min-w-0 flex-1 bg-transparent text-sm
                    outline-none placeholder:text-muted-foreground
                  "
                  onKeyDown={(event) => {
                    if (event.key === "Escape") {
                      setOpen(false);
                      setSearch("");
                    }
                  }}
                />
              </div>
            </div>
          ) : null}

          <div className="max-h-64 overflow-y-auto p-1.5">
            {filteredOptions.length === 0 ? (
              <div className="px-3 py-8 text-center">
                <p className="text-sm font-medium">No results found</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Try a different search.
                </p>
              </div>
            ) : (
              filteredOptions.map((option) => {
                const Icon = getIcon(type, option.value);
                const selected = option.value === value;

                return (
                  <button
                    key={option.value}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => handleSelect(option)}
                    className={`
                      flex w-full items-center gap-3
                      rounded-xl px-2.5 py-2.5 text-left
                      transition-colors duration-150
                      ${
                        selected
                          ? "bg-primary-soft"
                          : "hover:bg-muted"
                      }
                    `}
                  >
                    {type === "status" ? (
                      <span
                        className={`
                          size-2 shrink-0 rounded-full
                          ${
                            statusColors[option.value] ||
                            "bg-gray-400"
                          }
                        `}
                      />
                    ) : Icon ? (
                      <span
                        className={`
                          grid size-8 shrink-0 place-items-center
                          rounded-lg
                          ${
                            selected
                              ? "bg-surface text-accent-foreground"
                              : "bg-muted text-muted-foreground"
                          }
                        `}
                      >
                        <Icon className="size-4" />
                      </span>
                    ) : (
                      <span className="size-8 shrink-0" />
                    )}

                    <span className="min-w-0 flex-1">
                      <span
                        className={`
                          block truncate text-sm
                          ${
                            selected
                              ? "font-semibold text-foreground"
                              : "font-medium text-foreground"
                          }
                        `}
                      >
                        {option.label}
                      </span>

                      {getDescription(type, option.value) ? (
                        <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
                          {getDescription(type, option.value)}
                        </span>
                      ) : null}
                    </span>

                    {selected ? (
                      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                        <Check className="size-3.5" />
                      </span>
                    ) : null}
                  </button>
                );
              })
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}