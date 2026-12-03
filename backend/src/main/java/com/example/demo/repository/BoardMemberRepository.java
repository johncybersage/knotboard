// src/main/java/com/example/demo/repository/BoardMemberRepository.java
package com.example.demo.repository;

import com.example.demo.entity.BoardMember;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface BoardMemberRepository extends JpaRepository<BoardMember, Long> {
    Optional<BoardMember> findByBoardIdAndUserId(Long boardId, Long userId);
}