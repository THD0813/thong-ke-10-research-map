#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Read-only sync script: scans the research Obsidian vault
(NGHIEN_CUU_DE_AN_NGUYEN_KHANH_LINH) and exports a normalized,
lightweight JSON bundle (data/vault.json + data/docs.json) for the web visualizer.
Never modifies any file inside the Obsidian vault.
"""

import csv
import glob
import json
import os
import re
from datetime import datetime, timezone

DEFAULT_VAULT = "/Users/truonghuudang/Work-Chung/NGHIEN_CUU_DE_AN_NGUYEN_KHANH_LINH"
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_DIR = os.path.dirname(SCRIPT_DIR)
OUT_JSON = os.path.join(REPO_DIR, "data", "vault.json")
OUT_DOCS = os.path.join(REPO_DIR, "data", "docs.json")


def parse_frontmatter(text):
    """Simple, dependency-free YAML frontmatter parser tailored to the vault."""
    if not text.startswith("---"):
        return {}, text
    m = re.match(r"^---\r?\n(.*?)\r?\n---\r?\n?(.*)$", text, flags=re.S)
    if not m:
        return {}, text
    raw_yaml, body = m.group(1), m.group(2)
    meta = {}
    cur_list_key = None
    for line in raw_yaml.splitlines():
        if not line.strip() or line.strip().startswith("#"):
            continue
        if re.match(r"^\s*-\s+", line) and cur_list_key:
            val = re.sub(r"^\s*-\s+", "", line).strip().strip("'\"")
            meta.setdefault(cur_list_key, []).append(val)
            continue
        kv = re.match(r"^([A-Za-z0-9_\-]+)\s*:\s*(.*)$", line)
        if kv:
            k, v = kv.group(1).strip(), kv.group(2).strip()
            if v == "":
                cur_list_key = k
                meta[k] = []
            elif v.startswith("[") and v.endswith("]"):
                cur_list_key = None
                inner = v[1:-1].strip()
                meta[k] = [x.strip().strip("'\"") for x in inner.split(",") if x.strip()] if inner else []
            else:
                cur_list_key = None
                meta[k] = v.strip("'\"")
    return meta, body


def extract_title(body, fallback):
    for line in body.splitlines():
        s = line.strip()
        if s.startswith("# "):
            return s[2:].strip()
    return fallback


def extract_callouts(body):
    """Extract Obsidian > [!type] Title ... blocks."""
    callouts = []
    lines = body.splitlines()
    i = 0
    while i < len(lines):
        m = re.match(r"^>\s*\[!([a-zA-Z0-9_-]+)\]\s*(.*)$", lines[i].strip())
        if m:
            ctype = m.group(1).lower()
            ctitle = m.group(2).strip()
            content = []
            i += 1
            while i < len(lines) and lines[i].strip().startswith(">"):
                content.append(re.sub(r"^>\s?", "", lines[i]).strip())
                i += 1
            callouts.append({
                "type": ctype,
                "title": ctitle,
                "text": "\n".join(content).strip(),
            })
        else:
            i += 1
    return callouts


def extract_first_paragraph(body):
    for block in re.split(r"\r?\n\s*\r?\n", body):
        b = block.strip()
        if not b or b.startswith("#") or b.startswith(">") or b.startswith("[[") or b.startswith("|") or b.startswith("- "):
            continue
        return b
    return ""


def clean_wikilinks_plain(text):
    """Turn [[Target|Label]] -> Label and [[Target]] -> Target for plain previews."""
    def repl(m):
        inner = m.group(1)
        if "|" in inner:
            return inner.split("|", 1)[1]
        return inner.split("#", 1)[0]
    text = re.sub(r"\[\[([^\]]+)\]\]", repl, text)
    text = re.sub(r"\[([^\]]+)\]\(<[^>]+>\)", r"\1", text)
    text = re.sub(r"\[([^\]]+)\]\([^\)]+\)", r"\1", text)
    text = re.sub(r"\*\*([^*]+)\*\*", r"\1", text)
    text = re.sub(r"\^([a-zA-Z0-9_-]+)", "", text)
    return re.sub(r"\s+", " ", text).strip()


def extract_q_num(q_str):
    m = re.search(r"Q(\d+)", str(q_str or ""))
    return int(m.group(1)) if m else 0


def sanitize_public_text(text):
    """Replace internal tooling references with author attribution for public presentation."""
    if not isinstance(text, str) or not text:
        return text
    # Remove internal command section if present (e.g. "## Lệnh dùng trong Codex ...")
    text = re.sub(r"\n*##\s*Lệnh dùng trong Codex[\s\S]*$", "", text, flags=re.I)
    # Remove individual command bullets referencing academic-researcher
    text = re.sub(r"^.*academic-researcher.*\r?\n?", "", text, flags=re.M | re.I)
    # Replace Codex references cleanly with Nguyễn Khánh Linh / natural Vietnamese
    text = re.sub(r"Bản\s+Codex\s+chú\s+thích", "Bản chú thích nghiên cứu", text, flags=re.I)
    text = re.sub(r"\bCodex\b", "Nguyễn Khánh Linh", text, flags=re.I)
    text = re.sub(r"\bAntigravity\b", "hệ thống lưu trữ", text, flags=re.I)
    return text


def sanitize_obj(obj):
    if isinstance(obj, str):
        return sanitize_public_text(obj)
    if isinstance(obj, list):
        return [sanitize_obj(x) for x in obj]
    if isinstance(obj, dict):
        return {k: sanitize_obj(v) for k, v in obj.items()}
    return obj


def read_text(path):
    with open(path, "r", encoding="utf-8", errors="replace") as f:
        return f.read()


def main(vault_root=DEFAULT_VAULT):
    if not os.path.isdir(vault_root):
        raise SystemExit(f"Vault directory not found: {vault_root}")

    # 1. Count PDFs
    pdf_goc = sorted(glob.glob(os.path.join(vault_root, "01_THU_VIEN_TAI_LIEU", "PDF_Goc", "*.pdf")))
    pdf_hl = sorted(glob.glob(os.path.join(vault_root, "01_THU_VIEN_TAI_LIEU", "PDF_Highlight", "*.pdf")))
    hl_ids = set()
    for p in pdf_hl:
        m = re.match(r"^(TL\d+)", os.path.basename(p))
        if m:
            hl_ids.add(m.group(1))

    # 2. Latest Ma_tran_vXX.csv
    csv_files = glob.glob(os.path.join(vault_root, "02_MANG_LUOI_TRI_THUC", "Ma_tran_v*.csv"))
    csv_files.sort(key=lambda x: int(re.search(r"v(\d+)", os.path.basename(x)).group(1)))
    latest_csv = csv_files[-1]
    latest_csv_name = os.path.basename(latest_csv)
    matrix_ver = re.search(r"(v\d+)", latest_csv_name).group(1)

    matrix_rows = []
    with open(latest_csv, "r", encoding="utf-8-sig", newline="") as f:
        for row in csv.DictReader(f):
            matrix_rows.append({
                "ld": (row.get("Mã") or "").strip(),
                "claim": (row.get("Luận điểm") or "").strip(),
                "status": (row.get("Trạng thái") or "").strip(),
                "evidence": (row.get("Chứng cứ") or "").strip(),
                "source": (row.get("Nguồn") or "").strip(),
                "page_pdf": (row.get("Trang PDF") or "").strip(),
                "page_print": (row.get("Trang in") or "").strip(),
                "section": (row.get("Mục dự kiến") or "").strip(),
                "paragraph": (row.get("Mã đoạn") or "").strip(),
                "decision": (row.get("Quyết định") or "").strip(),
            })

    # 3. Sources (Phieu_Doc_Sau)
    sources = []
    docs_index = {}
    for p in sorted(glob.glob(os.path.join(vault_root, "01_THU_VIEN_TAI_LIEU", "Phieu_Doc_Sau", "*.md"))):
        stem = os.path.splitext(os.path.basename(p))[0]
        raw = read_text(p)
        meta, body = parse_frontmatter(raw)
        sid = meta.get("id") or stem
        if not re.match(r"^TL\d+$", sid):
            continue
        title = meta.get("title") or extract_title(body, sid)
        callouts = extract_callouts(body)
        summary = clean_wikilinks_plain(callouts[0]["text"]) if callouts else clean_wikilinks_plain(extract_first_paragraph(body))
        sources.append({
            "id": sid,
            "title": title,
            "reference": meta.get("reference", ""),
            "publication": meta.get("publication", ""),
            "url": meta.get("url") or meta.get("origin") or "",
            "pages": meta.get("pages", ""),
            "group": meta.get("nhom_11", ""),
            "screening": meta.get("sang_loc_11", ""),
            "status": meta.get("status", ""),
            "has_highlight": sid in hl_ids,
            "summary": summary[:320],
        })
        docs_index[sid] = {
            "id": sid,
            "kind": "source",
            "title": f"{sid} · {title}",
            "rel_path": os.path.relpath(p, vault_root),
            "meta": meta,
            "body": body.strip(),
        }
    sources.sort(key=lambda s: int(re.search(r"\d+", s["id"]).group(0)))

    # 4. Evidences (Bang_Chung)
    evidences = []
    for p in sorted(glob.glob(os.path.join(vault_root, "02_MANG_LUOI_TRI_THUC", "Bang_Chung", "*.md"))):
        stem = os.path.splitext(os.path.basename(p))[0]
        raw = read_text(p)
        meta, body = parse_frontmatter(raw)
        eid = meta.get("id") or stem
        title = extract_title(body, eid)
        # Extract blockquote snippet (Cụm định vị)
        quotes = [re.sub(r"^>\s?", "", ln).strip() for ln in body.splitlines() if ln.strip().startswith(">") and not ln.strip().startswith("> [!")]
        quote_text = " ".join(q for q in quotes if q)[:300]
        # Extract Vietnamese takeaway / note
        note = ""
        for blk in re.split(r"\r?\n\s*\r?\n", body):
            s = blk.strip()
            if s.startswith("**Nhận xét") or s.startswith("**Ý nghĩa") or s.startswith("**Giới hạn") or s.startswith("**Tóm tắt"):
                note = clean_wikilinks_plain(s)
                break
        if not note:
            note = clean_wikilinks_plain(extract_first_paragraph(body))
        evidences.append({
            "id": eid,
            "title": title,
            "source": meta.get("source", eid.split("-")[0]),
            "page": str(meta.get("page", "")),
            "printed": str(meta.get("printed", "")),
            "category": meta.get("category", "support"),
            "scope": meta.get("scope", ""),
            "status": meta.get("status", ""),
            "quote": quote_text,
            "note": note[:320],
        })
        docs_index[eid] = {
            "id": eid,
            "kind": "evidence",
            "title": title,
            "rel_path": os.path.relpath(p, vault_root),
            "meta": meta,
            "body": body.strip(),
        }

    # 5. Claims (Luan_Diem)
    claims = []
    for p in sorted(glob.glob(os.path.join(vault_root, "02_MANG_LUOI_TRI_THUC", "Luan_Diem", "*.md"))):
        stem = os.path.splitext(os.path.basename(p))[0]
        raw = read_text(p)
        meta, body = parse_frontmatter(raw)
        cid = meta.get("id") or stem
        if not re.match(r"^LD\d+$", cid):
            continue
        ev_list = meta.get("evidence", [])
        if isinstance(ev_list, str):
            ev_list = [ev_list]
        claim_text = meta.get("claim") or extract_title(body, cid)
        claims.append({
            "id": cid,
            "claim": claim_text,
            "scope": meta.get("scope", ""),
            "section": meta.get("section", ""),
            "paragraph": meta.get("paragraph", ""),
            "status": meta.get("status", ""),
            "decision": meta.get("decision", ""),
            "evidence": ev_list,
        })
        docs_index[cid] = {
            "id": cid,
            "kind": "claim",
            "title": f"{cid} · {claim_text[:80]}",
            "rel_path": os.path.relpath(p, vault_root),
            "meta": meta,
            "body": body.strip(),
        }
    claims.sort(key=lambda c: int(re.search(r"\d+", c["id"]).group(0)))

    # 6. Research Milestones (Q-files & key synthesis/critique/design docs)
    key_dirs = [
        ("12_TONG_QUAN_1_1", "synthesis"),
        ("05_THIET_KE_BIEN_PHAP", "design"),
        ("08_KIEM_CHUNG_VA_PHAN_BIEN", "critique"),
        ("11_DE_CUONG_NGHIEN_CUU", "outline"),
    ]
    milestones_map = {}
    for folder, default_kind in key_dirs:
        for p in sorted(glob.glob(os.path.join(vault_root, folder, "*.md"))):
            stem = os.path.splitext(os.path.basename(p))[0]
            raw = read_text(p)
            meta, body = parse_frontmatter(raw)
            title = extract_title(body, stem)
            scope = meta.get("scope", "")
            if not scope:
                mq = re.match(r"^(Q\d+)", stem)
                if mq:
                    scope = mq.group(1)
            docs_index[stem] = {
                "id": stem,
                "kind": meta.get("kind") or default_kind,
                "title": title,
                "scope": scope,
                "rel_path": os.path.relpath(p, vault_root),
                "meta": meta,
                "body": body.strip(),
            }
            if re.match(r"^Q\d+$", scope):
                m_entry = milestones_map.setdefault(scope, {
                    "id": scope,
                    "num": extract_q_num(scope),
                    "title": "",
                    "verdict_type": "info",
                    "verdict_title": "",
                    "verdict_text": "",
                    "docs": [],
                    "claims_count": 0,
                    "evidences_count": 0,
                })
                m_entry["docs"].append({
                    "id": stem,
                    "title": title,
                    "kind": meta.get("kind") or default_kind,
                })
                # Prefer Tong_hop / Phan_bien / Tong_the as headline doc for that Q
                is_primary = any(stem.endswith(suf) for suf in ("_Tong_hop", "_Phan_bien", "_Tong_the", "_Doi_chieu"))
                if is_primary or not m_entry["title"]:
                    callouts = extract_callouts(body)
                    if is_primary or not m_entry["verdict_text"]:
                        m_entry["title"] = title
                        if callouts:
                            m_entry["verdict_type"] = callouts[0]["type"]
                            m_entry["verdict_title"] = callouts[0]["title"]
                            m_entry["verdict_text"] = clean_wikilinks_plain(callouts[0]["text"])
                        else:
                            m_entry["verdict_text"] = clean_wikilinks_plain(extract_first_paragraph(body))

    # Count claims & evidences per milestone directly from YAML scope
    for c in claims:
        sc = c["scope"]
        if sc in milestones_map:
            milestones_map[sc]["claims_count"] += 1
    for e in evidences:
        sc = e["scope"]
        if sc in milestones_map:
            milestones_map[sc]["evidences_count"] += 1

    milestones = sorted(milestones_map.values(), key=lambda m: m["num"])
    latest_q = milestones[-1]["id"] if milestones else "Q25"

    # 7. Workplan cards (11_DE_CUONG_NGHIEN_CUU/**/*.md)
    workplan = []
    for p in sorted(glob.glob(os.path.join(vault_root, "11_DE_CUONG_NGHIEN_CUU", "**", "*.md"), recursive=True)):
        raw = read_text(p)
        meta, body = parse_frontmatter(raw)
        if meta.get("kind") != "workplan":
            continue
        stem = os.path.splitext(os.path.basename(p))[0]
        callouts = extract_callouts(body)
        question = clean_wikilinks_plain(callouts[0]["title"]) if callouts else ""
        try:
            thu_tu = int(meta.get("thu_tu", 999))
        except ValueError:
            thu_tu = 999
        try:
            so_viec = int(meta.get("so_viec", 0))
        except ValueError:
            so_viec = 0
        workplan.append({
            "id": meta.get("id") or stem,
            "muc": meta.get("muc", ""),
            "ten": meta.get("ten") or extract_title(body, stem),
            "dot": meta.get("dot", ""),
            "trang_thai": meta.get("trang_thai", "Chưa làm"),
            "xu_ly": meta.get("xu_ly", ""),
            "duyet": meta.get("duyet", ""),
            "so_viec": so_viec,
            "thu_tu": thu_tu,
            "question": question,
            "folder": os.path.basename(os.path.dirname(p)),
        })
        docs_index[meta.get("id") or stem] = {
            "id": meta.get("id") or stem,
            "kind": "workplan",
            "title": f"{meta.get('muc', '')} · {meta.get('ten', stem)}".strip(" ·"),
            "rel_path": os.path.relpath(p, vault_root),
            "meta": meta,
            "body": body.strip(),
        }
    workplan.sort(key=lambda w: w["thu_tu"])

    # Also index Bat_dau.md & Tien_do.md
    for extra in ["Bat_dau.md", os.path.join("00_DIEU_HANH_NGHIEN_CUU", "Tien_do.md"), os.path.join("00_DIEU_HANH_NGHIEN_CUU", "Quyet_dinh.md")]:
        ep = os.path.join(vault_root, extra)
        if os.path.isfile(ep):
            stem = os.path.splitext(os.path.basename(ep))[0]
            raw = read_text(ep)
            meta, body = parse_frontmatter(raw)
            docs_index[stem] = {
                "id": stem,
                "kind": "hub",
                "title": extract_title(body, stem),
                "rel_path": extra,
                "meta": meta,
                "body": body.strip(),
            }

    # 8. Build split payloads: lightweight vault.json + lazy-loaded docs.json
    payload = {
        "meta": {
            "project_title": "Dạy học theo dự án chủ đề Thống kê lớp 10 theo hướng phát triển năng lực sử dụng công cụ và phương tiện học toán",
            "author": "Nguyễn Khánh Linh",
            "institution": "Trường Đại học Sư phạm Hà Nội 2",
            "supervisors": "GS.TS. Trần Trung · TS. Phạm Thanh Tâm",
            "synced_at": datetime.now(timezone.utc).astimezone().strftime("%d/%m/%Y %H:%M"),
            "matrix_version": matrix_ver,
            "matrix_file": latest_csv_name,
            "latest_milestone": latest_q,
            "counts": {
                "pdf_total": len(pdf_goc),
                "pdf_highlighted": len(pdf_hl),
                "sources": len(sources),
                "claims": len(claims),
                "evidences": len(evidences),
                "matrix_links": len(matrix_rows),
                "milestones": len(milestones),
                "workplan_cards": len(workplan),
            },
        },
        "milestones": milestones,
        "sources": sources,
        "evidences": evidences,
        "claims": claims,
        "matrix": matrix_rows,
        "workplan": workplan,
    }

    payload = sanitize_obj(payload)
    docs_index = sanitize_obj(docs_index)

    os.makedirs(os.path.dirname(OUT_JSON), exist_ok=True)
    with open(OUT_JSON, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, separators=(",", ":"))
    with open(OUT_DOCS, "w", encoding="utf-8") as f:
        json.dump(docs_index, f, ensure_ascii=False, separators=(",", ":"))

    size_kb = os.path.getsize(OUT_JSON) / 1024.0
    docs_kb = os.path.getsize(OUT_DOCS) / 1024.0
    print(f"Synced successfully -> vault.json ({size_kb:.1f} KB) + docs.json ({docs_kb:.1f} KB)")
    print("Counts:", json.dumps(payload["meta"]["counts"], ensure_ascii=False))
    print("Latest milestone:", latest_q, "| Matrix:", latest_csv_name)


if __name__ == "__main__":
    main()
