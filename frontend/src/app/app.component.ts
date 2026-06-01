
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FolderListComponent } from './components/folder-list/folder-list.component';
import { NoteListComponent } from './components/note-list/note-list.component';
import { NoteEditorComponent } from './components/note-editor/note-editor.component';
import { Note } from './models/note.model';
import { NoteService } from './services/note.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FolderListComponent, NoteListComponent, NoteEditorComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  selectedFolderId: string | null = null;
  selectedNote: Note | null = null;

  constructor(private noteService: NoteService) {}

  onFolderSelected(folderId: string | null): void {
    this.selectedFolderId = folderId;
    this.selectedNote = null; // Deselect note when folder changes
  }

  onNoteSelected(note: Note): void {
    this.selectedNote = note;
  }

  onAddNoteClicked(): void {
    const newNoteTitle = 'Untitled Note';
    // The note list will update automatically via the service's observable
    this.noteService.addNote(newNoteTitle, '', this.selectedFolderId).subscribe(newNote => {
      this.onNoteSelected(newNote);
    });
  }

  onNoteUpdated(): void {
    // The note list updates automatically because it's subscribed to the service
  }

  onNoteDeleted(noteId: string): void {
    this.selectedNote = null;
    // The note list updates automatically
  }
}
