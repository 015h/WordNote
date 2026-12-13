PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS books (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at TEXT,
    title TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS chapters (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at TEXT,
    chapter_order INTEGER,
    title TEXT NOT NULL,
    book_id INTEGER NOT NULL,
    FOREIGN KEY (book_id) REFERENCES books(id)
);

CREATE TABLE IF NOT EXISTS words (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at TEXT,
    english TEXT NOT NULL,
    example TEXT,
    korean TEXT NOT NULL,
    chapter_id INTEGER,
    FOREIGN KEY (chapter_id) REFERENCES chapters(id)
);

CREATE INDEX IF NOT EXISTS idx_chapters_book_id
ON chapters(book_id);

CREATE INDEX IF NOT EXISTS idx_words_chapter_id
ON words(chapter_id);
