import { Component, ElementRef, ViewChild, CUSTOM_ELEMENTS_SCHEMA, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { NgForm } from '@angular/forms';
import { environment } from '../../../../../environments/environment';
import { HttpHeaders } from '@angular/common/http';
import { HttpClient } from '@angular/common/http';
import { HttpEventType, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { FormGroup, FormBuilder, FormArray, FormControl, FormControlName, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { GridJsService } from '../../../tables/gridjs/gridjs.service';
import { PaginationService } from 'src/app/core/services/pagination.service';
import { GridJsModel } from '../../../tables/gridjs/gridjs.model';
import { DecimalPipe } from '@angular/common';
import { get } from 'lodash';
import Swal from 'sweetalert2';
import { EbudgetService } from 'src/app/core/services/ebudget.service';
import { AuthenticationService } from 'src/app/core/services/auth.service';
import { FormsModule } from '@angular/forms';
import { BudgetYearService } from 'src/app/core/services/budget-year.service';

@Component({
    selector: 'app-confirm-super-dept-budget-proposal',
    providers: [GridJsService, DecimalPipe, EbudgetService],
    templateUrl: './ConfirmSuperDeptBudgetProposal.component.html',
    styleUrls: ['./ConfirmSuperDeptBudgetProposal.component.scss']
})
export class ConfirmSuperDeptBudgetProposalComponent {
    constructor(private modalService: NgbModal, public service: GridJsService
        , public sortService: PaginationService, public serviceebud: EbudgetService
        , private authService: AuthenticationService, private budgetYearService: BudgetYearService) {
    }
  allData: any[] = [];
  userSession: any = {};

  get isDepartmentLocked(): boolean {
    return Number(this.userSession?.permissionData?.VIEW_DATA || 0) === 3;
  }

  get lockedDepartmentId(): any {
    const permission = this.userSession?.permissionData || {};
    return permission.Department_id ?? permission.Department_Id ?? permission.department_id ?? null;
  }

  private syncLockedDepartmentFilter(): void {
    if (!this.isDepartmentLocked) return;

    const permission = this.userSession?.permissionData || {};
    const departmentId = this.lockedDepartmentId;
    const matchedDepartment = this.Mas_Department_Lists.find((department: any) =>
      String(department.Department_Id) === String(departmentId)
    );
    this.selectedDepartmentName = matchedDepartment?.Department_Name ?? permission.Department_Name ?? null;
  }
  selectedDepartmentName: string | null = null;
  selectedPlanName: string | null = null;
  selectedProductName: string | null = null;
  selectedActivityName: string | null = null;
  departmentFilterOptions: any[] = [];
  planFilterOptions: any[] = [];
  productFilterOptions: any[] = [];
  activityFilterOptions: any[] = [];
  Mas_Department_Lists: any[] = [];
  Mas_Plan_Lists: any[] = [];
  Mas_Product_Lists: any[] = [];
  Mas_Activity_Lists: any[] = [];

    griddata: any[] = [
        {
            selected: false,
            department: 'สำนักยุทธศาสตร์',
            plan: 'แผนพัฒนาระบบสารสนเทศ',
            output: 'ระบบบริหารจัดการข้อมูล',
            activity: 'พัฒนาระบบ Dashboard',
            budgetType: 'งบดำเนินงาน',
            project: 'ระบบข้อมูลกลาง',
            budget: 250000,
            Status_Number: 2,
            status_name: 'รออนุมัติ'
        },
        {
            selected: false,
            department: 'กองแผนงาน',
            plan: 'แผนพัฒนาบุคลากร',
            output: 'อบรมเพิ่มทักษะ',
            activity: 'อบรม Data Analytics',
            budgetType: 'งบลงทุน',
            project: 'พัฒนาศักยภาพบุคลากร',
            budget: 120000,
            Status_Number: 8,
            status_name: 'อนุมัติแล้ว'
        }
    ];
    modalRef: any;
    model: any;
    selectedDetailRow: any = null;
    total$!: Observable<number>;
  get Total(): number {
    return this.griddata.reduce(
      (sum: number, item: any) =>
        sum + Number(item.Total || 0),
      0
    );
  }

  get pagedGriddata(): any[] {
    return this.sortService.changePage(this.griddata);
  }

  get pageStartIndex(): number {
    const total = this.griddata.length;
    if (!total) return 0;

    const pageSize = Number(this.sortService.pageSize) || 1;
    const maxPage = Math.max(1, Math.ceil(total / pageSize));
    const safePage = Math.min(Math.max(1, Number(this.sortService.page) || 1), maxPage);
    return (safePage - 1) * pageSize + 1;
  }

  get pageEndIndex(): number {
    const total = this.griddata.length;
    if (!total) return 0;

    const pageSize = Number(this.sortService.pageSize) || 1;
    const maxPage = Math.max(1, Math.ceil(total / pageSize));
    const safePage = Math.min(Math.max(1, Number(this.sortService.page) || 1), maxPage);
    return Math.min(safePage * pageSize, total);
  }

    emptyplan: any = {
        Plan_Id: 0,
        Plan_Name: '',
        Active: 1
    };
    currentYear: any
  ngOnInit(): void {
    this.userSession = JSON.parse(localStorage.getItem('userSession') || '{}');
    this.sortService.pageSize = this.service.pageSize;

        this.budgetYearService.yearChanged$.subscribe(async year => {
            if (year) {
                if (year < 2500) {
                    year = year + 543
                }
                this.currentYear = year

                this.get_data()
            }
        });

    }
    get_data() {
        let model = {
            FUNC_CODE: "FUNC-Get_Budget_Request_Confirm_SuperDept_Proposal",
            BgYear: this.currentYear,
            ...(this.isDepartmentLocked && this.lockedDepartmentId != null && {
                Department_Id: this.lockedDepartmentId
            })
        }
        var getData = this.serviceebud.GatewayGetData(model);
        getData.subscribe((response: any) => {
            this.allData = Array.isArray(response.List_Budget_Request_Main.Data)
                ? response.List_Budget_Request_Main.Data
                : [];
            this.loadMasSearchOptions();

        })
    }
  private loadMasSearchOptions() {
    const model = {
      FUNC_CODE: "FUNC-GET_Mas_Search",
      BgYear: this.currentYear
    };

    this.serviceebud.GatewayGetData(model).subscribe((response: any) => {
      this.Mas_Department_Lists = Array.isArray(response.Mas_Department_Lists)
        ? response.Mas_Department_Lists
        : [];
      this.Mas_Plan_Lists = Array.isArray(response.Mas_Plan_Lists)
        ? response.Mas_Plan_Lists
        : [];
      this.Mas_Product_Lists = Array.isArray(response.Mas_Product_Lists)
        ? response.Mas_Product_Lists
        : [];
      this.Mas_Activity_Lists = Array.isArray(response.Mas_Activity_Lists)
        ? response.Mas_Activity_Lists
        : [];

      this.syncLockedDepartmentFilter();
      this.buildFilterOptions();
      this.applyFilter();
    });
  }

  private getUniqueFilterOptions(data: any[], key: string): any[] {
    const seen = new Set<string>();

    return data
      .map((item: any) => (item?.[key] || '').toString().trim())
      .filter((name: string) => {
        if (!name || seen.has(name)) {
          return false;
        }

        seen.add(name);
        return true;
      })
      .map((name: string) => ({ name }));
  }

  private buildFilterOptions() {
    this.updateCascadingFilterOptions();
  }

  private hasFilterOption(options: any[], value: string | null): boolean {
    return !value || options.some(option => option.name === value);
  }

  private filterByDepartment(data: any[]): any[] {
    return this.selectedDepartmentName
      ? data.filter(x => x.Department_Name == this.selectedDepartmentName)
      : data;
  }

  private updateCascadingFilterOptions() {
    this.departmentFilterOptions = this.getUniqueFilterOptions(this.Mas_Department_Lists, 'Department_Name');
    if (!this.hasFilterOption(this.departmentFilterOptions, this.selectedDepartmentName)) {
      this.selectedDepartmentName = null;
      this.selectedPlanName = null;
      this.selectedProductName = null;
      this.selectedActivityName = null;
    }

    this.planFilterOptions = this.getUniqueFilterOptions(this.Mas_Plan_Lists, 'Plan_Name');
    if (!this.hasFilterOption(this.planFilterOptions, this.selectedPlanName)) {
      this.selectedPlanName = null;
      this.selectedProductName = null;
      this.selectedActivityName = null;
    }

    this.productFilterOptions = this.getUniqueFilterOptions(this.Mas_Product_Lists, 'Product_Name');
    if (!this.hasFilterOption(this.productFilterOptions, this.selectedProductName)) {
      this.selectedProductName = null;
      this.selectedActivityName = null;
    }

    this.activityFilterOptions = this.getUniqueFilterOptions(this.Mas_Activity_Lists, 'Activity_Name');
    if (!this.hasFilterOption(this.activityFilterOptions, this.selectedActivityName)) {
      this.selectedActivityName = null;
    }
  }

  onDepartmentFilterChange() {
    if (this.isDepartmentLocked) {
      this.syncLockedDepartmentFilter();
      this.applyFilter();
      return;
    }

    this.selectedPlanName = null;
    this.selectedProductName = null;
    this.selectedActivityName = null;
    this.applyFilter();
  }

  onPlanFilterChange() {
    this.selectedProductName = null;
    this.selectedActivityName = null;
    this.applyFilter();
  }

  onProductFilterChange() {
    this.selectedActivityName = null;
    this.applyFilter();
  }

  applyFilter() {
    this.sortService.page = 1;

    let data = [...this.allData];
    this.syncLockedDepartmentFilter();
    this.updateCascadingFilterOptions();

    data = this.filterByDepartment(data);

    if (this.selectedPlanName) {
      data = data.filter(x => x.Plan_Name == this.selectedPlanName);
    }

    if (this.selectedProductName) {
      data = data.filter(x => x.Product_Name == this.selectedProductName);
    }

    if (this.selectedActivityName) {
      data = data.filter(x => x.Activity_Name == this.selectedActivityName);
    }

    const keyword = (this.service.searchTerm || '').toLowerCase().trim();

    if (keyword) {
      data = data.filter((row: any) =>
        Object.values(row)
          .join(' ')
          .toLowerCase()
          .includes(keyword)
      );
    }

    this.griddata = data;
  }

  filterSearch() {
    this.applyFilter();
  }

        
    toggleAll(event: any) {

        const checked = event.target.checked;

        this.griddata.forEach((item: any) => {

            // ไม่เลือกแถวที่ status = 5
            if (item.Status_Id != 5) {
                item.selected = checked;
            }

        });

    }
    // async CancelConfirm() {
    //   const userConfirmed = await confirmAlert('info', 'ต้องการยกเลิกการยืนยันโครงการ ?', '');

    //   if (!userConfirmed) return;

    //   const selectedRows = this.griddata.filter(x => x.selected);

    //   if (selectedRows.length === 0) {
    //     basicAlert('warning', 'กรุณาเลือกรายการ', '');
    //     return;
    //   }

    //   if (userConfirmed) {
    //     const payload = selectedRows.map(x => ({
    //       Project_Id: x.Project_Id,
    //       Status_Number: 8
    //     }));

    //     let model = {
    //       FUNC_CODE: "FUNC-Cancel_Confirm_SuperDept_Project_Plan",
    //       List_Project_Plan: payload
    //     };
    //     this.serviceebud.GatewayGetData(model).subscribe((res: any) => {
    //       basicAlert('success', 'บันทึกข้อมูลแล้ว', '');
    //       this.get_data();
    //     });
    //   }
    // }



    async CancelSelectedConfirm() {
        const selectedRows = this.griddata.filter((item: any) => item.selected && item.Status_Id == 5);
        if (!selectedRows.length) {
            basicAlert('warning', 'กรุณาเลือกรายการที่ต้องการยกเลิกการยืนยัน', '');
            return;
        }
        const confirmed = await confirmAlert('info', `ต้องการยกเลิกการยืนยัน ${selectedRows.length} รายการ ?`, '');
        if (!confirmed) return;
        const cancelRemark = (await cancelTracking() || '').trim();
        if (!cancelRemark) return;
        const firstRow = selectedRows[0];
        const model = {
            FUNC_CODE: 'FUNC-Cancel_Confirm_Budget_Request_SuperDept_Proposal',
            List_Budget_Request: selectedRows.map((item: any) => ({ Request_Id: item.Request_Id, Status_Number: 8 })),
            SignOff_Remark: { Remark_Id: Number(firstRow.Remark_Id || firstRow.SignOff_Remark_Id || 0), Remark: cancelRemark, Status_Id: 8, Fk_Request_Id: firstRow.Request_Id, Fk_Plan_Id: firstRow.Request_Id }
        };
        this.serviceebud.GatewayGetData(model).subscribe(() => {
            basicAlert('success', `ยกเลิกการยืนยันแล้ว ${selectedRows.length} รายการ`, '');
            this.get_data();
        });
    }

    async Confirm() {

        const userConfirmed = await confirmAlert('info', 'ต้องการยืนยันข้อมูลคำของบประมาณ ?', '');

        if (!userConfirmed) return;

        const selectedRows = this.griddata.filter((x: any) => x.selected && x.Status_Id != 5);

        if (selectedRows.length === 0) {
            basicAlert('warning', 'กรุณาเลือกรายการ', '');
            return;
        }

        const payload = selectedRows.map(x => ({
            Request_Id: x.Request_Id,
            Status_Number: 8
        }));

        let model = {
            FUNC_CODE: "FUNC-Confirm_Budget_Request_SuperDept_Proposal",
            List_Budget_Request: payload
        };

        this.serviceebud.GatewayGetData(model).subscribe((res: any) => {
            basicAlert('success', 'บันทึกข้อมูลแล้ว', '');
            this.get_data(); // reload
        });

    }

    async CancelConfirm(data: any) {

        const requestId = Number(data?.Request_Id || data || 0);
        const remarkId = Number(data?.Remark_Id || data?.SignOff_Remark_Id || 0);
        const cancelRemark = (await cancelTracking() || '').trim();

        if (!cancelRemark) {
            // basicAlert('warning', 'กรุณาระบุหมายเหตุ', '');
            return;
        }

        const payload = [
            {
                Request_Id: requestId,
                Status_Number: 8
            }
        ];
        const SignOff_Remark = {
            Remark_Id: remarkId,
            Remark: cancelRemark,
            Status_Id: 8,
            Fk_Request_Id: requestId,
            Fk_Plan_Id: requestId
        };

        let model = {
            FUNC_CODE: "FUNC-Cancel_Confirm_Budget_Request_SuperDept_Proposal",
            List_Budget_Request: payload,
            SignOff_Remark: SignOff_Remark
        };

        this.serviceebud.GatewayGetData(model).subscribe((res: any) => {

            basicAlert('success', 'ยกเลิกการยืนยันข้อมูลคำของบประมาณแล้ว', '');

            this.get_data();

        });

    }

    fullModal(modal: any, data: any) {
        if (!data?.Request_Id) return;

        this.model = null;
        this.selectedDetailRow = data;
        this.serviceebud.GatewayGetData({
            FUNC_CODE: 'FUNC-GET_BUDGET_REQUEST_BY_ID',
            Request_Id: data.Request_Id,
            Project_Id: data.FK_Project_Plan_Id || data.FK_Project_Plan_Id_copy || 0
        }).subscribe((response: any) => {
            this.model = {
                Budget_Request: response.Budget_Request || {},
                Budget_Request_Detail_Item: this.toArray(response.Budget_Request_Detail_Item)
            };
            this.resolveExpenseName(() => this.openDetailModal(modal));
        }, () => {
            basicAlert('error', 'ไม่สามารถโหลดรายละเอียดคำของบประมาณได้', '');
        });
    }

    private toArray(value: any): any[] {
        if (Array.isArray(value)) return value;
        if (Array.isArray(value?.Data)) return value.Data;
        if (value && typeof value === 'object') return Object.values(value);
        return [];
    }

    private openDetailModal(modal: any): void {
        this.modalRef = this.modalService.open(modal, {
            backdrop: 'static',
            windowClass: 'full-screen-modal'
        });
    }

    private resolveExpenseName(done: () => void): void {
        const request = this.model?.Budget_Request || {};
        const existingName = request.Expense_Name || request.Expense_List ||
            this.selectedDetailRow?.Expense_Name || this.selectedDetailRow?.Expense_List;
        if (existingName || !request.Fk_Expense_List) {
            done();
            return;
        }

        this.serviceebud.GatewayGetData({
            FUNC_CODE: 'FUNC-GET_Mas_Expense_List',
            Mas_Expense_List: { Fk_Expense_Type_Id: 0 }
        }).subscribe((response: any) => {
            const expense = this.toArray(response?.Mas_Expense_Lists)
                .find((item: any) => String(item.Expense_Id) === String(request.Fk_Expense_List));
            if (expense?.Expense_Name) request.Expense_Name = expense.Expense_Name;
            done();
        }, () => done());
    }
    deletePlan(data: any) {

    }
}
