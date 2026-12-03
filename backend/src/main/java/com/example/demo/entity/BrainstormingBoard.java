// src/main/java/com/example/demo/entity/BrainstormingBoard.java
package com.example.demo.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

import com.example.demo.enums.BoardStatus;

@Entity
@Table(name = "boards")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BrainstormingBoard {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    private String description;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "facilitator_id", nullable = false)
    private AppUser facilitator;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private BoardStatus status;

    @Column(name = "max_note_capacity", nullable = false)
    private Integer maxNoteCapacity;

    @Column(name = "current_note_count", nullable = false)
    private Integer currentNoteCount;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;
}