package com.protopilot.app.controller;

import com.protopilot.app.model.Folder;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;

@RestController
@RequestMapping("/api/folders")
public class FolderController {

    private final ConcurrentMap<String, Folder> folders = new ConcurrentHashMap<>();

    public FolderController() {
        // Initialize with mock data from the Angular service
        folders.put("folder-1", new Folder("folder-1", "Personal"));
        folders.put("folder-2", new Folder("folder-2", "Work"));
        folders.put("folder-3", new Folder("folder-3", "Ideas"));
        folders.put("folder-4", new Folder("folder-4", "Travel Plans"));
    }

    @GetMapping
    public List<Folder> getFolders() {
        return new ArrayList<>(folders.values());
    }

    @PostMapping
    public Folder addFolder(@RequestBody Folder folder) {
        String id = "folder-" + System.currentTimeMillis();
        folder.setId(id);
        folders.put(id, folder);
        return folder;
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteFolder(@PathVariable String id) {
        folders.remove(id);
        // In a real app, you would also delete the notes in this folder.
        // The frontend seems to handle this logic, but we should also do it here for consistency.
        // We will add this logic later when the NoteController is created.
        return ResponseEntity.noContent().build();
    }
}
