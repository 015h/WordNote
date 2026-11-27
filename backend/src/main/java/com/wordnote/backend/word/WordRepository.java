package com.wordnote.backend.word;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface WordRepository extends JpaRepository<Word, Long> {

    // 영어 단어 검색
    List<Word> findByEnglishContaining(String keyword);

    // 한글 뜻 검색
    List<Word> findByKoreanContaining(String keyword);
}
