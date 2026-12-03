// src/main/java/com/example/demo/exception/StickyNoteNotFoundException.java
package com.example.demo.exception;

public class StickyNoteNotFoundException extends RuntimeException {
    public StickyNoteNotFoundException(String message) {
        super(message);
    }
}