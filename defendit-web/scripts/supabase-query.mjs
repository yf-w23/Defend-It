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
  console.log(text);
}

const sql = process.argv[2];
if (!sql) {
  console.error("Usage: node scripts/supabase-query.mjs \"SELECT 1\"");
  process.exit(1);
}

query(sql);
