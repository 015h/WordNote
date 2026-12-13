package com.wordnote.backend.chapter;

import com.wordnote.backend.book.BookRepository;
import com.wordnote.backend.word.WordRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class ChapterService {
    private final ChapterRepository chapterRepository;
    private final BookRepository bookRepository;
    private final WordRepository wordRepository;

    public ChapterService(ChapterRepository chapterRepository, BookRepository bookRepository,
                          WordRepository wordRepository) {
        this.chapterRepository = chapterRepository;
        this.bookRepository = bookRepository;
        this.wordRepository = wordRepository;
    }

    public List<Chapter> findByBook(Long bookId) {
        if (!bookRepository.existsById(bookId)) throw new IllegalArgumentException("단어장을 찾을 수 없습니다.");
        return chapterRepository.findByBook_IdOrderByOrderAscIdAsc(bookId);
    }

    public Chapter create(Long bookId, String title) {
        var book = bookRepository.findById(bookId)
                .orElseThrow(() -> new IllegalArgumentException("단어장을 찾을 수 없습니다."));
        validateTitle(title);
        int nextOrder = chapterRepository.findByBook_IdOrderByOrderAscIdAsc(bookId).size() + 1;
        return chapterRepository.save(new Chapter(book, title.trim(), nextOrder));
    }

    @Transactional
    public Chapter rename(Long id, String title) {
        validateTitle(title);
        Chapter chapter = chapterRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("챕터를 찾을 수 없습니다."));
        chapter.rename(title.trim());
        return chapter;
    }

    @Transactional
    public void delete(Long id) {
        Chapter chapter = chapterRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("챕터를 찾을 수 없습니다."));
        if (wordRepository.existsByChapter_Id(id)) {
            throw new IllegalStateException("단어가 있는 챕터는 삭제할 수 없습니다. 단어를 먼저 이동하거나 삭제해 주세요.");
        }
        chapterRepository.delete(chapter);
    }

    private void validateTitle(String title) {
        if (title == null || title.isBlank()) throw new IllegalArgumentException("챕터 이름을 입력해 주세요.");
    }
}