package com.wordnote.backend.word;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/words")
public class WordController {
    private final WordService wordService;

    public WordController(WordService wordService) { this.wordService = wordService; }

    @GetMapping
    public List<Word> findAll(@RequestParam(required = false) Long chapterId) {
        return chapterId == null ? wordService.findAll() : wordService.findByChapter(chapterId);
    }

    @GetMapping("/{id}")
    public Word findById(@PathVariable Long id) { return wordService.findById(id); }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Word save(@RequestBody WordRequest request) {
        return wordService.save(request.english(), request.korean(), request.example(), request.chapterId());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) { wordService.delete(id); }

    @PutMapping("/{id}")
    public Word update(@PathVariable Long id, @RequestBody WordRequest request) {
        return wordService.update(id, request.english(), request.korean(), request.example());
    }

    @GetMapping("/search/english")
    public List<Word> searchByEnglish(@RequestParam String keyword) {
        return wordService.searchByEnglish(keyword);
    }

    @GetMapping("/search/korean")
    public List<Word> searchByKorean(@RequestParam String keyword) {
        return wordService.searchByKorean(keyword);
    }

    @PostMapping("/bulk")
    @ResponseStatus(HttpStatus.CREATED)
    public List<Word> saveAll(@RequestBody List<WordRequest> requests,
                              @RequestParam(required = false) Long chapterId) {
        List<Word> words = requests.stream()
                .map(request -> new Word(request.english(), request.korean(), request.example()))
                .toList();
        if (chapterId == null) return wordService.saveAll(words);
        List<WordService.WordRequestData> data = requests.stream()
                .map(r -> new WordService.WordRequestData(r.english(), r.korean(), r.example()))
                .toList();
        return wordService.saveAll(data, chapterId);
    }

    public record WordRequest(String english, String korean, String example, Long chapterId) {}
}