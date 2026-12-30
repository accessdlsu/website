export interface CpeCourse {
  code: string;
  title: string;
  term: number;
  units: number;
}

export const CPE_COURSES: readonly CpeCourse[] = [
  { code: "COEDISC", title: "Computer Engineering as a Discipline", term: 2, units: 1 },
  { code: "PROLOGI", title: "Programming Logic and Design Lecture", term: 2, units: 2 },
  { code: "LBYCPA1", title: "Programming Logic and Design Laboratory", term: 2, units: 2 },
  { code: "LBYCPEI", title: "Object Oriented Programming Laboratory", term: 3, units: 2 },
  { code: "DATSRAL", title: "Data Structures and Algorithms Lecture", term: 4, units: 1 },
  { code: "LBYCPA2", title: "Data Structures and Algorithms Laboratory", term: 4, units: 2 },
  { code: "DISCRMT", title: "Discrete Mathematics", term: 4, units: 3 },
  { code: "NUMMETS", title: "Numerical Methods", term: 5, units: 3 },
  { code: "SOFDESG", title: "Software Design Lecture", term: 5, units: 3 },
  { code: "LBYCPD2", title: "Software Design Laboratory", term: 5, units: 1 },
  { code: "MXSIGFN", title: "Fundamentals of Mixed Signals and Sensors", term: 6, units: 3 },
  { code: "LOGDSGN", title: "Logic Circuits and Design Lecture", term: 6, units: 3 },
  { code: "LBYCPG4", title: "Logic Circuits and Design Laboratory", term: 6, units: 1 },
  { code: "FDCNSYS", title: "Feedback and Control Systems", term: 6, units: 3 },
  { code: "LBYCPC3", title: "Feedback and Control System Laboratory", term: 6, units: 1 },
  { code: "MICPROS", title: "Microprocessors Lecture", term: 7, units: 3 },
  { code: "LBYCPA3", title: "Microprocessors Laboratory", term: 7, units: 1 },
  { code: "LBYCPB3", title: "Computer Engineering Drafting and Design Laboratory", term: 7, units: 1 },
  { code: "LBYCPF2", title: "Introduction to HDL Laboratory", term: 7, units: 1 },
  { code: "DIGDACM", title: "Data and Digital Communications", term: 7, units: 3 },
  { code: "LBYCPG2", title: "Basic Computer Systems Administration", term: 7, units: 1 },
  { code: "CSYSARC", title: "Computer Architecture and Organization Lecture", term: 8, units: 3 },
  { code: "LBYCPD3", title: "Computer Architecture and Organization Laboratory", term: 8, units: 1 },
  { code: "EMBDSYS", title: "Embedded Systems Lecture", term: 8, units: 3 },
  { code: "LBYCPM3", title: "Embedded Systems Laboratory", term: 8, units: 1 },
  { code: "LBYCPG3", title: "Online Technologies Laboratory", term: 8, units: 1 },
  { code: "REMETHS", title: "Methods of Research for CpE", term: 8, units: 3 },
  { code: "OPESSYS", title: "Operating Systems Lecture", term: 8, units: 3 },
  { code: "LBYCPO1", title: "Operating Systems Laboratory", term: 8, units: 1 },
  { code: "DSIGPRO", title: "Digital Signal Processing Lecture", term: 9, units: 3 },
  { code: "LBYCPA4", title: "Digital Signal Processing Laboratory", term: 9, units: 1 },
  { code: "CPEPRAC", title: "CpE Laws and Professional Practice", term: 9, units: 2 },
  { code: "CPECOG1", title: "CpE Elective 1 Lecture", term: 9, units: 2 },
  { code: "LBYCPF3", title: "CpE Elective 1 Laboratory", term: 9, units: 1 },
  { code: "EMERTEC", title: "Emerging Technologies in CpE", term: 10, units: 3 },
  { code: "CONETSC", title: "Computer Networks and Security Lecture", term: 10, units: 3 },
  { code: "LBYCPB4", title: "Computer Networks and Security Laboratory", term: 10, units: 1 },
  { code: "CPECAPS", title: "Operational Technologies", term: 10, units: 1 },
  { code: "CPECOG2", title: "CpE Elective 2 Lecture", term: 10, units: 2 },
  { code: "LBYCPH3", title: "CpE Elective 2 Laboratory", term: 10, units: 1 },
  { code: "CPECOG3", title: "CpE Elective 3 Lecture", term: 12, units: 2 },
  { code: "LBYCPC4", title: "CpE Elective 3 Laboratory", term: 12, units: 1 },
  { code: "CPETRIP", title: "Seminars and Field Trips for CpE", term: 12, units: 1 },
];

function isSubsequence(needle: string, haystack: string): boolean {
  let i = 0;
  for (let j = 0; j < haystack.length && i < needle.length; j += 1) {
    if (needle[i] === haystack[j]) i += 1;
  }
  return i === needle.length;
}

export function fuzzyMatchCourses(query: string, limit = 8): CpeCourse[] {
  const q = query.trim().toLowerCase();
  if (!q) return CPE_COURSES.slice(0, limit);

  const scored: Array<{ course: CpeCourse; score: number }> = [];
  for (const course of CPE_COURSES) {
    const code = course.code.toLowerCase();
    const title = course.title.toLowerCase();
    let score = 0;
    if (code === q) score = 100;
    else if (code.startsWith(q)) score = 80;
    else if (code.includes(q)) score = 60;
    else if (title.includes(q)) score = 45;
    else if (isSubsequence(q, code)) score = 30;
    else if (isSubsequence(q, title)) score = 15;
    if (score > 0) scored.push({ course, score });
  }

  return scored
    .sort((a, b) => b.score - a.score || a.course.code.localeCompare(b.course.code))
    .slice(0, limit)
    .map((entry) => entry.course);
}
