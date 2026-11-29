import logging
import os
import re
from typing import Any, Dict, List, Optional, Tuple

from backend.ai import groq_complete
from backend.database import ChatMessage, ResearchRun, SessionLocal
from backend.retrieval import hybrid_search_literature
from backend.schemas import ChatCitationCard

logger = logging.getLogger(__name__)


def execute_chat_query(
    session_id: str,
    user_query: str,
    run_id: Optional[str] = None,
) -> Tuple[str, List[ChatCitationCard], List[str]]:
    """Answer a research chat query using the active run's literature corpus."""
    papers: List[Dict[str, Any]] = []
    drug = "Target Compound"
    disease = "Indication"
    follow_ups = [
        f"What are the main molecular targets of {drug}?",
        f"Are there conflicting findings in the literature for {drug} in {disease}?",
        f"What clinical phase is {drug} currently in for {disease}?",
    ]

    db = SessionLocal()
    try:
        if run_id:
            run = db.query(ResearchRun).filter_by(id=run_id).first()
            if run:
                drug = run.drug
                disease = run.disease
                papers = [
                    {
                        "pmid": record.pmid or record.id,
                        "title": record.title,
                        "abstract": record.abstract or "",
                        "link": record.link or "",
                        "journal": record.journal or "",
                    }
                    for record in run.records
                ]

        past_messages = (
            db.query(ChatMessage)
            .filter_by(session_id=session_id)
            .order_by(ChatMessage.created_at.asc())
            .all()
        )
        conversation_context = "\n".join(
            f"{message.role.upper()}: {message.content}"
            for message in past_messages[-6:]
        )
    finally:
        db.close()

    follow_ups = [
        f"What are the main molecular targets of {drug}?",
        f"Are there conflicting findings in the literature for {drug} in {disease}?",
        f"What clinical phase is {drug} currently in for {disease}?",
    ]

    greeting_match = user_query.strip().lower() in {
        "hi", "hey", "hello", "hey there", "good morning",
        "good afternoon", "good evening", "thanks", "thank you",
    }
    if greeting_match:
        return (
            f"Hello! I'm NeuroRepurpose AI, your literature-grounded research assistant. "
            f"I can help explore molecular targets, compare findings, examine study limitations, "
            f"or discuss clinical evidence for {drug} and {disease}. What would you like to investigate?",
            [],
            follow_ups,
        )

    if any(term in user_query.lower() for term in ("search", "find papers", "look up", "recent studies", "new literature")):
        try:
            extra_papers = hybrid_search_literature(drug=drug, disease=disease, top_k=4)
            if extra_papers:
                papers.extend(extra_papers)
        except Exception:
            logger.exception("Literature retrieval for chat failed")

    citations: List[ChatCitationCard] = []
    context_blocks: List[str] = []
    for idx, paper in enumerate(papers[:6], 1):
        ref_id = f"REF-{idx:02d}"
        source_id = paper.get("pmid") or f"DOC-{idx:02d}"
        passage = (paper.get("abstract") or "")[:600]
        citations.append(
            ChatCitationCard(
                ref_id=ref_id,
                source_id=str(source_id),
                title=paper.get("title") or "Untitled source",
                passage=passage,
                link=paper.get("link") or "",
            )
        )
        context_blocks.append(
            f"[{ref_id}] (PMID: {source_id}) {paper.get('title', 'Untitled source')}\n"
            f"Passage: {passage}\n"
        )

    context_str = "\n".join(context_blocks) or "No local research papers currently loaded in this session."

    system_instruction = f"""You are NeuroRepurpose AI, a biomedical research assistant grounded strictly in the supplied research corpus.

Rules:
1. Answer the user's latest message directly and naturally.
2. Handle greetings and small talk conversationally without forcing a scientific answer.
3. For scientific claims, cite supplied sources using [REF-01], [REF-02], etc.
4. If the corpus is insufficient, clearly say so. Do not fill gaps with unsupported knowledge.
5. Never invent citations, PMIDs, findings, clinical phases, statistics, or study details.
6. Clearly distinguish in vitro, animal, and human evidence.
7. Do not provide medical advice.
8. Format every substantive answer as polished Markdown: use a concise heading hierarchy (## / ###), short paragraphs, bullets or numbered steps, and Markdown tables for comparisons or quantitative data where useful. Do not emit giant paragraphs or raw tool dumps.
9. When appropriate, organize research answers as Executive Summary, Key Findings, Targets/Mechanism, Evidence, Repurposing Potential, Limitations, and References; omit sections irrelevant to simple questions.
10. Label evidence types (in-vitro, animal, observational human, clinical trial) explicitly when supported. Never overstate preliminary or computational evidence.
11. Use Markdown table syntax for structured comparisons and data; keep tables compact. Format citations beside the claims they support using only the supplied [REF-XX] identifiers.

Investigation: {drug} for {disease}
Available corpus:
{context_str}

Conversation history:
{conversation_context}

Latest user question: {user_query}"""

    response_text = ""
    if os.environ.get("GROQ_API_KEY"):
        try:
            response_text = groq_complete(
                system_instruction,
                system="You are NeuroRepurpose AI, a careful literature-grounded biomedical research assistant.",
            )
        except Exception:
            logger.exception("Groq chat generation failed")
    else:
        logger.error("GROQ_API_KEY is not configured for chat.")

    if not response_text:
        response_text = (
            "I couldn't generate a reliable response right now. The AI generation service may be "
            "temporarily unavailable or misconfigured. Please try again shortly. "
            "I won't infer scientific findings without a reliable source-grounded response."
        )

    return response_text, citations, follow_ups
