// The curriculum lists elective slots without specializations.
export const electivePractice = {
  CPECOG1: [
    "Define the main problem addressed by your elective.",
    "Draw a block diagram of a system from the first module.",
    "List two constraints on the system's inputs.",
    "Compare a hardware and a software solution to the same task.",
    "Which metric would tell you that the design works?",
  ],
  LBYCPF3: [
    "Record the tools and versions needed to repeat your first exercise.",
    "Build the smallest working example from your lab.",
    "Capture the output of one known input.",
    "Change one parameter and document the effect.",
    "Write a test that detects a missing input.",
  ],
  CPECOG2: [
    "Which part of your elective system limits throughput?",
    "Estimate the memory needed for a typical workload.",
    "Compare two approaches to reducing latency.",
    "Identify an assumption that fails at larger scales.",
    "Describe a case where lower power matters more than speed.",
  ],
  LBYCPH3: [
    "Choose a repeatable workload and measure its execution time.",
    "Run five trials and report the median.",
    "Change one implementation detail and compare the results.",
    "Plot response time against input size.",
    "Document a source of measurement error and how to reduce it.",
  ],
  CPECOG3: [
    "Define a real deployment scenario for your elective system.",
    "Describe an interface between two subsystems.",
    "What should the system do if one subsystem stops responding?",
    "Compare the maintenance costs of two designs.",
    "Write acceptance criteria for a field deployment.",
  ],
  LBYCPC4: [
    "Connect two modules using a documented interface.",
    "Record one complete exchange between the modules.",
    "Simulate a disconnected input and observe recovery.",
    "Run a regression test after changing a module.",
    "Prepare a checklist for demonstrating the integrated system.",
  ],
} as const;
