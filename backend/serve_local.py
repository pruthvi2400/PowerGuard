"""Run the built dashboard and API together against a local SQLite database."""
import argparse
import os
import re
import sqlite3
from contextlib import closing
from pathlib import Path

import uvicorn
from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

ROOT = Path(__file__).resolve().parents[1]
DATA = Path(os.environ.get("LOCALAPPDATA", Path.home() / ".local/share")) / "PowerGuard"


def search(q: str = ""):
    terms = re.findall(r"[A-Za-z0-9]+", q)
    index = ROOT / "powerguard_knowledge.db"
    if not terms or not index.is_file():
        return []
    query = " OR ".join(term + "*" for term in terms)
    with closing(sqlite3.connect(index.as_uri() + "?mode=ro", uri=True)) as db:
        db.row_factory = sqlite3.Row
        rows = db.execute(
            "SELECT source_file, content FROM knowledge_fts "
            "WHERE knowledge_fts MATCH ? ORDER BY rank LIMIT 10", (query,)
        )
        return [dict(row) for row in rows]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=3000)
    parser.add_argument("--build", type=Path, default=ROOT / "dist")
    parser.add_argument("--database", type=Path, default=DATA / "dev-de0c729.db")
    args = parser.parse_args()
    build = args.build.resolve()
    if not (build / "index.html").is_file():
        parser.error("Run npm run build from the project root first")

    # Configure SQLite before importing the API, which initializes its engine on import.
    database = args.database.resolve()
    database.parent.mkdir(parents=True, exist_ok=True)
    os.environ["DATABASE_URL"] = "sqlite+aiosqlite:///" + database.as_posix()
    os.environ["DATABASE_URL_SYNC"] = "sqlite:///" + database.as_posix()
    os.environ["DEBUG"] = "false"
    from app.main import app as api, lifespan

    app = FastAPI(lifespan=lifespan, docs_url=None, redoc_url=None, openapi_url=None)
    app.get("/api/knowledge/search")(search)

    @app.get("/")
    def home():
        return FileResponse(build / "index.html")

    for folder in ("assets", "documents"):
        if (build / folder).is_dir():
            app.mount("/" + folder, StaticFiles(directory=build / folder))
    app.mount("/", api)
    uvicorn.run(app, host="127.0.0.1", port=args.port)


if __name__ == "__main__":
    main()
