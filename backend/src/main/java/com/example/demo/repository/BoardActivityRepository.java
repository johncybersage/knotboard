// src/main/java/com/example/demo/repository/BoardActivityRepository.java
package com.example.demo.repository;

import com.example.demo.entity.BoardActivity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BoardActivityRepository extends JpaRepository<BoardActivity, Long> {
    Page<BoardActivity> findAllByBoardIdOrderByTimestampDesc(Long boardId, Pageable pageable);
}