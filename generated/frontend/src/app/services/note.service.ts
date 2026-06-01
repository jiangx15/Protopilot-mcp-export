
import { Injectable } from '@angular/core';
import { BehaviorSubject, of, Observable } from 'rxjs';
import { catchError, tap, map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { Note } from '../models/note.model';

const MOCK_NOTES: Note[] = [
  {
    id: 'note-1',
    title: 'Meeting Notes',
    content: '<h1>Team Sync</h1><p>Discussed Q3 roadmap. Action items assigned.</p>',
    folderId: 'folder-2',
    createdAt: new Date(2023, 10, 15).toISOString(),
    updatedAt: new Date(2023, 10, 15).toISOString(),
  },
  {
    id: 'note-2',
    title: 'Grocery List',
    content: '<ul><li>Milk</li><li>Bread</li><li>Cheese</li></ul>',
    folderId: 'folder-1',
    createdAt: new Date(2023, 10, 16).toISOString(),
    updatedAt: new Date(2023, 10, 16).toISOString(),
  },
  {
    id: 'note-3',
    title: 'Brainstorming Session',
    content: '<p>Idea 1: New feature for app. Idea 2: Marketing campaign.</p>',
    folderId: 'folder-3',
    createdAt: new Date(2023, 10, 17).toISOString(),
    updatedAt: new Date(2023, 10, 18).toISOString(),
  },
  {
    id: 'note-4',
    title: 'Japan Itinerary',
    content: '<h2>Tokyo</h2><p>Visit Shibuya Crossing.</p><h2>Kyoto</h2><p>Explore Gion district.</p>',
    folderId: 'folder-4',
    createdAt: new Date(2023, 10, 20).toISOString(),
    updatedAt: new Date(2023, 10, 20).toISOString(),
  },
    {
    id: 'note-5',
    title: 'Project Proposal',
    content: '<h3>Project X</h3><p>Initial draft of the proposal document.</p>',
    folderId: 'folder-2',
    createdAt: new Date(2023, 11, 1).toISOString(),
    updatedAt: new Date(2023, 11, 2).toISOString(),
  },
];

@Injectable({
  providedIn: 'root'
})
export class NoteService {
  private _notesSubject = new BehaviorSubject<Note[]>([...MOCK_NOTES]);
  notes$ = this._notesSubject.asObservable();

  constructor(private http: HttpClient) {
    this.getNotes().subscribe();
  }

  getNotes(): Observable<Note[]> {
    return this.http.get<Note[]>('/api/notes').pipe(
      tap(notes => this._notesSubject.next(notes)),
      catchError(() => {
        return of(this._notesSubject.getValue());
      })
    );
  }

  getNoteById(id: string): Observable<Note | undefined> {
    return this.http.get<Note>('/api/notes/' + id).pipe(
      catchError(() => {
        const note = this._notesSubject.getValue().find(n => n.id === id);
        return of(note);
      })
    );
  }

  createNote(folderId: string | null): Observable<Note> {
    const newNote: Partial<Note> = {
      title: 'Untitled Note',
      content: '',
      folderId: folderId,
    };
    return this.http.post<Note>('/api/notes', newNote).pipe(
      tap(created => {
        const currentNotes = this._notesSubject.getValue();
        this._notesSubject.next([created, ...currentNotes]);
      }),
      catchError(() => {
        const created = {
            ...newNote,
            id: `note-${Date.now()}`,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        } as Note;
        const currentNotes = this._notesSubject.getValue();
        this._notesSubject.next([created, ...currentNotes]);
        return of(created);
      })
    );
  }

  updateNote(note: Partial<Note>): Observable<Note | undefined> {
    if (!note.id) {
        return of(undefined);
    }
    return this.http.put<Note>('/api/notes/' + note.id, note).pipe(
      tap(updated => {
        const currentNotes = this._notesSubject.getValue();
        const noteIndex = currentNotes.findIndex(n => n.id === updated.id);
        if (noteIndex > -1) {
          const updatedNotes = [...currentNotes];
          updatedNotes[noteIndex] = updated;
          this._notesSubject.next(updatedNotes);
        }
      }),
      catchError(() => {
        const currentNotes = this._notesSubject.getValue();
        const noteIndex = currentNotes.findIndex(n => n.id === note.id);
        if (noteIndex > -1) {
            const updatedNote = { ...currentNotes[noteIndex], ...note, updatedAt: new Date().toISOString() } as Note;
            const updatedNotes = [...currentNotes];
            updatedNotes[noteIndex] = updatedNote;
            this._notesSubject.next(updatedNotes);
            return of(updatedNote);
        }
        return of(undefined);
      })
    );
  }

  deleteNote(id: string): Observable<void> {
    return this.http.delete<void>('/api/notes/' + id).pipe(
      tap(() => {
        const currentNotes = this._notesSubject.getValue();
        this._notesSubject.next(currentNotes.filter(n => n.id !== id));
      }),
      catchError(() => {
        const currentNotes = this._notesSubject.getValue();
        this._notesSubject.next(currentNotes.filter(n => n.id !== id));
        return of(undefined as void);
      })
    );
  }

  deleteNotesByFolder(folderId: string): Observable<void> {
    return this.http.delete<void>('/api/notes?folderId=' + folderId).pipe(
      tap(() => {
        const currentNotes = this._notesSubject.getValue();
        this._notesSubject.next(currentNotes.filter(n => n.folderId !== folderId));
      }),
      catchError(() => {
        const currentNotes = this._notesSubject.getValue();
        this._notesSubject.next(currentNotes.filter(n => n.folderId !== folderId));
        return of(undefined as void);
      })
    );
  }
}
