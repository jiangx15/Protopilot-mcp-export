
import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FolderService } from '../../services/folder.service';
import { Folder } from '../../models/folder.model';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-folder-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './folder-list.component.html',
  styleUrls: ['./folder-list.component.scss']
})
export class FolderListComponent implements OnInit {
  folders$: Observable<Folder[]> | undefined;
  @Output() folderSelected = new EventEmitter<string | null>();
  @Output() addNoteClicked = new EventEmitter<void>();
  selectedFolderId: string | null = null;

  constructor(private folderService: FolderService) { }

  ngOnInit(): void {
    this.folders$ = this.folderService.folders$;
  }

  selectFolder(folderId: string | null): void {
    this.selectedFolderId = folderId;
    this.folderSelected.emit(folderId);
  }

  addNewFolder(): void {
    const folderName = prompt('Enter new folder name:');
    if (folderName) {
      this.folderService.addFolder(folderName).subscribe();
    }
  }

  onAddNoteClick(): void {
    this.addNoteClicked.emit();
  }
}
