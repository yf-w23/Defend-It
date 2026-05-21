/**
 * Clear all defense sessions, documents, analysis, and weak spots.
 * Usage: node scripts/clear-history.mjs
 */
const token = process.env.SUPABASE_ACCESS_TOKEN;
const ref = "kboqmmsmhmzqmqcrivgn";

async function query(sql) {
  const res = await fetch(
    `https://api.supabase.com/v1/projects/${ref}/database/query`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query: sql }),
    },
  );
  const text = await res.text();
  if (!res.ok) throw new Error(text);
  return text;
}

const steps = [
  "delete from defense_answers",
  "delete from session_analysis_results",
  "delete from session_analysis_phases",
  "delete from document_chunks",
  "delete from documents",
  "delete from sessions",
  "delete from user_weak_spots",
];

for (const sql of steps) {
  await query(sql);
  console.log("OK:", sql);
}

const counts = await query(
  "select (select count(*) from sessions) as sessions, (select count(*) from user_weak_spots) as weak_spots",
);
console.log("Remaining:", counts);
