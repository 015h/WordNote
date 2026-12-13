package com.wordnote.backend.word;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface WordRepository extends JpaRepository<Word, Long> {
    List<Word> findByEnglishContaining(String keyword);
    List<Word> findByKoreanContaining(String keyword);
    List<Word> findByChapter_IdOrderByIdAsc(Long chapterId);
    boolean existsByChapter_Id(Long chapterId);
    List<Word> findByChapterIsNull();
}