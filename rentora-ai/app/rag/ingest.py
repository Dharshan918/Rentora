import os
import glob
import uuid
import json
import asyncio
from app.db.session import SessionLocal
from app.db.models import AiKnowledgeChunk
from app.rag.chunker import chunk_markdown_document
from app.providers.factory import get_llm_provider

async def ingest_policy_documents(docs_dir: str = "../docs/policies"):
    """
    Ingests all markdown policy files from docs/policies into ai_knowledge_chunks table,
    generating vector embeddings for each chunk.
    """
    if not os.path.isabs(docs_dir):
        # Resolve relative to repo root
        base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
        docs_dir = os.path.join(base_dir, "docs", "policies")

    if not os.path.exists(docs_dir):
        print(f"Policy directory {docs_dir} does not exist.")
        return 0

    md_files = glob.glob(os.path.join(docs_dir, "*.md"))
    print(f"Found {len(md_files)} policy files to ingest.")

    db = SessionLocal()
    provider = get_llm_provider()
    total_ingested = 0

    try:
        for file_path in md_files:
            file_name = os.path.basename(file_path).replace(".md", "")
            category = file_name.upper()

            with open(file_path, "r", encoding="utf-8") as f:
                content = f.read()

            chunks = chunk_markdown_document(content, category=category)
            print(f"Ingesting '{file_name}': {len(chunks)} chunks...")

            for ch in chunks:
                # Generate embedding
                text_to_embed = f"{ch['title']}: {ch['content']}"
                embedding_vector = await provider.generate_embedding(text_to_embed[:500])

                db_chunk = AiKnowledgeChunk(
                    chunk_id=uuid.uuid4(),
                    title=ch["title"][:255],
                    category=ch["category"][:50],
                    content=ch["content"],
                    citation_reference=ch["citation_reference"][:100],
                    embedding=json.dumps(embedding_vector),
                    display_order=ch.get("display_order", 0)
                )
                db.add(db_chunk)
                total_ingested += 1

        db.commit()
        print(f"Successfully ingested {total_ingested} policy knowledge chunks!")
    except Exception as e:
        db.rollback()
        print(f"Error ingesting policy documents: {e}")
    finally:
        db.close()

    return total_ingested

if __name__ == "__main__":
    asyncio.run(ingest_policy_documents())
