
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Note } from '../../models/note.model';
import { NoteService } from '../../services/note.service';
import { BehaviorSubject, Observable, combineLatest, map } from 'rxjs';

@Component({
  selector: 'app-note-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './note-list.component.html',
  styleUrls: ['./note-list.component.scss']
})
export class NoteListComponent implements OnChanges {
  @Input() 
  set selectedFolderId(value: string | null) {
    this.selectedFolderId$.next(value);
  }
  @Output() noteSelected = new EventEmitter<Note>();
  
  notes$: Observable<Note[]>;
  selectedNoteId: string | null = null;
  
  private selectedFolderId$ = new BehaviorSubject<string | null>(null);

  constructor(private noteService: NoteService) {
    this.notes$ = combineLatest([
      this.noteService.notes$,
      this.selectedFolderId$
    ]).pipe(
      map(([notes, folderId]) => {
        const filteredNotes = folderId === null
          ? notes
          : notes.filter(n => n.folderId === folderId);
        return filteredNotes.sort((a, b) => new Date(b.lastModifiedDate).getTime() - new Date(a.lastModifiedDate).getTime());
      })
    );
  }

  ngOnChanges(changes: SimpleChanges): void {
    // This is now handled by the input setter and reactive stream
  }

  selectNote(note: Note): void {
    this.selectedNoteId = note.id;
    this.noteSelected.emit(note);
  }
}
