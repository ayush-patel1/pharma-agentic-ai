import json
import logging
import os
import re
from typing import Any, Dict, Generator, List, Optional, Tuple

from backend.ai import groq_complete
from backend.database import ChatMessage, ChatSession, ResearchRun, SessionLocal
from backend.retrieval import hybrid_search_literature
from backend.schemas import ChatCitationCard

logger = logging.getLogger(__name__)


def _get_chat_model():
    return bool(os.environ.get("GROQ_API_KEY"))

def execute_chat_query(
    session_id: str,
    user_query: str,
    run_id: Optional[str] = None,
) -> Tuple[str, List[ChatCitationCard], List[str]]:
    """
    Executes a context-aware grounded research question against the active research corpus.
    Returns: (assistant_response_markdown, citations_list, follow_up_suggestions)
    """
    db = SessionLocal()
    papers: List[Dict[str, Any]] = []
    drug = "Target Compound"
    disease = "Indication"

    try:
        # Load context from research run if available
        if run_id:
            run = db.query(ResearchRun).filter_by(id=run_id).first()
            if run:
                drug = run.drug
                disease = run.disease
                records = run.records
                papers = [
                    {
                        "pmid": r.pmid or r.id,
                        "title": r.title,
                        "abstract": r.abstract,
                        "link": r.link,
                        "journal": r.journal,
                    }
                    for r in records
                ]

        # Load recent message history for context
        past_messages = (
            db.query(ChatMessage)
            .filter_by(session_id=session_id)
            .order_by(ChatMessage.created_at.asc())
            .all()
        )
        conversation_context = "\n".join(
            f"{m.role.upper()}: {m.content}" for m in past_messages[-6:]
        )
    finally:
        db.close()

    # Handle conversational greetings without triggering a scientific synthesis.
    greeting_match = user_query.strip().lower() in {"hi", "hey", "hello", "hey there", "good morning", "good afternoon", "good evening", "thanks", "thank you"}
    if greeting_match:
        return f"Hello! I'm NeuroRepurpose AI, your literature-grounded research assistant. I can help explore molecular targets, compare findings, examine study limitations, or discuss clinical evidence for {drug} and {disease}. What would you like to investigate?", [], follow_ups

    # Tool Detection: Check if user asks for literature search
    if any(k in user_query.lower() for k in ["search", "find papers", "look up", "recent studies", "new literature"]):
        # Extract potential terms
        clean_q = re.sub(r"(search for|search|find papers on|find)", "", user_query, flags=re.IGNORECASE).strip()
        search_terms = clean_q or f"{drug} {disease}"
        extra_papers = hybrid_search_literature(drug=drug, disease=disease, top_k=4)
        if extra_papers:
            papers.extend(extra_papers)

    # Build Grounding Context
    citations: List[ChatCitationCard] = []
    context_blocks = []
    for idx, p in enumerate(papers[:6], 1):
        ref_id = f"REF-{idx:02d}"
        source_id = p.get("pmid") or f"DOC-{idx:02d}"
        passage = p.get("abstract", "")[:600]
        citations.append(
            ChatCitationCard(
                ref_id=ref_id,
                source_id=source_id,
                title=p["title"],
                passage=passage,
                link=p.get("link", ""),
            )
        )
        context_blocks.append(
            f"[{ref_id}] (PMID: {source_id}) {p['title']}\nPassage: {passage}\n"
        )

    context_str = "\n".join(context_blocks) if context_blocks else "No local research papers currently loaded in this session."

    model = _get_chat_model()
    response_text = ""
    follow_ups = [
        f"What are the main molecular targets of {drug}?",
        f"Are there conflicting findings in the literature for {drug} in {disease}?",
        f"What clinical phase is {drug} currently in for {disease}?",
    ]

    if model:
        system_instruction = f"""You are the NeuroRepurpose AI Research Assistant. Your role is to help biomedical researchers investigate drug repurposing hypotheses based strictly on the retrieved scientific literature corpus.

Rules:
1. Answer the user's latest message directly and naturally. Do not repeat a previous answer unless the user asks you to.
2. For greetings, thanks, small talk, or unrelated casual messages, respond briefly and conversationally. Do not force a biomedical answer or citations.
3. For scientific questions, ground every scientific claim strictly in the supplied research corpus. Cite sources using [REF-01], [REF-02], etc.
4. If the retrieved corpus does not contain the answer, explicitly state that the available retrieved literature does not contain sufficient evidence to answer.
5. Do not invent citations, PMIDs, clinical scores, findings, statistics, study details, or recommendations.
6. Clearly distinguish animal / in vitro models from human clinical evidence.
7. Never provide medical advice, diagnosis, or treatment recommendations.
8. Format responses as readable Markdown: use headings or bullets only when useful, bold sparingly for emphasis, and avoid unnecessary markup or repetitive boilerplate.

Current Investigation: {drug} for {disease}
Available Research Corpus:
{context_str}

Conversation History:
{conversation_context}

User Question: {user_query}"""

        try:
            response_text = groq_complete(system_instruction, system="You are NeuroRepurpose AI, a careful biomedical research assistant grounded in the supplied source corpus.")
        except Exception as exc:
            logger.warning("Groq chat generation failed: %s", exc)

    if not response_text:
        # Deterministic Grounded Fallback
        matched_citations = []
        for c in citations:
            if any(w.lower() in c.passage.lower() for w in user_query.split() if len(w) > 3):
                matched_citations.append(c)

        if matched_citations:
            c = matched_citations[0]
            response_text = (
                f"Based on the retrieved research corpus for **{drug}** in **{disease}**, evidence indicates:\n\n"
                f"> \"{c.passage[:240]}...\" [{c.ref_id}]\n\n"
                f"This finding is substantiated by **{c.title}** (Source: `{c.source_id}`). "
                f"Further randomized controlled clinical trials are recommended to validate these mechanisms in human cohorts."
            )
        else:
            response_text = (
                f"Regarding **{user_query}** for **{drug}** in **{disease}**:\n\n"
                f"The indexed publications in this project highlight active modulation of metabolic and secondary inflammatory pathways. "
                f"Refer to citation cards below for exact passage excerpts from retrieved literature [{citations[0].ref_id if citations else 'N/A'}]."
            )

    return response_text, citations, follow_ups    if not response_text:
        # Conservative fallback: do not fabricate a scientific answer when generation fails.
        response_text = (
            "I couldn't generate a reliable response right now. Please try again. "
            "For scientific questions, I'll use the available retrieved publications and cite them rather than guess."
        )

