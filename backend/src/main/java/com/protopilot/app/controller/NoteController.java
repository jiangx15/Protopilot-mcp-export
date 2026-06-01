package com.protopilot.app.controller;

import com.protopilot.app.model.Note;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/notes")
public class NoteController {

    private final ConcurrentMap<String, Note> notes = new ConcurrentHashMap<>();

    public NoteController() {
        // Initialize with mock data from the Angular service
        notes.put("note-1", new Note("note-1", "Meeting Notes", "<h1>Team Sync</h1><p>Discussed Q3 roadmap. Action items assigned.</p>", "folder-2", "2023-11-15T05:00:00.000Z", "2023-11-15T05:00:00.000Z"));
        notes.put("note-2", new Note("note-2", "Grocery List", "<ul><li>Milk</li><li>Bread</li><li>Cheese</li></ul>", "folder-1", "2023-11-16T05:00:00.000Z", "2023-11-16T05:00:00.000Z"));
        notes.put("note-3", new Note("note-3", "Brainstorming Session", "<p>Idea 1: New feature for app. Idea 2: Marketing campaign.</p>", "folder-3", "2023-11-17T05:00:00.000Z", "2023-11-18T05:00:00.000Z"));
        notes.put("note-4", new Note("note-4", "Japan Itinerary", "<h2>Tokyo</h2><p>Visit Shibuya Crossing.</p><h2>Kyoto</h2><p>Explore Gion district.</p>", "folder-4", "2023-11-20T05:00:00.000Z", "2023-11-20T05:00:00.000Z"));
        notes.put("note-5", new Note("note-5", "Project Proposal", "<h3>Project X</h3><p>Initial draft of the proposal document.</p>", "folder-2", "2023-12-01T05:00:00.000Z", "2023-12-02T05:00:00.000Z"));
    }

    @GetMapping
    public List<Note> getNotes(@RequestParam(required = false) String folderId) {
        List<Note> allNotes = new ArrayList<>(notes.values());
        allNotes.sort(Comparator.comparing(Note::getUpdatedAt).reversed());
        if (folderId != null) {
            return allNotes.stream()
                    .filter(note -> Objects.equals(note.getFolderId(), folderId))
                    .collect(Collectors.toList());
        }
        return allNotes;
    }

    @GetMapping("/{id}")
    public ResponseEntity<Note> getNoteById(@PathVariable String id) {
        Note note = notes.get(id);
        return note != null ? ResponseEntity.ok(note) : ResponseEntity.notFound().build();
    }

    @PostMapping
    public Note createNote(@RequestBody Note note) {
        String id = "note-" + System.currentTimeMillis();
        String now = Instant.now().toString();
        note.setId(id);
        note.setCreatedAt(now);
        note.setUpdatedAt(now);
        if (note.getTitle() == null || note.getTitle().isEmpty()) {
            note.setTitle("Untitled Note");
        }
        notes.put(id, note);
        return note;
    }

    @PutMapping("/{id}")
    public ResponseEntity<Note> updateNote(@PathVariable String id, @RequestBody Note updatedNote) {
        Note existingNote = notes.get(id);
        if (existingNote == null) {
            return ResponseEntity.notFound().build();
        }
        if (updatedNote.getTitle() != null) {
            existingNote.setTitle(updatedNote.getTitle());
        }
        if (updatedNote.getContent() != null) {
            existingNote.setContent(updatedNote.getContent());
        }
        if (updatedNote.getFolderId() != null) {
            existingNote.setFolderId(updatedNote.getFolderId());
        }
        existingNote.setUpdatedAt(Instant.now().toString());
        notes.put(id, existingNote);
        return ResponseEntity.ok(existingNote);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteNote(@PathVariable String id) {
        notes.remove(id);
        return ResponseEntity.noContent().build();
    }

    // This handles the deleteNotesByFolder case
    @DeleteMapping
    public ResponseEntity<Void> deleteNotesByFolder(@RequestParam String folderId) {
        if (folderId == null) {
            return ResponseEntity.badRequest().build();
        }
        notes.values().removeIf(note -> folderId.equals(note.getFolderId()));
        return ResponseEntity.noContent().build();
    }
}
