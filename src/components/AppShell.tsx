import { ChevronsUpDown, LogOut, SearchIcon, UserRound, type LucideIcon } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { NavLink, useLocation, useNavigate } from "react-router";
import { Person, initials } from "@/components/kit";
import { ThemeMenu } from "@/components/ThemeMenu";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { hues, type Hue } from "@/lib/hues";

export type NavItem = {
  to: string;
  label: string;
  icon: LucideIcon;
  hue: Hue;
  end?: boolean;
  badge?: number;
  /** Loads the page anew, for addresses outside this part of the site. */
  reload?: boolean;
};
export type NavGroup = { label?: string; items: NavItem[] };
export type SearchGroup = {
  heading: string;
  /** The server already searched these, so they are all shown. */
  found?: boolean;
  items: { label: string; hint?: string; to: string }[];
};

type Props = {
  shopName: string;
  user: { name: string; detail: string };
  nav: NavGroup[];
  /** More things the search can jump to, besides the pages. */
  search?: SearchGroup[];
  /** Told what is typed into the search. */
  onSearch?: (text: string) => void;
  accountPath?: string;
  onSignOut?: () => void;
  /** Main action of this person's work, always in reach. */
  action?: ReactNode;
  children: ReactNode;
};

function NavItems({ nav }: { nav: NavGroup[] }) {
  const { pathname } = useLocation();
  const { setOpenMobile } = useSidebar();
  return nav.map((group, index) => (
    <SidebarGroup key={group.label ?? index}>
      {group.label && <SidebarGroupLabel>{group.label}</SidebarGroupLabel>}
      <SidebarGroupContent>
        <SidebarMenu>
          {group.items.map(({ to, label, icon: Icon, hue, end, badge, reload }) => (
            <SidebarMenuItem key={to}>
              <SidebarMenuButton
                asChild
                tooltip={label}
                isActive={end ? pathname === to : pathname === to || pathname.startsWith(`${to}/`)}
                className="group/nav h-10 rounded-lg px-2.5 data-active:bg-sidebar-primary data-active:shadow-raised"
              >
                <NavLink to={to} end={end} reloadDocument={reload} onClick={() => setOpenMobile(false)}>
                  <Icon className={`size-[18px]! ${hues[hue].nav} group-data-active/nav:text-white`} />
                  <span>{label}</span>
                </NavLink>
              </SidebarMenuButton>
              {!!badge && <SidebarMenuBadge className="top-2.5! rounded-full bg-brand-accent px-1.5 font-semibold text-slate-950! group-data-active/nav:bg-white">{badge}</SidebarMenuBadge>}
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  ));
}

/** The sidebar saves its state in this cookie, see components/ui/sidebar.tsx. */
const startsOpen = () => !document.cookie.includes("sidebar_state=false");

function QuickSearch({ groups, onSearch }: { groups: SearchGroup[]; onSearch?: (text: string) => void }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const type = (next: string) => {
    setText(next);
    onSearch?.(next);
  };
  const navigate = useNavigate();
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        setOpen((now) => !now);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <>
      <Button
        variant="outline"
        className="size-10 justify-start px-3 font-normal text-muted-foreground sm:w-64"
        onClick={() => setOpen(true)}
        aria-label="Search"
      >
        <SearchIcon />
        <span className="hidden flex-1 text-left sm:inline">Search…</span>
        <kbd className="hidden rounded border bg-muted px-1.5 text-[11px] sm:inline">Ctrl K</kbd>
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen} title="Search" description="Jump to a page or record">
        <Command>
          <CommandInput placeholder={onSearch ? "Job, customer, mobile, IMEI or page" : "Jump to…"} value={text} onValueChange={type} />
          <CommandList>
            <CommandEmpty>Nothing found.</CommandEmpty>
            {groups
              .filter((group) => group.items.length)
              .map((group) => (
                <CommandGroup key={group.heading} heading={group.heading}>
                  {group.items.map((item) => (
                    <CommandItem
                      key={item.to}
                      value={`${item.label} ${item.hint ?? ""} ${item.to}`}
                      keywords={group.found ? [text] : undefined}
                      onSelect={() => {
                        setOpen(false);
                        type("");
                        void navigate(item.to);
                      }}
                    >
                      {item.label}
                      {item.hint && <span className="text-muted-foreground">{item.hint}</span>}
                    </CommandItem>
                  ))}
                </CommandGroup>
              ))}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}

function UserMenu({ user, accountPath, onSignOut }: Pick<Props, "user" | "accountPath" | "onSignOut">) {
  const navigate = useNavigate();
  const { setOpenMobile, isMobile } = useSidebar();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <SidebarMenuButton size="lg" aria-label={`${user.name}, account menu`}>
          <Person name={user.name} />
          <span className="grid flex-1 text-left leading-tight">
            <span className="truncate font-medium text-white">{user.name}</span>
            <span className="truncate text-xs text-white/70">{user.detail}</span>
          </span>
          <ChevronsUpDown className="ml-auto" />
        </SidebarMenuButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent side={isMobile ? "top" : "right"} align="end" className="w-56">
        <DropdownMenuLabel>{user.name}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {accountPath && (
          <DropdownMenuItem
            onSelect={() => {
              setOpenMobile(false);
              void navigate(accountPath);
            }}
          >
            <UserRound /> My account
          </DropdownMenuItem>
        )}
        {onSignOut && (
          <DropdownMenuItem onSelect={onSignOut}>
            <LogOut /> Sign out
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function ShopMark({ name, className = "" }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={`relative grid size-9 shrink-0 place-items-center rounded-xl bg-linear-to-br from-vivid to-(--brand) text-sm font-bold tracking-tight text-white ring-1 ring-white/25 ${className}`}
    >
      {initials(name)}
      <span className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full bg-brand-accent ring-2 ring-white/80" />
    </span>
  );
}

/** Frame of every staff page. What it lists is decided by the caller from the person's permissions. */
export function AppShell({ shopName, user, nav, search = [], accountPath, onSignOut, onSearch, action, children }: Props) {
  const pages: SearchGroup = {
    heading: "Pages",
    items: nav.flatMap((group) => group.items).map(({ label, to }) => ({ label, to })),
  };
  return (
    <SidebarProvider defaultOpen={startsOpen()}>
      <Sidebar collapsible="icon">
        <SidebarHeader className="p-3 group-data-[collapsible=icon]:p-2">
          <div className="flex min-w-0 items-center gap-2.5 group-data-[collapsible=icon]:justify-center">
            <ShopMark name={shopName} className="group-data-[collapsible=icon]:size-8" />
            <span className="truncate font-semibold tracking-tight text-white group-data-[collapsible=icon]:hidden">
              {shopName}
            </span>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <nav aria-label="Main">
            <NavItems nav={nav} />
          </nav>
        </SidebarContent>
        <SidebarFooter className="border-t border-sidebar-border">
          <SidebarMenu>
            <SidebarMenuItem>
              <UserMenu user={user} accountPath={accountPath} onSignOut={onSignOut} />
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset className="min-w-0">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b bg-card/90 px-4 backdrop-blur md:px-6">
          <SidebarTrigger className="size-10" aria-label="Menu" />
          <QuickSearch groups={[pages, ...search]} onSearch={onSearch} />
          <div className="ml-auto flex items-center gap-2">
            {action}
            <ThemeMenu />
          </div>
        </header>
        <div className="w-full flex-1 px-4 py-4 md:px-6 md:py-5">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
