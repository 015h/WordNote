import { unzipSync, strFromU8 } from 'fflate';
import { XMLParser } from 'fast-xml-parser';

interface Env {
	DB: D1Database;
	ADMIN_USERNAME: string;
	ADMIN_PASSWORD: string;
}

interface WordRow {
	id: number;
	english: string;
	korean: string;
	example: string | null;
	chapter_id: number | null;
	created_at: string | null;
}


interface BookRow {
	id: number;
	title: string;
	created_at: string | null;
}

interface ChapterRow {
	id: number;
	book_id: number;
	title: string;
	chapter_order: number | null;
	created_at: string | null;
}


function json(data: unknown, status = 200, origin = ""): Response {
	return new Response(JSON.stringify(data), {
		status,
		headers: {
			"Content-Type": "application/json; charset=utf-8",
			...(origin ? { "Access-Control-Allow-Origin": origin } : {}),
			"Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
			"Access-Control-Allow-Headers": "Content-Type, Authorization",
			"Vary": "Origin",
		},
	});
}

function wordResponse(row: WordRow) {
	return {
		id: row.id,
		english: row.english,
		korean: row.korean,
		example: row.example ?? "",
		chapterId: row.chapter_id,
		createdAt: row.created_at,
	};
}

function isAdmin(request: Request, env: Env): boolean {
	const header = request.headers.get("Authorization");

	if (!header?.startsWith("Basic ")) return false;

	try {
		const encoded = header.slice(6);
		const decoded = new TextDecoder().decode(
			Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0))
		);

		const separator = decoded.indexOf(":");
		if (separator < 0) return false;

		const username = decoded.slice(0, separator);
		const password = decoded.slice(separator + 1);

		return (
			username === env.ADMIN_USERNAME &&
			password === env.ADMIN_PASSWORD
		);
	} catch {
		return false;
	}
}

async function getWord(db: D1Database, id: number) {
	return db.prepare(`
    SELECT id, english, korean, example, chapter_id, created_at
    FROM words WHERE id = ?
  `).bind(id).first<WordRow>();
}

async function chapterExists(db: D1Database, id: number) {
	const chapter = await db.prepare(
		"SELECT id FROM chapters WHERE id = ?"
	).bind(id).first();

	return chapter !== null;
}

const xmlParser = new XMLParser({
	ignoreAttributes: false,
	attributeNamePrefix: "@_",
	textNodeName: "#text",
	parseTagValue: false,
	trimValues: false,
});

function toArray<T>(value: T | T[] | undefined): T[] {
	if (value === undefined) return [];
	return Array.isArray(value) ? value : [value];
}

function getXmlText(value: any): string {
	if (typeof value === "string") return value;
	if (value === undefined || value === null) return "";

	if (Array.isArray(value)) {
		return value.map(getXmlText).join("");
	}

	if (typeof value === "object") {
		if (value["#text"] !== undefined) {
			return String(value["#text"]);
		}

		return Object.values(value)
			.map(getXmlText)
			.join("");
	}

	return String(value);
}

interface ExcelCell {
	value: string;
	type?: string;
}

function getColumnName(cellReference: string): string {
	return cellReference.replace(/[0-9]/g, "");
}

function getColumnIndex(columnName: string): number {
	let index = 0;

	for (const char of columnName) {
		index = index * 26 + char.charCodeAt(0) - 64;
	}

	return index - 1;
}

function parseSharedStrings(xml: string): string[] {
	const parsed = xmlParser.parse(xml);
	const strings = toArray(parsed?.sst?.si);

	return strings.map((item: any) => getXmlText(item?.t ?? item?.r));
}

function parseWorksheet(
	xml: string,
	sharedStrings: string[]
): ExcelCell[][] {
	const parsed = xmlParser.parse(xml);
	const rows = toArray(parsed?.worksheet?.sheetData?.row);

	return rows.map((row: any) => {
		const cells = toArray(row?.c);
		const result: ExcelCell[] = [];

		for (const cell of cells) {
			const column = getColumnIndex(
				getColumnName(String(cell["@_r"] ?? ""))
			);

			if (column < 0 || column > 2) continue;

			let value = getXmlText(cell?.v);

			if (cell["@_t"] === "s") {
				value = sharedStrings[Number(value)] ?? "";
			} else if (cell["@_t"] === "inlineStr") {
				value = getXmlText(cell?.is?.t ?? cell?.is?.r);
			}

			result[column] = { value };
		}

		return result;
	});
}

function parseExcelFile(fileData: Uint8Array): {
	english: string;
	korean: string;
	example: string;
}[] {
	const files = unzipSync(fileData, {
		filter(file) {
			if (file.originalSize > 10 * 1024 * 1024) {
				throw new Error("압축 해제 파일 크기가 너무 큽니다.");
			}

			return true;
		},
	});

	const workbookFile = files["xl/workbook.xml"];
	const relsFile = files["xl/_rels/workbook.xml.rels"];

	if (!workbookFile || !relsFile) {
		throw new Error("올바른 Excel 파일이 아닙니다.");
	}

	const workbookXml = strFromU8(workbookFile);
	const relsXml = strFromU8(relsFile);

	if (/<!DOCTYPE|<!ENTITY/i.test(workbookXml + relsXml)) {
		throw new Error("허용되지 않는 XML 형식입니다.");
	}

	const workbook = xmlParser.parse(workbookXml);
	const relationships = xmlParser.parse(relsXml);

	const firstSheet = toArray(workbook?.workbook?.sheets?.sheet)[0];

	if (!firstSheet) {
		throw new Error("엑셀 시트를 찾을 수 없습니다.");
	}

	const relationshipId = firstSheet["@_r:id"];

	const relationship = toArray(
		relationships?.Relationships?.Relationship
	).find((item: any) => item["@_Id"] === relationshipId);

	if (!relationship?.["@_Target"]) {
		throw new Error("첫 번째 시트의 경로를 찾을 수 없습니다.");
	}

	const target = String(relationship["@_Target"]);
	const sheetPath = target.startsWith("/")
		? target.slice(1)
		: target.startsWith("xl/")
			? target
			: `xl/${target}`;

	const sheetFile = files[sheetPath];

	if (!sheetFile) {
		throw new Error("첫 번째 시트 파일을 찾을 수 없습니다.");
	}

	const sharedStringsFile = files["xl/sharedStrings.xml"];
	const sharedStrings = sharedStringsFile
		? parseSharedStrings(strFromU8(sharedStringsFile))
		: [];

	const sheetXml = strFromU8(sheetFile);

	if (/<!DOCTYPE|<!ENTITY/i.test(sheetXml)) {
		throw new Error("허용되지 않는 XML 형식입니다.");
	}

	const rows = parseWorksheet(sheetXml, sharedStrings);

	// 첫 번째 행은 제목이므로 제외
	return rows.slice(1)
		.map((row) => ({
			english: row[0]?.value?.trim() ?? "",
			korean: row[1]?.value?.trim() ?? "",
			example: row[2]?.value?.trim() ?? "",
		}))
		.filter((word) => word.english || word.korean);
}

export default {
	async fetch(request: Request, env: Env): Promise<Response> {
		const url = new URL(request.url);
		const path = url.pathname;

		const requestOrigin = request.headers.get("Origin");

		const allowedOrigins = [
			"http://localhost:5173",
			"https://d77afeb1.wordnote.pages.dev",
			"https://wordnote.pages.dev",
		];

		if (requestOrigin && !allowedOrigins.includes(requestOrigin)) {
			return new Response("Forbidden Origin", { status: 403 });
		}

		const origin = requestOrigin ?? "";

		if (request.method === "OPTIONS") {
			return new Response(null, {
				status: 204,
				headers: {
					...(origin ? { "Access-Control-Allow-Origin": origin } : {}),
					"Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
					"Access-Control-Allow-Headers": "Content-Type, Authorization",
					"Vary": "Origin",
				},
			});
		}

		try {
			// 관리자 인증
			if (request.method !== "GET" && !isAdmin(request, env)) {
				return new Response("Unauthorized", {
					status: 401,
					headers: {
						"WWW-Authenticate": 'Basic realm="WordNote"',
						"Access-Control-Allow-Origin": origin,
					},
				});
			}

			// 관리자 인증 확인
			if (request.method === "POST" && path === "/api/auth/check") {
				return new Response("관리자 인증 성공", {
					status: 200,
					headers: {
						"Content-Type": "text/plain; charset=utf-8",
						"Access-Control-Allow-Origin": origin,
					},
				});
			}

			// 엑셀 파일 미리보기
			if (request.method === "POST" && path === "/api/files/excel/preview") {
				const formData = await request.formData();
				const file = formData.get("file");

				if (!(file instanceof File)) {
					return json({ message: "엑셀 파일을 선택해 주세요." }, 400, origin);
				}

				if (!file.name.toLowerCase().endsWith(".xlsx")) {
					return json(
						{ message: ".xlsx 형식의 엑셀 파일만 지원합니다." },
						400,
						origin
					);
				}

				// 업로드 파일 크기 제한: 2MB
				if (file.size > 2 * 1024 * 1024) {
					return json(
						{ message: "엑셀 파일은 2MB 이하만 업로드할 수 있습니다." },
						400,
						origin
					);
				}

				try {
					const fileData = new Uint8Array(await file.arrayBuffer());
					const words = parseExcelFile(fileData);

					return json(words, 200, origin);
				} catch (error) {
					console.error("Excel preview error:", error);

					return json(
						{ message: "엑셀 파일을 읽지 못했습니다. 파일 형식을 확인해 주세요." },
						400,
						origin
					);
				}
			}

			// 단어장 목록 조회
			if (request.method === "GET" && path === "/api/books") {
				const result = await env.DB.prepare(`
          SELECT id, title, created_at AS createdAt
          FROM books ORDER BY id
        `).all();

				return json(result.results, 200, origin);
			}

			// 단어장 생성
			if (path === "/api/books" && request.method === "POST") {
				const body = await request.json() as { title?: string };

				if (typeof body.title !== "string" || !body.title.trim()) {
					return json({ message: "단어장 제목을 입력해 주세요." }, 400, origin);
				}

				const title = body.title.trim();

				if (title.length > 100) {
					return json({ message: "단어장 제목은 100자 이내로 입력해 주세요." }, 400, origin);
				}

				const book = await env.DB.prepare(`
		INSERT INTO books (title, created_at)
		VALUES (?, datetime('now'))
		RETURNING id, title, created_at
	`).bind(title).first<BookRow>();

				return json(
					book
						? {
							id: book.id,
							title: book.title,
							createdAt: book.created_at
						}
						: null,
					201,
					origin
				);
			}

			// 단어장 이름 수정
			const bookMatch = path.match(/^\/api\/books\/(\d+)$/);

			if (bookMatch && request.method === "PUT") {
				const bookId = Number(bookMatch[1]);
				const body = await request.json() as { title?: string };

				if (typeof body.title !== "string" || !body.title.trim()) {
					return json({ message: "단어장 제목을 입력해 주세요." }, 400, origin);
				}

				const title = body.title.trim();

				if (title.length > 100) {
					return json({ message: "단어장 제목은 100자 이내로 입력해 주세요." }, 400, origin);
				}

				const existingBook = await env.DB.prepare(
					"SELECT id FROM books WHERE id = ?"
				).bind(bookId).first();

				if (!existingBook) {
					return json({ message: "단어장을 찾을 수 없습니다." }, 404, origin);
				}

				const book = await env.DB.prepare(`
		UPDATE books
		SET title = ?
		WHERE id = ?
		RETURNING id, title, created_at
	`).bind(title, bookId).first<BookRow>();

				return json(
					book
						? {
							id: book.id,
							title: book.title,
							createdAt: book.created_at
						}
						: null,
					200,
					origin
				);
			}

			// 단어장 삭제
			if (bookMatch && request.method === "DELETE") {
				const bookId = Number(bookMatch[1]);

				const existingBook = await env.DB.prepare(
					"SELECT id FROM books WHERE id = ?"
				).bind(bookId).first();

				if (!existingBook) {
					return json({ message: "단어장을 찾을 수 없습니다." }, 404, origin);
				}

				const chapter = await env.DB.prepare(
					"SELECT id FROM chapters WHERE book_id = ? LIMIT 1"
				).bind(bookId).first();

				if (chapter) {
					return json(
						{ message: "챕터가 있는 단어장은 먼저 챕터를 삭제해야 합니다." },
						409,
						origin
					);
				}

				await env.DB.prepare(
					"DELETE FROM books WHERE id = ?"
				).bind(bookId).run();

				return new Response(null, {
					status: 204,
					headers: {
						"Access-Control-Allow-Origin": origin
					}
				});
			}

			// 챕터 목록 조회
			const chaptersMatch = path.match(
				/^\/api\/books\/(\d+)\/chapters$/
			);

			if (request.method === "GET" && chaptersMatch) {
				const bookId = Number(chaptersMatch[1]);

				const book = await env.DB.prepare(
					"SELECT id FROM books WHERE id = ?"
				).bind(bookId).first();

				if (!book) {
					return json({ message: "단어장을 찾을 수 없습니다." }, 404, origin);
				}

				const result = await env.DB.prepare(`
		SELECT
			id,
			book_id AS bookId,
			title,
			chapter_order AS "order",
			created_at AS createdAt
		FROM chapters
		WHERE book_id = ?
		ORDER BY chapter_order, id
	`).bind(bookId).all();

				return json(result.results, 200, origin);
			}

			// 챕터 생성
			if (request.method === "POST" && chaptersMatch) {
				const bookId = Number(chaptersMatch[1]);
				const body = await request.json() as { title?: string };

				const book = await env.DB.prepare(
					"SELECT id FROM books WHERE id = ?"
				).bind(bookId).first();

				if (!book) {
					return json({ message: "단어장을 찾을 수 없습니다." }, 404, origin);
				}

				if (typeof body.title !== "string" || !body.title.trim()) {
					return json({ message: "챕터 제목을 입력해 주세요." }, 400, origin);
				}

				const title = body.title.trim();

				if (title.length > 100) {
					return json({ message: "챕터 제목은 100자 이내로 입력해 주세요." }, 400, origin);
				}

				const orderResult = await env.DB.prepare(
					"SELECT COUNT(*) AS count FROM chapters WHERE book_id = ?"
				).bind(bookId).first<{ count: number }>();

				const chapterOrder = (orderResult?.count ?? 0) + 1;

				const chapter = await env.DB.prepare(`
		INSERT INTO chapters
			(book_id, title, chapter_order, created_at)
		VALUES (?, ?, ?, datetime('now'))
		RETURNING id, book_id, title, chapter_order, created_at
	`).bind(bookId, title, chapterOrder).first<ChapterRow>();

				return json(
					chapter
						? {
							id: chapter.id,
							bookId: chapter.book_id,
							title: chapter.title,
							order: chapter.chapter_order,
							createdAt: chapter.created_at
						}
						: null,
					201,
					origin
				);
			}

			// 챕터 이름 수정
			const chapterMatch = path.match(/^\/api\/chapters\/(\d+)$/);

			if (request.method === "PUT" && chapterMatch) {
				const chapterId = Number(chapterMatch[1]);
				const body = await request.json() as { title?: string };

				if (typeof body.title !== "string" || !body.title.trim()) {
					return json({ message: "챕터 제목을 입력해 주세요." }, 400, origin);
				}

				const title = body.title.trim();

				if (title.length > 100) {
					return json({ message: "챕터 제목은 100자 이내로 입력해 주세요." }, 400, origin);
				}

				const existingChapter = await env.DB.prepare(
					"SELECT id FROM chapters WHERE id = ?"
				).bind(chapterId).first();

				if (!existingChapter) {
					return json({ message: "챕터를 찾을 수 없습니다." }, 404, origin);
				}

				const chapter = await env.DB.prepare(`
		UPDATE chapters
		SET title = ?
		WHERE id = ?
		RETURNING id, book_id, title, chapter_order, created_at
	`).bind(title, chapterId).first<ChapterRow>();

				return json(
					chapter
						? {
							id: chapter.id,
							bookId: chapter.book_id,
							title: chapter.title,
							order: chapter.chapter_order,
							createdAt: chapter.created_at
						}
						: null,
					200,
					origin
				);
			}

			// 챕터 삭제
			if (request.method === "DELETE" && chapterMatch) {
				const chapterId = Number(chapterMatch[1]);

				const existingChapter = await env.DB.prepare(
					"SELECT id FROM chapters WHERE id = ?"
				).bind(chapterId).first();

				if (!existingChapter) {
					return json({ message: "챕터를 찾을 수 없습니다." }, 404, origin);
				}

				const word = await env.DB.prepare(
					"SELECT id FROM words WHERE chapter_id = ? LIMIT 1"
				).bind(chapterId).first();

				if (word) {
					return json(
						{
							message: "단어가 있는 챕터는 삭제할 수 없습니다. 단어를 먼저 이동하거나 삭제해 주세요."
						},
						409,
						origin
					);
				}

				await env.DB.prepare(
					"DELETE FROM chapters WHERE id = ?"
				).bind(chapterId).run();

				return new Response(null, {
					status: 204,
					headers: {
						"Access-Control-Allow-Origin": origin
					}
				});
			}

			// 영어 검색
			if (
				request.method === "GET" &&
				path === "/api/words/search/english"
			) {
				const keyword = url.searchParams.get("keyword");

				if (keyword === null) {
					return json({ message: "keyword가 필요합니다." }, 400, origin);
				}

				const result = await env.DB.prepare(`
          SELECT id, english, korean, example, chapter_id, created_at
          FROM words
          WHERE english LIKE ?
          ORDER BY id
        `).bind(`%${keyword}%`).all<WordRow>();

				return json(result.results.map(wordResponse), 200, origin);
			}

			// 한국어 검색
			if (
				request.method === "GET" &&
				path === "/api/words/search/korean"
			) {
				const keyword = url.searchParams.get("keyword");

				if (keyword === null) {
					return json({ message: "keyword가 필요합니다." }, 400, origin);
				}

				const result = await env.DB.prepare(`
          SELECT id, english, korean, example, chapter_id, created_at
          FROM words
          WHERE korean LIKE ?
          ORDER BY id
        `).bind(`%${keyword}%`).all<WordRow>();

				return json(result.results.map(wordResponse), 200, origin);
			}

			// 전체 단어 및 챕터별 단어 조회
			if (request.method === "GET" && path === "/api/words") {
				const chapterId = url.searchParams.get("chapterId");

				let result;

				if (chapterId !== null) {
					const id = Number(chapterId);

					if (!Number.isInteger(id) || id <= 0) {
						return json({ message: "잘못된 chapterId입니다." }, 400, origin);
					}

					if (!(await chapterExists(env.DB, id))) {
						return json({ message: "챕터를 찾을 수 없습니다." }, 400, origin);
					}

					result = await env.DB.prepare(`
            SELECT id, english, korean, example, chapter_id, created_at
            FROM words
            WHERE chapter_id = ?
            ORDER BY id
          `).bind(id).all<WordRow>();
				} else {
					result = await env.DB.prepare(`
            SELECT id, english, korean, example, chapter_id, created_at
            FROM words
            ORDER BY id
          `).all<WordRow>();
				}

				return json(result.results.map(wordResponse), 200, origin);
			}


			// 단어 추가
			// 단어 추가
			if (request.method === "POST" && path === "/api/words") {
				const body = await request.json() as {
					english?: string;
					korean?: string;
					example?: string | null;
					chapterId?: number | null;
				};

				if (
					typeof body.english !== "string" ||
					typeof body.korean !== "string"
				) {
					return json({ message: "영어와 한국어는 필수입니다." }, 400, origin);
				}

				const english = body.english.trim();
				const korean = body.korean.trim();
				const example = body.example?.trim() || null;

				if (!english || !korean) {
					return json({ message: "영어와 한국어는 비어 있을 수 없습니다." }, 400, origin);
				}

				if (english.length > 100 || korean.length > 200) {
					return json({ message: "영어는 100자, 한국어는 200자까지 입력할 수 있습니다." }, 400, origin);
				}

				if (
					body.example !== undefined &&
					body.example !== null &&
					(typeof body.example !== "string" || body.example.length > 500)
				) {
					return json({ message: "예문은 500자까지 입력할 수 있습니다." }, 400, origin);
				}

				const chapterId = body.chapterId ?? null;

				if (
					chapterId !== null &&
					(!Number.isInteger(chapterId) || chapterId <= 0)
				) {
					return json({ message: "잘못된 chapterId입니다." }, 400, origin);
				}

				if (
					chapterId !== null &&
					!(await chapterExists(env.DB, chapterId))
				) {
					return json({ message: "챕터를 찾을 수 없습니다." }, 400, origin);
				}

				const word = await env.DB.prepare(`
		INSERT INTO words
			(english, korean, example, chapter_id, created_at)
		VALUES (?, ?, ?, ?, datetime('now'))
		RETURNING id, english, korean, example, chapter_id, created_at
	`).bind(
					english,
					korean,
					example,
					chapterId
				).first<WordRow>();

				return json(word ? wordResponse(word) : null, 201, origin);
			}


			// 단어 일괄 등록
			if (request.method === "POST" && path === "/api/words/bulk") {
				const requests = await request.json() as Array<{
					english: string;
					korean: string;
					example?: string | null;
				}>;

				if (!Array.isArray(requests)) {
					return json({ message: "배열 데이터가 필요합니다." }, 400, origin);
				}

				if (requests.length === 0) {
					return json({ message: "등록할 단어가 없습니다." }, 400, origin);
				}

				if (requests.length > 100) {
					return json({ message: "한 번에 최대 100개까지 등록할 수 있습니다." }, 400, origin);
				}

				const chapterParam = url.searchParams.get("chapterId");
				const chapterId = chapterParam === null ? null : Number(chapterParam);

				if (
					chapterId !== null &&
					(!Number.isInteger(chapterId) || chapterId <= 0)
				) {
					return json({ message: "잘못된 chapterId입니다." }, 400, origin);
				}

				if (
					chapterId !== null &&
					!(await chapterExists(env.DB, chapterId))
				) {
					return json({ message: "챕터를 찾을 수 없습니다." }, 400, origin);
				}

				for (const item of requests) {
					if (
						!item ||
						typeof item.english !== "string" ||
						typeof item.korean !== "string"
					) {
						return json({ message: "영어와 한국어는 필수입니다." }, 400, origin);
					}

					if (!item.english.trim() || !item.korean.trim()) {
						return json({ message: "영어와 한국어는 비어 있을 수 없습니다." }, 400, origin);
					}

					if (item.english.length > 100 || item.korean.length > 200) {
						return json({ message: "영어는 100자, 한국어는 200자까지 입력할 수 있습니다." }, 400, origin);
					}

					if (
						item.example !== undefined &&
						item.example !== null &&
						(typeof item.example !== "string" || item.example.length > 500)
					) {
						return json({ message: "예문은 500자까지 입력할 수 있습니다." }, 400, origin);
					}
				}

				const statements = requests.map((item) =>
					env.DB.prepare(`
			INSERT INTO words
				(english, korean, example, chapter_id, created_at)
			VALUES (?, ?, ?, ?, datetime('now'))
			RETURNING id, english, korean, example, chapter_id, created_at
		`).bind(
						item.english.trim(),
						item.korean.trim(),
						item.example?.trim() || null,
						chapterId
					)
				);

				const results = await env.DB.batch(statements);

				const inserted = results.flatMap(
					(result) => (result.results ?? []) as WordRow[]
				);

				return json(inserted.map(wordResponse), 201, origin);
			}

			// 단어 상세 조회
			const wordMatch = path.match(/^\/api\/words\/(\d+)$/);

			if (wordMatch) {
				const id = Number(wordMatch[1]);

				if (request.method === "GET") {
					const word = await getWord(env.DB, id);

					if (!word) {
						return json({ message: "해당 단어를 찾을 수 없습니다." }, 404, origin);
					}

					return json(wordResponse(word), 200, origin);
				}


				// 단어 수정
				// 단어 수정
				if (request.method === "PUT") {
					const body = await request.json() as {
						english?: string;
						korean?: string;
						example?: string | null;
					};

					const existing = await getWord(env.DB, id);

					if (!existing) {
						return json({ message: "해당 단어를 찾을 수 없습니다." }, 404, origin);
					}

					if (
						typeof body.english !== "string" ||
						typeof body.korean !== "string"
					) {
						return json({ message: "영어와 한국어는 필수입니다." }, 400, origin);
					}

					const english = body.english.trim();
					const korean = body.korean.trim();
					const example = body.example?.trim() || null;

					if (!english || !korean) {
						return json({ message: "영어와 한국어는 비어 있을 수 없습니다." }, 400, origin);
					}

					if (english.length > 100 || korean.length > 200) {
						return json({ message: "영어는 100자, 한국어는 200자까지 입력할 수 있습니다." }, 400, origin);
					}

					if (
						body.example !== undefined &&
						body.example !== null &&
						(typeof body.example !== "string" || body.example.length > 500)
					) {
						return json({ message: "예문은 500자까지 입력할 수 있습니다." }, 400, origin);
					}

					const word = await env.DB.prepare(`
		UPDATE words
		SET english = ?, korean = ?, example = ?
		WHERE id = ?
		RETURNING id, english, korean, example, chapter_id, created_at
	`).bind(
						english,
						korean,
						example,
						id
					).first<WordRow>();

					return json(word ? wordResponse(word) : null, 200, origin);
				}

				// 단어 삭제
				if (request.method === "DELETE") {
					const existing = await getWord(env.DB, id);

					if (!existing) {
						return json({ message: "해당 단어를 찾을 수 없습니다." }, 404, origin);
					}

					await env.DB.prepare(
						"DELETE FROM words WHERE id = ?"
					).bind(id).run();

					return new Response(null, {
						status: 204,
						headers: { "Access-Control-Allow-Origin": origin },
					});
				}
			}

			return json({ message: "Not Found" }, 404, origin);

		} catch (error) {
			console.error(error);

			return json(
				{ message: "서버 내부 오류가 발생했습니다." },
				500,
				origin
			);
		}
	},
} satisfies ExportedHandler<Env>;
