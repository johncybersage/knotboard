// src/main/java/com/example/demo/service/MembershipService.java
package com.example.demo.service;

import com.example.demo.entity.AppUser;
import com.example.demo.entity.BoardActivity;
import com.example.demo.entity.BoardMember;
import com.example.demo.entity.BrainstormingBoard;
import com.example.demo.repository.AppUserRepository;
import com.example.demo.repository.BoardActivityRepository;
import com.example.demo.repository.BoardMemberRepository;
import com.example.demo.repository.BoardRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class MembershipService {

    private final BoardRepository boardRepository;
    private final AppUserRepository userRepository;
    private final BoardMemberRepository memberRepository;
    private final BoardActivityRepository activityRepository;

    @Transactional
    public void enrollContributor(Long boardId, Long userId, AppUser facilitator) {
        BrainstormingBoard board = boardRepository.findById(boardId)
                .orElseThrow(() -> new RuntimeException("Board not found"));

        if (board.getStatus() == com.example.demo.enums.BoardStatus.ARCHIVED) {
            throw new RuntimeException("Cannot add members to an archived board");
        }

        AppUser userToEnroll = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User to enroll not found"));

        if (memberRepository.findByBoardIdAndUserId(boardId, userId).isPresent()) {
            throw new RuntimeException("User is already a member of this board");
        }

        BoardMember member = BoardMember.builder()
                .board(board)
                .user(userToEnroll)
                .accessLevel("CONTRIBUTOR")
                .joinedAt(LocalDateTime.now())
                .build();
        memberRepository.save(member);

        BoardActivity activity = BoardActivity.builder()
                .board(board)
                .actor(facilitator)
                .actionDescription("Enrolled user: " + userToEnroll.getUsername())
                .timestamp(LocalDateTime.now())
                .build();
        activityRepository.save(activity);
    }
}