
import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Note } from '../models/note.model';

@Component({
  selector: 'app-note-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './note-list.component.html',
  styleUrls: ['./note-list.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NoteListComponent {
  @Input() notes: Note[] = [];
  @Input() selectedNoteId: string | null = null;
  @Output() noteSelected = new EventEmitter<string>();
  @Output() noteDeleted = new EventEmitter<string>();

  selectNote(id: string): void {
    this.noteSelected.emit(id);
  }

  deleteNote(noteId: string, event: MouseEvent): void {
    event.stopPropagation();
    if (confirm('Are you sure you want to delete this note?')) {
      this.noteDeleted.emit(noteId);
    }
  }

  // Helper to create a text-only snippet from HTML content
  getSnippet(content: string): string {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = content;
    const text = tempDiv.textContent || tempDiv.innerText || '';
    return text.length > 100 ? text.substring(0, 100) + '...' : text;
  }
}
