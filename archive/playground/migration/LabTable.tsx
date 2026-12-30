"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { DataTable, Dialog, DialogContent, DropdownMenu, Popover } from "@accessdlsu/ui";
import { TableGlyph } from "./TableGlyph";
import s from "./LabTable.module.css";

type Action<Row> = {
  label: string;
  icon: ReactNode;
  run: (row: Row) => void;
  inline?: boolean;
};

const symbols = {
  checkpoint: <path d="M2 1h2v1h6v2h5v6h-5V8H4v5h3v2H0v-2h2z"/>,
  circuit: <path fillRule="evenodd" d="M4 0h2v3h4V0h2v3h2v2h2v2h-2v2h2v2h-2v2h-2v3h-2v-3H6v3H4v-3H2v-2H0V9h2V7H0V5h2V3h2zM5 5v6h6V5zM7 7h2v2H7z"/>,
  trophy: <path fillRule="evenodd" d="M3 1h10v2h3v5h-2v2h-3v1H9v2h4v2H3v-2h4v-2H5v-1H2V8H0V3h3zm0 4H2v2h1zm10 0v2h1V5zM6 3v4h2V3z"/>,
};

type Filter<Row> = {
  symbol?: keyof typeof symbols;
  label: string;
  options: string[];
  matches: (row: Row, value: string) => boolean;
};

type TableProps<Row extends object> = {
  data: Row[];
  caption: string;
  columns: ComponentProps<typeof DataTable<Row>>["columns"];
  identify: (row: Row) => string;
  searchText: (row: Row) => string;
  filters: Filter<Row>[];
  actions: Action<Row>[];
};

export function ActionTable<Row extends object>({
  data, caption, columns, identify, searchText, filters, actions,
}: TableProps<Row>) {
  const [query, setQuery] = useState("");
  const [choices, setChoices] = useState<Record<string,string>>({});
  const [inline, setInline] = useState(() => actions.filter(a => a.inline).map(a => a.label));
  const [labels, setLabels] = useState(false);
  const [openFilter, setOpenFilter] = useState<string | null>(null);
  const needle = query.trim().toLowerCase();
  const rows = data.filter(row =>
    searchText(row).toLowerCase().includes(needle) &&
    filters.every(filter => !choices[filter.label] || filter.matches(row, choices[filter.label]))
  );
  const pinned = actions.filter(action => inline.includes(action.label));
  const more = actions.filter(action => !inline.includes(action.label));

  function rowButtons(row: Row) {
    const id = identify(row);
    return (
      <div className={s.buttons}>
        {pinned.map(action => (
          <button key={action.label} type="button" title={action.label}
            aria-label={`${action.label} · ${id}`} onClick={() => action.run(row)}>
            {action.icon}{labels && action.label}
          </button>
        ))}
        {more.length > 0 && (
          <DropdownMenu label={`More actions · ${id}`} className={s.menu}
            trigger={<TableGlyph name="more"/>}
            items={more.map(action => ({ label: action.label, onSelect: () => action.run(row) }))}/>
        )}
      </div>
    );
  }

  return (
    <>
      <div className={s.tools}>
        <label className={s.search}>
          <TableGlyph name="search"/>
          <input type="search" aria-label={`Search ${caption}`} value={query}
            onChange={event => setQuery(event.target.value)} placeholder="Search records"/>
        </label>
        {filters.map(filter => {
          const selected = choices[filter.label] ?? "";
          return (
            <Popover
              key={filter.label}
              label={filter.label}
              open={openFilter === filter.label}
              onOpenChange={open => setOpenFilter(open ? filter.label : null)}
              className={[s.menu, filter.symbol && s[filter.symbol]].filter(Boolean).join(" ")}
              trigger={
                <button
                  type="button"
                  className={[s.filterButton, filter.symbol && s[filter.symbol]].filter(Boolean).join(" ")}
                  data-active={Boolean(selected)}
                  aria-label={`${filter.label}: ${selected || "all"}`}
                >
                  {filter.symbol && <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden shapeRendering="crispEdges">
                    {symbols[filter.symbol]}
                  </svg>}
                  <span>{selected || filter.label}</span>
                  <span className={s.filterChevron} aria-hidden />
                </button>
              }
            >
              <div className={s.filterOptions} role="group" aria-label={filter.label}>
                {["", ...filter.options].map(value => {
                  const active = selected === value;
                  return (
                    <button
                      key={value || "all"}
                      type="button"
                      className={s.filterOption}
                      data-selected={active}
                      aria-pressed={active}
                      onClick={() => {
                        setChoices(previous => {
                          const next = { ...previous };
                          if (value) next[filter.label] = value;
                          else delete next[filter.label];
                          return next;
                        });
                        setOpenFilter(null);
                      }}
                    >
                      <span className={s.filterBit} aria-hidden>{active ? "■" : "□"}</span>
                      <span>{value || "All"}</span>
                    </button>
                  );
                })}
              </div>
            </Popover>
          );
        })}
        <button type="button" aria-label="Reset filters" title="Reset filters"
          disabled={!query && !Object.values(choices).some(Boolean)}
          onClick={() => { setQuery(""); setChoices({}); }}><TableGlyph name="reset"/></button>
        {actions.length > 0 && (
          <Popover label="Customize row actions" align="end" className={s.menu}
            trigger={<button type="button"><TableGlyph name="settings"/>Customize</button>}>
            <div className={s.settings}>
              <p>Show checked actions in each row. Others move to the hamburger menu.</p>
              {actions.map(action => (
                <label key={action.label}>
                  {action.icon}{action.label}
                  <input type="checkbox" checked={inline.includes(action.label)}
                    onChange={event => setInline(event.target.checked
                      ? [...inline, action.label] : inline.filter(label => label !== action.label))}/>
                </label>
              ))}
              <label>Show button labels<input type="checkbox" checked={labels} onChange={() => setLabels(!labels)}/></label>
            </div>
          </Popover>
        )}
      </div>
      <span className={s.count} role="status">{rows.length} of {data.length} records</span>
      <DataTable className={s.table} caption={caption} getRowId={identify} data={rows}
        emptyMessage="No matches. Clear a filter or try another search."
        columns={actions.length ? [...columns, { key: "_actions", header: "Actions", cell: rowButtons, width: "1%" }] : columns}/>
    </>
  );
}

type Lab = { code:string; title:string; term:string; score:number };
const labs: Lab[] = [
  { code:"SOFDESG", title:"Software Design", term:"Term 5", score:96 },
  { code:"LOGDSGN", title:"Logic Circuits and Design", term:"Term 6", score:78 },
  { code:"MICPROS", title:"Microprocessors", term:"Term 7", score:88 },
  { code:"EMBDSYS", title:"Embedded Systems", term:"Term 8", score:74 },
  { code:"CSYSARC", title:"Computer Architecture", term:"Term 8", score:82 },
  { code:"CONETSC", title:"Computer Networks and Security", term:"Term 10", score:91 },
];
const status = (row: Lab) => row.score >= 80 ? "Pass" : "Review";
const columns: TableProps<Lab>["columns"] = [
  { key:"code", header:"Course", sortable:true, cell:row => <code>{row.code}</code> },
  { key:"title", header:"Module", sortable:true },
  { key:"term", header:"Term", sortable:true },
  { key:"score", header:"Score", sortable:true, numeric:true, cell:row => `${row.score}%` },
  { key:"state", header:"Status", sortable:true, sortValue:status,
    cell:row => <span className={s.state} data-state={status(row)}>{status(row)}</span> },
];
const filters: Filter<Lab>[] = [
  { label:"Term", symbol:"checkpoint", options:[...new Set(labs.map(row => row.term))], matches:(row,value) => row.term === value },
  { label:"Status", symbol:"circuit", options:["Pass","Review"], matches:(row,value) => status(row) === value },
  { label:"Score", symbol:"trophy", options:["90–100%","80–89%","Below 80%"], matches:(row,value) =>
    value === "90–100%" ? row.score >= 90 : value === "80–89%" ? row.score >= 80 && row.score < 90 : row.score < 80 },
];

export function DataTableSpecimen() {
  const [rows,setRows] = useState(labs);
  const [dialog,setDialog] = useState<{ row:Lab; edit:boolean } | null>(null);
  const [message,setMessage] = useState("");
  const actions: Action<Lab>[] = [
    { label:"View", icon:<TableGlyph name="view"/>, inline:true, run:row => setDialog({row,edit:false}) },
    { label:"Edit score", icon:<TableGlyph name="edit"/>, inline:true, run:row => setDialog({row,edit:true}) },
    { label:"Copy course code", icon:<TableGlyph name="copy"/>, run:async row => {
      try { await navigator.clipboard.writeText(row.code); setMessage(`${row.code} copied.`); }
      catch { setMessage(`Copy unavailable. Course code is ${row.code}.`); }
    }},
    { label:"Download CSV", icon:<TableGlyph name="download"/>, run:row => {
      const link = document.createElement("a");
      link.download = row.code + ".csv";
      link.href = "data:text/csv;charset=utf-8," + encodeURIComponent(
        `Course,Module,Term,Score,Status\n${row.code},${row.title},${row.term},${row.score},${status(row)}`);
      link.click();
    }},
  ];
  return (
    <>
      <ActionTable data={rows} columns={columns} filters={filters} actions={actions}
        caption="Course scores" identify={row => row.code}
        searchText={row => [row.code,row.title,row.term,row.score,status(row)].join(" ")}/>
      <p role="status" className={s.status}>{message}</p>
      <Dialog open={!!dialog} onOpenChange={open => { if (!open) setDialog(null); }}>
        <DialogContent className={s.dialog} title={dialog?.row.code} description={dialog?.row.title}>
          {dialog && (dialog.edit ?
            <form onSubmit={event => {
              event.preventDefault();
              const score = Number(new FormData(event.currentTarget).get("score"));
              setRows(rows.map(row => row.code === dialog.row.code ? {...row,score} : row));
              setMessage(`${dialog.row.code} updated to ${score}% in this demo.`);
              setDialog(null);
            }}>
              <label>Score (%) <input key={dialog.row.code} name="score" type="number" min="0" max="100" required defaultValue={dialog.row.score}/></label>
              <button type="submit">Save score</button>
            </form> :
            <p>{dialog.row.term} · {dialog.row.score}% · {status(dialog.row)}</p>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
