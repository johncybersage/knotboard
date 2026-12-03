// src/main/java/com/example/demo/controller/BoardController.java
package com.example.demo.controller;

import com.example.demo.dto.BoardCreateDto;
import com.example.demo.dto.BoardDto;
import com.example.demo.entity.AppUser;
import com.example.demo.repository.BoardRepository;
import com.example.demo.service.BoardService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/boards")
@RequiredArgsConstructor
public class BoardController {

    private final BoardService boardService;
    private final BoardRepository boardRepository;

    @PostMapping
    public ResponseEntity<BoardDto> createBoard(@RequestBody BoardCreateDto dto, @AuthenticationPrincipal AppUser user) {
        return new ResponseEntity<>(boardService.createBoard(dto, user), HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<Page<BoardDto>> getActiveBoards(Pageable pageable) {
        return ResponseEntity.ok(boardService.getAllActiveBoards(pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<BoardDto> getBoardById(@PathVariable Long id) {
        return ResponseEntity.ok(boardService.getBoardById(id));
    }

    @PutMapping("/{id}/settings")
    public ResponseEntity<BoardDto> updateSettings(
            @PathVariable Long id,
            @RequestParam(required = false) Integer maxCapacity,
            @RequestParam(required = false) String status,
            @AuthenticationPrincipal AppUser user) {
        return ResponseEntity.ok(boardService.updateBoardSettings(id, maxCapacity, status, user));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteBoard(@PathVariable Long id) {
        boardRepository.deleteById(id);
        return ResponseEntity.ok("BrainstormingBoard deleted successfully.");
    }
}