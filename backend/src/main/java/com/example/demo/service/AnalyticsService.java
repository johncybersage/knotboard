// src/main/java/com/example/demo/service/AnalyticsService.java
package com.example.demo.service;

import com.example.demo.entity.StickyNote;
import com.example.demo.repository.BoardRepository;
import com.example.demo.repository.StickyNoteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final StickyNoteRepository noteRepository;
    private final BoardRepository boardRepository;

    @Transactional(readOnly = true)
    public Map<String, Object> getBoardPulse(Long boardId) {
        List<StickyNote> activeNotes = noteRepository.findAllActiveByBoardId(boardId);
        
        Map<String, Long> colorBreakdown = activeNotes.stream()
                .collect(Collectors.groupingBy(StickyNote::getColorCode, Collectors.counting()));
                
        long uniqueContributors = activeNotes.stream()
                .map(note -> note.getCreator().getId())
                .distinct()
                .count();

        Map<String, Object> pulse = new HashMap<>();
        pulse.put("totalActiveNotes", activeNotes.size());
        pulse.put("colorBreakdown", colorBreakdown);
        pulse.put("uniqueContributors", uniqueContributors);
        
        return pulse;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getWorkspaceStats() {
        long totalNotes = noteRepository.count();
        long activeNotes = noteRepository.findAll().stream()
                .filter(note -> note.getDeletedAt() == null)
                .count();
                
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalNotes", totalNotes);
        stats.put("activeNotes", activeNotes);
        
        return stats;
    }
}