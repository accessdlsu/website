"use client";

import { FileUpload, TagInput } from "@accessdlsu/ui";
import { useEffect, useState } from "react";
import styles from "./StorageForms.module.css";

export function FileUploadSpecimen() {
  const [count, setCount] = useState(0);
  const [progress, setProgress] = useState(0);

  // Preview local staging without sending reviewer files anywhere.
  useEffect(() => {
    if (!count || progress >= 100) return;
    const timer = window.setTimeout(() => setProgress(progress + 5), 60);
    return () => window.clearTimeout(timer);
  }, [count, progress]);

  return (
    <div className={styles.storage}>
      <FileUpload
        className={styles.drive}
        label="Drive A / Reviewers"
        accept=".pdf,.docx"
        maxSizeMB={20}
        multiple
        progress={count ? progress : undefined}
        onFiles={(files) => {
          setCount((n) => n + files.length);
          setProgress(0);
        }}
        onRemove={() => setCount((n) => n - 1)}
      />
      <div role="status">
        {!count ? "Drive empty" : progress < 100 ? "Staging…" :
          count === 1 ? "1 file staged locally" : `${count} files staged locally`}
      </div>
    </div>
  );
}

export function TagInputSpecimen() {
  const [values, setValues] = useState(["CPE 311", "CPE 312", "CPE 313"]);
  return (
    <div className={styles.storage}>
      <TagInput
        className={styles.chips}
        label="Courses"
        values={values}
        onChange={setValues}
        suggestions={["CPE 314", "CPE 321", "CPE 322"]}
        placeholder="Add course…"
        hint="Enter or comma adds a tag. Backspace on an empty field removes the last one."
      />
    </div>
  );
}
