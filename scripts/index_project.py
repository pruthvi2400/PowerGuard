"""Rebuild local source search using the same SQLite runtime as serve_local."""
import re
import sqlite3
from pathlib import Path


def sources():
    for folder in ("src", "docs"):
        for path in Path(folder).rglob("*"):
            if path.suffix.lower() in {".ts", ".tsx", ".css", ".md", ".json", ".txt"}:
                yield path
    for name in ("package.json", "tsconfig.json", "vite.config.ts", "README.md"):
        if Path(name).is_file():
            yield Path(name)


if __name__ == "__main__":
    with sqlite3.connect("powerguard_knowledge.db") as db:
        db.execute("BEGIN")
        db.execute("DROP TABLE IF EXISTS knowledge_fts")
        db.execute("DROP TABLE IF EXISTS knowledge")
        db.execute("CREATE VIRTUAL TABLE knowledge_fts USING fts5(source_file, content)")
        for path in sources():
            if path.is_symlink() or path.stat().st_size > 500 * 1024:
                continue
            text = path.read_text(encoding="utf-8")
            chunks = re.split(r"\n{3,}", text) if len(text) > 2000 else [text]
            db.executemany(
                "INSERT INTO knowledge_fts VALUES (?, ?)",
                ((path.as_posix(), part.strip()) for part in chunks if len(part.strip()) > 10),
            )
