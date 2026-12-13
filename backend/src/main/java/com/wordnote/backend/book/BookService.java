package com.wordnote.backend.book;

import com.wordnote.backend.chapter.ChapterRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class BookService {
    private final BookRepository bookRepository;
    private final ChapterRepository chapterRepository;

    public BookService(BookRepository bookRepository, ChapterRepository chapterRepository) {
        this.bookRepository = bookRepository;
        this.chapterRepository = chapterRepository;
    }

    public List<Book> findAll() { return bookRepository.findAll(); }

    public Book create(String title) {
        validateTitle(title, "단어장");
        return bookRepository.save(new Book(title.trim()));
    }

    @Transactional
    public Book rename(Long id, String title) {
        validateTitle(title, "단어장");
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("단어장을 찾을 수 없습니다."));
        book.rename(title.trim());
        return book;
    }

    @Transactional
    public void delete(Long id) {
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("단어장을 찾을 수 없습니다."));
        if (!chapterRepository.findByBook_IdOrderByOrderAscIdAsc(id).isEmpty()) {
            throw new IllegalStateException("챕터가 있는 단어장은 먼저 챕터를 삭제해야 합니다.");
        }
        bookRepository.delete(book);
    }

    private void validateTitle(String title, String type) {
        if (title == null || title.isBlank()) throw new IllegalArgumentException(type + " 이름을 입력해 주세요.");
    }
}