package com.wordnote.backend.word;

import com.wordnote.backend.chapter.Chapter;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "words")
public class Word {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String english;

    @Column(nullable = false, length = 200)
    private String korean;

    @Column(length = 500)
    private String example;

    // Nullable so existing rows remain valid during migration.
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "chapter_id")
    private Chapter chapter;

    private LocalDateTime createdAt;

    protected Word() {}

    public Word(String english, String korean, String example) {
        this(english, korean, example, null);
    }

    public Word(String english, String korean, String example, Chapter chapter) {
        this.english = english;
        this.korean = korean;
        this.example = example;
        this.chapter = chapter;
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public String getEnglish() { return english; }
    public String getKorean() { return korean; }
    public String getExample() { return example; }
    public Chapter getChapter() { return chapter; }
    public Long getChapterId() { return chapter == null ? null : chapter.getId(); }
    public LocalDateTime getCreatedAt() { return createdAt; }

    public void setChapter(Chapter chapter) { this.chapter = chapter; }

    public void update(String english, String korean, String example) {
        this.english = english;
        this.korean = korean;
        this.example = example;
    }
}