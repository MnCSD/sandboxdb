
# 🧪 SandboxDB — Portable Micro-Databases

## 📌 Overview
**SandboxDB** is a **CLI-first SaaS** for extracting **safe, minimal, and shareable database slices**.  
It solves the pain of sharing production-like datasets for **debugging, demos, prototyping, QA, or exploration**.

Instead of full dumps, you get:
- **Subsets** of your DB (with referential integrity preserved).  
- **Masked** (privacy-safe) and **synthesized** (photogenic) data.  
- **Portable** outputs (DuckDB/SQLite) or **ephemeral hosted Postgres sandboxes**.  
- **Writable labs** where you can add/fix rows, test migrations, or build demo data.  
- **Snapshots, diffs, and profiles** for reproducibility.

---

## 🎯 Problems Solved
- **Full dumps are heavy & unsafe** → SandboxDB makes them lightweight & masked.  
- **“Works on prod only” bugs** → Share a **slice with related rows** for repro.  
- **QA/demo setups** → Create **custom writable sandboxes** with fake but realistic data.  
- **Config drift & non-reproducible seeds** → Snapshots + profiles give **repeatability**.  
- **Sharing with teammates** → One **connect string or link**, no dump/restore.  

---

## 🧭 CLI Workflow

### 1) Connect to a source
```bash
sandboxdb source add prod --url "postgres://readonly@db.prod"
sandboxdb source list
```

### 2) Discover schema & plan
```bash
sandboxdb plan --source prod --tables users,orders --limit-per-table 100 --include-related
```

### 3) Extract a slice
```bash
sandboxdb extract   --source prod   --tables users,orders   --where "users.segment='beta'"   --limit-per-table 100   --include-related   --mask pii-defaults   --out microdb.duckdb
```

### 4) Share as an ephemeral sandbox
```bash
sandboxdb share microdb.duckdb --ttl 24h --mode writable --name "checkout-repro"
```

### 5) Connect & collaborate
```bash
sandboxdb connect sbx_checkout
```

### 6) Customize sandbox (writable mode)
```bash
sandboxdb sql sbx_checkout --file migrations/2025_09_add_flags.sql
sandboxdb seed sbx_checkout --table users --rows 50 --profile demo-people
sandboxdb import sbx_checkout --table coupons --file coupons.csv
```

### 7) Snapshot, diff, reset
```bash
sandboxdb snapshot sbx_checkout --note "added edge cases"
sandboxdb diff sbx_checkout --since base
sandboxdb reset sbx_checkout --to base
```

### 8) Promote to a reusable slice
```bash
sandboxdb promote sbx_checkout --as "qa-beta-v2"
```

---

## 🖥️ Web App Workflow

- **Dashboard:** list of slices, sandboxes, profiles.  
- **Schema Explorer:** tables, FKs, row counts.  
- **SQL Console:** run queries/migrations in browser.  
- **Data Editor:** add/edit rows, CSV import, faker generators.  
- **Snapshots View:** timeline of changes; diff/restore/promote.  
- **Sharing:** invite teammates, set roles (reader/writer/owner).  
- **Audit Logs:** who changed what, when.  
- **Docs Generator:** ERD, masking policy, manifest JSON.  

---

## 🔐 Security & Guardrails
- **Read-only sources** (strongly recommended).  
- **PII masking** applied before upload.  
- **TTL** required for hosted sandboxes.  
- **Caps** (row limits, max size, statement timeout).  
- **Access control:** reader/writer/owner roles, IP allowlists.  
- **Audit trails:** logs of DDL/DML changes.  
- **Snapshots/diffs** for rollback and reproducibility.  

---

## 🧩 Architecture

```
┌────────────┐        ┌────────────┐
│   Source   │        │   CLI/SDK  │
│ (Postgres) │◀──────▶│ (sandboxdb)│
└────────────┘        └─────┬──────┘
                             │ Extract+Mask
                             ▼
                     ┌─────────────┐
                     │   Storage   │
                     │ (DuckDB, S3)│
                     └─────┬───────┘
                           │ Share/Host
                           ▼
                    ┌───────────────┐
                    │ Ephemeral DBs │
                    │  (Postgres)   │
                    └─────┬─────────┘
                          │
                          ▼
                   ┌───────────────┐
                   │    Web App    │
                   │ Dashboard/SQL │
                   └───────────────┘
```

---

## 📐 Example Manifest (JSON)
```json
{
  "source": "prod",
  "filters": { "users.segment": "beta" },
  "limits": { "users": 100 },
  "masking_profile": "pii-defaults",
  "tables": { "users": 100, "orders": 412, "payments": 390 },
  "created_at": "2025-09-18T14:22:19Z",
  "hash": "sha256:abc123..."
}
```

---

## 🚦 Example Use Cases

### Debugging
QA extracts 100 users + related orders. Masks PII. Shares ephemeral DB with dev.

### Demos
PM creates writable sandbox with synthetic names/photos. Adds demo products via CSV. Promotes snapshot → sales team uses same dataset in all demos.

### Prototyping
Data scientist extracts a stratified sample (50k rows). Exports to Parquet. Iterates locally without hammering prod.

---

## 📊 Competitive Edge
- **Versus dumps** → small, masked, safe, fast.  
- **Versus replay tools** → actual database slices, not just traffic.  
- **Versus mock libraries** → real schema + realistic masked/synthetic data.  
- **Unique:** Writable sandboxes with snapshots & promotion.  

---

## 💵 Pricing Sketch
- **Free:** 1 source, 3 slices/mo, 1 writable lab (1 GB, 12h TTL).  
- **Pro ($19/mo):** 3 sources, 30 slices/mo, 20 GB, 3 sandboxes (24h TTL).  
- **Team ($59/mo):** 10 sources, 200 slices/mo, 100 GB, 10 sandboxes (72h TTL), SSO, audit logs.  

---

## 🛣️ Roadmap
- **MVP:** Postgres/MySQL, DuckDB/SQLite outputs, masking defaults, ephemeral Postgres hosting.  
- **Next:** Snowflake/BigQuery sources, Mongo support, Parquet export, on-prem gateway.  
- **Later:** Synthetic “themes” (photogenic demos), query parity checks, data refresh streams.  

---

## 🧠 Why it Matters
👉 Sharing **safe, reproducible, and portable datasets** is a huge bottleneck today.  
👉 SandboxDB bridges devs, QA, PMs, data teams, and sales by making **data slices first-class citizens**.  
👉 It’s a **new category**: **Database Reproduction as a Service (DBRaaS)**.
