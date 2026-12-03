// src/main/java/com/example/demo/controller/InsightController.java
package com.example.demo.controller;

import com.example.demo.service.AnalyticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/insights")
@RequiredArgsConstructor
public class InsightController {

    private final AnalyticsService analyticsService;

    @GetMapping("/board/{id}")
    public ResponseEntity<Map<String, Object>> getBoardInsights(@PathVariable Long id) {
        return ResponseEntity.ok(analyticsService.getBoardPulse(id));
    }

    @GetMapping("/workspace/stats")
    public ResponseEntity<Map<String, Object>> getGlobalStats() {
        return ResponseEntity.ok(analyticsService.getWorkspaceStats());
    }
}