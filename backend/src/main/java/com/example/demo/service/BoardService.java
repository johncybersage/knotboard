// src/main/java/com/example/demo/service/BoardService.java
package com.example.demo.service;

import com.example.demo.dto.BoardCreateDto;
import com.example.demo.dto.BoardDto;
import com.example.demo.entity.AppUser;
import com.example.demo.entity.BoardActivity;
import com.example.demo.entity.BoardMember;
import com.example.demo.entity.BrainstormingBoard;
import com.example.demo.repository.BoardActivityRepository;
import com.example.demo.repository.BoardMemberRepository;
import com.example.demo.repository.BoardRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class BoardService {

    private final BoardRepository boardRepository;
    private final BoardMemberRepository boardMemberRepository;
    private final BoardActivityRepository boardActivityRepository;

    @Transactional
    public BoardDto createBoard(BoardCreateDto dto, AppUser facilitator) {
        BrainstormingBoard board = BrainstormingBoard.builder()
                .title(dto.getTitle())
                .description(dto.getDescription())
                .facilitator(facilitator)
                .status(com.example.demo.enums.BoardStatus.ACTIVE)
                .maxNoteCapacity(dto.getMaxCapacity() != null ? dto.getMaxCapacity() : 50)
                .currentNoteCount(0)
                .createdAt(LocalDateTime.now())
                .build();

        BrainstormingBoard savedBoard = boardRepository.save(board);

        // Auto-enroll facilitator as OWNER
        BoardMember member = BoardMember.builder()
                .board(savedBoard)
                .user(facilitator)
                .accessLevel("OWNER")
                .joinedAt(LocalDateTime.now())
                .build();
        boardMemberRepository.save(member);

        // Log creation activity
        BoardActivity activity = BoardActivity.builder()
                .board(savedBoard)
                .actor(facilitator)
                .actionDescription("Board created")
                .timestamp(LocalDateTime.now())
                .build();
        boardActivityRepository.save(activity);

        return mapToDto(savedBoard);
    }

    @Transactional(readOnly = true)
    public Page<BoardDto> getAllActiveBoards(Pageable pageable) {
        return boardRepository.findAllByStatus(com.example.demo.enums.BoardStatus.ACTIVE, pageable)
                .map(this::mapToDto);
    }

    @Transactional(readOnly = true)
    public BoardDto getBoardById(Long id) {
        BrainstormingBoard board = boardRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Board not found"));
        return mapToDto(board);
    }

    @Transactional
    public BoardDto updateBoardSettings(Long id, Integer maxCapacity, String status, AppUser actor) {
        BrainstormingBoard board = boardRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Board not found"));

        if (!board.getFacilitator().getId().equals(actor.getId())) {
            throw new RuntimeException("Only the facilitator can update board settings");
        }

        if (maxCapacity != null) {
            if (maxCapacity < board.getCurrentNoteCount()) {
                throw new RuntimeException("Cannot decrease capacity below current note count (" + board.getCurrentNoteCount() + ")");
            }
            board.setMaxNoteCapacity(maxCapacity);
        }

        if (status != null) {
            board.setStatus(com.example.demo.enums.BoardStatus.valueOf(status));
        }

        return mapToDto(boardRepository.save(board));
    }

    private BoardDto mapToDto(BrainstormingBoard board) {
        return BoardDto.builder()
                .id(board.getId())
                .title(board.getTitle())
                .description(board.getDescription())
                .facilitatorName(board.getFacilitator().getUsername())
                .status(board.getStatus().name())
                .maxNoteCapacity(board.getMaxNoteCapacity())
                .currentNoteCount(board.getCurrentNoteCount())
                .createdAt(board.getCreatedAt())
                .build();
    }
}