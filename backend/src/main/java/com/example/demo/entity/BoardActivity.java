// src/main/java/com/example/demo/entity/BoardActivity.java
package com.example.demo.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "board_activities")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BoardActivity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "board_id", nullable = false)
    private BrainstormingBoard board;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "actor_id", nullable = false)
    private AppUser actor;

    @Column(name = "action_description", nullable = false)
    private String actionDescription;

    @Column(nullable = false)
    private LocalDateTime timestamp;
}