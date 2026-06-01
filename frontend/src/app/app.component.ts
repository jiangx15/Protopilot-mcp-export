import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { Task } from './models/task.model';
import { TaskService } from './services/task.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  title = 'Task List App';
  tasks$!: Observable<Task[]>;
  newTaskName = '';
  newTaskDueDate = '';

  constructor(private taskService: TaskService) {}

  ngOnInit(): void {
    this.tasks$ = this.taskService.tasks$;
  }

  addTask() {
    if (this.newTaskName.trim()) {
      this.taskService.addTask(this.newTaskName.trim(), this.newTaskDueDate);
      this.newTaskName = '';
      this.newTaskDueDate = '';
    }
  }

  toggleTask(task: Task) {
    this.taskService.toggleTaskStatus(task);
  }

  deleteTask(task: Task) {
    if (task.id) {
      this.taskService.deleteTask(task.id);
    }
  }
}
