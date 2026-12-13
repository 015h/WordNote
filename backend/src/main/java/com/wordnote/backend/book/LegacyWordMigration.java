package com.wordnote.backend.book;

import com.wordnote.backend.chapter.Chapter;
import com.wordnote.backend.chapter.ChapterRepository;
import com.wordnote.backend.word.WordRepository;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class LegacyWordMigration implements ApplicationRunner {
    private final WordRepository wordRepository;
    private final BookRepository bookRepository;
    private final ChapterRepository chapterRepository;

    public LegacyWordMigration(WordRepository wordRepository, BookRepository bookRepository,
                               ChapterRepository chapterRepository) {
        this.wordRepository = wordRepository;
        this.bookRepository = bookRepository;
        this.chapterRepository = chapterRepository;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (wordRepository.findByChapterIsNull().isEmpty()) return;

        Book book = bookRepository.findAll().stream()
                .filter(b -> "기존 단어장".equals(b.getTitle()))
                .findFirst()
                .orElseGet(() -> bookRepository.save(new Book("기존 단어장")));

        Chapter chapter = chapterRepository.findByBook_IdOrderByOrderAscIdAsc(book.getId())
                .stream()
                .filter(c -> "미분류".equals(c.getTitle()))
                .findFirst()
                .orElseGet(() -> chapterRepository.save(new Chapter(book, "미분류", 1)));

        var words = wordRepository.findByChapterIsNull();
        words.forEach(word -> word.setChapter(chapter));
        wordRepository.saveAll(words);
    }
}