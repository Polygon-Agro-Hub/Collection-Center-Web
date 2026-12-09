import { CommonModule } from '@angular/common';
import { Component, OnInit, HostListener, ElementRef, ViewChild, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, NgForm, ReactiveFormsModule } from '@angular/forms';
import Swal from 'sweetalert2';
import { ManageOfficersService } from '../../../services/manage-officers-service/manage-officers.service';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { ToastAlertService } from '../../../services/toast-alert/toast-alert.service';
import { TokenServiceService } from '../../../services/Token/token-service.service';
import { LoadingSpinnerComponent } from '../../../components/loading-spinner/loading-spinner.component';
import { HttpClient } from '@angular/common/http';
import { Location } from '@angular/common';
import { DistributedManageOfficersService } from '../../../services/Distributed-manage-officers-service/distributed-manage-officers.service';
import { SerchableDropdownComponent } from '../../../components/serchable-dropdown/serchable-dropdown.component';
import { Country, COUNTRIES } from '../../../../assets/country-data';
import { JOB_ROLE_TYPES, JobRoleTypes } from '../../../../assets/job-roles-data';
import { CustomDatepickerComponent } from '../../../components/custom-datepicker/custom-datepicker.component';
import { filter, firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-edit-distributed-officer',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, CustomDatepickerComponent, LoadingSpinnerComponent, SerchableDropdownComponent],
  templateUrl: './edit-distributed-officer.component.html',
  styleUrl: './edit-distributed-officer.component.css'
})
export class EditDistributedOfficerComponent implements OnInit {
  @ViewChild('scrollTarget') scrollTarget!: ElementRef;

  today = new Date();
  personalData: Personal = new Personal();
  centerArr: Center[] = [];
  managerArr: Manager[] = [];
  driverObj: Drivers = new Drivers()

  allowedPrefixes = ['70', '71', '72', '75', '76', '77', '78'];
  isPhoneInvalidMap: { [key: string]: boolean } = {
    phone01: false,
    phone02: false,
  };

  languages: string[] = ['Sinhala', 'English', 'Tamil'];
  selectedPage: 'pageOne' | 'pageTwo' | 'pageThree' = 'pageOne';
  lastID!: number
  itemId: number | null = null;
  officerId!: number
  editOfficerId!: number
  selectJobRole!: string
  UpdatelastID!: string
  upateEmpID!: string
  selectedLanguages: string[] = [];

  centerId!: number;

  // null = not yet validated (treated as no value, same as true); false = a language is selected.
  languagesRequired: boolean | null = null;

  selectedFileName!: string
  selectedImage: string | ArrayBuffer | null = null;
  selectedFile: File | null = null;

  logingRole: string | null = null;
  ExistirmId!: number;
  isLoading: boolean = true;

  banks: Bank[] = [];
  branches: Branch[] = [];
  selectedBankId: number | null = null;
  selectedBranchId: number | null = null;
  allBranches: BranchesData = {};

  bankItems: { value: number; label: string }[] = [];
  branchItems: { value: number; label: string }[] = [];

  invalidFields: Set<string> = new Set();
  naviPath!: string
  isFromDistributionCenter = false;
  private destroyRef = inject(DestroyRef);

  countries: Country[] = COUNTRIES;
  selectedCountry1: Country | null = null;
  selectedCountry2: Country | null = null;

  dropdownOpen = false;
  dropdownOpen2 = false;

  filteredCenterArr: Center[] = [];
  filteredManagerArr: Manager[] = [];

  centreDropdownOpen = false;
  selectedCenterName: string = "";
  selectedManager: string = "";
  managerDropdownOpen = false;

  selectedManagerName: string = "";

  isPopupVisible: boolean = false;

  isJobRoleOpen = false;

  jobRoles: string[] = [];
  jobRoleTypes: JobRoleTypes = JOB_ROLE_TYPES;

  jobRoleInputTouched = false;
  vehicleTypeDropdownOpen = false;
  vehicleTypeTouched = false;

  drvCatArr: DriverCategory[] = [];

  selectVehicletype: any = { name: '', capacity: '' };

  licenseFrontImageFileName!: string;
  licenseFrontImagePreview: string | ArrayBuffer | null = null;
  licenseFrontImageFile: File | null = null;

  licenseBackImageFileName!: string;
  licenseBackImagePreview: string | ArrayBuffer | null = null;
  licenseBackImageFile: File | null = null;

  insurenceFrontImageFileName!: string;
  insurenceFrontImagePreview: string | ArrayBuffer | null = null;
  insurenceFrontImageFile: File | null = null;

  insurenceBackImageFileName!: string;
  insurenceBackImagePreview: string | ArrayBuffer | null = null;
  insurenceBackImageFile: File | null = null;

  vehicleFrontImageFileName!: string;
  vehicleFrontImagePreview: string | ArrayBuffer | null = null;
  vehicleFrontImageFile: File | null = null;

  vehicleBackImageFileName!: string;
  vehicleBackImagePreview: string | ArrayBuffer | null = null;
  vehicleBackImageFile: File | null = null;

  vehicleSideAImageFileName!: string;
  vehicleSideAImagePreview: string | ArrayBuffer | null = null;
  vehicleSideAImageFile: File | null = null;

  vehicleSideBImageFileName!: string;
  vehicleSideBImagePreview: string | ArrayBuffer | null = null;
  vehicleSideBImageFile: File | null = null;

  isAppireImgValidation: boolean = false;

  insExpDateTouched = false;

  constructor(
    private ManageOficerSrv: ManageOfficersService,
    private router: Router,
    private route: ActivatedRoute,
    private toastSrv: ToastAlertService,
    private tokenSrv: TokenServiceService,
    private http: HttpClient,
    private location: Location,
    private DistributedManageOfficerSrv: DistributedManageOfficersService

  ) {
    this.logingRole = tokenSrv.getUserDetails().role
    const defaultCountry = this.countries.find(c => c.code === 'lk') || null;
    this.selectedCountry1 = defaultCountry;
    this.selectedCountry2 = defaultCountry;

  }

  districts = [
    { name: 'Ampara', province: 'Eastern' },
    { name: 'Anuradhapura', province: 'North Central' },
    { name: 'Badulla', province: 'Uva' },
    { name: 'Batticaloa', province: 'Eastern' },
    { name: 'Colombo', province: 'Western' },
    { name: 'Galle', province: 'Southern' },
    { name: 'Gampaha', province: 'Western' },
    { name: 'Hambantota', province: 'Southern' },
    { name: 'Jaffna', province: 'Northern' },
    { name: 'Kalutara', province: 'Western' },
    { name: 'Kandy', province: 'Central' },
    { name: 'Kegalle', province: 'Sabaragamuwa' },
    { name: 'Kilinochchi', province: 'Northern' },
    { name: 'Kurunegala', province: 'North Western' },
    { name: 'Mannar', province: 'Northern' },
    { name: 'Matale', province: 'Central' },
    { name: 'Matara', province: 'Southern' },
    { name: 'Monaragala', province: 'Uva' },
    { name: 'Mullaitivu', province: 'Northern' },
    { name: 'Nuwara Eliya', province: 'Central' },
    { name: 'Polonnaruwa', province: 'North Central' },
    { name: 'Puttalam', province: 'North Western' },
    { name: 'Rathnapura', province: 'Sabaragamuwa' },
    { name: 'Trincomalee', province: 'Eastern' },
    { name: 'Vavuniya', province: 'Northern' },
  ];

  districtItems = this.districts.map(d => ({ value: d.name, label: d.name }));

  lightVehicleTypes = [
    { name: 'Mahindra Bollero', capacity: 272 },
    { name: 'Dimo Batta', capacity: 750 },
    { name: 'Three Wheeler', capacity: 100 },
  ]

  heavyVehicleTypes = [
    { name: 'Double Cab Pickup (4x4)', capacity: 900 },
    { name: 'Isuzu Elf / Canter Lorry', capacity: 3000 },
    { name: 'Lorry (6-8 Ton)', capacity: 7500 },
  ]

  get VehicleTypes() {
    return this.personalData.jobRole === this.jobRoleTypes.heavyWeightDriver
      ? this.heavyVehicleTypes
      : this.lightVehicleTypes;
  }

  ngOnInit(): void {
    this.loadBanks();
    this.loadBranches();
    this.getAllCenters();
    this.editOfficerId = this.route.snapshot.params['id'];
    this.centerId = this.route.snapshot.params['centerId'];

    // Driver categories must be loaded before the officer is fetched, otherwise
    // the searchable dropdown's writeValue() runs against an empty items list
    // and personalData.drvCategory never gets matched to an item.
    this.getAllDriverCategory().then(() => {
      this.fetchOffierById(this.editOfficerId);
    });

    this.trackUrlSegments();
    this.setActiveTabFromRoute()

    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => this.trackUrlSegments());
  }

  // e.g. /distribution-center/edit-distribution-officer/232 -> drivers are not allowed
  private trackUrlSegments(): void {
    const segments = this.router.parseUrl(this.router.url).root.children['primary']?.segments.map(s => s.path) ?? [];
    const editIndex = segments.indexOf('edit-distribution-officer');
    this.isFromDistributionCenter = editIndex > 0 && segments[editIndex - 1] === 'distribution-center';
    this.setJobRoles();
  }

  isDriverRole(role: string | null | undefined): boolean {
    return role === this.jobRoleTypes.lightWeightDriver || role === this.jobRoleTypes.heavyWeightDriver;
  }

  setJobRoles() {
    if (this.logingRole === 'Distribution Centre Manager') {
      // Only allow Collection Officer
      this.jobRoles = ['Distribution Officer', this.jobRoleTypes.lightWeightDriver, this.jobRoleTypes.heavyWeightDriver];
    }
    else if (this.logingRole === 'Distribution Centre Head') {
      // Allow all roles
      this.jobRoles = [
        'Distribution Centre Manager',
        'Distribution Officer',
        this.jobRoleTypes.lightWeightDriver,
        this.jobRoleTypes.heavyWeightDriver
      ];
    }
    else {
      // Default (if needed)
      this.jobRoles = [];
    }

    if (this.isFromDistributionCenter) {
      this.jobRoles = this.jobRoles.filter(role => !this.isDriverRole(role));
    }
  }

  toggleJobRoleDropdown() {
    this.centreDropdownOpen = false;
    this.managerDropdownOpen = false;
    this.isJobRoleOpen = !this.isJobRoleOpen;
    this.jobRoleInputTouched = true;
  }

  getJobRole(role: string) {
    this.personalData.jobRole = role;
    if (this.selectVehicletype?.name && !this.VehicleTypes.some(v => v.name === this.selectVehicletype.name)) {
      this.selectVehicletype = { name: '', capacity: '' };
      this.vehicleChange();
    }
    if (this.isDriverRole(this.personalData.jobRole)) {
      this.personalData.firstNameSinhala = '';
      this.personalData.lastNameSinhala = ''
      this.personalData.firstNameTamil = ''
      this.personalData.lastNameTamil = ''
    }
    this.isJobRoleOpen = false;
    this.jobRoleInputTouched = true;
  }

  getAllDriverCategory(): Promise<void> {
    this.isLoading = true;
    return new Promise((resolve) => {
      this.DistributedManageOfficerSrv.getDriverCategory().subscribe(
        (res) => {
          this.drvCatArr = res
          resolve();
        }
      )
    });
  }

  get driverCategoryDropdownItems() {
    return this.drvCatArr.map(cat => ({
      value: cat.id.toString(),
      label: cat.catName,
      disabled: false
    }));
  }

  onDriverCategorySelectionChange(selectedValue: string) {
    this.personalData.drvCategory = selectedValue || '';
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (!target.closest('.relative')) {
      this.isJobRoleOpen = false;
    }
  }

  onSearchInput(event: Event) {
    const input = event.target as HTMLInputElement;
    const value = input.value.toLowerCase();
    this.filteredCenterArr = this.centerArr.filter(c => {
      const combined1 = `${c.regCode}-${c.centerName}`.toLowerCase();
      const combined2 = `${c.regCode} - ${c.centerName}`.toLowerCase();
      return combined1.includes(value) || combined2.includes(value);
    }
    );
  }

  isSelected(item: any): boolean {
    return this.selectedCenterName === `${item.regCode} - ${item.centerName}`;
  }

  toggleDropdown() {
    this.isJobRoleOpen = false;
    this.managerDropdownOpen = false;
    this.centreDropdownOpen = !this.centreDropdownOpen;
  }

  toggleManagerDropdown() {
    this.isJobRoleOpen = false;
    this.centreDropdownOpen = false;
    this.managerDropdownOpen = !this.managerDropdownOpen;
  }

  selectCenter(item: Center) {
    this.personalData.centerId = item.id;
    this.selectedCenterName = item.regCode + ' - ' + item.centerName;
    this.centreDropdownOpen = false; // close dropdown
    this.filteredCenterArr = [...this.centerArr]; // show full list next time
    const searchInput = document.querySelector<HTMLInputElement>('.dropdown-search-input');
    if (searchInput) {
      searchInput.value = '';
    }

    this.changeCenter();
  }

  onManagerSearchInput(event: Event) {
    const input = event.target as HTMLInputElement;
    const value = input.value.toLowerCase().trim(); // remove leading/trailing spaces
    this.filteredManagerArr = this.managerArr.filter(m => {
      const fullName = `${m.empId}-${m.firstNameEnglish} ${m.lastNameEnglish}`.toLowerCase();
      const fullName2 = `${m.empId} - ${m.firstNameEnglish} ${m.lastNameEnglish}`.toLowerCase();
      return fullName.includes(value) || fullName2.includes(value);
    }
    );

  }


  selectManager(item: Manager) {

    this.personalData.irmId = item.id;
    this.selectedManager = item.empId + ' - ' + item.firstNameEnglish + ' ' + item.lastNameEnglish;
    this.managerDropdownOpen = false; // close dropdown
    this.filteredManagerArr = [...this.managerArr]; // show full list next time
    const searchInput = document.querySelector<HTMLInputElement>('.dropdown-manager-search-input');
    if (searchInput) {
      searchInput.value = '';
    }
  }


  selectCountry1(country: Country) {
    this.selectedCountry1 = country;
    this.personalData.phoneCode01 = country.dialCode;
    this.dropdownOpen = false;
  }

  selectCountry2(country: Country) {
    this.selectedCountry2 = country;
    this.personalData.phoneCode01 = country.dialCode;
    this.dropdownOpen2 = false;
  }

  // get flag
  getFlagUrl(code: string): string {
    return `https://flagcdn.com/24x18/${code}.png`;
  }

  fetchOffierById(id: number) {
    this.isLoading = true;
    this.DistributedManageOfficerSrv.getOfficerById(id).subscribe(
      (res: any) => {

        this.personalData = res.officerData.collectionOfficer;
        this.personalData.conformAccNumber = this.personalData.accNumber
        this.ExistirmId = res.officerData.irmId;
        this.personalData.jobRole = res.officerData.collectionOfficer.jobRole
        this.personalData.previousjobRole = res.officerData.collectionOfficer.jobRole;
        this.personalData.previousEmpId = res.officerData.collectionOfficer.empIdPrefix
        this.selectedCenterName = (res.officerData.collectionOfficer.centerId && res.officerData.collectionOfficer.regCode && res.officerData.collectionOfficer.centerName)
          ? res.officerData.collectionOfficer.regCode + ' - ' + res.officerData.collectionOfficer.centerName
          : ''

        if (res.officerData.collectionOfficer.irmId != null) {
          this.selectedManager = res.managerName.empId + ' - ' + res.managerName.firstNameEnglish + ' ' + res.managerName.lastNameEnglish
        }

        this.getUpdateLastID(res.officerData.collectionOfficer.jobRole);
        this.personalData.previousQR = this.personalData.QRcode;
        this.personalData.previousImage = this.personalData.image;
        this.driverObj = res.officerData.driver;
        this.driverObj.insExpDate = this.formatDateForInput(this.driverObj.insExpDate);
        this.selectVehicletype = this.VehicleTypes.find(
          (v) => v.name === this.driverObj.vType && v.capacity === this.driverObj.vCapacity
        );

        this.driverObj.confirmLicNo = res.officerData.driver.licNo || '';
        this.driverObj.confirmInsNo = res.officerData.driver.insNo || '';
        this.driverObj.confirmVRegNo = res.officerData.driver.vRegNo || '';

        // Initialize languages as a comma-separated string if it's not already in that format
        if (Array.isArray(this.personalData.languages)) {
          this.personalData.languages = this.personalData.languages.join(',');
        } else if (!this.personalData.languages) {
          this.personalData.languages = '';
        }
        this.validateLanguages();

        // driverCategoryDropdownItems values are stringified ids; coerce so the
        // searchable dropdown's writeValue() strict-equality match succeeds.
        if (this.personalData.drvCategory != null) {
          this.personalData.drvCategory = this.personalData.drvCategory.toString();
        }

        this.selectJobRole = res.officerData.collectionOfficer.jobRole;
        this.getAllManagers();

        // Load banks and branches data first, then match existing data
        this.loadBanksAndBranches().then(() => {
          this.matchExistingBankToDropdown();
        });

        this.isLoading = false;
      }
    );
  }

  validateSriLankanPhone(input: string, key: string): void {
    if (!input) {
      this.isPhoneInvalidMap[key] = false;
      return;
    }

    const firstDigit = input.charAt(0);
    const prefix = input.substring(0, 2);
    const isValidPrefix = this.allowedPrefixes.includes(prefix);
    const isValidLength = input.length === 9;

    if (input.length === 9 && isValidPrefix) {
      this.isPhoneInvalidMap[key] = false;
      return;
    }

    this.isPhoneInvalidMap[key] = false;
  }

  formatDateForInput(date: string | Date): string {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }


  private setActiveTabFromRoute(): void {
    const currentPath = this.router.url.split('?')[0];
    // Extract the first segment after the initial slash
    this.naviPath = currentPath.split('/')[1];
  }


  getUpdateLastID(role: string): Promise<string> {
    return new Promise((resolve, reject) => {
      this.ManageOficerSrv.getForCreateId(role).subscribe(
        (res) => {
          let lastId;
          if (this.selectJobRole === this.personalData.jobRole) {
            lastId = this.personalData.empId;
            this.UpdatelastID = lastId;

          } else {
            this.UpdatelastID = res.result.empId;
            lastId = res.result.empId
          }
          ;
          resolve(lastId);
        },
        (error) => {
          console.error('Error fetching last ID:', error);
          reject(error);
        }
      );
    });
  }

  onCheckboxChange(lang: string, event: any) {
    if (event.target.checked) {
      if (this.personalData.languages) {
        if (!this.personalData.languages.includes(lang)) {
          this.personalData.languages += this.personalData.languages ? `,${lang}` : lang;
        }
      } else {
        this.personalData.languages = lang;
      }
    } else {
      const languagesArray = this.personalData.languages.split(',');
      const index = languagesArray.indexOf(lang);
      if (index !== -1) {
        languagesArray.splice(index, 1);
      }
      this.personalData.languages = languagesArray.join(',');
    }

    this.validateLanguages();
  }

  validateLanguages() {
    this.languagesRequired = !this.personalData.languages || this.personalData.languages.trim() === '';
  }

  nextForm(page: 'pageOne' | 'pageTwo' | 'pageThree') {

    this.selectedPage = page;
    setTimeout(() => {
      this.scrollToTop();
    }, 0);
  }

  scrollToTop() {
    if (this.scrollTarget) {
      this.scrollTarget.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  triggerFileInput(event: Event): void {
    event.preventDefault();
    const fileInput = document.getElementById('imageUpload');
    fileInput?.click();
  }


  onFileSelected(event: any): void {
    this.imageLoadError = false;
    const file: File = event.target.files[0];

    if (file) {

      const fileExtension = file.name.split('.').pop()?.toLowerCase();
      const allowedExtensions = ['jpg', 'jpeg', 'png'];

      if (!fileExtension || !allowedExtensions.includes(fileExtension)) {
        this.toastSrv.error('Only JPEG, JPG and PNG files are allowed');
        this.selectedFile = null;
        this.selectedFileName = '';
        event.target.value = '';
        return;
      }

      if (file.size > 3 * 1024 * 1024) {
        this.toastSrv.error('File size should not exceed 3MB');
        this.selectedFile = null;
        this.selectedFileName = '';
        event.target.value = '';
        return;
      }

      const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
      if (!allowedTypes.includes(file.type)) {
        this.toastSrv.error('Only JPEG, JPG and PNG files are allowed');
        this.selectedFile = null;
        this.selectedFileName = '';
        event.target.value = '';
        return;
      }

      this.selectedFile = file;
      this.selectedFileName = file.name;

      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.selectedImage = e.target.result;
        this.imageLoadError = false;
      };
      reader.readAsDataURL(file);
    }
  }

  onDistrictChange(districtName: string | null) {
    if (this.itemId !== null) return; // keep your original guard

    const selected = this.districts.find(d => d.name === districtName || '');
    this.personalData.province = selected ? selected.province : '';
  }

  private async uploadChangedImages(): Promise<void> {
    const uploads: Promise<void>[] = [];

    if (this.selectedFile) {
      uploads.push(
        firstValueFrom(this.DistributedManageOfficerSrv.uploadOfficerImage(this.selectedFile, 'profile'))
          .then(res => { this.personalData.image = res.url; })
      );
    }

    if (this.isDriverRole(this.personalData.jobRole)) {
      const driverUploads: [File | null, keyof Drivers, string][] = [
        [this.licenseFrontImageFile, 'licFrontImg', 'licFront'],
        [this.licenseBackImageFile, 'licBackImg', 'licBack'],
        [this.insurenceFrontImageFile, 'insFrontImg', 'insFront'],
        [this.insurenceBackImageFile, 'insBackImg', 'insBack'],
        [this.vehicleFrontImageFile, 'vehFrontImg', 'vehFront'],
        [this.vehicleBackImageFile, 'vehBackImg', 'vehBack'],
        [this.vehicleSideAImageFile, 'vehSideImgA', 'vehSideA'],
        [this.vehicleSideBImageFile, 'vehSideImgB', 'vehSideB'],
      ];

      for (const [file, field, type] of driverUploads) {
        if (file) {
          uploads.push(
            firstValueFrom(this.DistributedManageOfficerSrv.uploadOfficerImage(file, type))
              .then(res => { (this.driverObj as any)[field] = res.url; })
          );
        }
      }
    }

    await Promise.all(uploads);
  }

  private showDuplicateErrorDialog(errors: string[]): void {
    const messages = errors.map((err: string) => {
      switch (err) {
        case 'NIC':
          return 'The NIC number is already registered.';
        case 'Email':
          return 'Email already exists.';
        case 'PhoneNumber01':
          return 'Mobile Number 1 already exists.';
        case 'PhoneNumber02':
          return 'Mobile Number 2 already exists.';
        case 'LicNo':
          return 'Driving License ID already exists.';
        case 'InsNo':
          return 'Insurance Number already exists.';
        case 'VRegNo':
          return 'Vehicle Registration Number already exists.';
        default:
          return 'Validation error: ' + err;
      }
    });

    let errorMessage = '<div class="text-left"><p class="mb-2">Please fix the following Duplicate field issues:</p><ul class="list-disc pl-5">';
    messages.forEach(m => {
      errorMessage += `<li>${m}</li>`;
    });
    errorMessage += '</ul></div>';

    Swal.fire({
      icon: 'error',
      title: 'Duplicate Information',
      html: errorMessage,
      confirmButtonText: 'OK',
      customClass: {
        popup: 'bg-tileLight dark:bg-[#363636] text-black dark:text-white',
        title: 'font-semibold text-lg',
        htmlContainer: 'text-left',
        confirmButton: 'bg-red-500 dark:bg-red-500 hover:bg-red-600 dark:hover:bg-red-700',
      },
    });
  }

  async onSubmit() {

    this.isLoading = true;

    try {
      await firstValueFrom(this.DistributedManageOfficerSrv.checkDuplicateOfficer(this.personalData, this.editOfficerId, this.isDriverRole(this.personalData.jobRole) ? this.driverObj : undefined));
    } catch (error: any) {
      this.isLoading = false;
      const duplicateErrors = error?.error?.errors;
      if (Array.isArray(duplicateErrors) && duplicateErrors.length > 0) {
        this.showDuplicateErrorDialog(duplicateErrors);
      } else {
        this.toastSrv.error('Failed to verify officer details. Please try again.');
      }
      return;
    }

    try {
      await this.uploadChangedImages();
    } catch (error) {
      this.isLoading = false;
      this.toastSrv.error('Failed to upload one or more images. Please try again.');
      return;
    }

    if (this.logingRole === 'Distribution Centre Manager') {

      if (this.isDriverRole(this.personalData.jobRole)) {

        this.driverObj.licFrontName = this.licenseFrontImageFileName
        this.driverObj.licBackName = this.licenseBackImageFileName
        this.driverObj.insFrontName = this.insurenceFrontImageFileName
        this.driverObj.insBackName = this.insurenceBackImageFileName
        this.driverObj.vFrontName = this.vehicleFrontImageFileName
        this.driverObj.vBackName = this.vehicleBackImageFileName
        this.driverObj.vSideAName = this.vehicleSideAImageFileName
        this.driverObj.vSideBName = this.vehicleSideBImageFileName
      }

      this.DistributedManageOfficerSrv.updateDistributionOfficerDIO(this.personalData, this.editOfficerId, this.driverObj).subscribe(
        (res: any) => {
          this.officerId = res.officerId;
          this.isLoading = false;
          if (res && res.message) {
            // Success response from backend
            this.toastSrv.success(`${this.personalData.jobRole} Profile Updated Successfully`);
            this.redirectToPreviousPage();
          } else {
            // Handle unexpected format
            this.toastSrv.error('Something went wrong while updating.');
          }

        },
        (error: any) => {
          this.isLoading = false;
          let errorMessage = 'An unexpected error occurred';
          let messages: string[] = [];

          if (error.error && Array.isArray(error.error.errors)) {
            messages = error.error.errors.map((err: string) => {
              switch (err) {
                case 'NIC':
                  return 'The NIC number is already registered.';
                case 'Email':
                  return 'Email already exists.';
                case 'PhoneNumber01':
                  return 'Mobile Number 1 already exists.';
                case 'PhoneNumber02':
                  return 'Mobile Number 2 already exists.';
                default:
                  return 'Validation error: ' + err;
              }
            });
          }

          if (messages.length > 0) {
            errorMessage = '<div class="text-left"><p class="mb-2">Please fix the following Duplicate field issues:</p><ul class="list-disc pl-5">';
            messages.forEach(m => {
              errorMessage += `<li>${m}</li>`;
            });
            errorMessage += '</ul></div>';

            Swal.fire({
              icon: 'error',
              title: 'Duplicate Information',
              html: errorMessage,
              confirmButtonText: 'OK',
              customClass: {
                popup: 'bg-tileLight dark:bg-[#363636] text-black dark:text-white',
                title: 'font-semibold text-lg',
                htmlContainer: 'text-left',
                confirmButton: 'bg-red-500 dark:bg-red-500 hover:bg-red-600 dark:hover:bg-red-700',
              },
            });
            return;
          }
        }
      );
    } else if (this.logingRole === 'Distribution Centre Head') {
      if (this.personalData.jobRole === 'Distribution Centre Manager') {
        this.personalData.irmId = null;
      }

      if (this.isDriverRole(this.personalData.jobRole)) {


        this.driverObj.licFrontName = this.licenseFrontImageFileName
        this.driverObj.licBackName = this.licenseBackImageFileName
        this.driverObj.insFrontName = this.insurenceFrontImageFileName
        this.driverObj.insBackName = this.insurenceBackImageFileName
        this.driverObj.vFrontName = this.vehicleFrontImageFileName
        this.driverObj.vBackName = this.vehicleBackImageFileName
        this.driverObj.vSideAName = this.vehicleSideAImageFileName
        this.driverObj.vSideBName = this.vehicleSideBImageFileName
      }

      this.DistributedManageOfficerSrv.updateDistributionOfficer(this.personalData, this.editOfficerId, this.driverObj).subscribe(
        (res: any) => {
          this.isLoading = false;

          if (res && res.message) {
            // Success response from backend
            this.toastSrv.success(`${this.personalData.jobRole} Profile Updated Successfully`);
            this.redirectToPreviousPage();
          } else {
            // Handle unexpected format
            this.toastSrv.error('Something went wrong while updating.');
          }
        },
        (error: any) => {
          this.isLoading = false;
          let errorMessage = 'An unexpected error occurred';
          let messages: string[] = [];

          if (error.error && Array.isArray(error.error.errors)) {
            messages = error.error.errors.map((err: string) => {
              switch (err) {
                case 'NIC':
                  return 'The NIC number is already registered.';
                case 'Email':
                  return 'Email already exists.';
                case 'PhoneNumber01':
                  return 'Mobile Number 01 already exists.';
                case 'PhoneNumber02':
                  return 'Mobile Number 02 already exists.';
                default:
                  return 'Validation error: ' + err;
              }
            });
          }

          if (messages.length > 0) {
            errorMessage = '<div class="text-left"><p class="mb-2">Please fix the following Duplicate field issues:</p><ul class="list-disc pl-5">';
            messages.forEach(m => {
              errorMessage += `<li>${m}</li>`;
            });
            errorMessage += '</ul></div>';

            Swal.fire({
              icon: 'error',
              title: 'Duplicate Information',
              html: errorMessage,
              confirmButtonText: 'OK',
              customClass: {
                popup: 'bg-tileLight dark:bg-[#363636] text-black dark:text-white',
                title: 'font-semibold text-lg',
                htmlContainer: 'text-left',
                confirmButton: 'bg-red-500 dark:bg-red-500 hover:bg-red-600 dark:hover:bg-red-700',
              },
            });
            return;
          }
        }
      );
    }
  }

  // Add this new method for redirecting based on URL
  redirectToPreviousPage(): void {
    const currentUrl = this.router.url;

    // Check if we came from center-dashboard or distribution-officers
    if (currentUrl.includes('/distribution-center/center-dashboard')) {
      // Navigate to center dashboard
      this.router.navigate(['/distribution-center/center-dashboard', this.centerId]);
    } else if (currentUrl.includes('/distribution-officers')) {
      // Navigate to distribution officers page
      this.router.navigate(['/distribution-officers']);
    } else if (currentUrl.includes('/centers/center-dashboard')) {
      // Alternative path for center dashboard
      this.router.navigate(['/centers/center-dashboard', this.centerId]);
    } else {
      // Default fallback - go back in history
      this.location.back();
    }
  }

  onCancel() {
    Swal.fire({
      title: 'You have unsaved changes',
      html: 'If you leave this page now, your changes will be lost.<br>Do you want to continue without saving?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Leave,<br>without saving',
      cancelButtonText: 'Stay,<br>on page',
      customClass: {
        popup: 'bg-white dark:bg-[#363636] text-gray-800 dark:text-white',
        title: 'dark:text-white',

        icon: '!border-gray-200 dark:!border-gray-500',
        confirmButton: 'w-36  rounded-lg hover:bg-red-600 dark:hover:bg-red-700 focus:ring-red-500 dark:focus:ring-red-800',
        cancelButton: 'w-36 rounded-lg hover:bg-blue-600 dark:hover:bg-blue-700 focus:ring-blue-500 dark:focus:ring-blue-800',
        actions: 'gap-2'
      }
    }).then((result) => {
      if (result.isConfirmed) {
        this.toastSrv.warning('Officer Edit Canceled.')
        this.location.back();

      }
    });
  }


  getAllCenters() {
    this.DistributedManageOfficerSrv.getDCHOwnCenters().subscribe(
      (res) => {
        this.centerArr = res
        this.filteredCenterArr = [...this.centerArr];

      }
    )


  }

  changeCenter() {
    this.personalData.jobRole = ''
    this.personalData.irmId = null
    this.selectedManager = ''
    this.getAllManagers()
  }

  getAllManagers() {
    this.DistributedManageOfficerSrv.getDistributionCenterManagersEdit(this.personalData.centerId, this.personalData.cofId).subscribe(
      (res) => {
        // this.personalData.jobRole = ''
        this.managerArr = res
        this.filteredManagerArr = [...this.managerArr];
      }
    )
  }

  checkManager() {
    if (!this.personalData.centerId) {
      this.toastSrv.warning('Pleace select center before select manager')
      this.personalData.irmId = ''
      return;
    }
  }

  async loadBanksAndBranches(): Promise<void> {
    try {
      // Load both banks and branches data
      await Promise.all([this.loadBanks(), this.loadBranches()]);
    } catch (error) {
      console.error('Error loading banks and branches:', error);
    }
  }

  loadBanks(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.http.get<Bank[]>('assets/json/banks.json').subscribe(
        data => {
          this.banks = data.sort((a, b) => a.name.localeCompare(b.name));
          // Convert banks to dropdown items
          this.bankItems = this.banks.map(bank => ({
            value: bank.ID,
            label: bank.name
          }));
          resolve();
        },
        error => {
          console.error('Error loading banks:', error);
          reject(error);
        }
      );
    });
  }

  loadBranches(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.http.get<BranchesData>('assets/json/branches.json').subscribe(
        data => {
          Object.keys(data).forEach(bankID => {
            data[bankID].sort((a, b) => a.name.localeCompare(b.name));
          });
          this.allBranches = data;
          resolve();
        },
        error => {
          console.error('Error loading branches:', error);
          reject(error);
        }
      );
    });
  }

  matchExistingBankToDropdown() {
    // Only proceed if both banks and branches are loaded and we have existing data
    if (this.bankItems.length > 0 && Object.keys(this.allBranches).length > 0 &&
      this.personalData && this.personalData.bankName) {
      const matchedBank = this.bankItems.find(bank => bank.label === this.personalData.bankName);
      if (matchedBank) {
        this.selectedBankId = matchedBank.value;
        this.updateBranchItems(this.selectedBankId);
        if (this.personalData.branchName) {
          const matchedBranch = this.branchItems.find(branch => branch.label === this.personalData.branchName);
          if (matchedBranch) {
            this.selectedBranchId = matchedBranch.value;
          }
        }
      }
    }
  }

  updateBranchItems(bankId: number | null) {
    if (bankId) {
      this.branches = this.allBranches[bankId.toString()] || [];
      this.branchItems = this.branches.map(branch => ({
        value: branch.ID,
        label: branch.name
      }));
    } else {
      this.branches = [];
      this.branchItems = [];
    }
  }

  onBankChange(bankId: number | null) {
    if (bankId) {
      this.selectedBankId = bankId;

      // Update branches
      this.branches = this.allBranches[bankId.toString()] || [];
      this.branchItems = this.branches.map(br => ({
        value: br.ID,
        label: br.name
      }));

      // Update personalData
      const selectedBank = this.banks.find(bank => bank.ID === bankId);
      if (selectedBank) {
        this.personalData.bankName = selectedBank.name;
        this.invalidFields.delete('bankName');
      }

      // Reset branch selection
      this.selectedBranchId = null;
      this.personalData.branchName = '';
    } else {
      this.branches = [];
      this.branchItems = [];
      this.personalData.bankName = '';
    }
  }

  onBranchChange(selectedBranchId: number | null) {
    this.selectedBranchId = selectedBranchId;

    if (this.selectedBranchId) {
      // Update company data with branch name
      const selectedBranchItem = this.branchItems.find(branch => branch.value === this.selectedBranchId);
      if (selectedBranchItem) {
        this.personalData.branchName = selectedBranchItem.label;
      }
    } else {
      this.personalData.branchName = '';
    }
  }

  imageLoadError = false;

  handleImageError() {
    this.imageLoadError = true;
    this.personalData.image = ''; // Clear the invalid image URL
  }

  onSubmitFormPage1(form: NgForm) {
    form.form.markAllAsTouched();
    this.jobRoleInputTouched = true;
    this.validateLanguages();
    const missingFields: string[] = [];

    if (!this.personalData.centerId && this.personalData.jobRole === 'Distribution Officer') {
      missingFields.push('Distribution Centre Name is required');
    }

    if (!this.personalData.irmId && this.personalData.jobRole === 'Distribution Officer') {
      missingFields.push('Distribution Centre Manager is required');
    }

    if (this.languagesRequired !== false) {
      missingFields.push('Please select at least one Preferred Language');
    }

    if (!this.personalData.jobRole) {
      missingFields.push('Job Role is required');
    }


    if (this.isDriverRole(this.personalData.jobRole) && !this.personalData.drvCategory) {
      missingFields.push('Driver Category is required');
    }

    if (!this.personalData.employeeType) {
      missingFields.push('Employee Type is required');
    }

    if (!this.personalData.firstNameEnglish) {
      missingFields.push('First Name (in English) is required');
    }

    if (!this.personalData.lastNameEnglish) {
      missingFields.push('Last Name (in English) is required');
    }

    if (!this.personalData.firstNameSinhala && !this.isDriverRole(this.personalData.jobRole)) {
      missingFields.push('First Name (in Sinhala) is required');
    }

    if (!this.personalData.lastNameSinhala && !this.isDriverRole(this.personalData.jobRole)) {
      missingFields.push('Last Name (in Sinhala) is required');
    }

    if (!this.personalData.firstNameTamil && !this.isDriverRole(this.personalData.jobRole)) {
      missingFields.push('First Name (in Tamil) is required');
    }

    if (!this.personalData.lastNameTamil && !this.isDriverRole(this.personalData.jobRole)) {
      missingFields.push('Last Name (in Tamil) is required');
    }

    if (!this.personalData.phoneNumber01) {
      missingFields.push('Mobile Number - 1 is required');
    } else if (!/^[0-9]{9}$/.test(this.personalData.phoneNumber01) || this.isPhoneInvalidMap['phone01']) {
      missingFields.push('Mobile Number - 1 - Must be a valid 9-digit number (format: +947XXXXXXXX)');
    }

    if (this.personalData.phoneNumber02) {
      if (!/^[0-9]{9}$/.test(this.personalData.phoneNumber02) || this.isPhoneInvalidMap['phone02']) {
        missingFields.push('Mobile Number - 2 - Must be a valid 9-digit number (format: +947XXXXXXXX)');
      }
      if (this.personalData.phoneNumber01 === this.personalData.phoneNumber02) {
        missingFields.push('Mobile Number - 2 - Must be different from Mobile Number - 1');
      }
    }

    if (!this.personalData.nic) {
      missingFields.push('NIC Number is required');
    } else if (!/^(\d{9}[V]|\d{12})$/.test(this.personalData.nic)) {
      missingFields.push('NIC Number - Must be 9 digits followed by V or 12 digits');
    }

    if (!this.personalData.email) {
      missingFields.push('Email is required');
    } else if (!/^[a-zA-Z0-9]+([._-][a-zA-Z0-9]+)*@[a-zA-Z0-9]+([.-][a-zA-Z0-9]+)*\.[a-zA-Z]{2,}$/.test(this.personalData.email)) {
      missingFields.push('Email - Must be in a valid format (format: example&#64;domain.com)');
    }

    if (missingFields.length > 0) {
      let errorMessage = '<div class="text-left"><p class="mb-2">Please fill all required fields:</p><ul class="list-disc pl-5">';
      missingFields.forEach((field) => {
        errorMessage += `<li>${field}</li>`;
      });
      errorMessage += '</ul></div>';

      Swal.fire({
        icon: 'error',
        title: 'Missing or Invalid Information',
        html: errorMessage,
        confirmButtonText: 'OK',
        customClass: {
          popup: 'bg-white dark:bg-[#363636] text-[#534E4E] dark:text-textDark',
          title: 'font-semibold text-lg',
          htmlContainer: 'text-left',
        },
      });
      return;
    }
  }

  onSubmitFormPage2(form: NgForm) {
    form.form.markAllAsTouched();

    const missingFields: string[] = [];

    if (!this.personalData.houseNumber) {
      missingFields.push('House Number is required');
    }

    if (!this.personalData.streetName) {
      missingFields.push('Street Name is required');
    }

    if (!this.personalData.city) {
      missingFields.push('City is required');
    }

    if (!this.personalData.district) {
      missingFields.push('District is required');
    }

    if (!this.personalData.province) {
      missingFields.push('Province is required');
    }

    if (!this.personalData.accHolderName) {
      missingFields.push('Account Holder’s Name is required');
    }

    if (!this.personalData.accNumber) {
      missingFields.push('Account Number is required');
    }

    if (!this.personalData.conformAccNumber) {
      missingFields.push('Confirm Account Number is required');
    } else if (this.personalData.accNumber !== this.personalData.conformAccNumber) {
      missingFields.push('Confirm Account Number - Must match Account Number');
    }

    if (!this.selectedBankId) {
      missingFields.push('Bank Name is required');
    }

    if (!this.selectedBranchId) {
      missingFields.push('Branch Name is required');
    }

    // Display errors if any
    if (missingFields.length > 0) {
      let errorMessage = '<div class="text-left"><p class="mb-2">Please fill all required fields:</p><ul class="list-disc pl-5">';
      missingFields.forEach((field) => {
        errorMessage += `<li>${field}</li>`;
      });
      errorMessage += '</ul></div>';

      Swal.fire({
        icon: 'error',
        title: 'Missing or Invalid Information',
        html: errorMessage,
        confirmButtonText: 'OK',
        customClass: {
          popup: 'bg-white dark:bg-[#363636] text-[#534E4E] dark:text-textDark',
          title: 'font-semibold text-lg',
          htmlContainer: 'text-left',
        },
      });
      return;
    }

  }

  onSubmitFormPage3(form: NgForm) {
    form.form.markAllAsTouched();
    this.onDatePickerClicked();
    this.vehicleTypeTouched = true;

    const missingFields: string[] = [];

    if (!this.driverObj.licNo) {
      missingFields.push('Driving License ID number is Required');
    } else if (!/^([A-Z]\d{7}|\d{10,12})$/.test(this.driverObj.licNo)) {
      missingFields.push('Please enter a valid License ID number (1 capital letter + 7 digits or 10–12 digits).');
    }

    if (!this.driverObj.confirmLicNo) {
      missingFields.push('Confirm Driving License ID number is Required');
    } else if (this.driverObj.licNo !== this.driverObj.confirmLicNo) {
      missingFields.push('Confirm Driving License ID number should match the Driving License ID number.');
    }

    if (!this.driverObj.insNo) {
      missingFields.push('Insurance Number is Required');
    }
    if (!this.driverObj.confirmInsNo) {
      missingFields.push('Confirm Insurance Number is Required');
    } else if (this.driverObj.insNo !== this.driverObj.confirmInsNo) {
      missingFields.push('Confirm Insurance Number should match the Insurance Number.');
    }

    if (!this.driverObj.vRegNo) {
      missingFields.push('Vehicle Registration Number is Required');
    }

    if (!this.driverObj.confirmVRegNo) {
      missingFields.push(' Confirm Vehicle Registration Number is Required');
    } else if (this.driverObj.vRegNo !== this.driverObj.confirmVRegNo) {
      missingFields.push('Confirm Vehicle Registration Number should match the Vehicle Registration Number.');
    }

    if (!this.licenseFrontImageFileName && !this.driverObj.licFrontImg) {
      missingFields.push("License's Front Image is required");
    }

    if (!this.licenseBackImageFileName && !this.driverObj.licBackImg) {
      missingFields.push("License's Back Image is required");
    }

    if (!this.driverObj.insExpDate) {
      missingFields.push('Insurance Expire Date is required');
    }

    if (!this.insurenceFrontImageFileName && !this.driverObj.insFrontImg) {
      missingFields.push("Insurance's Front Image is required");
    }

    if (!this.insurenceBackImageFileName && !this.driverObj.insBackImg) {
      missingFields.push("Insurance's Back Image is required");
    }

    if (!this.driverObj.vType) {
      missingFields.push('Vehicle Type is required');
    }

    if (!this.driverObj.vCapacity) {
      missingFields.push('Vehicle Capacity is required');
    }

    if (!this.vehicleFrontImageFileName && !this.driverObj.vehFrontImg) {
      missingFields.push("Vehicle's Front Image is required");
    }

    if (!this.vehicleBackImageFileName && !this.driverObj.vehBackImg) {
      missingFields.push("Vehicle's Back Image Image is required");
    }

    if (!this.vehicleSideAImageFileName && !this.driverObj.vehSideImgA) {
      missingFields.push("Vehicle's Side Image - 1 is required");
    }

    if (!this.vehicleSideBImageFileName && !this.driverObj.vehSideImgB) {
      missingFields.push("Vehicle's Side Image - 2 is required");
    }

    // Display errors if any
    if (missingFields.length > 0) {
      let errorMessage = '<div class="text-left"><p class="mb-2">Please fill all required fields:</p><ul class="list-disc pl-5">';
      missingFields.forEach((field) => {
        errorMessage += `<li>${field}</li>`;
      });
      errorMessage += '</ul></div>';

      Swal.fire({
        icon: 'error',
        title: 'Missing or Invalid Information',
        html: errorMessage,
        confirmButtonText: 'OK',
        customClass: {
          popup: 'bg-white dark:bg-[#363636] text-[#534E4E] dark:text-textDark',
          title: 'font-semibold text-lg',
          htmlContainer: 'text-left',
        },
      });
      return;
    }

    this.onSubmit();

  }


  allowOnlyNumbers(event: KeyboardEvent): boolean {
    const charCode = event.which ? event.which : event.keyCode;
    // Only allow 0-9
    if (charCode < 48 || charCode > 57) {
      event.preventDefault();
      return false;
    }
    return true;
  }



  blockSpecialChars(event: KeyboardEvent) {
    // Allow letters (A-Z, a-z), space, backspace, delete, arrow keys
    const allowedKeys = [
      'Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '
    ];

    // Regex: Only allow alphabets and spaces
    const regex = /^[a-zA-Z\s]*$/;

    // Block if key is not allowed
    if (!allowedKeys.includes(event.key) && !regex.test(event.key)) {
      event.preventDefault();
    }
  }

  blockNonNumbers(event: KeyboardEvent) {
    // Allow: numbers (0-9), backspace, delete, arrow keys, tab
    const allowedKeys = [
      '0', '1', '2', '3', '4', '5', '6', '7', '8', '9',
      'Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'
    ];

    // Block if key is not allowed
    if (!allowedKeys.includes(event.key)) {
      event.preventDefault();
    }
  }

  capitalizeAccHolderName(event: Event): void {
    const inputElement = event.target as HTMLInputElement;
    let value = inputElement.value.trimStart().replace(/\s+/g, ' ');

    // Capitalize first letter
    if (value.length > 0) {
      value = value.charAt(0).toUpperCase() + value.slice(1);
    }

    this.personalData.accHolderName = value;
    inputElement.value = value;
  }

  /**
   * Writes a formatted value back to the input without making the cursor jump to the end.
   * Only touches the input when the value actually changed. The cursor is shifted left by
   * the number of characters the formatting removed (e.g. stripped spaces / invalid chars).
   */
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
    const caret = (event.target as HTMLInputElement).selectionStart ?? rawValue.length;
    const insertedFrom = caret - inputEvent.data.length;

    // The first non-space character must be inside the text just inserted
    return insertedFrom <= leadingSpaces && leadingSpaces < caret && !/^\s/.test(rawValue.charAt(leadingSpaces));
  }

  private setInputValueKeepCursor(inputElement: HTMLInputElement, newValue: string): void {
    const oldValue = inputElement.value;
    if (oldValue === newValue) return;

    let cursor: number | null = null;
    try {
      cursor = inputElement.selectionStart; // null / throws for type="number" etc.
    } catch {
      cursor = null;
    }

    inputElement.value = newValue;

    if (cursor !== null) {
      const removed = oldValue.length - newValue.length;
      const pos = Math.min(Math.max(0, cursor - removed), newValue.length);
      try {
        inputElement.setSelectionRange(pos, pos);
      } catch {
        // input type doesn't support selection – ignore
      }
    }
  }

  onTrimInput(event: Event, modelRef: any, fieldName: string): void {
    const inputElement = event.target as HTMLInputElement;
    const trimmedValue = inputElement.value.trimStart();
    modelRef[fieldName] = trimmedValue;
    this.setInputValueKeepCursor(inputElement, trimmedValue);
  }

  onTrimInputCapitalize(event: Event, modelRef: any, fieldName: string): void {
    const inputElement = event.target as HTMLInputElement;
    let trimmedValue = inputElement.value.trimStart();

    // Capitalize only when the user just typed the first letter
    if (trimmedValue.length > 0 && this.isTypingFirstLetter(event, inputElement.value)) {
      trimmedValue = trimmedValue.charAt(0).toUpperCase() + trimmedValue.slice(1);
    }

    modelRef[fieldName] = trimmedValue;
    this.setInputValueKeepCursor(inputElement, trimmedValue);
  }

  onTrimInputAccountNumber(event: Event, modelRef: any, fieldName: string): void {
    const inputElement = event.target as HTMLInputElement;

    if (inputElement) {
      // Remove everything except digits (no letters, spaces, or special characters)
      const numericValue = inputElement.value.replace(/[^0-9]/g, '');

      // Update model and input
      modelRef[fieldName] = numericValue;
      this.setInputValueKeepCursor(inputElement, numericValue);
    }
  }



  onNicInput(event: any) {
    // Get value and trim leading/trailing spaces
    let value: string = event.target.value.trimStart().toUpperCase();

    // Remove all invalid characters except digits and V
    value = value.replace(/[^0-9V]/g, '');

    // Prevent entering V anywhere except last character of 10-char NIC
    if (value.includes('V') && value.length !== 10) {
      value = value.replace(/V/g, '');
    }

    // Handle 10-char NIC ending with V
    if (value.length === 10 && value.endsWith('V')) {
      value = value.slice(0, 10);
    }

    // Limit 12-digit NIC
    if (value.length > 12) {
      value = value.slice(0, 12);
    }

    // Update the input (keeping cursor position) and the model
    this.setInputValueKeepCursor(event.target as HTMLInputElement, value);
    this.personalData.nic = value;
  }

  onFormatInput(event: Event, modelRef: any, fieldName: string): void { // no spaces at all
    const inputElement = event.target as HTMLInputElement;

    if (inputElement && inputElement.value) {
      const original = inputElement.value;

      // Trim spaces at start & end
      let value = original.trim();

      // Capitalize only when the user just typed the first letter
      // (not when deleting it, or when leading spaces are trimmed)
      if (this.isTypingFirstLetter(event, inputElement.value)) {
        value = value.charAt(0).toUpperCase() + value.slice(1);
      }

      // Update model
      modelRef[fieldName] = value;

      // Update input box value
      this.setInputValueKeepCursor(inputElement, value);
    }
  }

  onFormatInput2(event: Event, modelRef: any, fieldName: string): void {  //trim spaces only from start
    const inputElement = event.target as HTMLInputElement;

    if (inputElement && inputElement.value) {
      const original = inputElement.value;

      // Trim spaces only at the start
      let value = original.trimStart();

      // Capitalize only when the user just typed the first letter
      // (not when deleting it, or when leading spaces are trimmed)
      if (this.isTypingFirstLetter(event, inputElement.value)) {
        value = value.charAt(0).toUpperCase() + value.slice(1);
      }

      // Update model
      modelRef[fieldName] = value;

      // Update input box value
      this.setInputValueKeepCursor(inputElement, value);
    }
  }

  /**
   * True when this input event inserted text at the start of the value
   * (before or at the first non-space character). Deletions return false.
   * Events without inputType info (e.g. programmatic) fall back to true (old behaviour).
   */
  private isInsertAtStart(event: Event, original: string): boolean {
    const inputEvent = event as InputEvent;
    const inputType = inputEvent.inputType;
    if (!inputType) return true;
    if (!inputType.startsWith('insert')) return false;

    const inputElement = event.target as HTMLInputElement;
    const cursor = inputElement.selectionStart;
    if (cursor === null) return true;

    // Some insert types (e.g. paste/drop in some browsers) don't provide the inserted text – keep old behaviour
    if (inputEvent.data == null) return true;

    // Typing only spaces (they get trimmed away anyway) must not capitalize the next letter
    if (inputEvent.data.trim() === '') return false;

    const insertStart = cursor - inputEvent.data.length;
    const leadingSpaces = original.length - original.trimStart().length;

    return insertStart <= leadingSpaces;
  }

  navigateToCenters() {
    this.router.navigate(['/centers']); // Change '/reports' to your desired route
  }

  navigateToCenterDashboard() {
    this.router.navigate(['/centers/center-dashboard', this.centerId]); // Change '/reports' to your desired route
  }


  openPopup(item: Personal) {
    this.isPopupVisible = true;
    const message = `Are you sure you want to reset password for this ${item.jobRole}?`;
    const approveButton = `
      <button id="approveButton" 
        class="bg-[#415CFF] hover:bg-[#415CFF] text-white px-4 py-2 rounded-lg mx-2">
        Reset Password
      </button>
    `;

    const cancelButton = `
      <button id="cancelButton" 
        class="bg-[#FF0000] hover:bg-[#FF0000] text-white px-4 py-2 rounded-lg mx-2">
        Cancel
      </button>
    `;

    const tableHtml = `
      <div class="rounded-xl container mx-auto">
        <h1 class="text-center text-2xl font-bold mb-4 dark:text-white">
          Officer Name: ${item.firstNameEnglish}
        </h1>
        <div>
          <p class="text-center dark:text-white">${message}</p>
        </div>
        <div class="flex justify-center mt-4">
          ${approveButton}
          ${cancelButton}
        </div>
      </div>
    `;

    const swalInstance = Swal.fire({
      html: tableHtml,
      showConfirmButton: false,
      width: 'auto',
      allowOutsideClick: true,
      background: 'bg-white dark:bg-[#363636]',
      color: 'text-gray-800 dark:text-white',
      customClass: {
        popup: 'bg-white dark:bg-[#363636] text-gray-800 dark:text-white',
        title: 'dark:text-white',
      },
      didOpen: () => {

        document.getElementById('approveButton')?.addEventListener('click', () => {
          Swal.close();
          this.handleStatusChange(swalInstance, this.editOfficerId);
        });

        document.getElementById('cancelButton')?.addEventListener('click', () => {
          Swal.close();
        });
      },
    });
  }


  private handleStatusChange(swalInstance: any, id: number) {
    // Show loading state
    this.isLoading = true;
    swalInstance.update({
      showConfirmButton: false,
      allowEscapeKey: false,
      allowOutsideClick: false,
      customClass: {
        popup: 'bg-white dark:bg-[#363636] text-gray-800 dark:text-white',
        title: 'dark:text-white',
      },

      didOpen: () => {
        Swal.showLoading();
      }
    });

    this.DistributedManageOfficerSrv.ResetPassword(id).subscribe({
      next: (res) => {
        swalInstance.close();
        if (res.status) {
          this.isLoading = false;
          swalInstance.close();
          this.toastSrv.success(`The Distribution Officer Password was reseted Successfully.`);
        } else {
          this.isLoading = false;
        }
      },
      error: (err) => {
        swalInstance.close();
        this.isLoading = false;
        this.toastSrv.error(`An error occurred while reseting password. Please try again.`);
      }
    });
  }

  // Replace onFileSelected with this more specific version
  onLicenseFrontImageSelected(event: any): void {
    const file: File = event.target.files[0];
    if (file) {

      const fileExtension = file.name.split('.').pop()?.toLowerCase();
      const allowedExtensions = ['jpg', 'jpeg', 'png'];

      if (!fileExtension || !allowedExtensions.includes(fileExtension)) {
        this.toastSrv.error('Only JPEG, JPG and PNG files are allowed');
        this.licenseFrontImageFile = null;
        this.licenseFrontImageFileName = '';
        event.target.value = '';
        return;
      }

      // Validate file size (5MB max)
      if (file.size > 3 * 1024 * 1024) {
        this.toastSrv.error(`License's Front Image size should not exceed 3MB`);
        this.licenseFrontImageFile = null;
        this.licenseFrontImageFileName = '';
        event.target.value = '';
        return;
      }

      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
      if (!allowedTypes.includes(file.type)) {
        this.toastSrv.error(`License's Front Image must be JPEG, JPG or PNG format`);
        this.licenseFrontImageFile = null;
        this.licenseFrontImageFileName = '';
        event.target.value = '';
        return;
      }

      this.licenseFrontImageFile = file;
      this.licenseFrontImageFileName = file.name;

      // Create preview
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.licenseFrontImagePreview = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  // Clear license image
  clearLicenseFrontImage(): void {
    this.licenseFrontImageFile = null;
    this.licenseFrontImageFileName = '';
    this.licenseFrontImagePreview = null;
    const fileInput = document.getElementById('licenseFrontImageUpload') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  }

  triggerFileInputForDriver(event: Event, inputId: string): void {
    event.preventDefault();
    const fileInput = document.getElementById(inputId);
    fileInput?.click();
  }

  onLicenseBackImageSelected(event: any): void {
    const file: File = event.target.files[0];
    if (file) {
      const fileExtension = file.name.split('.').pop()?.toLowerCase();
      const allowedExtensions = ['jpg', 'jpeg', 'png'];

      if (!fileExtension || !allowedExtensions.includes(fileExtension)) {
        this.toastSrv.error('Only JPEG, JPG and PNG files are allowed');
        this.licenseBackImageFile = null;
        this.licenseBackImageFileName = '';
        event.target.value = '';
        return;
      }
      // Validate file size (5MB max)
      if (file.size > 3 * 1024 * 1024) {
        this.toastSrv.error(`License's Back Image size should not exceed 3MB`);
        this.licenseBackImageFile = null;
        this.licenseBackImageFileName = '';
        event.target.value = '';
        return;
      }

      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
      if (!allowedTypes.includes(file.type)) {
        this.toastSrv.error(`License's Back Image must be JPEG, JPG or PNG format`);
        this.licenseBackImageFile = null;
        this.licenseBackImageFileName = '';
        event.target.value = '';
        return;
      }

      this.licenseBackImageFile = file;
      this.licenseBackImageFileName = file.name;

      // Create preview
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.licenseBackImagePreview = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  // Clear license image
  clearLicenseBackImage(): void {
    this.licenseBackImageFile = null;
    this.licenseBackImageFileName = '';
    this.licenseBackImagePreview = null;
    const fileInput = document.getElementById('licenseBackImageUpload') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  }

  onInsurenceFrontImageSelected(event: any): void {
    const file: File = event.target.files[0];
    if (file) {

      const fileExtension = file.name.split('.').pop()?.toLowerCase();
      const allowedExtensions = ['jpg', 'jpeg', 'png'];

      if (!fileExtension || !allowedExtensions.includes(fileExtension)) {
        this.toastSrv.error('Only JPEG, JPG and PNG files are allowed');
        this.insurenceFrontImageFile = null;
        this.insurenceFrontImageFileName = '';
        event.target.value = '';
        return;
      }

      // Validate file size (5MB max)
      if (file.size > 3 * 1024 * 1024) {
        this.toastSrv.error(`Insurance's Front Image size should not exceed 3MB`);
        this.insurenceFrontImageFile = null;
        this.insurenceFrontImageFileName = '';
        event.target.value = '';
        return;
      }

      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
      if (!allowedTypes.includes(file.type)) {
        this.toastSrv.error(`Insurance's Front Image must be JPEG, JPG or PNG format`);
        this.insurenceFrontImageFile = null;
        this.insurenceFrontImageFileName = '';
        event.target.value = '';
        return;
      }

      this.insurenceFrontImageFile = file;
      this.insurenceFrontImageFileName = file.name;

      // Create preview
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.insurenceFrontImagePreview = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  // Clear license image
  clearInsurenceFrontImage(): void {
    this.insurenceFrontImageFile = null;
    this.insurenceFrontImageFileName = '';
    this.insurenceFrontImagePreview = null;
    const fileInput = document.getElementById('insurenceFrontImageUpload') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  }


  onInsurenceBackImageSelected(event: any): void {
    const file: File = event.target.files[0];
    if (file) {

      const fileExtension = file.name.split('.').pop()?.toLowerCase();
      const allowedExtensions = ['jpg', 'jpeg', 'png'];

      if (!fileExtension || !allowedExtensions.includes(fileExtension)) {
        this.toastSrv.error('Only JPEG, JPG and PNG files are allowed');
        this.insurenceBackImageFile = null;
        this.insurenceBackImageFileName = '';
        event.target.value = '';
        return;
      }


      // Validate file size (5MB max)
      if (file.size > 3 * 1024 * 1024) {
        this.toastSrv.error(`Insurance's Back Image size should not exceed 3MB`);
        this.insurenceBackImageFile = null;
        this.insurenceBackImageFileName = '';
        event.target.value = '';
        return;
      }

      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
      if (!allowedTypes.includes(file.type)) {
        this.toastSrv.error(`Insurance's Back Image must be JPEG, JPG or PNG format`);
        this.insurenceBackImageFile = null;
        this.insurenceBackImageFileName = '';
        event.target.value = '';
        return;
      }

      this.insurenceBackImageFile = file;
      this.insurenceBackImageFileName = file.name;

      // Create preview
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.insurenceBackImagePreview = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  // Clear license image
  clearInsurenceBackImage(): void {
    this.insurenceBackImageFile = null;
    this.insurenceBackImageFileName = '';
    this.insurenceBackImagePreview = null;
    const fileInput = document.getElementById('insuranceBackImageUpload') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  }


  onVehicleFrontImageSelected(event: any): void {
    const file: File = event.target.files[0];
    if (file) {

      const fileExtension = file.name.split('.').pop()?.toLowerCase();
      const allowedExtensions = ['jpg', 'jpeg', 'png'];

      if (!fileExtension || !allowedExtensions.includes(fileExtension)) {
        this.toastSrv.error('Only JPEG, JPG and PNG files are allowed');
        this.vehicleFrontImageFile = null;
        this.vehicleFrontImageFileName = '';
        event.target.value = '';
        return;
      }

      // Validate file size (5MB max)
      if (file.size > 3 * 1024 * 1024) {
        this.toastSrv.error(`Vehicle's Front Image size should not exceed 3MB`);
        this.vehicleFrontImageFile = null;
        this.vehicleFrontImageFileName = '';
        event.target.value = '';
        return;
      }

      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
      if (!allowedTypes.includes(file.type)) {
        this.toastSrv.error(`Vehicle's Front Image must be JPEG, JPG or PNG format`);
        this.vehicleFrontImageFile = null;
        this.vehicleFrontImageFileName = '';
        event.target.value = '';
        return;
      }

      this.vehicleFrontImageFile = file;
      this.vehicleFrontImageFileName = file.name;

      // Create preview
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.vehicleFrontImagePreview = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  // Clear license image
  clearVehicleFrontImage(): void {
    this.vehicleFrontImageFile = null;
    this.vehicleFrontImageFileName = '';
    this.vehicleFrontImagePreview = null;
    const fileInput = document.getElementById('vehicleFrontImageUpload') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  }


  onVehicleBackImageSelected(event: any): void {
    const file: File = event.target.files[0];
    if (file) {
      const fileExtension = file.name.split('.').pop()?.toLowerCase();
      const allowedExtensions = ['jpg', 'jpeg', 'png'];

      if (!fileExtension || !allowedExtensions.includes(fileExtension)) {
        this.toastSrv.error('Only JPEG, JPG and PNG files are allowed');
        this.vehicleBackImageFile = null;
        this.vehicleBackImageFileName = '';
        event.target.value = '';
        return;
      }

      // Validate file size (5MB max)
      if (file.size > 3 * 1024 * 1024) {
        this.toastSrv.error(`Vehicle's Back image size should not exceed 3MB`);
        this.vehicleBackImageFile = null;
        this.vehicleBackImageFileName = '';
        event.target.value = '';
        return;
      }

      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
      if (!allowedTypes.includes(file.type)) {
        this.toastSrv.error(`Vehicle's Back image must be JPEG, JPG or PNG format`);
        this.vehicleBackImageFile = null;
        this.vehicleBackImageFileName = '';
        event.target.value = '';
        return;
      }

      this.vehicleBackImageFile = file;
      this.vehicleBackImageFileName = file.name;

      // Create preview
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.vehicleBackImagePreview = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  // Clear license image
  clearVehicleBackImage(): void {
    this.vehicleBackImageFile = null;
    this.vehicleBackImageFileName = '';
    this.vehicleBackImagePreview = null;
    const fileInput = document.getElementById('vehicleBackImageUpload') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  }

  onVehicleSideAImageSelected(event: any): void {
    const file: File = event.target.files[0];
    if (file) {

      const fileExtension = file.name.split('.').pop()?.toLowerCase();
      const allowedExtensions = ['jpg', 'jpeg', 'png'];

      if (!fileExtension || !allowedExtensions.includes(fileExtension)) {
        this.toastSrv.error('Only JPEG, JPG and PNG files are allowed');
        this.vehicleSideAImageFile = null;
        this.vehicleSideAImageFileName = '';
        event.target.value = '';
        return;
      }

      // Validate file size (5MB max)
      if (file.size > 3 * 1024 * 1024) {
        this.toastSrv.error(`Vehicle's Side Image - 1 size should not exceed 3MB`);
        this.vehicleSideAImageFile = null;
        this.vehicleSideAImageFileName = '';
        event.target.value = '';
        return;
      }

      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
      if (!allowedTypes.includes(file.type)) {
        this.toastSrv.error(`Vehicle's Side Image - 1 must be JPEG, JPG or PNG format`);
        this.vehicleSideAImageFile = null;
        this.vehicleSideAImageFileName = '';
        event.target.value = '';
        return;
      }

      this.vehicleSideAImageFile = file;
      this.vehicleSideAImageFileName = file.name;

      // Create preview
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.vehicleSideAImagePreview = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  // Clear license image
  clearVehicleSideAImage(): void {
    this.vehicleSideAImageFile = null;
    this.vehicleSideAImageFileName = '';
    this.vehicleSideAImagePreview = null;
    const fileInput = document.getElementById('vehicleSideAImageUpload') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  }

  onVehicleSideBImageSelected(event: any): void {
    const file: File = event.target.files[0];
    if (file) {

      const fileExtension = file.name.split('.').pop()?.toLowerCase();
      const allowedExtensions = ['jpg', 'jpeg', 'png'];

      if (!fileExtension || !allowedExtensions.includes(fileExtension)) {
        this.toastSrv.error('Only JPEG, JPG and PNG files are allowed');
        this.vehicleSideBImageFile = null;
        this.vehicleSideBImageFileName = '';
        event.target.value = '';
        return;
      }
      // Validate file size (5MB max)
      if (file.size > 3 * 1024 * 1024) {
        this.toastSrv.error(`Vehicle's Side Image - 2 size should not exceed 3MB`);
        this.vehicleSideBImageFile = null;
        this.vehicleSideBImageFileName = '';
        event.target.value = '';
        return;
      }

      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
      if (!allowedTypes.includes(file.type)) {
        this.toastSrv.error(`Vehicle's Side Image - 2 must be JPEG, JPG or PNG format`);
        this.vehicleSideBImageFile = null;
        this.vehicleSideBImageFileName = '';
        event.target.value = '';
        return;
      }

      this.vehicleSideBImageFile = file;
      this.vehicleSideBImageFileName = file.name;

      // Create preview
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.vehicleSideBImagePreview = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  // Clear license image
  clearVehicleSideBImage(): void {
    this.vehicleSideBImageFile = null;
    this.vehicleSideBImageFileName = '';
    this.vehicleSideBImagePreview = null;
    const fileInput = document.getElementById('vehicleSideBImageUpload') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  }

  vehicleChange() {
    this.driverObj.vType = this.selectVehicletype.name
    this.driverObj.vCapacity = this.selectVehicletype.capacity
  }

  toggleVehicleTypeDropdown() {
    this.vehicleTypeDropdownOpen = !this.vehicleTypeDropdownOpen;
    this.vehicleTypeTouched = true;
  }

  selectVehicleTypeItem(item: { name: string; capacity: number }) {
    this.selectVehicletype = item;
    this.vehicleChange();
    this.vehicleTypeDropdownOpen = false;
    this.vehicleTypeTouched = true;
  }

  preventSpecialCharacters(event: KeyboardEvent) {
    const allowedPattern = /^[a-zA-Z0-9]$/;
    const inputChar = event.key;

    if (!allowedPattern.test(inputChar)) {
      event.preventDefault();
    }
  }

  preventSpaces(event: KeyboardEvent) {
    if (event.key === ' ') {
      event.preventDefault();
    }
  }

  removeSpaces(event: Event, modelRef: any, fieldName: string): void {
    const inputElement = event.target as HTMLInputElement;
    const cleanedValue = inputElement.value.replace(/\s/g, '');
    modelRef[fieldName] = cleanedValue;
    this.setInputValueKeepCursor(inputElement, cleanedValue);
  }

  preventSpecialCharactersPaste(event: ClipboardEvent) {
    const pastedText = event.clipboardData?.getData('text') || '';
    const allowedPattern = /^[a-zA-Z0-9]+$/;

    if (!allowedPattern.test(pastedText)) {
      event.preventDefault();
    }
  }

  onInsuranceDateChange(newDate: string | Date | null) {
    let dateString: string;
    if (!newDate) {

      dateString = '';
    }
    else if (newDate instanceof Date) {

      dateString = newDate.toISOString().split('T')[0];
    }
    else {

      dateString = newDate;
    }

    this.driverObj.insExpDate = dateString;
  }

  onDatePickerClicked() {
    this.insExpDateTouched = true;
  }

  blockInvalidKeypressForPhone(event: KeyboardEvent) {

    const input = event.target as HTMLInputElement;

    // Allow control keys
    if (['Backspace', 'Tab', 'ArrowLeft', 'ArrowRight', 'Delete'].includes(event.key)) {
      return;
    }

    // Only allow digits
    if (!/^[0-9]$/.test(event.key)) {
      event.preventDefault();
      return;
    }

    // If first digit and not 7 → force 7
    if (input.value.length === 0 && event.key !== '7') {
      event.preventDefault();

      input.value = '7';                 // visually set
      input.dispatchEvent(new Event('input')); // update ngModel
    }
  }

  blockInvalidPasteForPhone(event: ClipboardEvent) {

    const pastedData = event.clipboardData?.getData('text') || '';

    // Must match 7XXXXXXXX
    if (!/^7[0-9]{0,8}$/.test(pastedData)) {
      event.preventDefault();
    }
  }

  onPhoneInput(event: Event) {
    const input = event.target as HTMLInputElement;

    // Remove non-digits (extra safety)
    let value = input.value.replace(/\D/g, '');

    // If empty → do nothing
    if (value.length === 0) {
      input.value = '';
      return;
    }

    // If first digit is not 7 → force it
    if (value[0] !== '7') {
      value = '7' + value.substring(1);
    }

    // Only write back + notify ngModel when the value was actually changed.
    // (Dispatching unconditionally re-triggers this handler endlessly.)
    if (input.value !== value) {
      this.setInputValueKeepCursor(input, value);

      // Trigger ngModel update
      input.dispatchEvent(new Event('input'));
    }
  }

}

class Personal {
  cofId!: number;
  firstNameEnglish!: string;
  firstNameSinhala!: string;
  firstNameTamil!: string;
  lastNameEnglish!: string;
  lastNameSinhala!: string;
  lastNameTamil!: string;
  phoneCode01: string = '+94';
  phoneNumber01!: string;
  phoneCode02: string = '+94';
  phoneNumber02!: string;
  nic!: string;
  email!: string;
  houseNumber!: string;
  streetName!: string;
  city!: string;
  district!: string;
  province!: string;
  country: string = 'Sri Lanka';
  languages: string = '';
  QRcode!: string;
  status!: string;
  accHolderName!: string;
  accNumber!: string;
  bankName!: string;
  branchName!: string;
  conformAccNumber!: string;
  jobRole!: string;
  empId!: string
  employeeType!: string;
  image!: any
  previousQR!: string
  previousImage!: string
  centerId: number | string = '';
  irmId: number | string | null = '';
  previousjobRole!: string;
  empIdFirst!: string;
  empIdPrefix!: string;
  previousEmpId!: string;
  myJobRole!: string;
  drvCategory!: number | string;

}

class DriverCategory {
  id!: number
  catName!: string
}


class Center {
  id!: number
  centerName!: string
  regCode!: string;
}

class Manager {
  id!: number;
  firstNameEnglish!: string;
  lastNameEnglish!: string;
  empId!: string;
}


interface Bank {
  ID: number;
  name: string;
}

interface Branch {
  bankID: number;
  ID: number;
  name: string;
}



interface BranchesData {
  [key: string]: Branch[];
}

class Drivers {
  vehicleRegId!: number;
  licNo!: string;
  insNo!: string;
  insExpDate!: string;
  vType!: string;
  vCapacity!: number;
  vRegNo!: string;

  confirmLicNo!: string;
  confirmInsNo!: string;
  confirmVRegNo!: string;

  licFrontName!: string;
  licBackName!: string;
  insFrontName!: string;
  insBackName!: string;
  vFrontName!: string;
  vBackName!: string;
  vSideAName!: string;
  vSideBName!: string;

  licFrontImg!: string;
  licBackImg!: string;
  insFrontImg!: string;
  insBackImg!: string;
  vehFrontImg!: string;
  vehBackImg!: string;
  vehSideImgA!: string;
  vehSideImgB!: string;
}
