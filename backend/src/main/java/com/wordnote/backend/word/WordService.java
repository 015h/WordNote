package com.wordnote.backend.word;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class WordService {

    private final WordRepository wordRepository;

    public WordService(WordRepository wordRepository) {
        this.wordRepository = wordRepository;
    }

    // 전체 단어 조회
    public List<Word> findAll() {
        return wordRepository.findAll();
    }

    // 특정 단어 조회
    public Word findById(Long id) {
        return wordRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException(
                        "해당 단어를 찾을 수 없습니다. id: " + id
                ));
    }

    // 단어 등록
    public Word save(String english, String korean, String example) {
        Word word = new Word(english, korean, example);
        return wordRepository.save(word);
    }

    // 단어 삭제
    public void delete(Long id) {
        Word word = findById(id);
        wordRepository.delete(word);
    }

    // 단어 수정
    public Word update(Long id, String english, String korean, String example) {
        Word word = findById(id);
        word.update(english, korean, example);
        return wordRepository.save(word);
    }

    // 영어 단어 검색
    public List<Word> searchByEnglish(String keyword) {
        return wordRepository.findByEnglishContaining(keyword);
    }

    // 한글 뜻 검색
    public List<Word> searchByKorean(String keyword) {
        return wordRepository.findByKoreanContaining(keyword);
    }

    // 단어 일괄 등록
    public List<Word> saveAll(List<Word> words) {
        return wordRepository.saveAll(words);
    }


}
