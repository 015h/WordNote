package com.wordnote.backend.word;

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

    private LocalDateTime createdAt;

    protected Word() {
    }

    public Word(String english, String korean, String example) {
        this.english = english;
        this.korean = korean;
        this.example = example;
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public String getEnglish() {
        return english;
    }

    public String getKorean() {
        return korean;
    }

    public String getExample() {
        return example;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void update(String english, String korean, String example) {
        this.english = english;
        this.korean = korean;
        this.example = example;
    }

}
