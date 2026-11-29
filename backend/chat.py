import logging
import os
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
    """Respond to the latest chat message using the active, source-grounded corpus."""
    papers: List[Dict[str, Any]] = []
    drug, disease = "Target Compound", "Indication"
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
                drug, disease = run.drug, run.disease
                papers = [
                    {"pmid": r.pmid or r.id, "title": r.title, "abstract": r.abstract,
                     "link": r.link, "journal": r.journal}
                    for r in run.records
                ]
        past_messages = (
            db.query(ChatMessage).filter_by(session_id=session_id)
            .order_by(ChatMessage.created_at.asc()).all()
        )
        conversation_context = "\n".join(
            f"{m.role.upper()}: {m.content}" for m in past_messages[-8:]
        )
    finally:
        db.close()

    follow_ups = [
        f"What are the main molecular targets of {drug}?",
        f"Are there conflicting findings in the literature for {drug} in {disease}?",
        f"What clinical phase is {drug} currently in for {disease}?",
    ]

    greeting = user_query.strip().lower()
    if greeting in {"hi", "hey", "hello", "hey there", "good morning", "good afternoon",
                    "good evening", "thanks", "thank you"}:
        return (
            f"Hello! I'm NeuroRepurpose AI, your literature-grounded research assistant. "
            f"I can help explore molecular targets, compare findings, examine study limitations, "
            f"or discuss clinical evidence for {drug} and {disease}. What would you like to investigate?",
            [], follow_ups,
        )

    if any(k in user_query.lower() for k in ["search", "find papers", "look up", "recent studies", "new literature"]):
        try:
            extra_papers = hybrid_search_literature(drug=drug, disease=disease, top_k=4)
            if extra_papers:
                papers.extend(extra_papers)
        except Exception:
            logger.exception("Additional literature search failed")

    citations: List[ChatCitationCard] = []
    context_blocks = []
    for idx, paper in enumerate(papers[:6], 1):
        ref_id = f"REF-{idx:02d}"
        source_id = paper.get("pmid") or f"DOC-{idx:02d}"
        passage = paper.get("abstract", "")[:1200]
        citations.append(ChatCitationCard(
            ref_id=ref_id, source_id=source_id, title=paper.get("title", "Untitled source"),
            passage=passage, link=paper.get("link", ""),
        ))
        context_blocks.append(
            f"[{ref_id}] (PMID: {source_id}) {paper.get('title', 'Untitled source')}\nPassage: {passage}\n"
        )

    context_str = "\n".join(context_blocks) if context_blocks else "No local research papers currently loaded in this session."
    prompt = f"""You are NeuroRepurpose AI, a biomedical literature research assistant.

Respond to the user's latest message, not by repeating earlier answers.
For greetings or casual messages, be conversational and brief.
For scientific questions, use ONLY the research corpus below. Cite supported statements using [REF-01] etc.
Do not invent citations, statistics, phases, cohort details, study findings, or mechanisms.
Clearly distinguish human, animal, and in-vitro evidence. If the corpus lacks relevant evidence,
say so plainly and do not infer unsupported clinical status. Never give medical advice.
Format in clean Markdown: use paragraphs, concise headings and bullets when useful; use Markdown
bold/italic syntax normally, without escaping it or displaying the markup literally.

Investigation: {drug} for {disease}

Retrieved corpus:
{context_str}

Conversation history:
{conversation_context}

Latest user message:
{user_query}"""

    try:
        if not os.getenv("GROQ_API_KEY"):
            raise RuntimeError("GROQ_API_KEY is not configured")
        response_text = groq_complete(
            prompt,
            system="You are NeuroRepurpose AI. Answer directly, naturally, and rigorously from supplied sources.",
        )
        if not response_text:
            raise RuntimeError("The model returned an empty response")
        return response_text, citations, follow_ups
    except Exception as exc:
        logger.warning("Chat response generation failed: %s", exc)
        return (
            "I couldn't generate a reliable answer at the moment. Please try again. "
            "I won't substitute an unsupported scientific answer for source-grounded evidence.",
            citations, follow_ups,
        )
