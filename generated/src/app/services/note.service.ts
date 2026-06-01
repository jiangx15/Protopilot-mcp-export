
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { Note } from '../models/note.model';

const mockNotes: Note[] = [
  {
    id: 'n1',
    title: 'Meeting Notes',
    content: 'Discussed Q3 roadmap and budget.',
    lastModifiedDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    folderId: '2'
  },
  {
    id: 'n2',
    title: 'Grocery List',
    content: 'Milk, Bread, Cheese',
    lastModifiedDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    folderId: '1'
  },
  {
    id: 'n3',
    title: 'Book Ideas',
    content: 'A sci-fi novel about time-traveling librarians.',
    lastModifiedDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    folderId: '3'
  },
    {
    id: 'n4',
    title: 'Personal Goals',
    content: 'Learn to play the guitar.',
    lastModifiedDate: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    folderId: '1'
  },
];

@Injectable({
  providedIn: 'root'
})
export class NoteService {
  private notesSubject = new BehaviorSubject<Note[]>([...mockNotes]);
  notes$ = this.notesSubject.asObservable();

  constructor() { }

  getNotes(folderId?: string | null): Observable<Note[]> {
    const notes = this.notesSubject.getValue();
    if (folderId) {
        return of(notes.filter(n => n.folderId === folderId));
    }
    return of([...notes]);
  }

  addNote(title: string, content: string, folderId: string | null): Observable<Note> {
    const newNote: Note = {
      id: new Date().toISOString(),
      title,
      content,
      lastModifiedDate: new Date().toISOString(),
      folderId
    };
    const currentNotes = this.notesSubject.getValue();
    this.notesSubject.next([...currentNotes, newNote]);
    return of(newNote);
  }

  updateNote(id: string, title: string, content: string): Observable<Note | undefined> {
    const currentNotes = this.notesSubject.getValue();
    const noteToUpdate = currentNotes.find(n => n.id === id);
    if (noteToUpdate) {
      const updatedNote = { ...noteToUpdate, title, content, lastModifiedDate: new Date().toISOString() };
      const updatedNotes = currentNotes.map(n => n.id === id ? updatedNote : n);
      this.notesSubject.next(updatedNotes);
      return of(updatedNote);
    }
    return of(undefined);
  }

  deleteNote(id: string): Observable<void> {
    const currentNotes = this.notesSubject.getValue();
    const updatedNotes = currentNotes.filter(n => n.id !== id);
    this.notesSubject.next(updatedNotes);
    return of(undefined as void);
  }

  deleteNotesByFolder(folderId: string): void {
    const currentNotes = this.notesSubject.getValue();
    const updatedNotes = currentNotes.filter(n => n.folderId !== folderId);
    this.notesSubject.next(updatedNotes);
  }
}
