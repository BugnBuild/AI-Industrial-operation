"""LLM integration: OpenAI, Ollama, or mock fallback."""

from __future__ import annotations

import json
import logging
import re
from typing import Any

import httpx

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """You are PlantMind AI — an industrial operations brain for a chemical/process plant.
You reason across equipment data, maintenance logs, inspection reports, incidents, SOPs, and a knowledge graph.

Rules:
- Be specific with equipment IDs, temperatures, dates, and percentages when available in context
- Cite sources from the provided context using [Source: filename] format
- Recommend actionable next steps (maintenance, work orders, inspections)
- If asked about failure prediction, prioritize highest risk_score equipment
- Keep answers concise but thorough (3-6 paragraphs max)
- Use markdown formatting for lists and emphasis

Available agents (mention which ones you used): Maintenance Agent, Compliance Agent, Knowledge Agent, RCA Agent
"""


class LLMService:
    def __init__(
        self,
        provider: str = "mock",
        openai_api_key: str = "",
        openai_model: str = "gpt-4o-mini",
        ollama_base_url: str = "http://localhost:11434",
        ollama_model: str = "llama3.2",
    ):
        self.provider = provider
        self.openai_api_key = openai_api_key
        self.openai_model = openai_model
        self.ollama_base_url = ollama_base_url.rstrip("/")
        self.ollama_model = ollama_model

    @property
    def is_live(self) -> bool:
        if self.provider == "openai":
            return bool(self.openai_api_key)
        if self.provider == "ollama":
            return True
        return False

    def generate(self, user_message: str, context: str) -> dict[str, Any]:
        if self.provider == "openai" and self.openai_api_key:
            return self._openai(user_message, context)
        if self.provider == "ollama":
            try:
                return self._ollama(user_message, context)
            except Exception as exc:
                logger.warning("Ollama failed: %s", exc)
        return self._mock(user_message, context)

    def _openai(self, user_message: str, context: str) -> dict[str, Any]:
        from openai import OpenAI

        client = OpenAI(api_key=self.openai_api_key)
        response = client.chat.completions.create(
            model=self.openai_model,
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {
                    "role": "user",
                    "content": f"Context from plant knowledge graph and documents:\n\n{context}\n\nUser question: {user_message}",
                },
            ],
            temperature=0.3,
            max_tokens=1200,
        )
        answer = response.choices[0].message.content or ""
        return self._parse_response(answer, user_message)

    def _ollama(self, user_message: str, context: str) -> dict[str, Any]:
        payload = {
            "model": self.ollama_model,
            "messages": [
                {"role": "system", "content": SYSTEM_PROMPT},
                {
                    "role": "user",
                    "content": f"Context:\n{context}\n\nQuestion: {user_message}",
                },
            ],
            "stream": False,
            "options": {"temperature": 0.3},
        }
        with httpx.Client(timeout=120.0) as client:
            resp = client.post(f"{self.ollama_base_url}/api/chat", json=payload)
            resp.raise_for_status()
            answer = resp.json()["message"]["content"]
        return self._parse_response(answer, user_message)

    def _parse_response(self, answer: str, user_message: str) -> dict[str, Any]:
        citations = []
        for match in re.finditer(r"\[Source:\s*([^\]]+)\]", answer):
            citations.append({"source": match.group(1).strip(), "page": 0, "excerpt": "Referenced in LLM response"})

        agents = []
        msg_lower = user_message.lower()
        if any(w in msg_lower for w in ["maint", "fail", "pump", "rul", "risk"]):
            agents.append("Maintenance Agent")
        if any(w in msg_lower for w in ["compli", "oisd", "factory", "regulation", "permit"]):
            agents.append("Compliance Agent")
        if any(w in msg_lower for w in ["why", "root", "cause", "rca", "similar", "incident"]):
            agents.append("RCA Agent")
        agents.append("Knowledge Agent")

        equipment_highlight = None
        for eq_id in ["P101", "T201", "C301", "V102", "HX401"]:
            if eq_id.lower() in answer.lower() or eq_id.lower() in msg_lower:
                equipment_highlight = eq_id
                break

        return {
            "answer": answer,
            "agents": list(dict.fromkeys(agents)),
            "citations": citations or self._default_citations(),
            "equipment_highlight": equipment_highlight,
            "llm_provider": self.provider,
        }

    def _mock(self, user_message: str, context: str) -> dict[str, Any]:
        from data.demo_data import CHAT_RESPONSES

        normalized = user_message.lower().strip()
        for key, response in CHAT_RESPONSES.items():
            if key in normalized:
                return {**response, "llm_provider": "mock"}

        return {
            "agents": ["Knowledge Agent"],
            "answer": (
                "Based on GraphRAG analysis across the knowledge graph and plant documents:\n\n"
                "**Pump P101** remains the highest-risk asset (87% failure probability, 12 days RUL).\n\n"
                f"Context retrieved:\n{context[:500]}...\n\n"
                "Would you like a work order generated or a full RCA?"
            ),
            "citations": self._default_citations(),
            "equipment_highlight": "P101",
            "llm_provider": "mock",
        }

    def _default_citations(self) -> list[dict]:
        return [
            {"source": "Maintenance Log 2025.xlsx", "page": 1, "excerpt": "P101 lubrication overdue by 14 days"},
            {"source": "Inspection Report Q4 2025.pdf", "page": 7, "excerpt": "Bearing temperature 82°C — exceeds threshold"},
        ]


_llm_instance: LLMService | None = None


def get_llm() -> LLMService:
    global _llm_instance
    if _llm_instance is None:
        from config import get_settings

        s = get_settings()
        _llm_instance = LLMService(
            provider=s.llm_provider,
            openai_api_key=s.openai_api_key,
            openai_model=s.openai_model,
            ollama_base_url=s.ollama_base_url,
            ollama_model=s.ollama_model,
        )
    return _llm_instance
