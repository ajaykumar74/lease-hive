import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router'; 

import { IPermission } from '@/shared/IPermission';
import { DataType, LoggedInUserService, Operator } from  '@/shared/LoggedInUserService';
import { SpinnerComponent } from '@/shared/spinner.component';
import { MessageComponent } from '@/shared/message.component';
import { LeadActivityService } from './leadActivity.service';
import { ILeadActivity } from './leadActivity';
import { PageEvent } from '@/shared/IBase';

@Component({
  selector: 'app-customer-list',
  standalone: false,
  templateUrl: './leadActivity-list.component.html'
})
export class LeadActivityListComponent implements OnInit {

  constructor(
    private leadActivityService: LeadActivityService,
    private router: Router, 
    private loggedInUserService: LoggedInUserService
  ) { }
  pgEvent: PageEvent = { first: 0, rows: 10, page: 0, pageCount: 0 };
  lstMain: ILeadActivity[]; 
  sortBy: string = 'Id';
  IsDescending: boolean;
  totalNoOfRecords = 0; 
  currentPage: number = 1;
  isAdvanceView: boolean = true;
  isLoading: boolean = false;
  maxPageCount: number = 10;
  permission = {} as IPermission;
  objSearch: any = {
    Name: '',
    FilterLeadId: '',
    FilterActivityType: '',
    FilterRecordStatus: 'Active',
    CreatedByName: '',
    AuditType: '',
    Days: 1,
    RecordsFromDate: new Date()
  };
  filterControlsVisible = false;
  readonly recordStatusOptions = [
    { label: 'Active', value: 'Active' },
    { label: 'Inactive', value: 'Inactive' },
    { label: 'All statuses', value: '' }
  ];

  @ViewChild(SpinnerComponent) spinner: SpinnerComponent;
  @ViewChild(MessageComponent) messageService: MessageComponent;

  ngOnInit(): void {
     if (this.leadActivityService.CacheData.IsLoaded) {
      this.currentPage = this.leadActivityService.CacheData.CurrentPage;
      this.objSearch = this.leadActivityService.CacheData.objSearch;
      this.permission = this.leadActivityService.CacheData.permission;
    }  
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.searchData(this.pgEvent, !this.leadActivityService.CacheData.IsLoaded);
    }, 500);
  }

  onAdvSearchClicked(obj: any): void {
    this.objSearch = obj;
    this.search();
  }

  onHideAdvSearch(): void {
    this.isAdvanceView = !this.isAdvanceView;
  }


  search(): void {
    this.resetToFirstPage();
    this.searchData(this.pgEvent, true);
  }

  clearSearch(): void {
    this.objSearch = {
      Name: '', FilterLeadId: '', FilterActivityType: '', FilterRecordStatus: 'Active',
      CreatedByName: '', AuditType: '', Days: 1, RecordsFromDate: new Date()
    };
    this.resetToFirstPage();
    this.searchData(this.pgEvent, true);
  }

  toggleFilterControls(): void {
    this.filterControlsVisible = !this.filterControlsVisible;
  }

  get activeFilterCount(): number {
    return [
      this.objSearch.FilterLeadId,
      this.objSearch.FilterActivityType,
      this.objSearch.FilterRecordStatus && this.objSearch.FilterRecordStatus !== 'Active'
    ].filter(Boolean).length;
  }

  applyFilters(): void {
    this.resetToFirstPage();
    this.searchData(this.pgEvent, true);
  }

  clearFilters(): void {
    this.objSearch.FilterLeadId = '';
    this.objSearch.FilterActivityType = '';
    this.objSearch.FilterRecordStatus = 'Active';
    this.resetToFirstPage();
    this.searchData(this.pgEvent, true);
  }

  pageChanged(event: { first?: number; rows?: number; page?: number; pageCount?: number }): void {
    this.pgEvent = {
      first: event.first ?? 0,
      rows: event.rows ?? 10,
      page: event.page ?? 0,
      pageCount: event.pageCount ?? 0
    };
    this.currentPage = this.pgEvent.page + 1;
    this.searchData(this.pgEvent, true);
  }

	searchData(pgEvent: PageEvent, isReload: boolean): void { 

    if (isReload || this.leadActivityService.CacheData.CurrentPage != pgEvent.page) {

      var searchParam = {
        Skip: pgEvent.first,
        Take: pgEvent.rows,
        SortBy: this.sortBy,
        IsDescending: this.IsDescending  ,
        Conditions: this.getSearchParams()  
      }
      this.isLoading = true;
      this.leadActivityService.search(searchParam).subscribe({
        next: res => {
          this.permission = res.permission; 
          this.SetListData(res.data.Records, res.data.TotalRecords);
          this.leadActivityService.setCache(res.data, this.permission, this.objSearch, pgEvent.page);
        },
        error: err => { this.lstMain = []; this.messageService.showError(err); this.isLoading = false; },
        complete: () => { this.isLoading = false; }
      });
    }
    else {
      this.SetListData(this.leadActivityService.CacheData.Data, this.leadActivityService.CacheData.TotalRecords);
    }
  }

   

  SetListData(data: any, totalrecords: number): void {
    this.lstMain = data;
    this.totalNoOfRecords = totalrecords; 
  }

  getSearchParams() {
    var Items = [];
    Items = [
       { DBName: 'TenantId', Value: this.loggedInUserService.loggedInUser.Tenant.Id.toString(), DataType: DataType.Int, Operator: Operator.EqualTo },
       { DBName: 'RecordStatus', Value: this.objSearch.FilterRecordStatus, DataType: DataType.Text, Operator: Operator.EqualTo },
       { DBName: 'LeadId', Value: this.objSearch.Name, DataType: DataType.Text, Operator: Operator.Contains },
       { DBName: 'LeadId', Value: this.objSearch.FilterLeadId, DataType: DataType.Text, Operator: Operator.Contains },
       { DBName: 'ActivityType', Value: this.objSearch.FilterActivityType, DataType: DataType.Text, Operator: Operator.Contains },
     
    ];


    var auditCriteria = null;
    

    if (this.objSearch.AuditType == 'Created') {
      auditCriteria = 'CreatedDateTime;' + this.objSearch.Days + ';' + this.loggedInUserService.formatDate(this.objSearch.RecordsFromDate);
    }
    else if (this.objSearch.AuditType == 'Modified') {
      auditCriteria = 'ModifiedDateTime;' + this.objSearch.Days + ';' + this.loggedInUserService.formatDate(this.objSearch.RecordsFromDate);
    }
    if (auditCriteria != null) {
      Items.push({ DBName: 'Records', Value: auditCriteria, DataType: DataType.Text, Operator: Operator.EqualTo })
    }

    return Items;

  }

  onDetailsClick(obj: any): void {
    if (this.permission.CanCreate || this.permission.CanUpdate) {
        this.router.navigate(['/business/crm/activities/edit/' + obj.Id]);
    }
    else {
        this.router.navigate(['/business/crm/activities/view/' + obj.Id]);
    } 
  
  };

  onSort(event: any): void {
    if (!event?.field) return;
    this.sortBy = String(event.field);
    this.IsDescending = event.order === -1;
    this.resetToFirstPage();
    this.searchData(this.pgEvent, true);
  }

  private resetToFirstPage(): void {
    this.pgEvent = { ...this.pgEvent, first: 0, page: 0 };
    this.currentPage = 1;
  }

  onOptionItemClicked(key: string): void {
    if (key == "Create") {
      this.router.navigate(['/business/crm/activities/create']);
    } 
    else if (key == "Refresh") {
      this.search();
    }
    else if (key == "Cancel") {
    }    
  }
}




