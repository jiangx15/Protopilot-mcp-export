
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Note } from '../../models/note.model';
import { FormsModule } from '@angular/forms';
import { NoteService } from '../../services/note.service';

@Component({
  selector: 'app-note-editor',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './note-editor.component.html',
  styleUrls: ['./note-editor.component.scss']
})
export class NoteEditorComponent implements OnChanges {
  @Input() selectedNote: Note | null = null;
  @Output() noteUpdated = new EventEmitter<void>();
  @Output() noteDeleted = new EventEmitter<string>();

  currentTitle: string = '';
  currentContent: string = '';
  private debounceTimer: any;

  constructor(private noteService: NoteService) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['selectedNote'] && this.selectedNote) {
      this.currentTitle = this.selectedNote.title;
      this.currentContent = this.selectedNote.content;
    }
  }

  onContentChange(): void {
    clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => {
      this.saveNote();
    }, 500);
  }

  saveNote(): void {
    if (this.selectedNote) {
      this.noteService.updateNote(this.selectedNote.id, this.currentTitle, this.currentContent)
        .subscribe(() => this.noteUpdated.emit());
    }
  }

  deleteNote(): void {
    if (this.selectedNote) {
      if (confirm('Are you sure you want to delete this note?')) {
        this.noteService.deleteNote(this.selectedNote.id).subscribe(() => {
            this.noteDeleted.emit(this.selectedNote!.id);
        });
      }
    }
  }
}
