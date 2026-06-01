
import { Injectable } from '@angular/core';
import { BehaviorSubject, of, Observable } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { Folder } from '../models/folder.model';

const MOCK_FOLDERS: Folder[] = [
  { id: 'folder-1', name: 'Personal' },
  { id: 'folder-2', name: 'Work' },
  { id: 'folder-3', name: 'Ideas' },
  { id: 'folder-4', name: 'Travel Plans' },
];

@Injectable({
  providedIn: 'root'
})
export class FolderService {
  private _foldersSubject = new BehaviorSubject<Folder[]>([...MOCK_FOLDERS]);
  folders$ = this._foldersSubject.asObservable();

  constructor(private http: HttpClient) {
      this.getFolders();
  }

  getFolders(): Observable<Folder[]> {
    this.http.get<Folder[]>('/api/folders').pipe(
      catchError(() => of(this._foldersSubject.getValue()))
    ).subscribe(folders => this._foldersSubject.next(folders));
    return this.folders$;
  }

  addFolder(name: string): Observable<Folder> {
    const newFolder: Partial<Folder> = { name };
    return this.http.post<Folder>('/api/folders', newFolder).pipe(
      tap(created => {
        const currentFolders = this._foldersSubject.getValue();
        this._foldersSubject.next([...currentFolders, created]);
      }),
      catchError(() => {
        const created = { ...newFolder, id: `folder-${Date.now()}` } as Folder;
        const currentFolders = this._foldersSubject.getValue();
        this._foldersSubject.next([...currentFolders, created]);
        return of(created);
      })
    );
  }

  updateFolder(id: string, name: string): Observable<Folder> {
    const updatedFolder: Partial<Folder> = { name };
    return this.http.put<Folder>('/api/folders/' + id, updatedFolder).pipe(
      tap(updated => {
        const currentFolders = this._foldersSubject.getValue();
        const updatedFolders = currentFolders.map(f => f.id === id ? { ...f, ...updated } : f);
        this._foldersSubject.next(updatedFolders);
      }),
      catchError(() => {
        const currentFolders = this._foldersSubject.getValue();
        const updatedFolders = currentFolders.map(f => f.id === id ? { ...f, name: name } : f);
        this._foldersSubject.next(updatedFolders);
        return of(updatedFolders.find(f => f.id === id)!);
      })
    );
  }

  deleteFolder(id: string): Observable<void> {
    return this.http.delete<void>('/api/folders/' + id).pipe(
      tap(() => {
        const currentFolders = this._foldersSubject.getValue();
        this._foldersSubject.next(currentFolders.filter(f => f.id !== id));
      }),
      catchError(() => {
        const currentFolders = this._foldersSubject.getValue();
        this._foldersSubject.next(currentFolders.filter(f => f.id !== id));
        return of(undefined as void);
      })
    );
  }
}
