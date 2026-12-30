"use client";

// Kit components and interactive pixel prototypes for the migration bench.

import { ResourceCardSpecimen } from "./CourseLoot";
import { DataTableSpecimen } from "./LabTable";
import { ChartCardSpecimen, KeyValueListSpecimen } from "./ArchiveData";
import { AvatarSpecimen, BadgeSpecimen, ProjectCardSpecimen } from "./PartyData";
import { TextSpecimen, OdometerSpecimen, TextDecodeSpecimen, SkeletonBlockSpecimen, LOADED_REVIEWERS } from "./ConsoleData";
import { LoginSheetSpecimen, UserMenuSpecimen } from "./RailStation";
import { RoleGateSpecimen } from "./CastleGate";
import { ProfileCardSpecimen } from "./AcePass";
import { DropdownSpecimen, TooltipSpecimen, PopoverSpecimen, Rocker } from "./FloatingLab";
import { DialogSpecimen, SheetSpecimen, ConfirmSpecimen } from "./MissionLab";
import { ProgressBarSpecimen, BarSpinnerSpecimen } from "./SignalMeters";
import { ToastSpecimen } from "./SignalMessages";
import { ArchiveSearch, ErrorStateSpecimen } from "./WorldStates";
import { AlertSpecimen } from "./QuestAlerts";
import { NotFoundSpecimen } from "./LostLevel";
import { AuthLockNoticeSpecimen } from "./Gate";
import { ThemeToggleSpecimen, DragLiftSpecimen } from "./HardwareActions";
import { TextFieldSpecimen, TextareaSpecimen } from "./EntryForms";
import { SelectSpecimen, ComboboxSpecimen } from "./PickerForms";
import { CheckboxSpecimen, RadioSpecimen, SliderSpecimen } from "./ChoiceForms";
import { DateFieldSpecimen, DatePickerSpecimen } from "./CalendarForm";
import { FileUploadSpecimen, TagInputSpecimen } from "./StorageForms";
import { ButtonGroupSpecimen } from "./GroupActions";
import { ButtonSpecimen, IconButtonSpecimen } from "./ButtonActions";
import {
  useSyncExternalStore,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import { FeedbackStyles } from "@accessdlsu/ui";
import { HeroSpecimen } from "./QuestHero";
import { PageHeaderSpecimen, SectionHeaderSpecimen, SectionContainerSpecimen } from "./ShellHeadings";
import { ResponsiveShellSpecimen, FoldableSpecimen } from "./DeviceLab";
import { BreadcrumbSpecimen, TabsSpecimen, PaginationSpecimen } from "./RouteControls";
import { CommandPaletteSpecimen } from "./CommandDeck";
import { ElasticScrollSpecimen, FooterSpecimen, NavigationExperiment } from "./ShellExtras";
import type { MigrationItemName } from "./migrationItems";

/* ------------------------------------------------------------------ */
/* Shared bench content — real ACCESS DLSU data, no lorem ipsum        */
/* ------------------------------------------------------------------ */

const noopSubscribe = () => () => {};

/**
 * Renders children only after hydration. Overlay specimens (sheet, dialog,
 * palette, popover, login sheet) portal into document.body, so a server render
 * cannot match the client tree. Subscribing to "client" through
 * useSyncExternalStore keeps the bench hydration-clean without a
 * set-state-in-effect effect.
 */
export function ClientOnly({ children }: { children: ReactNode }) {
  const isClient = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
  if (!isClient) return <div className="h-24" aria-hidden />;
  return <>{children}</>;
}

/* ------------------------------------------------------------------ */
/* Specimens                                                           */
/* ------------------------------------------------------------------ */

function SwitchSpecimen() {
  const [on, setOn] = useState(true);
  const [off, setOff] = useState(false);
  return (
    <div className="grid gap-4">
      <Rocker checked={on} onCheckedChange={setOn} label="Email notifications" />
      <Rocker vertical checked={off} onCheckedChange={setOff} label="Publish on save" />
    </div>
  );
}

function StandaloneSwitchSpecimen() {
  const [horizontal, setHorizontal] = useState(true);
  const [vertical, setVertical] = useState(false);
  return (
    <div className="flex h-full flex-wrap items-center justify-center gap-8">
      <Rocker standalone label="Horizontal switch" checked={horizontal} onCheckedChange={setHorizontal} />
      <Rocker standalone vertical label="Vertical switch" checked={vertical} onCheckedChange={setVertical} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Feedback & states — the family the barrel now exports               */
/* ------------------------------------------------------------------ */

/**
 * Frame for the feedback family. Each primitive paints its own motion CSS via
 * <FeedbackStyles />; the bench renders it once per panel so a specimen can
 * hold several primitives and all of them read styled.
 */
function FeedbackSpecimen({ children }: { children: ReactNode }) {
  return (
    <div className="flex w-full flex-col gap-3">
      <FeedbackStyles />
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Registry — keyed by migrationItems name                             */
/* ------------------------------------------------------------------ */

export const KIT_SPECIMENS: Record<string, (() => ReactElement) | null> = {
  "Navigation experiment": NavigationExperiment,
  Hero: HeroSpecimen,
  PageHeader: PageHeaderSpecimen,
  SectionHeader: SectionHeaderSpecimen,
  SectionContainer: SectionContainerSpecimen,
  "Responsive Shell / Breakpoints": ResponsiveShellSpecimen,
  "Foldable Posture Layout": FoldableSpecimen,
  Breadcrumb: BreadcrumbSpecimen,
  Tabs: TabsSpecimen,
  Pagination: PaginationSpecimen,
  CommandPalette: CommandPaletteSpecimen,
  "Footer (new)": FooterSpecimen,
  ElasticScroll: ElasticScrollSpecimen,
  TextField: TextFieldSpecimen,
  TextareaField: TextareaSpecimen,
  Select: SelectSpecimen,
  "Combobox / Autocomplete": ComboboxSpecimen,
  CheckboxGroup: CheckboxSpecimen,
  RadioGroup: RadioSpecimen,
  Switch: SwitchSpecimen,
  "Switch (standalone)": StandaloneSwitchSpecimen,
  Slider: SliderSpecimen,
  DateField: DateFieldSpecimen,
  DatePicker: DatePickerSpecimen,
  "FileUpload / Dropzone": FileUploadSpecimen,
  TagInput: TagInputSpecimen,
  "Text / Typography": TextSpecimen,
  DataTable: DataTableSpecimen,
  "Avatar + AvatarGroup": AvatarSpecimen,
  Odometer: OdometerSpecimen,
  TextDecode: TextDecodeSpecimen,
  "Badge / StatusTag": BadgeSpecimen,
  ChartCard: ChartCardSpecimen,
  ProjectCard: ProjectCardSpecimen,
  "ResourceCard / FileCard": ResourceCardSpecimen,
  KeyValueList: KeyValueListSpecimen,
  "Dialog / Modal": DialogSpecimen,
  "Drawer / Sheet": SheetSpecimen,
  ConfirmDialog: ConfirmSpecimen,
  "DropdownMenu (row actions)": DropdownSpecimen,
  Tooltip: TooltipSpecimen,
  Popover: PopoverSpecimen,
  LoginSheet: LoginSheetSpecimen,
  UserMenu: UserMenuSpecimen,
  RoleGate: RoleGateSpecimen,
  ProfileCard: ProfileCardSpecimen,
  Button: ButtonSpecimen,
  IconButton: IconButtonSpecimen,
  "ButtonGroup / SplitButton": ButtonGroupSpecimen,
  ThemeToggle: ThemeToggleSpecimen,
  DragLift: DragLiftSpecimen,
  "Toast system": () => <FeedbackSpecimen><ToastSpecimen /></FeedbackSpecimen>,
  "Alert (inline banner)": () => <FeedbackSpecimen><AlertSpecimen /></FeedbackSpecimen>,
  EmptyStateCard: () => <ArchiveSearch courses={LOADED_REVIEWERS} />,
  ErrorState: ErrorStateSpecimen,
  NotFound: NotFoundSpecimen,
  AuthLockNotice: AuthLockNoticeSpecimen,
  ProgressBar: () => <FeedbackSpecimen><ProgressBarSpecimen /></FeedbackSpecimen>,
  BarSpinner: () => <FeedbackSpecimen><BarSpinnerSpecimen /></FeedbackSpecimen>,
  "Skeleton set": SkeletonBlockSpecimen,
} satisfies Record<MigrationItemName, (() => ReactElement) | null>;

/**
 * Copy for the placeholder plate. Every inventory entry now has a live
 * specimen, so this only fires if an item is added without one.
 */
export const PENDING_EXPORT_NOTE =
  "The bench has no live specimen for this entry yet.";
