import sqlite3
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DB_PATH = BASE_DIR / "vtu_pyq.db"


def get_studio_db_connection():
    conn = sqlite3.connect(str(DB_PATH), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


def _ensure_column(conn, table_name: str, column_name: str, column_def: str):
    cols = [r["name"] for r in conn.execute(f"PRAGMA table_info({table_name})").fetchall()]
    if column_name not in cols:
        conn.execute(f"ALTER TABLE {table_name} ADD COLUMN {column_name} {column_def}")


def init_studio_db():
    conn = get_studio_db_connection()
    try:
        cur = conn.cursor()
        cur.execute("""
            CREATE TABLE IF NOT EXISTS study_notebooks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id TEXT NOT NULL,
                title TEXT NOT NULL,
                department TEXT DEFAULT '',
                scheme TEXT DEFAULT '2022',
                semester TEXT DEFAULT '',
                subject TEXT DEFAULT '',
                description TEXT DEFAULT '',
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                updated_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        """)
        _ensure_column(conn, "study_notebooks", "description", "TEXT DEFAULT ''")
        _ensure_column(conn, "study_notebooks", "updated_at", "TEXT DEFAULT CURRENT_TIMESTAMP")

        cur.execute("""
            CREATE TABLE IF NOT EXISTS notebook_sources (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                notebook_id INTEGER NOT NULL,
                user_id TEXT NOT NULL,
                file_name TEXT NOT NULL,
                file_type TEXT DEFAULT 'pdf',
                file_size INTEGER DEFAULT 0,
                page_count INTEGER DEFAULT 1,
                extracted_text TEXT DEFAULT '',
                status TEXT DEFAULT 'ready',
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (notebook_id) REFERENCES study_notebooks(id) ON DELETE CASCADE
            )
        """)
        _ensure_column(conn, "notebook_sources", "file_size", "INTEGER DEFAULT 0")
        _ensure_column(conn, "notebook_sources", "extracted_text", "TEXT DEFAULT ''")
        _ensure_column(conn, "notebook_sources", "status", "TEXT DEFAULT 'ready'")

        cur.execute("""
            CREATE TABLE IF NOT EXISTS chat_conversations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                notebook_id INTEGER NOT NULL,
                user_id TEXT NOT NULL,
                title TEXT DEFAULT 'New Chat',
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (notebook_id) REFERENCES study_notebooks(id) ON DELETE CASCADE
            )
        """)
        _ensure_column(conn, "chat_conversations", "updated_at", "TEXT DEFAULT CURRENT_TIMESTAMP")

        cur.execute("""
            CREATE TABLE IF NOT EXISTS chat_messages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                conversation_id INTEGER NOT NULL,
                notebook_id INTEGER,
                user_id TEXT NOT NULL,
                role TEXT NOT NULL,
                content TEXT NOT NULL,
                citations_json TEXT DEFAULT '[]',
                is_saved INTEGER DEFAULT 0,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (conversation_id) REFERENCES chat_conversations(id) ON DELETE CASCADE
            )
        """)
        _ensure_column(conn, "chat_messages", "notebook_id", "INTEGER")
        _ensure_column(conn, "chat_messages", "is_saved", "INTEGER DEFAULT 0")

        cur.execute("""
            CREATE TABLE IF NOT EXISTS study_materials (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                notebook_id INTEGER NOT NULL,
                user_id TEXT NOT NULL,
                material_type TEXT NOT NULL,
                title TEXT NOT NULL,
                content_json TEXT NOT NULL,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (notebook_id) REFERENCES study_notebooks(id) ON DELETE CASCADE
            )
        """)

        cur.execute("""
            CREATE TABLE IF NOT EXISTS document_chunks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                source_id INTEGER NOT NULL,
                notebook_id INTEGER NOT NULL,
                user_id TEXT NOT NULL,
                page_number INTEGER DEFAULT 1,
                chunk_index INTEGER DEFAULT 0,
                content TEXT NOT NULL,
                embedding_json TEXT DEFAULT '',
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (source_id) REFERENCES notebook_sources(id) ON DELETE CASCADE,
                FOREIGN KEY (notebook_id) REFERENCES study_notebooks(id) ON DELETE CASCADE
            )
        """)

        conn.commit()
    finally:
        conn.close()