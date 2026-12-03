// src/main/java/com/example/demo/exception/NoteConflictException.java
package com.example.demo.exception;

public class NoteConflictException extends RuntimeException {
    public NoteConflictException(String message) {
        super(message);
    }
}