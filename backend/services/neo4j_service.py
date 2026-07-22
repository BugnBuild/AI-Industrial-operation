"""Neo4j knowledge graph service with in-memory fallback."""

from __future__ import annotations

import logging
from typing import Any

from data.demo_data import GRAPH_EDGES, GRAPH_NODES

logger = logging.getLogger(__name__)


class Neo4jService:
    def __init__(self, uri: str, user: str, password: str, enabled: bool = True):
        self.enabled = enabled
        self._driver = None
        self._connected = False

        if not enabled:
            return

        try:
            from neo4j import GraphDatabase

            self._driver = GraphDatabase.driver(uri, auth=(user, password))
            self._driver.verify_connectivity()
            self._connected = True
            logger.info("Connected to Neo4j at %s", uri)
        except Exception as exc:
            logger.warning("Neo4j unavailable, using in-memory graph: %s", exc)
            self._connected = False

    @property
    def is_connected(self) -> bool:
        return self._connected

    def close(self) -> None:
        if self._driver:
            self._driver.close()

    def seed_if_empty(self) -> dict[str, Any]:
        if not self._connected:
            return {"seeded": False, "reason": "neo4j_not_connected"}

        with self._driver.session() as session:
            count = session.run("MATCH (n) RETURN count(n) AS c").single()["c"]
            if count > 0:
                return {"seeded": False, "reason": "already_populated", "nodes": count}

            session.run("CREATE CONSTRAINT entity_id IF NOT EXISTS FOR (n:Entity) REQUIRE n.id IS UNIQUE")

            for node in GRAPH_NODES:
                session.run(
                    """
                    MERGE (n:Entity {id: $id})
                    SET n.label = $label, n.type = $type, n.group = $group
                    """,
                    id=node["id"],
                    label=node["label"],
                    type=node["type"],
                    group=node["group"],
                )

            for edge in GRAPH_EDGES:
                session.run(
                    """
                    MATCH (a:Entity {id: $source}), (b:Entity {id: $target})
                    MERGE (a)-[r:RELATES {type: $label}]->(b)
                    SET r.label = $label
                    """,
                    source=edge["source"],
                    target=edge["target"],
                    label=edge["label"],
                )

            # Equipment nodes with richer properties
            from data.demo_data import EQUIPMENT, INCIDENTS

            for eq in EQUIPMENT:
                session.run(
                    """
                    MERGE (e:Equipment {id: $id})
                    SET e.name = $name, e.type = $type, e.risk_score = $risk_score,
                        e.location = $location, e.engineer = $engineer
                    MERGE (n:Entity {id: $id})
                    SET n.label = $name, n.type = 'equipment'
                    MERGE (e)-[:ALIAS]->(n)
                    """,
                    **{k: eq[k] for k in ("id", "name", "type", "risk_score", "location", "engineer")},
                )

            for inc in INCIDENTS:
                session.run(
                    """
                    MERGE (i:Incident {id: $id})
                    SET i.title = $title, i.equipment_id = $equipment_id,
                        i.severity = $severity, i.root_cause = $root_cause
                    WITH i
                    MATCH (e:Equipment {id: $equipment_id})
                    MERGE (e)-[:HAS_INCIDENT]->(i)
                    """,
                    id=inc["id"],
                    title=inc["title"],
                    equipment_id=inc["equipment_id"],
                    severity=inc["severity"],
                    root_cause=inc["root_cause"],
                )

            final = session.run("MATCH (n) RETURN count(n) AS c").single()["c"]
            rels = session.run("MATCH ()-[r]->() RETURN count(r) AS c").single()["c"]
            return {"seeded": True, "nodes": final, "relationships": rels}

    def get_graph(self) -> dict[str, list]:
        if not self._connected:
            return {"nodes": GRAPH_NODES, "edges": GRAPH_EDGES, "source": "memory"}

        with self._driver.session() as session:
            nodes_result = session.run(
                "MATCH (n:Entity) RETURN n.id AS id, n.label AS label, n.type AS type, n.group AS group"
            )
            nodes = [dict(r) for r in nodes_result]

            edges_result = session.run(
                """
                MATCH (a:Entity)-[r:RELATES]->(b:Entity)
                RETURN a.id AS source, b.id AS target, r.label AS label
                """
            )
            edges = [dict(r) for r in edges_result]

            if not nodes:
                return {"nodes": GRAPH_NODES, "edges": GRAPH_EDGES, "source": "memory"}

            return {"nodes": nodes, "edges": edges, "source": "neo4j"}

    def get_stats(self) -> dict[str, int]:
        if not self._connected:
            return {"nodes": 847, "relationships": 2341, "source": "demo"}

        with self._driver.session() as session:
            nodes = session.run("MATCH (n) RETURN count(n) AS c").single()["c"]
            rels = session.run("MATCH ()-[r]->() RETURN count(r) AS c").single()["c"]
            return {"nodes": nodes, "relationships": rels, "source": "neo4j"}

    def query_context_for_entity(self, entity_id: str, depth: int = 2) -> str:
        """GraphRAG: traverse neighborhood for LLM context."""
        if not self._connected:
            return self._memory_context(entity_id)

        with self._driver.session() as session:
            result = session.run(
                """
                MATCH path = (start:Entity {id: $id})-[*1..2]-(connected)
                RETURN start.label AS start_label,
                       [r IN relationships(path) | type(r) + ': ' + coalesce(r.label, '')] AS rels,
                       connected.label AS connected_label,
                       connected.type AS connected_type
                LIMIT 30
                """,
                id=entity_id,
            )
            lines = []
            for record in result:
                lines.append(
                    f"- {record['start_label']} → {record.get('connected_label')} ({record.get('connected_type')})"
                )
            return "\n".join(lines) if lines else self._memory_context(entity_id)

    def add_document_entities(self, doc_id: str, doc_name: str, entities: list[str]) -> None:
        if not self._connected:
            return

        import re
        eq_re = re.compile(r"^([A-Z]{1,3}\d{2,4})$")

        with self._driver.session() as session:
            session.run(
                """
                MERGE (d:Document {id: $doc_id})
                SET d.name = $doc_name
                """,
                doc_id=doc_id,
                doc_name=doc_name,
            )
            linked: set[str] = set()
            for entity in entities:
                token = entity.strip().upper()
                match = eq_re.match(token)
                if not match:
                    match = eq_re.search(entity.upper())
                if match:
                    eq_id = match.group(1) if match.lastindex else match.group(0)
                    if eq_id in linked:
                        continue
                    linked.add(eq_id)
                    session.run(
                        """
                        MATCH (d:Document {id: $doc_id})
                        MERGE (e:Entity {id: $eq_id})
                        ON CREATE SET e.label = $eq_id, e.type = 'equipment'
                        MERGE (d)-[:MENTIONS]->(e)
                        """,
                        doc_id=doc_id,
                        eq_id=eq_id,
                    )

    def _memory_context(self, entity_id: str) -> str:
        related = [
            e for e in GRAPH_EDGES if e["source"] == entity_id or e["target"] == entity_id
        ]
        lines = []
        for e in related:
            other = e["target"] if e["source"] == entity_id else e["source"]
            node = next((n for n in GRAPH_NODES if n["id"] == other), None)
            if node:
                lines.append(f"- {entity_id} {e['label']} {node['label']} ({node['type']})")
        return "\n".join(lines)


_neo4j_instance: Neo4jService | None = None


def get_neo4j() -> Neo4jService:
    global _neo4j_instance
    if _neo4j_instance is None:
        from config import get_settings

        s = get_settings()
        _neo4j_instance = Neo4jService(
            uri=s.neo4j_uri,
            user=s.neo4j_user,
            password=s.neo4j_password,
            enabled=s.use_neo4j,
        )
    return _neo4j_instance
