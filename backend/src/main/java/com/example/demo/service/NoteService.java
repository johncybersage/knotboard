// src/main/java/com/example/demo/service/NoteService.java
package com.example.demo.service;

import com.example.demo.dto.NoteDto;
import com.example.demo.entity.AppUser;
import com.example.demo.entity.BoardActivity;
import com.example.demo.entity.BrainstormingBoard;
import com.example.demo.entity.DomainRole;
import com.example.demo.entity.StickyNote;
import com.example.demo.exception.StickyNoteNotFoundException;
import com.example.demo.repository.BoardActivityRepository;
import com.example.demo.repository.BoardRepository;
import com.example.demo.repository.StickyNoteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class NoteService {

    private final StickyNoteRepository noteRepository;
    private final BoardRepository boardRepository;
    private final BoardActivityRepository activityRepository;

    @Transactional
    public NoteDto addNote(NoteDto dto, AppUser creator) {
        if (creator.getDomainRole() == DomainRole.STAKEHOLDER) {
            throw new RuntimeException("Stakeholders have view-only access and cannot add notes");
        }

        BrainstormingBoard board = boardRepository.findById(dto.getBoardId())
                .orElseThrow(() -> new RuntimeException("Board not found"));

        if (board.getCurrentNoteCount() >= board.getMaxNoteCapacity()) {
            throw new RuntimeException("Board capacity reached");
        }

        StickyNote note = StickyNote.builder()
                .board(board)
                .creator(creator)
                .content(dto.getContent())
                .colorCode(dto.getColorCode())
                .xPos(dto.getX())
                .yPos(dto.getY())
                .createdAt(LocalDateTime.now())
                .build();

        // Strict SRS Save Order: Save note first, then increment and save board
        StickyNote savedNote = noteRepository.save(note);
        
        board.setCurrentNoteCount(board.getCurrentNoteCount() + 1);
        boardRepository.save(board);

        String actionDesc = "Added a note: " + (note.getContent().length() > 20 ? note.getContent().substring(0, 20) + "..." : note.getContent());
        logActivity(board, creator, actionDesc);

        return mapToDto(savedNote);
    }

    @Transactional
    public NoteDto updateNotePosition(Long id, Integer x, Integer y, Long version, AppUser actor) {
        if (actor.getDomainRole() == DomainRole.STAKEHOLDER) {
            throw new RuntimeException("Stakeholders have view-only access and cannot move notes");
        }
        StickyNote note = getNoteById(id);
        
        note.setXPos(x);
        note.setYPos(y);
        
        return mapToDto(noteRepository.save(note));
    }

    @Transactional
    public NoteDto updateNoteContent(Long id, String content, Long version, AppUser actor) {
        if (actor.getDomainRole() == DomainRole.STAKEHOLDER) {
            throw new RuntimeException("Stakeholders have view-only access and cannot edit notes");
        }
        StickyNote note = getNoteById(id);
        
        note.setContent(content);
        StickyNote savedNote = noteRepository.save(note);
        
        logActivity(note.getBoard(), actor, "Updated note content");
        
        return mapToDto(savedNote);
    }

    @Transactional
    public void softDeleteNote(Long id, AppUser actor) {
        if (actor.getDomainRole() == DomainRole.STAKEHOLDER) {
            throw new RuntimeException("Stakeholders have view-only access and cannot delete notes");
        }
        StickyNote note = getNoteById(id);
        if (note.getDeletedAt() != null) return;

        // Strict SRS Save Order: Set deletedAt, save note, then decrement and save board
        note.setDeletedAt(LocalDateTime.now());
        noteRepository.save(note);

        BrainstormingBoard board = note.getBoard();
        board.setCurrentNoteCount(board.getCurrentNoteCount() - 1);
        boardRepository.save(board);

        logActivity(board, actor, "Deleted a note");
    }

    @Transactional
    public void undoDeleteNote(Long id, AppUser actor) {
        if (actor.getDomainRole() == DomainRole.STAKEHOLDER) {
            throw new RuntimeException("Stakeholders have view-only access");
        }
        StickyNote note = getNoteById(id);
        if (note.getDeletedAt() == null) return;

        BrainstormingBoard board = note.getBoard();
        if (board.getCurrentNoteCount() >= board.getMaxNoteCapacity()) {
            throw new RuntimeException("Board capacity reached, cannot undo delete");
        }

        // Strict SRS Save Order: Set deletedAt to null, save note, then increment and save board
        note.setDeletedAt(null);
        noteRepository.save(note);

        board.setCurrentNoteCount(board.getCurrentNoteCount() + 1);
        boardRepository.save(board);

        logActivity(board, actor, "Restored a note");
    }

    @Transactional(readOnly = true)
    public List<NoteDto> getActiveNotesByBoard(Long boardId) {
        return noteRepository.findAllActiveByBoardId(boardId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    private StickyNote getNoteById(Long id) {
        return noteRepository.findById(id)
                .orElseThrow(() -> new StickyNoteNotFoundException("Note not found"));
    }

    private void logActivity(BrainstormingBoard board, AppUser actor, String description) {
        BoardActivity activity = BoardActivity.builder()
                .board(board)
                .actor(actor)
                .actionDescription(description)
                .timestamp(LocalDateTime.now())
                .build();
        activityRepository.save(activity);
    }
    private NoteDto mapToDto(StickyNote note) {
        return NoteDto.builder()
                .id(note.getId())
                .boardId(note.getBoard().getId())
                .creatorId(note.getCreator().getId())
                .creatorName(note.getCreator().getUsername())
                .content(note.getContent())
                .colorCode(note.getColorCode())
                .x(note.getXPos())
                .y(note.getYPos())
                .version(note.getVersion())
                .build();
    }
}