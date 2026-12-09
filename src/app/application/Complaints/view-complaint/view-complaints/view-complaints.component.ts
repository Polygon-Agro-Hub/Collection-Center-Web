import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ReceviedComplaintsComponent } from '../recevied-complaints/recevied-complaints.component';
import { SendedComplaintComponent } from '../sended-complaint/sended-complaint.component';
import { ComplaintsService } from '../../../../services/Complaints-Service/complaints.service';
import { ToastAlertService } from '../../../../services/toast-alert/toast-alert.service';
import Swal from 'sweetalert2';
import { SerchableDropdownComponent } from '../../../../components/serchable-dropdown/serchable-dropdown.component';

@Component({
  selector: 'app-view-complaints',
  standalone: true,
  imports: [CommonModule, FormsModule, ReceviedComplaintsComponent, SendedComplaintComponent, SerchableDropdownComponent],
  templateUrl: './view-complaints.component.html',
  styleUrl: './view-complaints.component.css'
})
export class ViewComplaintsComponent implements OnInit {

  isSelectRecevied: boolean = true;
  isSelectSent: boolean = false;
  isAddComplaintOpen: boolean = false;

  category: string = '';
  complaint: string = '';
  isLoading: boolean = false;
  categoryArr: Category[] = [];

  constructor(
    private complaintsService: ComplaintsService,
    private toastSrv: ToastAlertService,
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

  onSubmit() {
    this.isLoading = true;
    if (this.category === '' || this.complaint.trim() === '') {
      this.toastSrv.warning('Please fill out all fields.')
      // alert('Please fill out all fields.');
      this.isLoading = false;
      return;
    }

    // Create the form data object
    const formData = {
      category: this.category,
      complaint: this.complaint.trim(),
    };

    // Send POST request to the backend
    this.complaintsService.submitComplaint(formData).subscribe(
      (response) => {
        if (response.status) {
          this.toastSrv.success('Your complaint was submitted');
          // Reset the form fields
          this.isAddComplaintOpen = false;
          this.category = '';
          this.complaint = '';
          this.isLoading = false;
          this.selectRecevied();

        } else {
          this.isLoading = false;
          this.toastSrv.warning('Please try again')
        }
      },
      (error) => {
        console.error('Error submitting complaint:', error);
        this.isLoading = false;
        this.toastSrv.error('An error occurred while submitting your complaint. Please try again.');
      }
    );
  }

  //not used
  onCancel() {
    Swal.fire({
      title: 'Are you sure?',
      text: 'Do you really want to cancel this form?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, cancel it!',
      cancelButtonText: 'No, Stay On Page',
      customClass: {
        popup: 'bg-white dark:bg-[#363636] text-gray-800 dark:text-white',
        title: 'dark:text-white',
        confirmButton: 'hover:bg-red-600 dark:hover:bg-red-700 focus:ring-red-500 dark:focus:ring-red-800',
        cancelButton: 'hover:bg-blue-600 dark:hover:bg-blue-700 focus:ring-blue-500 dark:focus:ring-blue-800',
        actions: 'gap-2'
      }
    }).then((result) => {
      if (result.isConfirmed) {
        this.isAddComplaintOpen = false;
      }
    });
  }


  fetchAllCategory() {
    this.complaintsService.getComplainCategory().subscribe(
      (res) => {
        this.categoryArr = res;
      }
    )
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