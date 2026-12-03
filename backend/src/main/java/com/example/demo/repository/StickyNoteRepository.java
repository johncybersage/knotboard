// src/main/java/com/example/demo/repository/StickyNoteRepository.java
package com.example.demo.repository;

import com.example.demo.entity.StickyNote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface StickyNoteRepository extends JpaRepository<StickyNote, Long> {
    @Query("SELECT s FROM StickyNote s WHERE s.board.id = :boardId AND s.deletedAt IS NULL")
    List<StickyNote> findAllActiveByBoardId(@Param("boardId") Long boardId);
}