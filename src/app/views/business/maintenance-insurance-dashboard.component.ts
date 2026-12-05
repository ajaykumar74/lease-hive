import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Component, OnInit, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { ButtonModule } from 'primeng/button';
import { ChartModule } from 'primeng/chart';
import { SkeletonModule } from 'primeng/skeleton';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { CalendarModule } from 'primeng/calendar';
import { InputNumberModule } from 'primeng/inputnumber';
import { MaintenanceWorkOrderService } from '@/views/maintenanceInsurances/maintenanceWorkOrder/maintenanceWorkOrder.service';

@Component({
    selector: 'app-maintenance-insurance-dashboard',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink, ButtonModule, ChartModule, SkeletonModule, TableModule, TagModule, CalendarModule, InputNumberModule],
    templateUrl: './maintenance-insurance-dashboard.component.html',
    styleUrl: './operations-dashboard.component.css'
})
export class MaintenanceInsuranceDashboardComponent implements OnInit {
    private readonly workOrderService = inject(MaintenanceWorkOrderService);
    private readonly router = inject(Router);

    isLoading = true;
    hasLoadError = false;
    dashboard: any = {};
    filters: any = {};
    workOrderData: any;
    workOrderOptions: any;

    ngOnInit(): void { this.loadDashboard(); }


    loadDashboard(): void {
        this.isLoading = true; this.hasLoadError = false;
        const filters = { ...this.filters, FromDate: this.filters.FromDate?.toISOString(), ToDate: this.filters.ToDate?.toISOString() };
        this.workOrderService.dashboard(filters).pipe(finalize(() => this.isLoading = false)).subscribe({
            next: result => { this.dashboard = result?.data ?? {}; this.buildCharts(); },
            error: () => { this.hasLoadError = true; this.dashboard = {}; }
        });
    }

    openWorkOrder(item: any): void { if (item.WorkOrderId) this.router.navigate(['/maintenance-insurance/maintenance/work-orders/view', item.WorkOrderId]); else this.router.navigate(['/maintenance-insurance/maintenance/schedules']); }
    severity(value: any): 'success' | 'info' | 'warn' | 'danger' | 'secondary' {
        const status = String(value || '').toLowerCase();
        if (status.includes('complete') || status.includes('closed') || status.includes('resolved') || status.includes('active')) return 'success';
        if (status.includes('urgent') || status.includes('critical') || status.includes('overdue') || status.includes('failed')) return 'danger';
        if (status.includes('pending') || status.includes('scheduled') || status.includes('medium')) return 'warn';
        if (status.includes('progress') || status.includes('open') || status.includes('approved')) return 'info';
        return 'secondary';
    }

    private buildCharts(): void {
        const groups = this.dashboard.WorkOrdersByStatus ?? [];
        const styles = getComputedStyle(document.documentElement);
        const colors = ['--p-primary-color', '--p-blue-500', '--p-orange-500', '--p-purple-500', '--p-cyan-500', '--p-pink-500', '--p-yellow-500'].map(value => styles.getPropertyValue(value).trim());
        this.workOrderData = { labels: groups.map((item: any) => item.Status), datasets: [{ data: groups.map((item: any) => item.Count), backgroundColor: colors, borderWidth: 0 }] };
        this.workOrderOptions = { responsive: true, maintainAspectRatio: false, cutout: '68%', plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8, color: styles.getPropertyValue('--p-text-color').trim() } } } };
    }
}
