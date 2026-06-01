package com.protopilot.app.controller;

import com.protopilot.app.model.Task;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final ConcurrentHashMap<String, Task> tasks = new ConcurrentHashMap<>();

    public TaskController() {
        tasks.put("1", new Task("1", "Finish project report", null, "2024-10-29", "PENDING"));
        tasks.put("2", new Task("2", "Submit expenses", null, "2024-10-25", "COMPLETED"));
    }

    @GetMapping
    public List<Task> getTasks() {
        return new ArrayList<>(tasks.values());
    }

    @PostMapping
    public Task createTask(@RequestBody Task task) {
        String id = UUID.randomUUID().toString();
        task.setId(id);
        if (task.getStatus() == null) {
            task.setStatus("PENDING");
        }
        tasks.put(id, task);
        return task;
    }

    @PutMapping("/{id}")
    public Task updateTask(@PathVariable String id, @RequestBody Task updatedTask) {
        Task existingTask = tasks.get(id);
        if (existingTask != null) {
            if (updatedTask.getName() != null) {
                existingTask.setName(updatedTask.getName());
            }
            if (updatedTask.getDescription() != null) {
                existingTask.setDescription(updatedTask.getDescription());
            }
            if (updatedTask.getDueDate() != null) {
                existingTask.setDueDate(updatedTask.getDueDate());
            }
            if (updatedTask.getStatus() != null) {
                existingTask.setStatus(updatedTask.getStatus());
            }
            tasks.put(id, existingTask);
            return existingTask;
        }
        return null;
    }

    @DeleteMapping("/{id}")
    public void deleteTask(@PathVariable String id) {
        tasks.remove(id);
    }
}
