// src/main/java/com/example/demo/dto/NoteDto.java
package com.example.demo.dto;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NoteDto {
    private Long id;
    private Long boardId;
    private Long creatorId;
    private String creatorName; // Added to send the string name to React
    private String content;
    private String colorCode;
    private Integer x;
    private Integer y;
    private Long version;
}