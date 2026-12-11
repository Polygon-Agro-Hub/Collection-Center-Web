import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CchReceviedComplaintComponent } from '../cch-recevied-complaint/cch-recevied-complaint.component';
import { CchSendComplaintComponent } from '../cch-send-complaint/cch-send-complaint.component';
import { ComplaintsService } from '../../../../services/Complaints-Service/complaints.service';
import { ToastAlertService } from '../../../../services/toast-alert/toast-alert.service';
import { LoadingSpinnerComponent } from '../../../../components/loading-spinner/loading-spinner.component';
import { SerchableDropdownComponent } from '../../../../components/serchable-dropdown/serchable-dropdown.component';

@Component({
  selector: 'app-cch-view-complaint',
  standalone: true,
  imports: [CommonModule, FormsModule, CchReceviedComplaintComponent, CchSendComplaintComponent, SerchableDropdownComponent, LoadingSpinnerComponent],
  templateUrl: './cch-view-complaint.component.html',
  styleUrl: './cch-view-complaint.component.css'
})
export class CchViewComplaintComponent implements OnInit {
  isSelectRecevied: boolean = true;
  isSelectSent: boolean = false;
  isAddComplaintOpen: boolean = false;
  categoryArr: Category[] = [];

  category: string = '';
  complaint: string = '';


  isLoading: boolean = false;

  constructor(
    private complaintsService: ComplaintsService,
    private toastSrv: ToastAlertService
  ) { }

  ngOnInit(): void {
    this.fetchAllCategory();
  }

  get categoryDropdownItems() {
    return this.categoryArr.map(cat => ({
      value: cat.id.toString(),
      label: cat.categoryEnglish,
      disabled: false
    }));
  }

  // 5. Add selection change handler
  onCategorySelectionChange(selectedValue: string) {
    this.category = selectedValue || '';
  }

  onSubmit() {
    if (this.category === '' || this.complaint.trim() === '') {
      this.toastSrv.warning('Please fill out all fields.')
      return;
    }

    this.isLoading = true;

    const formData = {
      category: this.category,
      complaint: this.complaint.trim(),
    };

    this.complaintsService.submitCCHComplaint(formData).subscribe(
      (response) => {
        if (response.status) {
          this.toastSrv.success('Your complaint was submitted');
          this.isAddComplaintOpen = false;
          this.category = '';
          this.complaint = '';
          this.isLoading = false;
        } else {
          this.isLoading = false;
          this.toastSrv.warning('Please try again')
        }
        this.isLoading = false;

      },
      (error) => {
        this.isLoading = false;
        console.error('Error submitting complaint:', error);
        this.toastSrv.error('An error occurred while submitting your complaint. Please try again.');
      }
    );
  }

  selectRecevied() {
    this.isSelectRecevied = true;
    this.isSelectSent = false;
  }

  selectSent() {
    this.isSelectRecevied = false;
    this.isSelectSent = true;
  }

  closeAddComplaint() {
    this.isAddComplaintOpen = false;
    this.category = '';
    this.complaint = '';
  }

  openAddComplaint() {
    this.isAddComplaintOpen = true;
  }


  fetchAllCategory() {
    this.complaintsService.getComplainCategory().subscribe(
      (res) => {
        this.categoryArr = res;
      }
    )
  }

  onTrimInput(event: Event): void {
    const inputElement = event.target as HTMLTextAreaElement;
    const trimmedValue = inputElement.value.trimStart();
    this.complaint = trimmedValue;
    inputElement.value = trimmedValue;
  }


  capitalizeFirstLetter(event: Event) {
    const el = event.target as HTMLTextAreaElement;
    const original = el.value;
    const start = el.selectionStart ?? 0;
    const end = el.selectionEnd ?? 0;

    // Remove leading spaces only (trailing spaces/newlines are needed while typing)
    const trimmed = original.trimStart();
    const removed = original.length - trimmed.length;

    // Capitalize only when the user just typed the first letter
    // (not when deleting it, or when leading spaces are trimmed)
    const formatted = this.isTypingFirstLetter(event, original)
      ? trimmed.charAt(0).toUpperCase() + trimmed.slice(1)
      : trimmed;

    if (formatted !== original) {
      // Update the field directly and restore the cursor so it doesn't jump to the end
      el.value = formatted;
      el.setSelectionRange(Math.max(0, start - removed), Math.max(0, end - removed));
    }

    this.complaint = formatted;
  }

  /**
   * True only when this input event typed (or inserted) the field's first non-space character.
   * Deleting a character, or typing a space in front of existing text, returns false,
   * so the letter that becomes first is left as the user typed it.
   */
  private isTypingFirstLetter(event: Event, rawValue: string): boolean {
    const inputEvent = event as InputEvent;
    if (!inputEvent.inputType?.startsWith('insert') || !inputEvent.data) {
      return false;
    }

    const leadingSpaces = rawValue.length - rawValue.trimStart().length;
    const caret = (event.target as HTMLTextAreaElement | HTMLInputElement).selectionStart ?? rawValue.length;
    const insertedFrom = caret - inputEvent.data.length;

    // The first non-space character must be inside the text just inserted
    return insertedFrom <= leadingSpaces && leadingSpaces < caret && !/^\s/.test(rawValue.charAt(leadingSpaces));
  }


}

class Category {
  id!: number;
  categoryEnglish!: string
}
