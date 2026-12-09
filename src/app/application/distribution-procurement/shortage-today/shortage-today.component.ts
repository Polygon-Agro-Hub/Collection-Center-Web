import { Component, OnInit } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { Router } from '@angular/router';
import { DistributionProcurementService } from '../../../services/disribution-procuement-service/distribution-procurement.service';
import { LoadingSpinnerComponent } from "../../../components/loading-spinner/loading-spinner.component";

interface AssignmentRecord {
  qty: number;
  centreLabel: string;
  ceiling: number;
}

interface ShortageItem {
  id: number;
  name: string;
  image: string;
  shortageQty: number;
  assignedQty: number;
  marketPrice: number;
  assignments: AssignmentRecord[];
}

@Component({
  selector: 'app-shortage-today',
  standalone: true,
  imports: [CommonModule, LoadingSpinnerComponent],
  templateUrl: './shortage-today.component.html',
  styleUrl: './shortage-today.component.css',
})
export class ShortageTodayComponent implements OnInit {
  shortages: ShortageItem[] = [];

  availableDate: Date = new Date('2026-06-23T18:00:00');
  isWaiting = true;
  isLoading = false;

  loadingOptions: any = {
    path: '/assets/json/blue%20loading.json',
    loop: true,
    autoplay: true,
  };

  hasData: boolean = false;

  constructor(
    private location: Location,
    private router: Router,
    private procurementsService: DistributionProcurementService,
  ) { }

  get shortageCount(): number {
    return this.shortages.length;
  }

  ngOnInit(): void {
    const now = new Date().getTime();
    const target = this.availableDate.getTime();

    if (now >= target) {
      this.isWaiting = false;
      this.fetchShortageDetails();
    }
  }

  fetchShortageDetails(): void {
    this.isLoading = true;
    this.procurementsService.getShortageDetails().subscribe({
      next: (res: any) => {
        const data = Array.isArray(res) ? res : res?.data || [];
        this.shortages = data.map((item: any) => ({
          id: item.id,
          name: item.displayName,
          image: item.image,
          shortageQty: item.shortageQty,
          assignedQty: item.totalAssignedQty,
          unit: item.unitType || 'kg',
          marketPrice: item.buyPrice,
          assignments: [],
        }));
        this.isLoading = false;
        this.hasData = this.shortages.length > 0
      },
      error: (err) => {
        console.error('Error fetching shortage details:', err);
        this.isLoading = false;
      },
    });
  }

  goBack(): void {
    this.location.back();
  }

  onView(item: ShortageItem): void {
    this.router.navigate(['distribution-procurement/shortage-assign', item.id]);
  }

  get formattedTime(): string {
    return this.availableDate.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  }

  get formattedDate(): string {
    const day = this.availableDate.getDate();
    const month = this.availableDate.toLocaleString('en-US', { month: 'long' });
    const year = this.availableDate.getFullYear();
    const suffix = this.getDaySuffix(day);
    return `${day}${suffix} ${month} ${year}`;
  }

  private getDaySuffix(day: number): string {
    if (day > 3 && day < 21) return 'th';
    switch (day % 10) {
      case 1:
        return 'st';
      case 2:
        return 'nd';
      case 3:
        return 'rd';
      default:
        return 'th';
    }
  }

  formatNumber(value: number): string {
    // Convert to string and remove trailing zeros
    return value.toString().replace(/\.?0+$/, '');
  }
}