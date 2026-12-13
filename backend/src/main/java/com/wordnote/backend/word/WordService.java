package com.wordnote.backend.word;

import com.wordnote.backend.chapter.Chapter;
import com.wordnote.backend.chapter.ChapterRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class WordService {
    private final WordRepository wordRepository;
    private final ChapterRepository chapterRepository;

    public WordService(WordRepository wordRepository, ChapterRepository chapterRepository) {
        this.wordRepository = wordRepository;
        this.chapterRepository = chapterRepository;
    }

    public List<Word> findAll() { return wordRepository.findAll(); }

    public List<Word> findByChapter(Long chapterId) {
        if (!chapterRepository.existsById(chapterId)) {
            throw new IllegalArgumentException("챕터를 찾을 수 없습니다.");
        }
        return wordRepository.findByChapter_IdOrderByIdAsc(chapterId);
    }

    public Word findById(Long id) {
        return wordRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("해당 단어를 찾을 수 없습니다. id: " + id));
    }

    public Word save(String english, String korean, String example, Long chapterId) {
        Chapter chapter = getChapter(chapterId);
        return wordRepository.save(new Word(english, korean, example, chapter));
    }

    public void delete(Long id) { wordRepository.delete(findById(id)); }

    public Word update(Long id, String english, String korean, String example) {
        Word word = findById(id);
        word.update(english, korean, example);
        return wordRepository.save(word);
    }

    public List<Word> searchByEnglish(String keyword) {
        return wordRepository.findByEnglishContaining(keyword);
    }

    public List<Word> searchByKorean(String keyword) {
        return wordRepository.findByKoreanContaining(keyword);
    }

    public List<Word> saveAll(List<Word> words) { return wordRepository.saveAll(words); }

    public List<Word> saveAll(List<WordRequestData> requests, Long chapterId) {
        Chapter chapter = getChapter(chapterId);
        List<Word> words = requests.stream()
                .map(w -> new Word(w.english(), w.korean(), w.example(), chapter))
                .toList();
        return wordRepository.saveAll(words);
    }

    @Transactional
    public int assignUncategorizedWords(Chapter chapter) {
        List<Word> words = wordRepository.findByChapterIsNull();
        words.forEach(word -> word.setChapter(chapter));
        wordRepository.saveAll(words);
        return words.size();
    }

    private Chapter getChapter(Long chapterId) {
        if (chapterId == null) return null;
        return chapterRepository.findById(chapterId)
                .orElseThrow(() -> new IllegalArgumentException("챕터를 찾을 수 없습니다."));
    }

    public record WordRequestData(String english, String korean, String example) {}
}