// src/main/java/com/example/demo/repository/BoardRepository.java
package com.example.demo.repository;

import com.example.demo.entity.BrainstormingBoard;
import com.example.demo.enums.BoardStatus;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BoardRepository extends JpaRepository<BrainstormingBoard, Long> {
    Page<BrainstormingBoard> findAllByStatus(BoardStatus status, Pageable pageable);
}