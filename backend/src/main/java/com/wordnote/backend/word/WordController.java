package com.wordnote.backend.word;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/words")
public class WordController {

    private final WordService wordService;

    public WordController(WordService wordService) {
        this.wordService = wordService;
    }

    // 전체 단어 조회
    @GetMapping
    public List<Word> findAll() {
        return wordService.findAll();
    }

    // 특정 단어 조회
    @GetMapping("/{id}")
    public Word findById(@PathVariable Long id) {
        return wordService.findById(id);
    }

    // 단어 등록
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Word save(@RequestBody WordRequest request) {
        return wordService.save(
                request.english(),
                request.korean(),
                request.example()
        );
    }

    // 단어 삭제
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        wordService.delete(id);
    }

    // 단어 등록 요청 데이터
    public record WordRequest(
            String english,
            String korean,
            String example
    ) {
    }

    // 단어 수정
    @PutMapping("/{id}")
    public Word update(
            @PathVariable Long id,
            @RequestBody WordRequest request
    ) {
        return wordService.update(
                id,
                request.english(),
                request.korean(),
                request.example()
        );
    }

    // 영어 단어 검색
    @GetMapping("/search/english")
    public List<Word> searchByEnglish(@RequestParam String keyword) {
        return wordService.searchByEnglish(keyword);
    }

    // 한글 뜻 검색
    @GetMapping("/search/korean")
    public List<Word> searchByKorean(@RequestParam String keyword) {
        return wordService.searchByKorean(keyword);
    }

    // 여러 개의 단어를 한 번의 요청으로 저장하는 API
    @PostMapping("/bulk")
    @ResponseStatus(HttpStatus.CREATED)
    public List<Word> saveAll(@RequestBody List<WordRequest> requests) {

        List<Word> words = requests.stream()
                .map(request -> new Word(
                        request.english(),
                        request.korean(),
                        request.example()
                ))
                .toList();

        return wordService.saveAll(words);
    }


}
