package com.wordnote.backend.chapter;

import com.wordnote.backend.book.Book;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "chapters")
public class Chapter {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "book_id", nullable = false)
    private Book book;

    @Column(nullable = false, length = 100)
    private String title;

    @Column(name = "chapter_order")
    private Integer order;

    private LocalDateTime createdAt;

    protected Chapter() {}

    public Chapter(Book book, String title, Integer order) {
        this.book = book;
        this.title = title;
        this.order = order == null ? 0 : order;
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public Long getBookId() { return book.getId(); }
    public String getTitle() { return title; }
    public Integer getOrder() { return order; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void rename(String title) { this.title = title; }
}