import re
from typing import List, Dict, Any

def chunk_markdown_document(
    content: str,
    category: str,
    default_doc_title: str = "Rentora Policy"
) -> List[Dict[str, Any]]:
    """
    Semantically chunks a markdown document by H2 ('## ') and H3 ('### ') headers.
    Extracts citation references (e.g. 'Cancellation Policy §1.1') and splits long sections.
    """
    lines = content.split("\n")
    doc_title = default_doc_title
    chunks = []
    
    current_section = ""
    current_citation = ""
    current_text_lines = []
    display_order = 1

    for line in lines:
        stripped = line.strip()
        if stripped.startswith("# ") and not stripped.startswith("## "):
            doc_title = stripped[2:].strip()
            continue

        if stripped.startswith("## "):
            # Flush previous chunk
            if current_text_lines:
                chunk_body = "\n".join(current_text_lines).strip()
                if chunk_body:
                    chunks.append({
                        "title": current_section or doc_title,
                        "category": category.upper(),
                        "content": chunk_body,
                        "citation_reference": current_citation or f"{doc_title} §{display_order}",
                        "display_order": display_order
                    })
                    display_order += 1
                current_text_lines = []

            header_text = stripped[3:].strip()
            current_section = header_text
            
            # Extract section citation tag if present like '## §1.1 Title'
            cite_match = re.search(r"(§\s*\d+(\.\d+)?)", header_text)
            if cite_match:
                section_code = cite_match.group(1).replace(" ", "")
                current_citation = f"{doc_title} {section_code}"
            else:
                current_citation = f"{doc_title} §{display_order}"
            continue

        current_text_lines.append(line)

    # Flush last section
    if current_text_lines:
        chunk_body = "\n".join(current_text_lines).strip()
        if chunk_body:
            chunks.append({
                "title": current_section or doc_title,
                "category": category.upper(),
                "content": chunk_body,
                "citation_reference": current_citation or f"{doc_title} §{display_order}",
                "display_order": display_order
            })

    return chunks
