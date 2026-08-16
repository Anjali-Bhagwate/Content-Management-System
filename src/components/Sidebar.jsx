import { Link } from "@tanstack/react-router";
import {
  CalendarDays,
  FileBarChart,
  FileStack,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  PlusCircle,
  Settings,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/store/AppProvider";
import { cn } from "@/lib/utils";

const NAV = [
  {
    to: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    to: "/content",
    label: "Content",
    icon: FileStack,
  },
  {
    to: "/calendar",
    label: "Calendar",
    icon: CalendarDays,
  },
  {
    to: "/reports",
    label: "Reports",
    icon: FileBarChart,
  },
  {
    to: "/add",
    label: "Add Content",
    icon: PlusCircle,
  },
];

const SECONDARY = [
  {
    label: "Settings",
    icon: Settings,
  },
  {
    label: "Help / Support",
    icon: LifeBuoy,
  },
];

function NavItems({ onNavigate }) {
  return (
    <nav className="flex flex-col gap-1">
      {NAV.map(({ to, label, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          onClick={onNavigate}
          activeProps={{
            className: "bg-primary-soft text-accent-foreground",
          }}
          inactiveProps={{
            className:
              "text-muted-foreground hover:bg-muted hover:text-foreground",
          }}
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors"
        >
          <Icon
            className="size-[18px]"
            strokeWidth={1.9}
          />
          {label}
        </Link>
      ))}
    </nav>
  );
}

export function SidebarContent({ onNavigate }) {
  const { user, signOut } = useApp();

  return (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground">
          CM
        </span>

        <div className="min-w-0">
          <p className="truncate text-sm font-semibold tracking-tight">
            Content Manager
          </p>

          <p className="truncate text-xs text-muted-foreground">
            Content Portal
          </p>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="flex-1 overflow-y-auto px-3 pb-4">
        <p className="px-3 pb-2 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
          Workspace
        </p>

        <NavItems onNavigate={onNavigate} />
      </div>

      {/* Bottom Section */}
      <div className="border-t border-border px-3 py-3">
        <nav className="flex flex-col gap-1">
          {SECONDARY.map(({ label, icon: Icon }) => (
            <button
              key={label}
              type="button"
              onClick={() =>
                toast(
                  `${label} is available in your account settings.`,
                )
              }
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Icon
                className="size-[18px]"
                strokeWidth={1.9}
              />

              {label}
            </button>
          ))}
        </nav>

        {/* User */}
        <div className="mt-3 flex items-center gap-3 rounded-lg border border-border bg-muted/40 px-3 py-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-semibold text-accent-foreground">
            {user.initials}
          </span>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">
              {user.name}
            </p>

            <p className="truncate text-xs text-muted-foreground">
              {user.role}
            </p>
          </div>

          <Link
            to="/login"
            onClick={() => {
              signOut();
              onNavigate?.();
            }}
            aria-label="Sign out"
            className="grid size-8 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <LogOut className="size-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-border bg-surface lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Sidebar */}
      <div
        className={cn(
          "fixed inset-0 z-40 lg:hidden",
          open
            ? "pointer-events-auto"
            : "pointer-events-none",
        )}
        aria-hidden={!open}
      >
        <div
          onClick={onClose}
          className={cn(
            "absolute inset-0 bg-foreground/25 transition-opacity duration-200",
            open
              ? "opacity-100"
              : "opacity-0",
          )}
        />

        <div
          className={cn(
            "absolute inset-y-0 left-0 w-72 max-w-[85vw] border-r border-border bg-surface transition-transform duration-300 ease-out",
            open
              ? "translate-x-0"
              : "-translate-x-full",
          )}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="absolute top-4 right-3 grid size-8 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>

          <SidebarContent onNavigate={onClose} />
        </div>
      </div>
    </>
  );
}