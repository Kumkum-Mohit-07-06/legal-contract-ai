import io
import re
from typing import Any
import docx
import faiss
import numpy as np
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from sentence_transformers import SentenceTransformer

app = FastAPI(title="Legal Contract Audit Services")


@app.get("/")
def health_check():
    return {"status": "service is running"}


class ContractPayload(BaseModel):
    contract_text: str
    filename: str | None = None


model = SentenceTransformer("all-MiniLM-L6-v2")

ABBREVIATIONS = (
    r"\b(?:Rs|INR|Mr|Mrs|Ms|Dr|Prof|Sr|Jr|St|No|Vol|Sec|Art|Pvt\.\s*Ltd|Co\.\s*Ltd|Pvt|Ltd|Inc|Corp|Co|LLP|v|vs|etc|e\.g|i\.e)\."
)

RISK_PROFILES: list[dict[str, Any]] = [
    {
        "category": "Financial Penalty & Late/Delay Deductions",
        "query": "late fee, late payment interest, overdue charges, financial penalty, deduction, or forfeiture",
        "threshold": 0.40,
        "required_cues": {
            "penalty", "penalties", "late", "interest", "overdue", "deduction",
            "deduct", "forfeit", "forfeiture", "liquidated damages", "fine", "surcharge",
        },
        "exclude_cues": {
            "force majeure", "severability", "invalid or unenforceable",
        },
    },
    {
        "category": "Termination, Lock-In & Exit Obligations",
        "query": "contract duration, renewal, early termination, notice period, refund on exit, or lock-in terms",
        "threshold": 0.40,
        "required_cues": {
            "terminate", "termination", "lock-in", "lock in", "exit", "early exit",
            "acceleration", "unpaid fees", "dues", "notice", "renew", "refund",
        },
        "exclude_cues": {
            "force majeure", "severability", "invalid or unenforceable",
        },
    },
    {
        "category": "Liability Exposure & Indemnity Risk",
        "query": "limitation of liability, liability cap, consequential damages exclusion, indemnity, or breach liability",
        "threshold": 0.40,
        "required_cues": {
            "liability", "liable", "indemnify", "indemnification", "indemnity",
            "damages", "breach", "negligence", "willful misconduct", "fraud", "hold harmless",
        },
        "exclude_cues": {
            "force majeure", "severability", "invalid or unenforceable",
        },
    },
]

def contains_cue(lower_text: str, cue: str) -> bool:
    """Matches multi-word phrases cleanly and single words on word boundaries."""
    escaped = re.escape(cue.lower().strip())
    if " " in cue.strip() or "-" in cue.strip():
        return re.search(escaped, lower_text) is not None
    return re.search(rf"\b{escaped}\b", lower_text) is not None


def merge_total_pages(current_total: int | None, candidate_total: int | None) -> int | None:
    """Uses the explicit total page count from markers when present."""
    if candidate_total is not None:
        return candidate_total
    return current_total


def extract_text_from_docx_bytes(file_bytes: bytes) -> str:
    """Extracts paragraph text from a .docx byte stream."""
    doc = docx.Document(io.BytesIO(file_bytes))
    paragraphs = [p.text.strip() for p in doc.paragraphs if p.text and p.text.strip()]
    return "\n".join(paragraphs)


def is_heading_or_fragment(sentence: str) -> bool:
    """Filters out bare section/clause headings and tiny non-clause fragments."""
    cleaned = sentence.strip()
    if len(cleaned) < 45:
        return True
    if re.match(r"^(?:section|clause|article|part|chapter)\s+\d+\b", cleaned, flags=re.IGNORECASE):
        return True
    return False


def strip_leading_heading(text: str) -> str:
    """Removes a duplicate leading section/clause title while preserving body text."""
    cleaned = text.strip()
    cleaned = re.sub(
        r"^(?:[A-Z][A-Za-z0-9,&/()-]*(?:\s+(?:and|or|of|the|for|in|to|&)\b|\s+[A-Z][A-Za-z0-9-]*){1,6})\s+(?=(?:The|This|Either|Each|Neither|Except|Where|If|Upon|In\s+consideration|Parties)\b)",
        "",
        cleaned,
    )
    return re.sub(r"\s+", " ", cleaned).strip()


def extract_page_numbers_from_text(text: str) -> tuple[list[int], int | None]:
    """Extracts any inline page numbers and optional total page count from a snippet."""
    pages: set[int] = set()
    total_pages: int | None = None

    for m in re.finditer(r"\bPage\s+(\d+)(?:\s+of\s+(\d+))?\b", text, flags=re.IGNORECASE):
        pages.add(int(m.group(1)))
        if m.group(2):
            total_pages = merge_total_pages(total_pages, int(m.group(2)))

    for m in re.finditer(r"--\s*(\d+)\s+of\s+(\d+)\s*--", text):
        pages.add(int(m.group(1)))
        if m.group(2):
            total_pages = merge_total_pages(total_pages, int(m.group(2)))

    return sorted(pages), total_pages


def clean_running_page_noise(text: str) -> str:
    """Removes inline running header/footer noise while keeping clean clause text."""
    cleaned = re.sub(
        r"Enterprise\s+Cloud\s*&\s*API\s+Licensing\s+Agreement\s*\([^)]*\)\s*Page\s+\d+\s+of\s+\d+",
        " ",
        text,
        flags=re.IGNORECASE,
    )
    cleaned = re.sub(
        r"(?:Sample\s+Commercial\s+Services\s*&\s*Software\s+Agreement\s*\([^)]*\)\s*)?Page\s+\d+(?:\s+of\s+\d+)?\s*(?:--\s*\d+\s+of\s+\d+\s*--)?",
        " ",
        cleaned,
        flags=re.IGNORECASE,
    )
    cleaned = re.sub(r"--\s*\d+\s+of\s+\d+\s*--", " ", cleaned)
    return re.sub(r"\s+", " ", cleaned).strip()


def split_into_sentences_raw(text: str) -> list[str]:
    """Splits a segment of legal text into clean sentences while preserving abbreviations and initials."""
    if not text or not text.strip():
        return []

    cleaned_input = re.sub(
        r"(?:^|(?<=[.!?])\s*|\n)\s*(?:Section|Clause|Article|Part|Chapter)\s+\d+\s*[:.\-–—]?\s*[A-Za-z &/-]*\.(?=\s|$|[A-Z])",
        " ",
        text,
        flags=re.IGNORECASE,
    )

    protected = re.sub(
        ABBREVIATIONS,
        lambda m: m.group(0).replace(".", "<DOT>"),
        cleaned_input,
        flags=re.IGNORECASE,
    )
    protected = re.sub(r"\b([A-Z])\.", r"\1<DOT>", protected)

    protected = re.sub(
        r"\b(Ltd|Inc|Corp|LLP|Co)<DOT>\s*(?!Ltd\b)(?=[A-Z][a-z]+)",
        r"\1. ",
        protected,
    )

    normalized = protected.replace("\\n", " ")
    normalized = re.sub(r"\s+", " ", normalized)
    normalized = re.sub(r"([.!?])(?=[A-Za-z])", r"\1 ", normalized)

    raw_parts = re.split(r"(?<=[.!?])\s+", normalized)

    sentences: list[str] = []
    for part in raw_parts:
        restored = part.replace("<DOT>", ".").strip()
        restored = re.sub(r"\.\.+", ".", restored)
        restored = re.sub(r"\s+", " ", restored).strip()
        if len(restored) > 20 and not is_heading_or_fragment(restored):
            sentences.append(restored)

    return sentences


def split_sentences_with_pages(text: str) -> list[dict[str, Any]]:
    """
    Splits contract text into sentence items carrying:
    {'text': str, 'pages': list[int], 'total_pages': int | None}
    """
    if not text or not text.strip():
        return []

    marker_pattern = re.compile(
        r"(?:---\s*PAGE\s+(\d+)(?:\s+OF\s+(\d+))?\s*---|\bPage\s+(\d+)(?:\s+of\s+(\d+))?\b|--\s*(\d+)\s+of\s+(\d+)\s*--)",
        flags=re.IGNORECASE,
    )

    tokens: list[tuple[Any, ...]] = []
    last_pos = 0

    for match in marker_pattern.finditer(text):
        before = text[last_pos:match.start()]
        if before.strip():
            tokens.append(("text", before))

        p_num = match.group(1) or match.group(3) or match.group(5)
        t_num = match.group(2) or match.group(4) or match.group(6)
        tokens.append((
            "marker",
            int(p_num) if p_num else None,
            int(t_num) if t_num else None,
        ))
        last_pos = match.end()

    tail = text[last_pos:]
    if tail.strip():
        tokens.append(("text", tail))

    chunk_entries: list[dict[str, Any]] = []
    active_page: int | None = None
    active_total: int | None = None

    for tok in tokens:
        if tok[0] == "marker":
            m_page, m_total = tok[1], tok[2]
            active_total = merge_total_pages(active_total, m_total)
            if active_total is not None and active_page is not None and active_page > active_total:
                active_page = active_total

            if m_page is None:
                continue

            if not chunk_entries:
                active_page = min(m_page, active_total) if active_total is not None else m_page
                continue

            prev = chunk_entries[-1]
            prev["total_pages"] = merge_total_pages(prev["total_pages"], active_total)

            if prev["page"] is None:
                clamped_m = min(m_page, active_total) if active_total is not None else m_page
                prev["page"] = clamped_m
                next_p = clamped_m + 1
                if active_total is not None and next_p > active_total:
                    next_p = active_total
                active_page = next_p
            elif prev["page"] == m_page:
                active_page = min(m_page, active_total) if active_total is not None else m_page
            elif m_page > prev["page"]:
                active_page = min(m_page, active_total) if active_total is not None else m_page

        elif tok[0] == "text":
            chunk_entries.append({
                "text": tok[1],
                "page": active_page,
                "total_pages": active_total,
            })

    for entry in chunk_entries:
        if entry["page"] is None and active_page is not None:
            entry["page"] = active_page
        entry["total_pages"] = merge_total_pages(entry["total_pages"], active_total)

    items: list[dict[str, Any]] = []
    for entry in chunk_entries:
        p_num = entry["page"]
        t_num = entry["total_pages"]

        for sent in split_into_sentences_raw(entry["text"]):
            inline_pages, inline_total = extract_page_numbers_from_text(sent)
            merged_pages = sorted({p for p in ([p_num] if p_num is not None else []) + inline_pages})
            merged_total = merge_total_pages(t_num, inline_total)

            cleaned_sent = clean_running_page_noise(sent)
            if len(cleaned_sent) >= 45 and not is_heading_or_fragment(cleaned_sent):
                items.append({
                    "text": cleaned_sent,
                    "pages": merged_pages,
                    "total_pages": merged_total,
                })

    return items


def format_page_label(pages: list[int], total_pages: int | None) -> str:
    """Returns 'Page 2 of 3' or 'Pages 2, 3 of 3', clamping pages above total_pages."""
    normalized_pages: list[int] = []
    for p in pages:
        if p is None or p < 1:
            continue
        if total_pages is not None and p > total_pages:
            normalized_pages.append(total_pages)
        else:
            normalized_pages.append(p)

    unique_pages = sorted(set(normalized_pages))
    if not unique_pages:
        return ""
    if len(unique_pages) == 1:
        base = f"Page {unique_pages[0]}"
    else:
        base = f"Pages {', '.join(str(p) for p in unique_pages)}"
    return f"{base} of {total_pages}" if total_pages else base


def attach_page_badge(text: str, pages: list[int], total_pages: int | None, at_end: bool = True) -> str:
    label = format_page_label(pages, total_pages)
    if not label:
        return text
    if at_end:
        return f"{text} [{label}]"
    return f"[{label}] {text}"


def encode_texts(texts: list[str]) -> np.ndarray:
    """Encodes texts into L2-normalized float32 vectors for cosine similarity."""
    emb = model.encode(texts, show_progress_bar=False, batch_size=32)
    arr = np.asarray(emb, dtype="float32")
    if arr.ndim == 2 and arr.shape[0] > 0:
        faiss.normalize_L2(arr)
    return arr


def build_cosine_index(embeddings: np.ndarray) -> faiss.IndexFlatIP:
    """Creates a FAISS inner-product index over normalized vectors (cosine similarity)."""
    dimension = embeddings.shape[1]
    index = faiss.IndexFlatIP(dimension)
    index.add(embeddings)
    return index


def generate_structured_summary(index: faiss.IndexFlatIP, sentence_items: list[dict[str, Any]]) -> dict[str, str]:
    """Selects the best-matching sentence for each contract pillar and attaches its page tag."""
    total = len(sentence_items)
    if total == 0:
        return {}

    pillar_specs = {
        "overview_and_parties": {
            "query": "This Agreement is entered into between the Provider and the Client for software support and maintenance",
            "keywords": {"entered into", "between", "parties", "party", "provider", "client", "purpose", "agreement"},
            "exclude": {
                "sunday", "01:00", "02:00", "03:00", "04:00", "05:00",
                "liable", "deduction", "agreement reference", "effective date",
            },
        },
        "scope_and_duties": {
            "query": "Consultant or provider work, deliverables, designing, building, configuring, integrating, training, and maintaining systems",
            "keywords": {"shall", "will", "design", "build", "configure", "integrate", "maintain", "deliver", "provide", "train", "set up", "services", "duties", "scope"},
            "exclude": {"sunday", "saturday", "11:00", "01:00", "02:00", "03:00", "04:00", "05:00", "liable", "liability", "answers for"},
        },
        "payment_and_penalties": {
            "query": "Compensation, fees, payment schedule, tranches, installments, invoices, charges, or delay deductions",
            "keywords": {
                "fee", "fees", "compensation", "tranches", "tranche", "charges", "rs.", "inr",
                "payment", "payable", "installment", "installments", "invoice", "deduction",
                "penalty", "pricing", "payouts", "payout", "surcharge", "forfeiture", "interest",
            },
            "exclude": {
                "sunday", "01:00", "04:00", "answers for", "responsibility", "bears responsibility",
                "aggregate liability", "cumulative liability", "indemnify", "indemnification",
                "intellectual property", "scripts", "assigned to licensee", "confidential information",
            },
        },
        "termination_and_exit": {
            "query": "Agreement term duration, early termination with prior written notice, renewal, or settling dues on exit",
            "keywords": {"term", "months", "years", "terminate", "ended", "termination", "notice", "renew", "exit", "settled", "dues", "lock-in"},
            "exclude": {"custom modules", "transfer to the client", "sunday"},
        },
        "liability_and_risks": {
            "query": "Limitation of liability, indirect loss exclusion, indemnity, confidentiality breach, or gross negligence",
            "keywords": {"liable", "liability", "damages", "indemnify", "indemnity", "breach", "negligence", "confidentiality", "answers for"},
            "exclude": {"sunday", "01:00", "04:00"},
        },
    }

    strict_keyword_pillars = {"payment_and_penalties", "termination_and_exit", "liability_and_risks"}

    summary: dict[str, str] = {}
    used_indices: set[int] = set()
    k = total

    for pillar_key, spec in pillar_specs.items():
        q_emb = encode_texts([spec["query"]])
        scores, indices = index.search(q_emb, k)

        candidates: list[tuple[float, int, dict[str, Any]]] = []
        for sim, idx in zip(scores[0], indices[0]):
            if idx == -1:
                continue
            sent_idx = int(idx)
            item = sentence_items[sent_idx]
            sent_text = item["text"]
            if is_heading_or_fragment(sent_text):
                continue

            cos_sim = float(sim)
            lower_text = sent_text.lower()

            if any(contains_cue(lower_text, bad) for bad in spec["exclude"]):
                continue

            kw_hits = sum(1 for kw in spec["keywords"] if contains_cue(lower_text, kw))
            if pillar_key in strict_keyword_pillars and kw_hits == 0:
                continue
            if kw_hits == 0 and cos_sim < 0.28:
                continue

            total_score = cos_sim + min(0.24, kw_hits * 0.06)
            if pillar_key == "overview_and_parties":
                if "entered into" in lower_text or contains_cue(lower_text, "between"):
                    total_score += 0.18
                if sent_idx in (1, 2):
                    total_score += 0.06
                if "agreement reference" in lower_text:
                    total_score -= 0.25
            candidates.append((total_score, sent_idx, item))

        if not candidates:
            summary[pillar_key] = "Not clearly specified in the provided text."
            continue

        candidates.sort(key=lambda x: x[0], reverse=True)

        chosen_idx = candidates[0][1]
        chosen_item = candidates[0][2]
        top_score = candidates[0][0]

        for sc, s_idx, s_item in candidates[1:]:
            if s_idx not in used_indices and (top_score - sc) <= 0.05:
                chosen_idx = s_idx
                chosen_item = s_item
                break

        cleaned_body = strip_leading_heading(chosen_item["text"])
        summary[pillar_key] = attach_page_badge(
            cleaned_body,
            chosen_item.get("pages", []),
            chosen_item.get("total_pages"),
            at_end=True,
        )
        used_indices.add(chosen_idx)

    return summary


def analyze_risks_semantic(index: faiss.IndexFlatIP, sentence_items: list[dict[str, Any]]) -> tuple[list[dict[str, Any]], str]:
    """Scores every sentence against each risk profile, assigns its strongest risk group, and attaches page info."""
    total = len(sentence_items)
    if total == 0:
        return [], "Low"

    profile_queries = [p["query"] for p in RISK_PROFILES]
    query_embeddings = encode_texts(profile_queries)

    sim_matrix: dict[int, list[tuple[int, float]]] = {i: [] for i in range(total)}

    for p_idx, q_emb in enumerate(query_embeddings):
        scores, indices = index.search(q_emb.reshape(1, -1), total)
        for sim, idx in zip(scores[0], indices[0]):
            if idx == -1:
                continue
            sim_matrix[int(idx)].append((p_idx, float(sim)))

    flagged_clauses: list[dict[str, Any]] = []

    for sent_idx, item in enumerate(sentence_items):
        sent_text = item["text"]
        if is_heading_or_fragment(sent_text):
            continue

        lower_text = sent_text.lower()
        best_match: tuple[float, dict[str, Any], str] | None = None

        for p_idx, cos_sim in sim_matrix[sent_idx]:
            profile = RISK_PROFILES[p_idx]
            if any(contains_cue(lower_text, bad) for bad in profile["exclude_cues"]):
                continue
            if not any(contains_cue(lower_text, cue) for cue in profile["required_cues"]):
                continue
            if cos_sim < profile["threshold"]:
                continue

            if best_match is None or cos_sim > best_match[0]:
                best_match = (cos_sim, profile, profile["query"])

        if best_match is not None:
            cos_sim, profile, matched_query = best_match

            pages = list(item.get("pages") or [])
            total_pages = item.get("total_pages")
            if sent_idx + 1 < total and sentence_items[sent_idx + 1].get("pages"):
                next_pages = sentence_items[sent_idx + 1]["pages"]
                if not re.search(r"[.!?][\"')\]]*$", sent_text.strip()):
                    pages = sorted(set(pages + next_pages))
                    total_pages = merge_total_pages(total_pages, sentence_items[sent_idx + 1].get("total_pages"))

            page_label = format_page_label(pages, total_pages)
            snippet_with_page = attach_page_badge(sent_text, pages, total_pages, at_end=True)

            flagged_clauses.append({
                "chunk_id": sent_idx,
                "snippet": snippet_with_page,
                "pages": pages,
                "page_label": page_label,
                "risk_category": profile["category"],
                "matched_risk_concept": matched_query,
                "cosine_similarity": round(cos_sim, 4),
            })

    if len(flagged_clauses) >= 4:
        risk_level = "High"
    elif len(flagged_clauses) >= 2:
        risk_level = "Medium"
    else:
        risk_level = "Low"

    return flagged_clauses, risk_level


@app.post("/receive-contract")
def receive_contract(payload: ContractPayload):
    sentence_items = split_sentences_with_pages(payload.contract_text)
    if not sentence_items:
        raise HTTPException(status_code=400, detail="Could not extract valid sentences from contract text.")

    sentences = [item["text"] for item in sentence_items]
    embeddings = encode_texts(sentences)
    dimension = embeddings.shape[1]
    index = build_cosine_index(embeddings)

    executive_summary = generate_structured_summary(index, sentence_items)
    flagged_clauses, risk_score = analyze_risks_semantic(index, sentence_items)

    return {
        "message": "Contract audited and summarized successfully",
        "total_sentences_indexed": len(sentence_items),
        "faiss_total_vectors_indexed": index.ntotal,
        "vector_dimension": dimension,
        "executive_summary": executive_summary,
        "risk_score": risk_score,
        "flagged_clauses": flagged_clauses,
    }


## chat work 

class ChatContract(BaseModel):
    contractId: int
    prompt: str
    contract_text: str = ""
    filename: str = ""

def split_into_pages(contract_text: str) -> list[tuple[int, str]]:
    if not contract_text.strip():
        return []

    # Handles "--- Page 1 ---", "Page 1", and "-- 1 of 2 --" markers
    parts = re.split(
        r"(?:^|\n)\s*(?:---\s*page\s+(\d+)\s*---|page\s+(\d+)|--\s*(\d+)\s+of\s+\d+\s*--)\s*(?:\n|$)",
        contract_text,
        flags=re.IGNORECASE,
    )

    if len(parts) > 1:
        pages: list[tuple[int, str]] = []
        # Step by 4 because the regex has 3 capture groups per separator
        for i in range(0, len(parts), 4):
            body = parts[i].strip()
            if not body:
                continue
            # Page number comes from the marker right after this body, or fallback to sequential count
            marker_num = None
            if i + 3 < len(parts):
                marker_num = parts[i + 1] or parts[i + 2] or parts[i + 3]
            page_num = int(marker_num) if marker_num else len(pages) + 1
            pages.append((page_num, body))
        if pages:
            return pages

    return [(1, contract_text.strip())]

def tokenize_keywords(text: str) -> set[str]:
    words = re.findall(r"[a-z0-9]+", text.lower())
    stop_words = {
        "the", "is", "are", "was", "were", "a", "an", "of", "to", "in",
        "for", "on", "with", "what", "when", "where", "who", "how", "does",
        "do", "did", "can", "could", "should", "would", "my", "this", "that",
        "many", "much", "within", "after", "before", "from", "into", "any"
    }
    return {w for w in words if len(w) > 1 and w not in stop_words}

def trim_to_section_start(text: str) -> str:
    match = re.search(r"\b\d+\.\s+[A-Z][A-Za-z\s&,/-]{2,45}", text)
    if match and 0 < match.start() < 45:
        return text[match.start():].strip()
    return text

def find_relevant_clauses(prompt: str, pages: list[tuple[int, str]], top_k: int = 3) -> list[dict]:
    query_terms = tokenize_keywords(prompt)
    scored_chunks: list[dict] = []

    for page_num, page_text in pages:
        lines = [line.strip() for line in page_text.splitlines() if line.strip()]

        for idx in range(len(lines)):
            window_text = trim_to_section_start(" ".join(lines[idx : idx + 7]))
            window_terms = tokenize_keywords(window_text)
            overlap = len(query_terms & window_terms)

            if overlap > 0:
                score = overlap / max(len(query_terms), 1)
                specific_hits = sum(
                    1 for t in query_terms if t in window_terms and (t.isdigit() or len(t) >= 6)
                )
                score += specific_hits * 0.15

                if idx > 0 and len(lines[idx]) < 35 and overlap == 1:
                    score -= 0.08

                scored_chunks.append({
                    "page": page_num,
                    "start_idx": idx,
                    "text": window_text,
                    "score": round(score, 3),
                })

    scored_chunks.sort(key=lambda item: item["score"], reverse=True)

    selected: list[dict] = []
    for chunk in scored_chunks:
        if any(
            chunk["page"] == s["page"]
            and (abs(chunk["start_idx"] - s["start_idx"]) < 6 or chunk["text"] == s["text"])
            for s in selected
        ):
            continue
        selected.append(chunk)
        if len(selected) == top_k:
            break

    return selected

def build_chat_response(prompt: str, matches: list[dict]) -> dict:
    if not matches:
        return {
            "answer": f"No matching clauses found in the contract for: {prompt}",
            "matched_clauses": f"No relevant clauses matched \"{prompt}\".",
            "page_numbers": None,
        }

    ordered_pages: list[str] = []
    for item in matches:
        page_str = str(item["page"])
        if page_str not in ordered_pages:
            ordered_pages.append(page_str)

    page_numbers = ", ".join(ordered_pages)

    raw_parts = [f"Page {item['page']}: {item['text']}" for item in matches]
    answer = "\n".join(raw_parts)

    formatted_lines = [f"Relevant clauses for \"{prompt}\":", ""]
    for item in matches:
        formatted_lines.append(f"- **Page {item['page']}:** {item['text']}")
    matched_clauses = "\n".join(formatted_lines)

    return {
        "answer": answer,
        "matched_clauses": matched_clauses,
        "page_numbers": page_numbers,
    }

@app.post("/chat-contract")
def chat_contract(req: ChatContract):
    pages = split_into_pages(req.contract_text)
    matches = find_relevant_clauses(req.prompt, pages, top_k=3)
    result = build_chat_response(req.prompt, matches)
    return result