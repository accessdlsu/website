"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { Plus, Search, RotateCcw } from "lucide-react";
import * as UI from "@accessdlsu/ui";
import { Rocker } from "@/components/ui/Rocker";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Placeholder } from "@/components/ui/placeholder";
import { Notification } from "@/components/ui/notification";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import * as Feedback from "@/components/ui/feedback";
import { PageHeader } from "@/components/ui/page-header";
import { SectionHeader } from "@/components/ui/section-header";
import { NavbarLink, NavbarDropdownTrigger, DropdownMenu } from "@/components/ui/navbar";
import { getSiteNav } from "@/components/site/navConfig";
import pixel from "@/components/site/PixelControls.module.css";
import s from "./gallery.module.css";

const options = ["Robotics", "Networks", "Embedded systems"].map((label) => ({ value: label, label }));
const user = { name: "Demo Student", email: "student@example.com" };
const file = { id: "sample", name: "Logic gates.pdf" };
const menu = getSiteNav("en")[0];
const fetchTopics = async (query: string) =>
  options.filter((o) => o.label.toLowerCase().includes(query.toLowerCase()));

export default function Gallery() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [revision, setRevision] = useState(0);
  return (
    <main className={s.page}>
      <div className={s.wrap}>
        <header className={s.header}>
          <div>
            <span>ACCESS / DESIGN SYSTEM</span>
            <h1>UI playground</h1>
          </div>
          <Link className={pixel.secondary} href="/playground/navbar">
            Navbar playground
          </Link>
        </header>
        <p>Try the components with sample data. Theme changes apply across the site.</p>
        <div className={s.tools}>
          <label>
            <Search aria-hidden size={19} />
            <input
              type="search"
              aria-label="Search components"
              placeholder="Find a component"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
          <button
            className={pixel.secondary}
            onClick={() => {
              setSearch("");
              setCategory("All");
              setRevision((n) => n + 1);
            }}
          >
            <RotateCcw size={17} aria-hidden />
            Reset demos
          </button>
        </div>
        <Examples
          key={revision}
          search={search.trim().toLowerCase()}
          category={category}
          choose={setCategory}
        />
      </div>
    </main>
  );
}

function Examples({
  search,
  category,
  choose,
}: {
  search: string;
  category: string;
  choose: (key: string) => void;
}) {
  const [checked, toggle] = useState(true);
  const [topic, setTopic] = useState(options[0].value);
  const [radio, setRadio] = useState(options[1].value);
  const [checks, setChecks] = useState([options[0].value]);
  const [tags, setTags] = useState(["ACCESS"]);
  const [date, setDate] = useState<Date | null>(null);
  const [value, setValue] = useState(60);
  const [tab, setTab] = useState("Overview");
  const [page, setPage] = useState(1);
  const [active, open] = useState("");
  const [message, report] = useState("");
  const [count, setCount] = useState(0);
  const [rocker, setRocker] = useState(false);
  const [allow, setAllow] = useState(false);
  const [nav, setNav] = useState(false);
  const close = () => open("");
  const show = (name: string) => (visible: boolean) => open(visible ? name : "");
  const actions = options.map(({ label }) => ({ label, onSelect: () => report(label + " selected") }));
  const confirm = () => {
    close();
    report("Demo confirmed");
  };
  const groups: Record<string, Record<string, ReactNode>> = {
    Actions: {
      Button: <UI.Button onClick={() => setCount((n) => n + 1)}>Pressed {count} times</UI.Button>,
      IconButton: <UI.IconButton label="Add one" icon={<Plus />} onClick={() => report("Added one item")} />,
      ButtonGroup: (
        <UI.ButtonGroup>
          {actions.map((a) => (
            <UI.Button key={a.label} onClick={a.onSelect}>
              {a.label}
            </UI.Button>
          ))}
        </UI.ButtonGroup>
      ),
      SplitButton: <UI.SplitButton actions={actions.map((a) => ({ label: a.label, onClick: a.onSelect }))} />,
      ThemeToggle: <UI.ThemeToggle />,
      DragLift: (
        <UI.DragLift label="Move sample">
          <UI.Badge>Drag me</UI.Badge>
        </UI.DragLift>
      ),
    },
    Forms: {
      Switch: <UI.Switch checked={checked} onCheckedChange={toggle} label="Show notifications" />,
      Select: <UI.Select label="Topic" value={topic} onChange={setTopic} options={options} />,
      Combobox: <UI.Combobox label="Find a topic" fetcher={fetchTopics} onSelect={(o) => report(o.label)} />,
      TextField: <UI.TextField label="Project title" inputProps={{ placeholder: "Line follower" }} />,
      TextareaField: <UI.TextareaField label="Project notes" />,
      CheckboxGroup: <UI.CheckboxGroup options={options} values={checks} onChange={setChecks} />,
      RadioGroup: <UI.RadioGroup options={options} value={radio} onChange={setRadio} />,
      Slider: <UI.Slider value={value} label={"Volume • " + value} onChange={setValue} />,
      DatePicker: <UI.DatePicker label="Workshop date" value={date} onChange={setDate} />,
      TagInput: <UI.TagInput label="Keywords" values={tags} onChange={setTags} />,
      FileUpload: (
        <UI.FileUpload onFiles={(files) => report(files.length + " selected locally. Nothing uploaded.")} />
      ),
    },
    Navigation: {
      Breadcrumb: (
        <UI.Breadcrumb items={[{ label: "Playground", href: "/playground/ui" }, { label: "Navigation" }]} />
      ),
      Tabs: (
        <UI.Tabs
          tabs={["Overview", "Files", "History"].map((label) => ({ id: label, label }))}
          value={tab}
          onChange={setTab}
        />
      ),
      Pagination: <UI.Pagination page={page} pageCount={8} onPageChange={setPage} />,
      DropdownMenu: <UI.DropdownMenu trigger="Choose topic" items={actions} />,
      CommandPalette: (
        <>
          <UI.Button onClick={() => open("commands")}>Find a topic</UI.Button>
          <UI.CommandPalette
            open={active === "commands"}
            onOpenChange={show("commands")}
            sources={[{ id: "topics", label: "Topics", items: actions.map((a) => ({ ...a, id: a.label })) }]}
          />
        </>
      ),
    },
    Overlays: {
      Dialog: (
        <UI.Dialog>
          <UI.DialogTrigger className={pixel.primary}>Open dialog</UI.DialogTrigger>
          <UI.DialogContent>
            <UI.DialogHeader>
              <UI.DialogTitle>Workshop details</UI.DialogTitle>
              <UI.DialogDescription>Explore the robotics lab.</UI.DialogDescription>
            </UI.DialogHeader>
            <UI.DialogFooter>
              <UI.DialogClose>Close</UI.DialogClose>
            </UI.DialogFooter>
          </UI.DialogContent>
        </UI.Dialog>
      ),
      ConfirmDialog: (
        <>
          <UI.Button onClick={() => open("confirm")}>Request confirmation</UI.Button>
          <UI.ConfirmDialog
            title="Accept sample?"
            description="No records will change."
            confirmLabel="Accept"
            open={active === "confirm"}
            onConfirm={confirm}
            onCancel={close}
          />
        </>
      ),
      Sheet: (
        <>
          <UI.Button onClick={() => open("sheet")}>Open sheet</UI.Button>
          <UI.Sheet title="Project notes" open={active === "sheet"} onOpenChange={show("sheet")}>
            Review the circuit before powering up.
          </UI.Sheet>
        </>
      ),
      Popover: (
        <UI.Popover trigger={<button className={pixel.secondary}>Inspect</button>}>
          Board revision 2
        </UI.Popover>
      ),
      Tooltip: (
        <UI.Tooltip label="Keyboard focus works too">
          <button className={pixel.secondary}>Hover or focus</button>
        </UI.Tooltip>
      ),
    },
    Account: {
      Avatar: <UI.Avatar name={user.name} />,
      AvatarGroup: (
        <UI.AvatarGroup>
          {options.map((o) => (
            <UI.Avatar key={o.value} name={o.label} />
          ))}
        </UI.AvatarGroup>
      ),
      ProfileCard: <UI.ProfileCard user={user} roles={["Member"]} />,
      UserMenu: (
        <UI.UserMenu
          user={user}
          items={actions}
          onSignOut={() => report("Demo only. You remain signed in.")}
        />
      ),
      LoginSheet: (
        <>
          <UI.Button onClick={() => open("login")}>Preview login</UI.Button>
          <UI.LoginSheet
            open={active === "login"}
            onOpenChange={show("login")}
            onSignIn={() => {
              close();
              report("Demo only. No sign-in requested.");
            }}
          />
        </>
      ),
      RoleGate: (
        <>
          <UI.Switch label="Allow access" checked={allow} onCheckedChange={setAllow} />
          <UI.RoleGate allowed={allow}>Member content</UI.RoleGate>
        </>
      ),
    },
    Data: {
      Badge: <UI.Badge>Published</UI.Badge>,
      ChartCard: (
        <UI.ChartCard
          title="Attendance"
          series={[{ key: "members" }]}
          data={[14, 23, 18, 29].map((members, i) => ({ label: "Week " + (i + 1), values: { members } }))}
        />
      ),
      DataTable: (
        <UI.DataTable
          columns={[{ key: "label", header: "Topic" }]}
          data={options.map((o) => ({ ...o, id: o.value }))}
        />
      ),
      KeyValueList: (
        <UI.KeyValueList
          items={[
            { label: "Room", value: "Lab 1" },
            { label: "Capacity", value: 24 },
          ]}
        />
      ),
      Timeline: (
        <UI.Timeline
          events={[
            { date: "09:00", title: "Check in" },
            { date: "10:00", title: "Build session" },
          ]}
        />
      ),
      ProjectCard: <UI.ProjectCard title="Line follower" href="/blog" />,
      ResourceCard: <UI.ResourceCard file={file} onDownload={() => report("Sample file only")} />,
      FileCard: <UI.FileCard file={file} onDownload={() => report("Sample file only")} />,
      Odometer: (
        <>
          <UI.Odometer value={count} />
          <UI.Button onClick={() => setCount((n) => n + 1)}>Increment</UI.Button>
        </>
      ),
    },
    Layout: {
      Hero: <UI.Hero title="Build together" />,
      PageHeader: <UI.PageHeader title="Workshops" />,
      SectionHeader: <UI.SectionHeader title="Featured projects" />,
      SectionContainer: <UI.SectionContainer>Section content</UI.SectionContainer>,
      ResponsiveShell: <UI.ResponsiveShell>Resize the window to explore the shell.</UI.ResponsiveShell>,
      FoldablePostureLayout: <UI.FoldablePostureLayout primary="Course list" secondary="Course details" />,
      Text: <UI.Text>Computer engineering at DLSU</UI.Text>,
      TextDecode: <UI.TextDecode text="ACCESS DLSU" />,
      HalftoneBlob: <UI.HalftoneBlob className="w-36 text-lime-300" />,
      "PlateTicks · CellRule · Led · Pixel": (
        <div className="relative p-5">
          <UI.PlateTicks />
          <UI.Led />
          <UI.CellRule />
          <UI.Pixel>ACCESS</UI.Pixel>
        </div>
      ),
    },
    Feedback: {
      "Toast · ToastViewport": (
        <UI.ToastViewport fixed={false}>
          <UI.Toast title="Project saved" variant="inline" />
        </UI.ToastViewport>
      ),
      InlineAlert: <UI.InlineAlert title="Registration opens soon" />,
      EmptyStateCard: <UI.EmptyStateCard title="No submissions" />,
      ErrorState: <UI.ErrorState onRetry={() => report("Retry requested")} />,
      AuthLockNotice: <UI.AuthLockNotice onAction={() => report("Sign-in preview")} />,
      ProgressBar: <UI.ProgressBar value={value} label="Upload" />,
      BarSpinner: <UI.BarSpinner label="Loading projects" />,
      SkeletonBlock: <UI.SkeletonBlock />,
      NotFound: <UI.NotFound variant="card" homeHref="/" exploreHref="/events" />,
    },
    Website: {
      Rocker: <Rocker label="Reduce motion" checked={rocker} onCheckedChange={setRocker} />,
      Card: <Card>Site card</Card>,
      Button: <Button href="/playground/navbar">Navbar playground</Button>,
      PageHeader: <PageHeader title="Academics" />,
      SectionHeader: <SectionHeader title="Resources" />,
      Placeholder: <Placeholder title="No projects" message="Projects will appear here." />,
      Notification: (
        <>
          <UI.Button onClick={() => open("note")}>Show notification</UI.Button>
          {active === "note" && <Notification message="Demo saved" type="success" onClose={close} />}
        </>
      ),
      ConfirmDialog: (
        <>
          <UI.Button onClick={() => open("site")}>Show confirmation</UI.Button>
          <ConfirmDialog
            open={active === "site"}
            message="Accept the example?"
            confirmLabel="Accept"
            onConfirm={confirm}
            onCancel={close}
          />
        </>
      ),
      "NavbarLink · NavbarDropdownTrigger · DropdownMenu": (
        <>
          <NavbarLink
            item={{ ...menu, label: "Navbar playground", href: "/playground/navbar" }}
            isFocusMode={false}
          />
          <NavbarDropdownTrigger
            item={menu}
            isActive={nav}
            isFocusMode={false}
            toggleDropdown={() => setNav(!nav)}
          />
          <DropdownMenu inline item={menu} activeDropdown={nav ? menu.id : null} isCompressed={false} />
        </>
      ),
      "Toast · ToastViewport": (
        <Feedback.ToastViewport fixed={false}>
          <Feedback.Toast title="Project saved" variant="inline" />
        </Feedback.ToastViewport>
      ),
      InlineAlert: <Feedback.InlineAlert title="Workshop reminder" />,
      EmptyStateCard: <Feedback.EmptyStateCard title="No records" />,
      AuthLockNotice: <Feedback.AuthLockNotice onAction={() => report("Sign-in preview")} />,
      ErrorState: <Feedback.ErrorState onRetry={() => report("Retry requested")} />,
      SkeletonBlock: <Feedback.SkeletonBlock />,
      ProgressBar: <Feedback.ProgressBar value={value} />,
      BarSpinner: <Feedback.BarSpinner />,
      NotFound: <Feedback.NotFound variant="card" />,
    },
  };
  const matches = Object.entries(groups).flatMap(([group, items]) =>
    Object.entries(items)
      .filter(
        ([name]) =>
          (category === "All" || group === category) && (group + " " + name).toLowerCase().includes(search),
      )
      .map(([name, node]) => ({ group, name, node })),
  );
  return (
    <>
      <nav aria-label="Component groups" className={s.filters}>
        {["All", ...Object.keys(groups)].map((key) => (
          <button key={key} aria-pressed={category === key} onClick={() => choose(key)}>
            {key}
          </button>
        ))}
      </nav>
      <div className={s.summary} role="status">
        {matches.length} previews {message && <span>{message}</span>}
      </div>
      <div className={s.grid}>
        {matches.map(({ group, name, node }) => (
          <section key={group + name} className={s.card}>
            <header>
              <span>{group}</span>
              <h2>{name}</h2>
            </header>
            <div className={s.sample}>{node}</div>
          </section>
        ))}
      </div>
      {!matches.length && <p>Try another name or reset the filters.</p>}
    </>
  );
}
