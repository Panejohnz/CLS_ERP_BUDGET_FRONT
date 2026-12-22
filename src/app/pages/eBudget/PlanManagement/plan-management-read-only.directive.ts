import { AfterViewInit, Directive, ElementRef, Input, OnDestroy } from '@angular/core';

@Directive({ selector: '[planManagementReadOnly]' })
export class PlanManagementReadOnlyDirective implements AfterViewInit, OnDestroy {
  @Input() planManagementReadOnly = false;
  private observer?: MutationObserver;
  private blockChanges = (event: Event): void => {
    const target = event.target as HTMLElement | null;
    const action = target?.closest('button, ng-select, select, input[type="checkbox"], input[type="radio"], input[type="file"], [contenteditable="true"]');
    if (action && !action.classList.contains('nav-link') && !action.classList.contains('plan-view-action')) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  };

  constructor(private element: ElementRef<HTMLElement>) {}

  ngAfterViewInit(): void {
    if (!this.planManagementReadOnly) return;
    this.element.nativeElement.addEventListener('click', this.blockChanges, true);
    this.element.nativeElement.addEventListener('keydown', this.blockChanges, true);
    this.applyReadOnly();
    this.observer = new MutationObserver(() => this.applyReadOnly());
    this.observer.observe(this.element.nativeElement, { childList: true, subtree: true });
  }

  private applyReadOnly(): void {
    const root = this.element.nativeElement;
    root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea').forEach(control => {
      if (control.type === 'checkbox' || control.type === 'radio' || control.type === 'file') {
        control.disabled = true;
      } else {
        control.readOnly = true;
      }
    });
    root.querySelectorAll<HTMLSelectElement>('select').forEach(control => control.disabled = true);
    root.querySelectorAll<HTMLElement>('ng-select, [contenteditable]').forEach(control => {
      control.style.pointerEvents = 'none';
      control.setAttribute('tabindex', '-1');
      if (control.hasAttribute('contenteditable')) control.setAttribute('contenteditable', 'false');
    });
    root.querySelectorAll<HTMLButtonElement>('button').forEach(button => {
      if (!button.classList.contains('nav-link') && !button.classList.contains('plan-view-action')) {
        button.disabled = true;
      }
    });
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    this.element.nativeElement.removeEventListener('click', this.blockChanges, true);
    this.element.nativeElement.removeEventListener('keydown', this.blockChanges, true);
  }
}
