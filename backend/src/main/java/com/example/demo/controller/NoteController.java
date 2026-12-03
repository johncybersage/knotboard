// src/main/java/com/example/demo/controller/NoteController.java
package com.example.demo.controller;

import com.example.demo.dto.NoteDto;
import com.example.demo.entity.AppUser;
import com.example.demo.service.NoteService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notes")
@RequiredArgsConstructor
public class NoteController {

    private final NoteService noteService;

    @PostMapping
    public ResponseEntity<NoteDto> addNote(@RequestBody NoteDto dto, @AuthenticationPrincipal AppUser user) {
        return new ResponseEntity<>(noteService.addNote(dto, user), HttpStatus.CREATED);
    }

    @GetMapping("/board/{boardId}")
    public ResponseEntity<List<NoteDto>> getNotes(@PathVariable("boardId") Long boardId) {
        return ResponseEntity.ok(noteService.getActiveNotesByBoard(boardId));
    }

    @PutMapping("/{id}/move")
    public ResponseEntity<NoteDto> moveNote(
            @PathVariable("id") Long id,
            @RequestBody NoteDto dto,
            @AuthenticationPrincipal AppUser user) {
        return ResponseEntity.ok(noteService.updateNotePosition(id, dto.getX(), dto.getY(), dto.getVersion(), user));
    }

    @PutMapping("/{id}/content")
    public ResponseEntity<NoteDto> updateNoteContent(
            @PathVariable("id") Long id,
            @RequestBody NoteDto dto,
            @AuthenticationPrincipal AppUser user) {
        return ResponseEntity.ok(noteService.updateNoteContent(id, dto.getContent(), dto.getVersion(), user));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteNote(@PathVariable("id") Long id, @AuthenticationPrincipal AppUser user) {
        noteService.softDeleteNote(id, user);
        return ResponseEntity.ok("StickyNote deleted successfully.");
    }

    @PostMapping("/{id}/undo")
    public ResponseEntity<Void> undoDelete(@PathVariable("id") Long id, @AuthenticationPrincipal AppUser user) {
        noteService.undoDeleteNote(id, user);
        return ResponseEntity.ok().build();
    }
}