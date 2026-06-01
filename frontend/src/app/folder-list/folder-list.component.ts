
import { Component, Input, Output, EventEmitter, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Folder } from '../models/folder.model';

@Component({
  selector: 'app-folder-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './folder-list.component.html',
  styleUrls: ['./folder-list.component.scss']
})
export class FolderListComponent {
  @Input() folders: Folder[] = [];
  @Input() selectedFolderId: string | null = null;
  @Output() folderSelected = new EventEmitter<string>();
  @Output() newFolder = new EventEmitter<string>();
  @Output() deleteFolder = new EventEmitter<string>();
  @Output() updateFolder = new EventEmitter<{ id: string, name: string }>();
  @Output() allNotesSelected = new EventEmitter<void>();

  @ViewChild('editInput') editInput!: ElementRef<HTMLInputElement>;

  editingFolderId: string | null = null;
  editedFolderName: string = '';

  constructor(private cdRef: ChangeDetectorRef) {}

  selectFolder(id: string): void {
    if (this.editingFolderId !== id) {
      this.folderSelected.emit(id);
    }
  }

  selectAllNotes(): void {
    this.allNotesSelected.emit();
  }

  promptNewFolder(): void {
    const folderName = prompt('Enter new folder name:');
    if (folderName) {
      this.newFolder.emit(folderName);
    }
  }

  confirmDelete(folderId: string, folderName: string, event: MouseEvent): void {
    event.stopPropagation();
    if (confirm(`Are you sure you want to delete the folder "${folderName}" and all its notes?`)) {
      this.deleteFolder.emit(folderId);
    }
  }

  startEditing(folder: Folder, event: MouseEvent): void {
    event.stopPropagation();
    this.editingFolderId = folder.id;
    this.editedFolderName = folder.name;
    this.cdRef.detectChanges(); // Ensure the input is rendered
    this.editInput.nativeElement.focus();
    this.editInput.nativeElement.select();
  }

  saveEdit(event: Event): void {
    event.stopPropagation();
    if (this.editingFolderId && this.editedFolderName.trim()) {
      this.updateFolder.emit({ id: this.editingFolderId, name: this.editedFolderName.trim() });
      this.cancelEdit();
    }
  }

  cancelEdit(event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    this.editingFolderId = null;
    this.editedFolderName = '';
  }
}
