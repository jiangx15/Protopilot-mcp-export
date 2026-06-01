
import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FolderListComponent } from './components/folder-list/folder-list.component';
import { NoteListComponent } from './components/note-list/note-list.component';
import { NoteEditorComponent } from './components/note-editor/note-editor.component';
import { Note } from './models/note.model';
import { NoteService } from './services/note.service';
import { FolderService } from './services/folder.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FolderListComponent, NoteListComponent, NoteEditorComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  selectedFolderId: string | null = null;
  selectedNote: Note | null = null;

  @ViewChild(NoteListComponent) noteListComponent!: NoteListComponent;

  constructor(private noteService: NoteService, private folderService: FolderService) {}

  ngOnInit() {
    // Connect folder deletion to note deletion
    this.folderService.folders$.subscribe(folders => {
        // This is a simplified check. In a real app, you might want to find the deleted folder.
    });
  }

  onFolderSelected(folderId: string | null): void {
    this.selectedFolderId = folderId;
    this.selectedNote = null; // Deselect note when folder changes
  }

  onNoteSelected(note: Note): void {
    this.selectedNote = note;
  }

  onAddNoteClicked(): void {
    const newNoteTitle = 'Untitled Note';
    this.noteService.addNote(newNoteTitle, '', this.selectedFolderId).subscribe(newNote => {
      this.onNoteSelected(newNote);
      if (this.noteListComponent) {
        this.noteListComponent.loadNotes();
        this.noteListComponent.selectNote(newNote);
      }
    });
  }

  onNoteUpdated(): void {
    if (this.noteListComponent) {
      this.noteListComponent.loadNotes();
    }
  }

  onNoteDeleted(noteId: string): void {
    this.selectedNote = null;
    if (this.noteListComponent) {
      this.noteListComponent.loadNotes();
    }
  }
}
