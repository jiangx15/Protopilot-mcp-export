
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { Folder } from '../models/folder.model';

const mockFolders: Folder[] = [
  { id: '1', name: 'Personal' },
  { id: '2', name: 'Work' },
  { id: '3', name: 'Ideas' },
];

@Injectable({
  providedIn: 'root'
})
export class FolderService {
  private foldersSubject = new BehaviorSubject<Folder[]>([...mockFolders]);
  folders$ = this.foldersSubject.asObservable();

  constructor() { }

  getFolders(): Observable<Folder[]> {
    return of([...this.foldersSubject.getValue()]);
  }

  addFolder(name: string): Observable<Folder> {
    const newFolder: Folder = {
      id: new Date().toISOString(),
      name
    };
    const currentFolders = this.foldersSubject.getValue();
    this.foldersSubject.next([...currentFolders, newFolder]);
    return of(newFolder);
  }

  updateFolder(id: string, name: string): Observable<Folder | undefined> {
    const currentFolders = this.foldersSubject.getValue();
    const folderToUpdate = currentFolders.find(f => f.id === id);
    if (folderToUpdate) {
      const updatedFolder = { ...folderToUpdate, name };
      const updatedFolders = currentFolders.map(f => f.id === id ? updatedFolder : f);
      this.foldersSubject.next(updatedFolders);
      return of(updatedFolder);
    }
    return of(undefined);
  }

  deleteFolder(id: string): Observable<void> {
    const currentFolders = this.foldersSubject.getValue();
    const updatedFolders = currentFolders.filter(f => f.id !== id);
    this.foldersSubject.next(updatedFolders);
    // This also needs to delete notes in this folder
    return of(undefined as void);
  }
}
