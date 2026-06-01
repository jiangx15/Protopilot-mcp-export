import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { Task } from '../models/task.model';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private tasksSubject = new BehaviorSubject<Task[]>([
    { id: '1', name: 'Finish project report', dueDate: '2024-10-29', status: 'PENDING' },
    { id: '2', name: 'Submit expenses', dueDate: '2024-10-25', status: 'COMPLETED' }
  ]);

  tasks$: Observable<Task[]> = this.tasksSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadTasks();
  }

  private loadTasks(): void {
    this.http.get<Task[]>('/api/tasks').pipe(
      catchError(() => of(this.tasksSubject.getValue()))
    ).subscribe(tasks => this.tasksSubject.next(tasks));
  }

  addTask(taskName: string, dueDate?: string): void {
    const task: Partial<Task> = { name: taskName, dueDate: dueDate, status: 'PENDING' };
    this.http.post<Task>('/api/tasks', task).pipe(
      tap(createdTask => {
        this.tasksSubject.next([...this.tasksSubject.getValue(), createdTask]);
      }),
      catchError(() => {
        const created = { ...task, id: Date.now().toString() } as Task;
        this.tasksSubject.next([...this.tasksSubject.getValue(), created]);
        return of(created);
      })
    ).subscribe();
  }

  toggleTaskStatus(task: Task): void {
    const updatedTask: Task = { ...task, status: task.status === 'PENDING' ? 'COMPLETED' : 'PENDING' };
    this.http.put<Task>(`/api/tasks/${task.id}`, updatedTask).pipe(
      tap(updated => {
        this.tasksSubject.next(this.tasksSubject.getValue().map(t => t.id === updated.id ? updated : t));
      }),
      catchError(() => {
        this.tasksSubject.next(this.tasksSubject.getValue().map(t => t.id === updatedTask.id ? updatedTask : t));
        return of(updatedTask);
      })
    ).subscribe();
  }

  deleteTask(id: string): void {
    this.http.delete<void>(`/api/tasks/${id}`).pipe(
      tap(() => {
        this.tasksSubject.next(this.tasksSubject.getValue().filter(t => t.id !== id));
      }),
      catchError(() => {
        this.tasksSubject.next(this.tasksSubject.getValue().filter(t => t.id !== id));
        return of(undefined as void);
      })
    ).subscribe();
  }
}
