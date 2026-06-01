
import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable, combineLatest, map, startWith, BehaviorSubject, take } from 'rxjs';

import { Folder } from './models/folder.model';
import { Note } from './models/note.model';
import { FolderService } from './services/folder.service';
import { NoteService } from './services/note.service';

import { FolderListComponent } from './folder-list/folder-list.component';
import { NoteListComponent } from './note-list/note-list.component';
import { NoteDetailComponent } from './note-detail/note-detail.component';

interface AppViewModel {
  folders: Folder[];
  notes: Note[];
  selectedFolder: Folder | null;
  selectedNote: Note | null;
  filteredNotes: Note[];
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    FolderListComponent,
    NoteListComponent,
    NoteDetailComponent
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  title = 'Personal Note-taking Application';

  // State Subjects
  private selectedFolderId = new BehaviorSubject<string | null>(null);
  private selectedNoteId = new BehaviorSubject<string | null>(null);

  // Observables
  vm$!: Observable<AppViewModel>;
  folders$ = this.folderService.folders$;
  notes$ = this.noteService.notes$;

  // UI State
  public isNoteDetailVisible = false;
  public isSidebarVisible = false;
  private isMobileView = false;
  private isSmallMobileView = false;

  constructor(private folderService: FolderService, private noteService: NoteService) {}

  ngOnInit() {
    this.checkIfMobile();

    const selectedFolder$ = combineLatest([this.selectedFolderId, this.folders$]).pipe(
      map(([id, folders]) => folders.find(f => f.id === id) || null)
    );

    const selectedNote$ = combineLatest([this.selectedNoteId, this.notes$]).pipe(
      map(([id, notes]) => notes.find(n => n.id === id) || null)
    );

    const filteredNotes$ = combineLatest([this.selectedFolderId, this.notes$]).pipe(
      map(([folderId, notes]) => {
        if (!folderId) {
          return notes.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
        }
        return notes.filter(note => note.folderId === folderId).sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
      })
    );

    this.vm$ = combineLatest({
      folders: this.folders$,
      notes: this.notes$,
      selectedFolder: selectedFolder$,
      selectedNote: selectedNote$,
      filteredNotes: filteredNotes$
    });

    this.folders$.pipe(take(1)).subscribe(folders => {
      if (folders.length > 0 && !this.selectedFolderId.getValue()) {
        // No folder selected, select "All Notes" by default
        this.onFolderSelected(null);
      }
    });
  }

  @HostListener('window:resize', ['$event'])
  onResize(event?: Event) {
    this.checkIfMobile();
  }

  private checkIfMobile() {
    this.isMobileView = window.innerWidth <= 992;
    this.isSmallMobileView = window.innerWidth <= 768;
    if (!this.isSmallMobileView) {
      this.isSidebarVisible = false;
    }
  }

  toggleSidebar() {
    this.isSidebarVisible = !this.isSidebarVisible;
  }

  onFolderSelected(folderId: string | null): void {
    this.selectedFolderId.next(folderId);
    this.selectedNoteId.next(null);
    if (this.isMobileView) {
      this.isNoteDetailVisible = false;
    }
    if (this.isSmallMobileView) {
      this.isSidebarVisible = false;
    }
  }

  onNoteSelected(noteId: string): void {
    this.selectedNoteId.next(noteId);
    if (this.isMobileView) {
      this.isNoteDetailVisible = true;
    }
  }

  hideNoteDetail(): void {
    this.isNoteDetailVisible = false;
    // Optionally deselect the note
    this.selectedNoteId.next(null);
  }

  onNewNote(): void {
    const folderId = this.selectedFolderId.getValue();
    if (folderId) {
      this.noteService.createNote(folderId).subscribe(newNote => {
        this.selectedNoteId.next(newNote.id);
        if (this.isMobileView) {
          this.isNoteDetailVisible = true;
        }
      });
    }
  }

  onUpdateNote(note: Partial<Note>): void {
    this.noteService.updateNote(note).subscribe();
  }

  onDeleteNote(noteId: string): void {
    this.noteService.deleteNote(noteId).subscribe(() => {
        if (this.selectedNoteId.getValue() === noteId) {
            this.selectedNoteId.next(null);
            if (this.isMobileView) {
              this.isNoteDetailVisible = false;
            }
        }
    });
  }

  onNewFolder(name: string): void {
    this.folderService.addFolder(name).subscribe(newFolder => {
        this.selectedFolderId.next(newFolder.id);
    });
  }

   onDeleteFolder(folderId: string): void {
    this.folderService.deleteFolder(folderId).subscribe(() => {
        this.noteService.deleteNotesByFolder(folderId).subscribe(() => {
            if (this.selectedFolderId.getValue() === folderId) {
                this.folders$.pipe(take(1)).subscribe(folders => {
                    this.selectedFolderId.next(folders.length > 0 ? folders[0].id : null);
                });
            }
        });
    });
  }

  onUpdateFolder(folder: { id: string, name: string }): void {
    this.folderService.updateFolder(folder.id, folder.name).subscribe();
  }
}
