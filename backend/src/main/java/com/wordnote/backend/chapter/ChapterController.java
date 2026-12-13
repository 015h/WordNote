package com.wordnote.backend.chapter;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
public class ChapterController {
    private final ChapterService chapterService;
    public ChapterController(ChapterService chapterService) { this.chapterService = chapterService; }

    @GetMapping("/api/books/{bookId}/chapters")
    public List<Chapter> findByBook(@PathVariable Long bookId) { return chapterService.findByBook(bookId); }

    @PostMapping("/api/books/{bookId}/chapters")
    @ResponseStatus(HttpStatus.CREATED)
    public Chapter create(@PathVariable Long bookId, @RequestBody ChapterRequest request) {
        return chapterService.create(bookId, request.title());
    }

    @PutMapping("/api/chapters/{id}")
    public Chapter rename(@PathVariable Long id, @RequestBody ChapterRequest request) {
        return chapterService.rename(id, request.title());
    }

    @DeleteMapping("/api/chapters/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) { chapterService.delete(id); }

    public record ChapterRequest(String title) {}
}