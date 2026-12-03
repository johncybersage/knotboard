// src/main/java/com/example/demo/dto/BoardDto.java
package com.example.demo.dto;

import lombok.*;
import java.time.LocalDateTime;

@Data
@Builder
public class BoardDto {
    private Long id;
    private String title;
    private String description;
    private String facilitatorName;
    private String status;
    private Integer maxNoteCapacity;
    private Integer currentNoteCount;
    private LocalDateTime createdAt;
}