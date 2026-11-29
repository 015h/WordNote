package com.wordnote.backend.config;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @PostMapping("/check")
    public ResponseEntity<String> checkAdmin() {
        return ResponseEntity.ok("관리자 인증 성공");
    }
}
