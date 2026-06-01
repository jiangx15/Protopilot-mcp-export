
import { Component, Input, Output, EventEmitter, ViewChild, ElementRef, OnChanges, SimpleChanges, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Note } from '../models/note.model';
import { Subject, of } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, tap } from 'rxjs/operators';

@Component({
  selector: 'app-note-detail',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './note-detail.component.html',
  styleUrls: ['./note-detail.component.scss']
})
export class NoteDetailComponent implements OnChanges, AfterViewInit {
  @Input() note: Note | null = null;
  @Output() noteUpdated = new EventEmitter<Partial<Note>>();
  @Output() noteDeleted = new EventEmitter<string>();

  @ViewChild('titleInput') titleInput!: ElementRef<HTMLInputElement>;
  @ViewChild('contentEditor') contentEditor!: ElementRef<HTMLDivElement>;

  private titleChanged = new Subject<string>();
  private contentChanged = new Subject<string>();

  localTitle: string = '';
  savingState: 'idle' | 'saving' | 'saved' = 'idle';
  private saveTimeout: any;

  constructor() {
    const combinedChanges = new Subject<Partial<Note>>();

    this.titleChanged.pipe(debounceTime(500), distinctUntilChanged()).subscribe(title => {
      combinedChanges.next({ title });
    });

    this.contentChanged.pipe(debounceTime(500), distinctUntilChanged()).subscribe(content => {
      combinedChanges.next({ content });
    });

    combinedChanges.pipe(
      tap(() => {
        this.savingState = 'saving';
        clearTimeout(this.saveTimeout);
      }),
      switchMap(changes => {
        if (this.note) {
          this.noteUpdated.emit({ id: this.note.id, ...changes });
        }
        return of(null);
      })
    ).subscribe(() => {
        this.savingState = 'saved';
        this.saveTimeout = setTimeout(() => this.savingState = 'idle', 2000);
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['note'] && this.note) {
      this.localTitle = this.note.title;
      if (this.contentEditor && this.contentEditor.nativeElement.innerHTML !== this.note.content) {
          this.contentEditor.nativeElement.innerHTML = this.note.content;
      }
      this.savingState = 'idle';
      clearTimeout(this.saveTimeout);
    } else if (!this.note) {
        this.localTitle = '';
        if(this.contentEditor) {
            this.contentEditor.nativeElement.innerHTML = '';
        }
    }
  }

  ngAfterViewInit(): void {
      if (this.note) {
          this.contentEditor.nativeElement.innerHTML = this.note.content;
      }
  }

  onTitleInput(title: string): void {
    this.localTitle = title;
    this.titleChanged.next(title);
  }

  onContentInput(event: Event): void {
    const content = (event.target as HTMLDivElement).innerHTML;
    this.contentChanged.next(content);
  }

  confirmDelete(): void {
    if (this.note && confirm(`Are you sure you want to delete "${this.note.title}"?`)) {
      this.noteDeleted.emit(this.note.id);
    }
  }

  execCommand(command: string, value?: string) {
    document.execCommand(command, false, value);
    this.contentEditor.nativeElement.focus();
    this.onContentInput({ target: this.contentEditor.nativeElement } as any);
  }
}
