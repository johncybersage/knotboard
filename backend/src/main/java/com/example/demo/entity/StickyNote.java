// src/main/java/com/example/demo/entity/StickyNote.java
package com.example.demo.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sticky_notes")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StickyNote {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "board_id", nullable = false)
    private BrainstormingBoard board;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "creator_id", nullable = false)
    private AppUser creator;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String content;

    @Column(name = "color_code", nullable = false)
    private String colorCode;

    @Column(name = "x_pos", nullable = false)
    private Integer xPos;

    @Column(name = "y_pos", nullable = false)
    private Integer yPos;

    @Version
    private Long version;

    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    public boolean isDeleted() {
        return deletedAt != null;
    }
}