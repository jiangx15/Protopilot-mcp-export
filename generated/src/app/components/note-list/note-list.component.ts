
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { Note } from '../../models/note.model';
import { NoteService } from '../../services/note.service';
import { Observable, of } from 'rxjs';

@Component({
  selector: 'app-note-list',
  standalone: true,
  imports: [CommonModule, DatePipe],
  templateUrl: './note-list.component.html',
  styleUrls: ['./note-list.component.scss']
})
export class NoteListComponent implements OnInit, OnChanges {
  @Input() selectedFolderId: string | null = null;
  @Output() noteSelected = new EventEmitter<Note>();
  notes$: Observable<Note[]> = of([]);
  selectedNoteId: string | null = null;

  constructor(private noteService: NoteService) { }

  ngOnInit(): void {
    this.loadNotes();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['selectedFolderId']) {
      this.loadNotes();
    }
  }

  loadNotes(): void {
    this.noteService.getNotes(this.selectedFolderId).subscribe(notes => {
        this.notes$ = of(notes.sort((a, b) => new Date(b.lastModifiedDate).getTime() - new Date(a.lastModifiedDate).getTime()));
    });
  }

  selectNote(note: Note): void {
    this.selectedNoteId = note.id;
    this.noteSelected.emit(note);
  }
}
