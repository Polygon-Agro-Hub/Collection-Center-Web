import { CommonModule, DOCUMENT } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, Inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { AuthService } from '../../../services/Auth-service/auth.service';
import { TokenServiceService } from '../../../services/Token/token-service.service';
import { LoadingSpinnerComponent } from '../../../components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, LoadingSpinnerComponent],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  showPassword: boolean = false;
  loginObj: Login;
  disError: any;
  isLoading: boolean = false;
  role!: string;


  constructor(
    private authService: AuthService,
    private http: HttpClient,
    private router: Router,
    private tokenService: TokenServiceService,
    @Inject(DOCUMENT) private document: Document
  ) {
    this.loginObj = new Login();
  }

  ngOnInit() {
    this.tokenService.clearLoginDetails();
    this.clearAllCookies();
  }



  clearAllCookies() {
    const cookies = document.cookie.split(";");

    for (let i = 0; i < cookies.length; i++) {
      const cookie = cookies[i];
      const eqPos = cookie.indexOf("=");
      const name = eqPos > -1 ? cookie.substring(0, eqPos).trim() : cookie.trim();
      document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/";
    }


  }



  onUserNameInput(event: Event) {
    const input = event.target as HTMLInputElement;
    const original = input.value;
    const cleaned = original.replace(/^\s+/, '').toUpperCase();
    const removed = original.length - original.replace(/^\s+/, '').length;
    const start = Math.max((input.selectionStart ?? 0) - removed, 0);
    const end = Math.max((input.selectionEnd ?? 0) - removed, 0);

    if (original !== cleaned) {
      input.value = cleaned;
      input.setSelectionRange(start, end);
    }
    this.loginObj.userName = cleaned;
  }

  onLogin() {
    if (!this.loginObj.userName) {
      Swal.fire({
        icon: 'error',
        title: 'Unsuccessful',
        text: 'Employee ID is Required',
        customClass: {
          popup: 'bg-white dark:bg-[#363636] text-gray-800 dark:text-white rounded-lg',
          title: 'dark:text-white',

        }
      });
    }

    if (!this.loginObj.password) {
      Swal.fire({
        icon: 'error',
        title: 'Unsuccessful',
        text: 'Password is required',
        customClass: {
          popup: 'bg-white dark:bg-[#363636] text-gray-800 dark:text-white rounded-lg',
          title: 'dark:text-white',

        }
      });

    }

    if (!this.loginObj.userName && !this.loginObj.password) {
      Swal.fire({
        icon: 'error',
        title: 'Unsuccessful',
        text: 'Employee ID and Password is required',
        customClass: {
          popup: 'bg-white dark:bg-[#363636] text-gray-800 dark:text-white rounded-lg',
          title: 'dark:text-white',

        }
      });

    }

    if (this.loginObj.password && this.loginObj.userName) {
      this.isLoading = true;
      this.authService.login(this.loginObj.userName, this.loginObj.password).subscribe(
        (res: any) => {
          this.tokenService.saveLoginDetails(
            res.token,
            res.userName,
            res.userId,
            res.role,
            res.expiresIn,
            res.image,
            res.companyImage === null ? '' : res.companyImage,
            res.companyFavicon === null ? '' : res.companyFavicon
          );

          Swal.fire({
            icon: 'success',
            title: 'Logged',
            text: 'Successfully Logged In',
            showConfirmButton: false,
            timer: 1500,

          });

          this.role = res.role;

          setTimeout(() => {
            if (res.updatedPassword == 0) {
              this.router.navigate(['/change-password']);
              this.isLoading = false;
            } else if (res.updatedPassword == 1) {
              if (this.role === 'Collection Centre Manager') {
                this.router.navigate(['/dashbord']);
                this.isLoading = false;
              } else if (this.role === 'Collection Centre Head') {
                this.router.navigate(['/centers']);
                this.isLoading = false;
              } else if (this.role === 'Distribution Centre Head') {
                this.router.navigate(['/distribution-center']);
                this.isLoading = false;
              } else if (this.role === 'Distribution Centre Manager') {
                this.router.navigate(['/distribution-center-dashboard']);
                this.isLoading = false;
              } else {
                this.router.navigate(['/'])
                this.isLoading = false;
              }

            } else {
              Swal.fire({
                icon: 'error',
                title: 'Unsuccessful',
                text: 'Error occurred. Please contact Agro World Admin',
                customClass: {
                  popup: 'bg-white dark:bg-[#363636] text-gray-800 dark:text-white rounded-lg',
                  title: 'dark:text-white',

                }
              });
              this.isLoading = false;
            }
          }, 0);
        },
        (error) => {
          this.isLoading = false;
          console.error('Error updating Market Price', error);
          this.disError = error.error?.error || 'An error occurred. Please try again.';
          Swal.fire({
            icon: 'error',
            title: 'Unsuccessful',
            text: this.disError,
            customClass: {
              popup: 'bg-white dark:bg-[#363636] text-gray-800 dark:text-white rounded-lg',
              title: 'dark:text-white',

            }
          });
        }
      );
    }

  }



  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  changeFavicon(iconUrl: string) {
    const link: HTMLLinkElement = this.document.querySelector("link[rel*='icon']") || this.document.createElement('link');
    link.type = 'image/x-icon';
    link.rel = 'shortcut icon';
    link.href = iconUrl;
    this.document.getElementsByTagName('head')[0].appendChild(link);
  }

}


export class Login {
  userName: string;
  password: string;

  constructor() {
    this.userName = '';
    this.password = '';
  }

}

