import { Component, OnInit } from '@angular/core'; import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { GridJsService } from '../../../tables/gridjs/gridjs.service';
import { PaginationService } from 'src/app/core/services/pagination.service';
import { DecimalPipe } from '@angular/common';
import { EbudgetService } from 'src/app/core/services/ebudget.service';
import { AuthenticationService } from 'src/app/core/services/auth.service';
import { BudgetYearService } from 'src/app/core/services/budget-year.service';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';

@Component({
  selector: 'app-report-result',
  providers: [
    GridJsService,
    DecimalPipe,
    EbudgetService
  ],
  templateUrl:
    './reportResult.component.html',
  styles: [`
    .readonly-select {
      pointer-events: none;
      background-color: var(--vz-secondary-bg, #e9ecef);
      color: #6c757d;
      opacity: 1;
    }
  `]
})
export class ReportResultComponent
  implements OnInit {

  constructor(
    private modalService: NgbModal,
    public service: GridJsService,
    public sortService: PaginationService,
    public servicebud: EbudgetService,
    private authService: AuthenticationService,
    private budgetYearService: BudgetYearService
  ) { }
  currentYear: any;
  department: any[] = [];
  selectedDepartmentId: any = null;
  searchText = '';
  allData: any[] = [];
  griddata: any[] = [];
  griddataTemp: any[] = [];
  selectedItem: any = null;
  modalRef: any;
  selectedMonth: any = null;
  Output_Result: any[] = [];
  Outcome_Result: any[] = [];
  Project_Output_Default: any[] = [];
  Project_Outcome_Default: any[] = [];
  Progress_Percent: any
  Problems: any
  Solutions: any
  Summary_Result: any
  Suggestions: any
  Progress_Id: any
  selectedProgressMonth: any = null;
  selectedOperationStatus: any = null;
  Mas_Month_Lists: any[] = [];
  Mas_Operation_Status_Lists: any[] = [];
  Report_Attach_File: any[] = [];
  reportAttachmentModel: any = {
    Report_Attach_File: []
  };
  Mas_Unit_Lists: any
  private usedAmountLoadVersion = 0;
  private transferAmountLoadVersion = 0;
  private progressLoadVersion = 0;
  private reportTableDragging = false;
  private reportTableDragMoved = false;
  private reportTableDragStartX = 0;
  private reportTableDragStartScrollLeft = 0;
  selectedPlanUsedAmount = 0;
  selectedPlanWithdrawAmount = 0;
  selectedPlanTransferAmount = 0;
  private selectedPlanUsageByMonth: Record<string, { use: number; withdraw: number }> = {};
  get totalBaseBudget(): number {
    return this.griddata.reduce(
      (sum: number, item: any) => sum + this.toApiAmount(item?.Total_Plan),
      0
    );
  }

  get totalTransferBudget(): number {
    return this.griddata.reduce(
      (sum: number, item: any) => sum + this.toApiAmount(item?.Transfer_Amount),
      0
    );
  }

  get totalPlanBudget(): number {
    return this.totalBaseBudget + this.totalTransferBudget;
  }

  get totalUsedBudget(): number {
    return this.griddata.reduce(
      (sum: number, item: any) =>
        sum + this.toApiAmount(item?.Used_Amount),
      0
    );
  }

  get totalWithdrawBudget(): number {
    return this.griddata.reduce(
      (sum: number, item: any) =>
        sum + this.toApiAmount(item?.Withdraw_Amount),
      0
    );
  }

  get totalBalanceBudget(): number {
    return this.totalPlanBudget - this.totalWithdrawBudget;
  }

  getPlanBudgetAmount(item: any): number {
    return this.toApiAmount(item?.Total_Plan) + this.toApiAmount(item?.Transfer_Amount);
  }

  getBaseBudgetAmount(item: any): number {
    return this.toApiAmount(item?.Total_Plan);
  }

  getTransferBudgetAmount(item: any): number {
    return this.toApiAmount(item?.Transfer_Amount);
  }

  getRemainingWithdrawAmount(item: any): number {
    return this.getPlanBudgetAmount(item) - this.toApiAmount(item?.Withdraw_Amount);
  }

  get currentUserIdentify(): string {
    return (
      this.authService?.currentUserValue?.IDENTIFY ||
      this.authService?.currentUserValue?.UserName ||
      this.userSession?.permissionData?.IDENTIFY ||
      ''
    );
  }

  get reportAttachmentRequestId(): any {
    return this.Progress_Id || this.selectedItem?.Plan_Id || 0;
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

  quarterMonths = [

    ['ต.ค.', 'พ.ย.', 'ธ.ค.'],
    ['ม.ค.', 'ก.พ.', 'มี.ค.'],
    ['เม.ย.', 'พ.ค.', 'มิ.ย.'],
    ['ก.ค.', 'ส.ค.', 'ก.ย.']
  ];
  steps: any[] = []
  reportData: any[] = [];
  currentStepIndex = -1;
  userSession: any;



  get isDepartmentLocked(): boolean {
    return this.userSession?.permissionData?.VIEW_DATA == 3;
  }

  ngOnInit(): void {
    this.sortService.page = 1;
    this.sortService.pageSize = 20;
    this.loadReportProgressMasters();

    const sessionStr = localStorage.getItem('userSession');

    if (sessionStr) {
      this.userSession = JSON.parse(sessionStr);
    }

    try {
      if (this.userSession.permissionData.VIEW_DATA == 3) {
        this.selectedDepartmentId = this.userSession.permissionData.Department_id;
      }
    } catch (error) {
    }

    this.budgetYearService.yearChanged$
      .subscribe(async year => {

        if (year) {

          if (year < 2500) {

            year = year + 543;

          }

          this.currentYear = year;

          this.get_data();

        }

      });

  }

  get_data() {
    const model = {
      FUNC_CODE:
        'FUNC-Get_Budget_Plan_Moniter',
      BgYear:
        this.currentYear,

      Department_Id:
        this.isDepartmentLocked
          ? (this.selectedDepartmentId || 0)
          : 0,

      Status_Id:
        6

    };

    this.servicebud
      .GatewayGetData(model)
      .subscribe((response: any) => {


        this.allData = Array.isArray(response.List_Budget_Plan_Data_Table.Data)
          ? response.List_Budget_Plan_Data_Table.Data
          : [];
        this.loadUsedAmounts(this.allData);
        this.loadTransferAmounts(this.allData);
        this.department = Array.isArray(response.Mas_Department_Lists)
          ? response.Mas_Department_Lists
          : [];

        if (this.selectedDepartmentId != null) {
          const matchedDepartment = this.department.find(
            (item: any) => String(item.Department_Id) === String(this.selectedDepartmentId)
          );

          if (matchedDepartment) {
            this.selectedDepartmentId = matchedDepartment.Department_Id;
          }
        }

        this.griddataTemp = [...this.allData];
        this.griddata = [...this.allData];
        this.applyFilter();


      });

  }

  private loadUsedAmounts(rows: any[]): void {
    const loadVersion = ++this.usedAmountLoadVersion;
    const bgYear = Number(this.currentYear || 0);

    rows.forEach((row: any) => {
      const planId = Number(row?.Plan_Id || 0);
      const departmentId = Number(row?.Department_Id || 0);
      row.Used_Amount = 0;
      row.Withdraw_Amount = 0;

      if (!bgYear || !departmentId || !planId) {
        return;
      }

      this.servicebud.GetBudgetPlanSumUse(bgYear, departmentId, planId)
        .subscribe({
          next: (response: any) => {
            if (loadVersion !== this.usedAmountLoadVersion) return;

            const responseRows = response?.List_Sum_Use_Amount_Budget_Plan_Api;
            const usageRows = Array.isArray(responseRows)
              ? responseRows
              : (Array.isArray(responseRows?.Data) ? responseRows.Data : []);

            row.Used_Amount = usageRows.reduce(
              (total: number, item: any) => total + this.toApiAmount(item?.sum_use_amount),
              0
            );
            row.Withdraw_Amount = usageRows.reduce(
              (total: number, item: any) => total + this.toApiAmount(item?.sum_withdraw_amount),
              0
            );
          },
          error: () => {
            if (loadVersion === this.usedAmountLoadVersion) {
              row.Used_Amount = 0;
              row.Withdraw_Amount = 0;
            }
          }
        });
    });
  }

  private loadTransferAmounts(rows: any[]): void {
    const loadVersion = ++this.transferAmountLoadVersion;
    const bgYear = Number(this.currentYear || 0);

    rows.forEach((row: any) => row.Transfer_Amount = 0);
    if (!bgYear || rows.length === 0) return;

    this.servicebud.GatewayGetData({
      FUNC_CODE: 'FUNC-GET_Budget_Plan_Transfer',
      BgYear: bgYear
    }).subscribe({
      next: (response: any) => {
        if (loadVersion !== this.transferAmountLoadVersion) return;

        const transfers = Array.isArray(response?.List_Budget_Plan_Transfer_Data_Table?.Data)
          ? response.List_Budget_Plan_Transfer_Data_Table.Data
          : [];
        const transferByPlan = new Map<string, number>();

        transfers.forEach((item: any) => {
          const amount = this.toApiAmount(item?.Transfer_Amount);
          const fromKey = this.getPlanDepartmentKey(
            item?.From_Plan_Id,
            item?.From_Department_Id
          );
          const toKey = this.getPlanDepartmentKey(
            item?.To_Plan_Id,
            item?.To_Department_Id
          );

          if (fromKey) {
            transferByPlan.set(fromKey, (transferByPlan.get(fromKey) || 0) - amount);
          }
          if (toKey) {
            transferByPlan.set(toKey, (transferByPlan.get(toKey) || 0) + amount);
          }
        });

        rows.forEach((row: any) => {
          const key = this.getPlanDepartmentKey(row?.Plan_Id, row?.Department_Id);
          row.Transfer_Amount = key ? (transferByPlan.get(key) || 0) : 0;
        });
      },
      error: () => {
        if (loadVersion === this.transferAmountLoadVersion) {
          rows.forEach((row: any) => row.Transfer_Amount = 0);
        }
      }
    });
  }

  private getPlanDepartmentKey(planId: any, departmentId: any): string {
    const normalizedPlanId = Number(planId || 0);
    const normalizedDepartmentId = Number(departmentId || 0);
    return normalizedPlanId && normalizedDepartmentId
      ? `${normalizedPlanId}_${normalizedDepartmentId}`
      : '';
  }

  private loadReportProgressMasters(): void {
    this.servicebud.GatewayGetData({
      FUNC_CODE: 'FUNC-GET_Report_Progress_Master'
    }).subscribe((response: any) => {
      this.Mas_Month_Lists = (response?.List_Mas_Month || [])
        .filter((item: any) => item?.Active !== false && Number(item?.Active ?? 1) !== 0)
        .sort((a: any, b: any) => Number(a.Month_Id || 0) - Number(b.Month_Id || 0));

      this.Mas_Operation_Status_Lists = (response?.List_Mas_Operation_Status || [])
        .filter((item: any) => item?.Active !== false && Number(item?.Active ?? 1) !== 0)
        .sort((a: any, b: any) => Number(a.Operation_Id || 0) - Number(b.Operation_Id || 0));
    });
  }

  startReportTableDrag(event: PointerEvent): void {
    const target = event.target as HTMLElement;
    if (target.closest('input, button, textarea, select, .ng-select, a, label, .report-month-cell')) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;

    const container = event.currentTarget as HTMLElement;
    this.reportTableDragging = true;
    this.reportTableDragMoved = false;
    this.reportTableDragStartX = event.clientX;
    this.reportTableDragStartScrollLeft = container.scrollLeft;
    container.classList.add('is-dragging');
    container.setPointerCapture?.(event.pointerId);
  }

  moveReportTableDrag(event: PointerEvent): void {
    if (!this.reportTableDragging) return;

    const container = event.currentTarget as HTMLElement;
    const distance = event.clientX - this.reportTableDragStartX;
    if (Math.abs(distance) <= 3 && !this.reportTableDragMoved) return;

    this.reportTableDragMoved = true;
    container.scrollLeft = this.reportTableDragStartScrollLeft - distance;
    event.preventDefault();
  }

  endReportTableDrag(event: PointerEvent): void {
    if (!this.reportTableDragging) return;

    const container = event.currentTarget as HTMLElement;
    this.reportTableDragging = false;
    this.reportTableDragMoved = false;
    container.classList.remove('is-dragging');
    if (container.hasPointerCapture?.(event.pointerId)) {
      container.releasePointerCapture(event.pointerId);
    }
  }

  applyFilter() {
    let data = [
      ...this.griddataTemp
    ];

    if (this.selectedDepartmentId) {
      data = data.filter(
        (x: any) => x.Department_Id == this.selectedDepartmentId
      );
    }

    const keyword = this.normalizeSearchText(this.searchText);

    if (keyword) {
      data = data.filter((x: any) =>
        [
          x.Department_Name,
          x.Plan_Name,
          x.Product_Name,
          x.Activity_Name,
          x.Budget_Type,
          x.Expense_List,
          x.Project_Name,
          x.Status_Name,
          x.Total_Plan,
          x.Used_Amount
        ].some(value =>
          this.normalizeSearchText(value).includes(keyword)
        )
      );
    }

    this.griddata = data;
    this.sortService.page = 1;

  }

  private normalizeSearchText(value: any): string {
    return String(value ?? '')
      .toLowerCase()
      .replace(/\s+/g, '');
  }
  createQuarter() {

    return [

      {
        plan: 0,
        actual: 0,
        resbill: 0,

        planRemark: '',
        noPlanRemark: '',

        monthId: 0,
        monthName: ''
      },

      {
        plan: 0,
        actual: 0,
        resbill: 0,

        planRemark: '',
        noPlanRemark: '',

        monthId: 0,
        monthName: ''
      },

      {
        plan: 0,
        actual: 0,
        resbill: 0,

        planRemark: '',
        noPlanRemark: '',

        monthId: 0,
        monthName: ''
      }

    ];

  }
  getMonthId(
    quarterIndex: number,
    monthIndex: number
  ): number {

    const monthMap = [

      [10, 11, 12],
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9]

    ];

    return monthMap[quarterIndex][monthIndex];

  }


  fullModal(
    modal: any,
    data: any
  ) {

    this.selectedItem = data;
    this.loadSelectedPlanUsedAmount(data);
    this.loadSelectedPlanTransferAmount(data);

    const createPayload = {

      Fk_Plan_Id:
        +data.Plan_Id,

      BgYear:
        this.currentYear,

      Department_Id:
        +data.Department_Id,

      Department_Name:
        data.Department_Name,

      Fk_Expense_List:
        +data.Fk_Expense_List,

      Expense_List:
        data.Expense_List,

      Project_Name:
        data.Project_Name || ''

    };

    const createModel = {

      FUNC_CODE:
        'FUNC-Create_Report_Budget_Plan',

      Report_Budget_Plan:
        createPayload

    };

    this.servicebud
      .GatewayGetData(createModel)
      .subscribe(() => {

        const getModel = {

          FUNC_CODE:
            'FUNC-Get_Report_Budget_Plan',

          Fk_Plan_Id: data.Plan_Id

        };

        this.servicebud
          .GatewayGetData(getModel)
          .subscribe((res: any) => {


            this.reportData = [];

            const quarters = [

              this.createQuarter(),
              this.createQuarter(),
              this.createQuarter(),
              this.createQuarter()

            ];

            quarters.forEach(
              (q: any, qIndex: number) => {

                q.forEach(
                  (m: any, mIndex: number) => {

                    m.monthId =
                      this.getMonthId(
                        qIndex,
                        mIndex
                      );

                    m.monthName =
                      this.quarterMonths[qIndex][mIndex];

                  });

              });

            const reportDetailList =
              Array.isArray(res?.List_Report_Budget_Plan_Detail)
                ? res.List_Report_Budget_Plan_Detail
                : [];

            const budgetDetailList =
              Array.isArray(res?.Budget_Plan_Details)
                ? res.Budget_Plan_Details
                : [];

            const detailList =
              reportDetailList.length > 0
                ? reportDetailList
                : budgetDetailList;
            const monthList =
              res?.List_Report_Budget_Plan_Detail_Month || [];

         

            const investList =
              res?.List_Report_Budget_Plan_Investment || [];
            const items = res.Project_Plan_Detail_Item || [];
            const details = res.Project_Plan_Detail || [];
            details.forEach((d: any) => {
              d.Project_Detail_Id = Number(d.Project_Detail_Id);
              d.Parent_Id = d.Parent_Id ? Number(d.Parent_Id) : null;
            });
            this.Mas_Unit_Lists = Array.isArray(res.List_Mas_Unit)
              ? res.List_Mas_Unit
              : [];
            const planSource =
              res?.Project_Plan ||
              res?.Budget_Plan ||
              res?.ProjectPlan ||
              res?.BudgetPlan ||
              data;
            const activities = this.mapPlanDetail(details, planSource);
            this.mapItems(items, activities);
            this.applyProjectReportData(activities, detailList, monthList);

            this.model.activities = activities;
            console.log('a', this.model.activities);
            const initialProgress = res.Report_Budget_Plan_Progress || {};
            // Quarterly records created by the old screen must not appear as
            // a monthly report. Only restore a record that has Month_Id.
            const Progress_list = Number(initialProgress.Month_Id || 0) > 0
              ? initialProgress
              : {};

            this.Progress_Id = Progress_list.Progress_Id || 0
            this.Report_Attach_File =
              this.extractReportAttachFiles(res, data.Plan_Id, this.Progress_Id);
            this.syncReportAttachmentModel(this.Report_Attach_File);

            this.Project_Output_Default =
              this.cloneReportList(res.Project_Output || []);

            this.Project_Outcome_Default =
              this.cloneReportList(res.Project_Outcome || []);

            this.Output_Result = Progress_list?.Output_Result
              ? this.safeParseJson(Progress_list.Output_Result, this.Project_Output_Default)
              : this.cloneReportList(this.Project_Output_Default);

            this.Outcome_Result = Progress_list?.Outcome_Result
              ? this.safeParseJson(Progress_list.Outcome_Result, this.Project_Outcome_Default)
              : this.cloneReportList(this.Project_Outcome_Default);
            this.normalizeUnitBindings();

            this.Progress_Percent = Progress_list.Progress_Percent || 0
            this.Problems = Progress_list.Problems || ''
            this.Solutions = Progress_list.Solutions || ''
            this.Summary_Result = Progress_list.Summary_Result || ''
            this.Suggestions = Progress_list.Suggestions || ''
            this.selectedProgressMonth = Progress_list.Month_Id || null
            this.selectedOperationStatus = Progress_list.Operation_Status_Id || null
            this.reportData =
              this.buildReportDataFromDetails(
                detailList,
                monthList,
                data
              );
            this.applySelectedPlanUsageToReport();

            console.log(
              'reportData after map',
              this.reportData
            );
            if (+data.Fk_Budget_Type === 3) {

              const investModel = {

                FUNC_CODE:
                  'FUNC-Get_Mas_Report_Investment'

              };

              this.servicebud
                .GatewayGetData(investModel)
                .subscribe((masterRes: any) => {

                  this.reportSteps =
                    masterRes?.List_Mas_Report_Investment || [];

                  this.reportSteps.forEach((step: any) => {

                    const savedStep = investList.find(
                      (x: any) => +x.Invest_Id === +step.Invest_Id
                    );

                    step.checked =
                      +savedStep?.Is_Proceed === 1;
                    step.Report_Invest_Id =
                      savedStep?.Report_Invest_Id || 0;
                    step.Remark =
                      savedStep?.Remark || '';

                  });
                  this.currentStepIndex =
                    this.reportSteps.findIndex(
                      (x: any) => x.checked
                    );
                  const currentIndex =
                    this.reportSteps.findIndex(
                      (x: any) => x.checked
                    );

                  this.steps =
                    this.reportSteps.map(
                      (x: any, index: number) => ({

                        no: index + 1,

                        name: x.Invest_Name,

                        active:
                          index === currentIndex,

                        done:
                          index < currentIndex

                      })
                    );
                  this.modalRef =
                    this.modalService.open(
                      modal,
                      {
                        backdrop: 'static',
                        windowClass: 'modal-95'
                      }
                    );

                });

            }
            else {

              this.modalRef =
                this.modalService.open(
                  modal,
                  {
                    backdrop: 'static',
                    windowClass: 'modal-95'
                  }
                );

            }
          });

      });
  }

  private loadSelectedPlanUsedAmount(plan: any): void {
    const bgYear = Number(this.currentYear || 0);
    const departmentId = Number(plan?.Department_Id || 0);
    const planId = Number(plan?.Plan_Id || 0);

    this.selectedPlanUsedAmount = Number(plan?.Used_Amount || 0);
    this.selectedPlanWithdrawAmount = 0;
    this.selectedPlanUsageByMonth = {};
    if (!bgYear || !departmentId || !planId) return;

    this.servicebud.GetBudgetPlanSumUse(bgYear, departmentId, planId)
      .subscribe({
        next: (response: any) => {
          if (Number(this.selectedItem?.Plan_Id) !== planId) return;

          const usageList = Array.isArray(response?.List_Sum_Use_Amount_Budget_Plan_Api)
            ? response.List_Sum_Use_Amount_Budget_Plan_Api
            : [];
          const months = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'];

          this.selectedPlanUsedAmount = usageList.reduce(
            (total: number, item: any) => total + this.toApiAmount(item?.sum_use_amount),
            0
          );
          this.selectedPlanWithdrawAmount = usageList.reduce(
            (total: number, item: any) => total + this.toApiAmount(item?.sum_withdraw_amount),
            0
          );
          this.selectedPlanUsageByMonth = months.reduce((result: any, month: string) => {
            result[month] = {
              use: usageList.reduce((sum: number, item: any) => sum + this.toApiAmount(item?.[`${month}_Use`]), 0),
              withdraw: usageList.reduce((sum: number, item: any) => sum + this.toApiAmount(item?.[`${month}_Withdraw`]), 0)
            };
            return result;
          }, {});
          this.applySelectedPlanUsageToReport();
        },
        error: () => {
          // Keep the value already loaded for the selected row if the refresh fails.
        }
      });
  }

  private loadSelectedPlanTransferAmount(plan: any): void {
    const bgYear = Number(this.currentYear || 0);
    const planId = Number(plan?.Plan_Id || 0);
    const departmentId = Number(plan?.Department_Id || 0);

    this.selectedPlanTransferAmount = 0;
    if (!bgYear || !planId || !departmentId) return;

    this.servicebud.GatewayGetData({
      FUNC_CODE: 'FUNC-GET_Budget_Plan_Transfer',
      BgYear: bgYear
    }).subscribe({
      next: (response: any) => {
        if (Number(this.selectedItem?.Plan_Id) !== planId) return;

        const transfers = Array.isArray(response?.List_Budget_Plan_Transfer_Data_Table?.Data)
          ? response.List_Budget_Plan_Transfer_Data_Table.Data
          : [];

        const netTransferAmount = transfers.reduce((total: number, item: any) => {
          const amount = this.toApiAmount(item?.Transfer_Amount);
          const isFromPlan = Number(item?.From_Plan_Id) === planId &&
            Number(item?.From_Department_Id) === departmentId;
          const isToPlan = Number(item?.To_Plan_Id) === planId &&
            Number(item?.To_Department_Id) === departmentId;

          if (isFromPlan) return total - amount;
          if (isToPlan) return total + amount;
          return total;
        }, 0);
        this.selectedPlanTransferAmount = netTransferAmount;
      },
      error: () => {
        this.selectedPlanTransferAmount = 0;
      }
    });
  }

  private toApiAmount(value: any): number {
    return Number(String(value ?? 0).replace(/,/g, '')) || 0;
  }

  private applySelectedPlanUsageToReport(): void {
    const months = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'];
    const firstReportRow = this.reportData?.[0];

    if (firstReportRow?.quarters) {
      months.forEach((month: string, index: number) => {
        const row = firstReportRow.quarters?.[Math.floor(index / 3)]?.[index % 3];
        if (row) {
          row.plan = this.selectedPlanUsageByMonth[month]?.use || 0;
          row.resbill = this.selectedPlanUsageByMonth[month]?.withdraw || 0;
        }
      });
    }

    const firstProjectActivity = this.flattenProjectActivities(this.model?.activities || [])
      .find((activity: any) => !activity?.SubActivities?.length);
    if (firstProjectActivity?.quarters) {
      months.forEach((month: string, index: number) => {
        const row = firstProjectActivity.quarters?.[Math.floor(index / 3)]?.months?.[index % 3];
        if (row) {
          row.actual = this.selectedPlanUsageByMonth[month]?.use || 0;
          row.resbill = this.selectedPlanUsageByMonth[month]?.withdraw || 0;
        }
      });
    }
  }
  mapPlanDetail(data: any[], planSource: any = this.selectedItem) {

    return data.map(x => ({

      id: Number(x.Project_Detail_Id),
      Project_Detail_Id: Number(x.Project_Detail_Id),
      name: x.Activity_Name,
      owner: x.Responsible,

      noBudget: this.isNoBudget(x, planSource, this.selectedItem),
      consult: this.isConsult(x, planSource, this.selectedItem),
      consultSelf:
        this.getOperationValue(x, 'Operation1') === 1 ||
        this.getOperationValue(planSource, 'Operation1') === 1 ||
        this.getOperationValue(this.selectedItem, 'Operation1') === 1,
      consultHire:
        this.getOperationValue(x, 'Operation2') === 1 ||
        this.getOperationValue(planSource, 'Operation2') === 1 ||
        this.getOperationValue(this.selectedItem, 'Operation2') === 1,

      quarters: this.convertMonths(x.Months),

      // 🔥 เพิ่มตรงนี้
      sumAmount: Number(x.Sum_Amount ?? x.Sum_Amount_Total ?? 0),
      _edited: false,
      otherExpenses: [],
      multiplierTotal: 0,

      SubActivities: (x.SubActivities || []).map((s: any) => ({

        id: Number(s.Project_Detail_Id),
        Project_Detail_Id: Number(s.Project_Detail_Id),
        name: s.Activity_Name,
        owner: s.Responsible,

        noBudget: this.isNoBudget(s, x, planSource, this.selectedItem),
        consult: this.isConsult(s, x, planSource, this.selectedItem),
        consultSelf:
          this.getOperationValue(s, 'Operation1') === 1 ||
          this.getOperationValue(x, 'Operation1') === 1 ||
          this.getOperationValue(planSource, 'Operation1') === 1 ||
          this.getOperationValue(this.selectedItem, 'Operation1') === 1,
        consultHire:
          this.getOperationValue(s, 'Operation2') === 1 ||
          this.getOperationValue(x, 'Operation2') === 1 ||
          this.getOperationValue(planSource, 'Operation2') === 1 ||
          this.getOperationValue(this.selectedItem, 'Operation2') === 1,

        quarters: this.convertMonths(s.Months),

        // 🔥 เพิ่มตรงนี้
        sumAmount: Number(s.Sum_Amount) || 0,

        _edited: false,
        otherExpenses: [],
        multiplierTotal: 0

      }))

    }));
  }

  private safeParseJson(value: any, fallback: any) {
    try {
      return JSON.parse(value);
    } catch (error) {
      return fallback;
    }
  }

  private getOperationValue(item: any, field: 'Operation1' | 'Operation2'): number {
    const upperField = field.toUpperCase();
    const lowerField =
      field.charAt(0).toLowerCase() + field.slice(1);

    return Number(
      item?.[field] ??
      item?.[upperField] ??
      item?.[lowerField] ??
      0
    );
  }

  getActivitySelectedLabels(item: any): string[] {
    const labels = [
      item?.noBudget ? 'ไม่ใช้งบ' : 'ใช้งบ'
    ];

    if (item?.consultSelf) {
      labels.push('ดำเนินการเอง');
    }

    if (item?.consultHire || item?.consult) {
      labels.push('จ้างที่ปรึกษา');
    }

    return labels;
  }

  private isNoBudget(...items: any[]): boolean {
    const source = items.find((item: any) =>
      item?.Used_BG != null ||
      item?.USED_BG != null ||
      item?.used_BG != null ||
      item?.usedBg != null ||
      item?.noBudget != null
    );

    const rawValue =
      source?.Used_BG ??
      source?.USED_BG ??
      source?.used_BG ??
      source?.usedBg;

    if (rawValue != null) {
      const usedBg = Number(rawValue);

      return usedBg === 0 || usedBg === 2;
    }

    if (source?.noBudget != null) {
      return source.noBudget === true || source.noBudget === 1 || source.noBudget === '1';
    }

    return false;
  }

  private isConsult(...items: any[]): boolean {
    const source = items.find((item: any) =>
      item?.Is_Consult != null ||
      item?.IS_CONSULT != null ||
      item?.is_Consult != null ||
      item?.isConsult != null ||
      item?.consult != null
    );

    return Number(
      source?.Is_Consult ??
      source?.IS_CONSULT ??
      source?.is_Consult ??
      source?.isConsult ??
      source?.consult ??
      0
    ) === 1;
  }

  private cloneReportList(list: any[]): any[] {
    return Array.isArray(list)
      ? list.map((item: any) => ({
        ...item,
        // Project_Output / Project_Outcome are the master targets.  Report
        // values belong only to Report_Budget_Plan_Progress per quarter.
        Name_Report: ''
      }))
      : [];
  }

  private getCurrentReportAttachFiles(): any[] {
    return (
      this.reportAttachmentModel?.Report_Attach_File ||
      this.Report_Attach_File ||
      []
    );
  }

  private syncReportAttachmentModel(files: any[] = this.getCurrentReportAttachFiles()) {
    this.Report_Attach_File = files;
    this.reportAttachmentModel = {
      ...this.reportAttachmentModel,
      Project_Id: this.selectedItem?.Plan_Id || 0,
      Report_Attach_File: files
    };
  }

  private extractReportAttachFiles(response: any, planId: any, progressId: any): any[] {
    const rawList =
      response?.Report_Attach_File ||
      response?.Report_Budget_Plan_Attach_File ||
      response?.Report_Budget_Plan_Progress_Attach_File ||
      response?.FILE_UPLOAD_List ||
      response?.Attach_File?.Data ||
      response?.Attach_File ||
      [];

    return this.mapReportFileUploadList(rawList, planId, progressId);
  }

  private mapReportFileUploadList(fileUploadList: any, planId: any, progressId: any): any[] {
    const list =
      Array.isArray(fileUploadList?.Data)
        ? fileUploadList.Data
        : (Array.isArray(fileUploadList) ? fileUploadList : []);

    return list
      .map((item: any) => {
        const fileName =
          item.File_Name ||
          item.FILE_NAME ||
          item.NAME_FAKE ||
          item.Name_Fake ||
          '';

        const generatedFile =
          item.GEN_FILE ||
          item.Gen_File ||
          item.NAME_REAL ||
          item.Name_Real ||
          '';

        return {
          IDA: item.IDA || item.Ida || 0,
          TYPE_ID: item.TYPE_ID || item.Type_Id || 0,
          FK_IDA: item.FK_IDA || item.Fk_Ida || progressId || planId,
          Client_Attachment_Id:
            item.CLIENT_ATTACHMENT_ID ||
            item.Client_Attachment_Id ||
            '',
          Ref_Module:
            item.REF_MODULE ||
            item.Ref_Module ||
            'REPORT_BUDGET_PLAN',
          Ref_Level:
            item.REF_LEVEL ||
            item.Ref_Level ||
            'PROGRESS',
          Request_Id:
            item.FK_REQUEST_ID ||
            item.Fk_Request_Id ||
            item.Request_Id ||
            progressId ||
            planId,
          Fk_Expense_Id:
            item.FK_EXPENSE_ID ||
            item.Fk_Expense_Id ||
            item.Expense_Id ||
            planId ||
            0,
          Fk_Request_Detail_Item_Id:
            item.FK_REQUEST_DETAIL_ITEM_ID ||
            item.Fk_Request_Detail_Item_Id ||
            0,
          Row_Guid:
            item.ROW_GUID ||
            item.Row_Guid ||
            null,
          File_Name: fileName || generatedFile,
          File_Size:
            item.FILE_SIZE ||
            item.File_Size ||
            0,
          File_Type:
            item.FILE_TYPE ||
            item.File_Type ||
            '',
          NAME_FAKE: fileName,
          NAME_REAL:
            item.NAME_REAL ||
            item.Name_Real ||
            generatedFile,
          GEN_FILE: generatedFile,
          PATH_FILE:
            item.PATH_FILE ||
            item.Path_File ||
            '',
          File_Url:
            item.File_Url ||
            item.FILE_URL ||
            item.View_Url ||
            item.VIEW_URL ||
            item.URL ||
            '',
          Active:
            item.Active ?? item.ACTIVE ?? 1,
          Is_New: false,
          Pending_Delete: false,
          file: null
        };
      })
      .filter((item: any) => {
        const active =
          item.Active ?? 1;

        const refModule =
          item.Ref_Module || '';

        const refLevel =
          item.Ref_Level || '';

        return Number(active) !== 0 &&
          (!refModule || refModule === 'REPORT_BUDGET_PLAN') &&
          (!refLevel || refLevel === 'PROGRESS');
      });
  }

  isInvestmentBudgetType(item: any): boolean {
    return String(item?.Fk_Budget_Type || '') === '3';
  }

  isProjectExpenseList(item: any): boolean {
    return ['64', '70', '73', '74', '75']
      .includes(String(item?.Fk_Expense_List || ''));
  }
  convertMonths(months: any[]) {

    const MONTHS = [
      'ต.ค.', 'พ.ย.', 'ธ.ค.',
      'ม.ค.', 'ก.พ.', 'มี.ค.',
      'เม.ย.', 'พ.ค.', 'มิ.ย.',
      'ก.ค.', 'ส.ค.', 'ก.ย.'
    ];

    const mapped = months.map((m, i) => ({
      month: MONTHS[i],
      selected: m.Selected,
      budget: m.Budget
    }));

    return [
      { quarter: 1, months: mapped.slice(0, 3) },
      { quarter: 2, months: mapped.slice(3, 6) },
      { quarter: 3, months: mapped.slice(6, 9) },
      { quarter: 4, months: mapped.slice(9, 12) }
    ];
  }
  mapItems(items: any[], activities: any[]) {

    const map: any = {};

    const walk = (list: any[]) => {
      list.forEach(a => {
        map[Number(a.id)] = a;

        if (a.SubActivities?.length) {
          walk(a.SubActivities);
        }
      });
    };

    walk(activities);

    // 🔥 reset ก่อน
    Object.values(map).forEach((a: any) => {
      a.otherExpenses = [];
      a.multiplierTotal = 0; // <<<<<< สำคัญ
    });

    items.forEach(i => {

      const key = Number(i.Fk_Project_Detail_Id);
      const target = map[key];

      if (target) {

        target.otherExpenses.push({
          id: i.Project_Item_Id,
          name: i.Expense_Name,
          times: i.Times,
          people: i.People,
          rate: i.Rate,
          total: i.Total,
          input3: i.input3,
          input4: i.input4,
          input5: i.input5
        });

        // 🔥 บรรทัดนี้คือคำตอบ
        target.multiplierTotal += (i.Total || 0);
      }

    });
  }
  openMonthModal(
    modal: any,
    item: any,
    qIndex: number,
    mIndex: number
  ) {

    const monthData =
      item.quarters[qIndex][mIndex];

    monthData.monthId =
      this.getMonthId(
        qIndex,
        mIndex
      );

    monthData.monthName =
      this.quarterMonths[qIndex][mIndex];

    this.selectedMonth = {

      item,

      month:
        monthData,

      monthName:
        monthData.monthName,

      quarterIndex:
        qIndex,

      monthIndex:
        mIndex

    };

    this.modalService.open(
      modal,
      {
        backdrop: 'static'
      }
    );

  }

  openProjectMonthModal(
    modal: any,
    activity: any,
    qIndex: number,
    mIndex: number
  ) {

    const monthData =
      activity.quarters?.[qIndex]?.months?.[mIndex];

    if (!monthData) {
      return;
    }

    monthData.monthId =
      this.getMonthId(qIndex, mIndex);

    monthData.monthName =
      this.quarterMonths[qIndex][mIndex];

    monthData.planRemark =
      monthData.planRemark ?? monthData.Plan ?? '';

    monthData.noPlanRemark =
      monthData.noPlanRemark ?? monthData.NoPlan ?? '';

    this.selectedMonth = {
      item: activity,
      month: monthData,
      monthName: monthData.monthName,
      quarterIndex: qIndex,
      monthIndex: mIndex
    };

    this.modalService.open(
      modal,
      {
        backdrop: 'static'
      }
    );

  }
  onSelectInvest(selected: any) {

    this.reportSteps.forEach((x: any) => {
      x.checked = false;
    });

    selected.checked = true;

    this.currentStepIndex =
      this.reportSteps.findIndex(
        (x: any) => x.checked
      );

  }
  getTotalPlan(item: any) {

    return item.quarters
      .flat()
      .reduce(

        (sum: any, x: any) =>

          sum + (+x.plan || 0),

        0

      );

  }

  // =====================================
  // TOTAL ACTUAL
  // =====================================

  getTotalActual(item: any) {

    return item.quarters
      .flat()
      .reduce(

        (sum: any, x: any) =>

          sum + (+x.actual || 0),

        0

      );


  }
  getTotalWithdraw(item: any) {

    return item.quarters
      .flat()
      .reduce(

        (sum: any, x: any) =>

          sum + (+x.resbill || 0),

        0

      );

  }

  getProjectActivityPlanTotal(activity: any): number {
    return this.getProjectActivityMonthTotal(activity, 'budget');
  }

  getProjectActivityActualTotal(activity: any): number {
    return this.getProjectActivityMonthTotal(activity, 'actual');
  }

  getProjectActivityWithdrawTotal(activity: any): number {
    return this.getProjectActivityMonthTotal(activity, 'resbill');
  }

  getProjectGrandPlanTotal(): number {
    return this.getProjectGrandMonthTotal('budget');
  }

  getProjectGrandActualTotal(): number {
    return this.selectedPlanUsedAmount;
  }

  getProjectGrandWithdrawTotal(): number {
    return this.selectedPlanWithdrawAmount;
  }

  private getProjectActivityMonthTotal(activity: any, field: string): number {
    if (activity?.SubActivities?.length) {
      return activity.SubActivities.reduce(
        (sum: number, sub: any) =>
          sum + this.getProjectActivityMonthTotal(sub, field),
        0
      );
    }

    return (activity?.quarters || []).reduce(
      (quarterSum: number, quarter: any) =>
        quarterSum + (quarter?.months || []).reduce(
          (monthSum: number, month: any) =>
            monthSum + Number(month?.[field] || 0),
          0
        ),
      0
    );
  }

  private getProjectGrandMonthTotal(field: string): number {
    return (this.model?.activities || []).reduce(
      (sum: number, activity: any) =>
        sum + this.getProjectActivityMonthTotal(activity, field),
      0
    );
  }

  getGrandWithdraw() {
    return this.selectedPlanWithdrawAmount;

  }

  buildDetailData() {
    if (this.isProjectExpenseList(this.selectedItem)) {
      return this.buildProjectDetailData();
    }

    const months = [
      'Oct', 'Nov', 'Dec',
      'Jan', 'Feb', 'Mar',
      'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep'
    ];

    return this.reportData.map(item => {
      const allMonths = item.quarters.flat();

      const detail: any = {
        BgYear: this.currentYear,
        Fk_Activity_Id: item.activityId,
        Activity_Name: item.activity,
        Sum_Used_Amount: 0
      };

      ['Target', 'Amount', 'Used_Amount', 'Withdraw_Amount']
        .forEach(type => {
          months.forEach((month, i) => {
            const data = allMonths[i] || {};

            detail[`${month}_${type}`] =
              type === 'Target' ? data.plan || 0 :
                type === 'Amount' ? data.actual || 0 :
                  type === 'Withdraw_Amount' ? data.resbill || 0 :
                    0;
          });
        });

      detail.Sum_Target = allMonths.reduce((s: any, x: any) => s + (+x?.plan || 0), 0);
      detail.Sum_Amount = allMonths.reduce((s: any, x: any) => s + (+x?.actual || 0), 0);
      detail.Sum_Withdraw_Amount = allMonths.reduce((s: any, x: any) => s + (+x?.resbill || 0), 0);

      return detail;
    });
  }

  private buildProjectDetailData() {
    const months = [
      'Oct', 'Nov', 'Dec',
      'Jan', 'Feb', 'Mar',
      'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep'
    ];

    const activities =
      this.flattenProjectActivities(this.model?.activities || []);

    return activities.map((activity: any) => {
      const allMonths =
        (activity.quarters || [])
          .flatMap((q: any) => q.months || []);

      const detail: any = {
        Report_Detail_Id: activity.Report_Detail_Id || 0,
        Detail_Id: activity.Report_Detail_Id || 0,
        BgYear: this.currentYear,
        Fk_Activity_Id: activity.Project_Detail_Id || activity.id || 0,
        Project_Detail_Id: activity.Project_Detail_Id || activity.id || 0,
        Activity_Name: activity.name || '',
        Sum_Used_Amount: 0
      };

      months.forEach((month, i) => {
        const data = allMonths[i] || {};

        detail[`${month}_Target`] =
          data.budget || data.plan || 0;

        detail[`${month}_Amount`] =
          data.actual || 0;

        detail[`${month}_Used_Amount`] = 0;

        detail[`${month}_Withdraw_Amount`] =
          data.resbill || 0;
      });

      detail.Sum_Target =
        allMonths.reduce((sum: number, x: any) => sum + (+x?.budget || +x?.plan || 0), 0);

      detail.Sum_Amount =
        allMonths.reduce((sum: number, x: any) => sum + (+x?.actual || 0), 0);

      detail.Sum_Withdraw_Amount =
        allMonths.reduce((sum: number, x: any) => sum + (+x?.resbill || 0), 0);

      return detail;
    });
  }
  buildMonthData() {

    const months: any[] = [];
    const sourceItems =
      this.isProjectExpenseList(this.selectedItem)
        ? this.flattenProjectActivities(this.model?.activities || [])
          .map((activity: any) => ({
            reportDetailId: activity.Report_Detail_Id || 0,
            quarters: (activity.quarters || []).map((q: any) => q.months || [])
          }))
        : this.reportData;

    sourceItems.forEach(item => {

      item.quarters.forEach(
        (quarter: any[]) => {

          quarter.forEach(
            (month: any) => {
              const planRemark =
                month.planRemark || '';

              const noPlanRemark =
                month.noPlanRemark || '';

              if (!month.monthId && !planRemark && !noPlanRemark) {
                return;
              }

              months.push({
                Report_Month_Id: month.Report_Month_Id || 0,
                Fk_Report_Detail_Id: item.reportDetailId || month.Fk_Report_Detail_Id || 0,
                BgYear: this.currentYear,
                Month_Id: month.monthId,
                Month_Name: month.monthName,
                Plan: planRemark,
                NoPlan: noPlanRemark
              });

            }
          );

        }
      );

    });

    return months;

  }

  private buildReportDataFromDetails(
    detailList: any[],
    monthList: any[],
    selectedPlan: any
  ) {
    const details =
      detailList?.length
        ? detailList
        : [
          {
            Fk_Activity_Id: +selectedPlan?.Fk_Activity_Id || 0,
            Activity_Name: selectedPlan?.Activity_Name || ''
          }
        ];
    const monthFields = [
      'Oct', 'Nov', 'Dec',
      'Jan', 'Feb', 'Mar',
      'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep'
    ];

    return details.map((detail: any) => {
      const quarters: any[] = [
        this.createQuarter(),
        this.createQuarter(),
        this.createQuarter(),
        this.createQuarter()
      ];
      const reportDetailId =
        this.getReportDetailId(detail);

      quarters.forEach((q: any, qIndex: number) => {
        q.forEach((m: any, mIndex: number) => {
          m.monthId =
            this.getMonthId(qIndex, mIndex);
          m.monthName =
            this.quarterMonths[qIndex][mIndex];
        });
      });

      monthFields.forEach((month, index) => {
        const q = Math.floor(index / 3);
        const m = index % 3;
        const monthData = quarters[q][m];
        const reportMonth =
          monthList.find((item: any) =>
            Number(item.Month_Id || 0) === Number(monthData.monthId) &&
            reportDetailId > 0 &&
            Number(item.Fk_Report_Detail_Id || 0) === Number(reportDetailId)
          );

        quarters[q][m] = {
          ...monthData,
          plan: detail[`${month}_Target`] || 0,
          actual: detail[`${month}_Amount`] || 0,
          resbill: detail[`${month}_Withdraw_Amount`] || 0,
          Report_Month_Id: reportMonth?.Report_Month_Id || 0,
          Fk_Report_Detail_Id: reportMonth?.Fk_Report_Detail_Id || reportDetailId || 0,
          Plan: reportMonth?.Plan || '',
          NoPlan: reportMonth?.NoPlan || '',
          planRemark: reportMonth?.Plan || '',
          noPlanRemark: reportMonth?.NoPlan || ''
        };
      });

      return {
        activityId:
          this.getDetailActivityId(detail) || +selectedPlan?.Fk_Activity_Id || 0,
        reportDetailId,
        activity:
          detail.Activity_Name || selectedPlan?.Activity_Name || '',
        noBudget:
          this.isNoBudget(detail) || this.isNoBudget(selectedPlan),
        consult:
          this.isConsult(detail) || this.isConsult(selectedPlan),
        consultSelf:
          this.getOperationValue(detail, 'Operation1') === 1 ||
          this.getOperationValue(selectedPlan, 'Operation1') === 1,
        consultHire:
          this.getOperationValue(detail, 'Operation2') === 1 ||
          this.getOperationValue(selectedPlan, 'Operation2') === 1,
        owner:
          detail.Responsible || detail.Owner || selectedPlan?.Responsible || '',
        remark: '',
        quarters
      };
    });
  }

  private applyProjectReportData(
    activities: any[],
    detailList: any[],
    monthList: any[]
  ) {
    const months = [
      'Oct', 'Nov', 'Dec',
      'Jan', 'Feb', 'Mar',
      'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep'
    ];

    this.flattenProjectActivities(activities)
      .forEach((activity: any, activityIndex: number) => {
        const activityId =
          Number(activity.Project_Detail_Id || activity.id || 0);

        const detail =
          detailList.find((item: any) =>
            this.getDetailActivityId(item) === activityId
          ) ||
          detailList[activityIndex] ||
          (detailList.length === 1 ? detailList[0] : null);

        activity.Report_Detail_Id =
          this.getReportDetailId(detail);

        const allMonths =
          (activity.quarters || [])
            .flatMap((q: any) => q.months || []);

        allMonths.forEach((month: any, index: number) => {
          const qIndex = Math.floor(index / 3);
          const mIndex = index % 3;
          const monthName = months[index];
          const monthId = this.getMonthId(qIndex, mIndex);

          month.monthId = monthId;
          month.monthName = this.quarterMonths[qIndex][mIndex];
          month.plan = month.budget || 0;
          month.actual = detail?.[`${monthName}_Amount`] || 0;
          month.resbill = detail?.[`${monthName}_Withdraw_Amount`] || 0;

          const reportMonth =
            monthList.find((item: any) =>
              Number(item.Month_Id || 0) === monthId &&
              activity.Report_Detail_Id > 0 &&
              Number(item.Fk_Report_Detail_Id || 0) === Number(activity.Report_Detail_Id)
            );

          month.Report_Month_Id =
            reportMonth?.Report_Month_Id || 0;
          month.Fk_Report_Detail_Id =
            reportMonth?.Fk_Report_Detail_Id || activity.Report_Detail_Id || 0;
          month.Plan = reportMonth?.Plan || '';
          month.NoPlan = reportMonth?.NoPlan || '';
          month.planRemark = month.Plan;
          month.noPlanRemark = month.NoPlan;
        });
      });
  }

  hasMonthRemark(month: any): boolean {
    return !!(
      (month?.planRemark || month?.Plan || '').toString().trim() ||
      (month?.noPlanRemark || month?.NoPlan || '').toString().trim()
    );
  }

  private getDetailActivityId(detail: any): number {
    return Number(
      detail?.Fk_Activity_Id ||
      detail?.Activity_Id ||
      detail?.Project_Detail_Id ||
      detail?.Fk_Project_Detail_Id ||
      detail?.Fk_Project_Plan_Detail_Id ||
      0
    );
  }

  private getReportDetailId(detail: any): number {
    return Number(
      detail?.Report_Detail_Id ||
      detail?.Report_Plan_Detail_Id ||
      detail?.Report_Budget_Plan_Detail_Id ||
      detail?.Budget_Plan_Detail_Id ||
      detail?.Detail_Id ||
      0
    );
  }

  private flattenProjectActivities(activities: any[]): any[] {
    return (activities || []).flatMap((activity: any) => [
      activity,
      ...(activity.SubActivities || [])
    ]);
  }
  getGrandPlan() {

    return this.reportData
      .reduce(

        (sum: any, item: any) =>

          sum +
          this.getTotalPlan(item),

        0

      );

  }
  onProgressMonthChange(selectedMonth?: any) {

    // Use the emitted value directly so an older response cannot overwrite
    // data belonging to the newly selected month.
    if (selectedMonth !== undefined) {
      this.selectedProgressMonth = selectedMonth;
    }

    const loadVersion = ++this.progressLoadVersion;

    if (!this.selectedProgressMonth) {
      this.Output_Result =
        this.cloneReportList(this.Project_Output_Default);

      this.Outcome_Result =
        this.cloneReportList(this.Project_Outcome_Default);

      this.Progress_Percent = 0;
      this.Problems = '';
      this.Solutions = '';
      this.Summary_Result = '';
      this.Suggestions = '';
      this.Progress_Id = 0;
      this.selectedOperationStatus = null;
      this.Report_Attach_File = [];
      this.syncReportAttachmentModel(this.Report_Attach_File);
      this.normalizeUnitBindings();
      return;
    }

    const requestedMonth = Number(this.selectedProgressMonth);

    const model = {
      FUNC_CODE: 'FUNC-Get_Report_Budget_Plan_Progress',
      Fk_Plan_Id: this.selectedItem.Plan_Id,
      Month_Id: requestedMonth
    };

    this.servicebud
      .GatewayGetData(model)
      .subscribe((res: any) => {

        // Ignore an older request, or a response for another month.
        if (
          loadVersion !== this.progressLoadVersion ||
          Number(this.selectedProgressMonth) !== requestedMonth
        ) {
          return;
        }

        const responseProgress = res?.Report_Budget_Plan_Progress || {};
        const hasMatchingProgress = Number(responseProgress?.Month_Id || 0) === requestedMonth;
        const progress = hasMatchingProgress
          ? responseProgress
          : {};

        this.Output_Result = progress?.Output_Result
          ? this.safeParseJson(progress.Output_Result, this.Project_Output_Default)
          : this.cloneReportList(this.Project_Output_Default);

        this.Outcome_Result = progress?.Outcome_Result
          ? this.safeParseJson(progress.Outcome_Result, this.Project_Outcome_Default)
          : this.cloneReportList(this.Project_Outcome_Default);
        this.normalizeUnitBindings();
        this.Progress_Percent = progress.Progress_Percent || 0;
        this.Problems = progress.Problems || '';
        this.Solutions = progress.Solutions || '';
        this.Summary_Result = progress.Summary_Result || '';
        this.Suggestions = progress.Suggestions || '';
        this.Progress_Id = progress.Progress_Id || 0;
        this.selectedOperationStatus = progress.Operation_Status_Id || null;
        this.Report_Attach_File = hasMatchingProgress
          ? this.extractReportAttachFiles(res, this.selectedItem?.Plan_Id, this.Progress_Id)
          : [];
        this.syncReportAttachmentModel(this.Report_Attach_File);
        console.log('this.Output_Result', this.Output_Result);

      });

  }
  getGrandActual() {
    return this.reportData
      .reduce(
        (sum: number, item: any) => sum + this.getTotalActual(item),
        0
      );

  }

  private getSelectedProgressMonthName(): string {
    return this.Mas_Month_Lists.find((item: any) =>
      Number(item.Month_Id) === Number(this.selectedProgressMonth)
    )?.Month_Name || '';
  }

  private getSelectedOperationStatusName(): string {
    return this.Mas_Operation_Status_Lists.find((item: any) =>
      Number(item.Operation_Id) === Number(this.selectedOperationStatus)
    )?.Operation_Name || '';
  }

  async save(modal: any) {

    const invalidAttachmentNames = this.getInvalidNewReportAttachmentNames();

    if (invalidAttachmentNames.length > 0) {
      basicAlert(
        'warning',
        'ไม่สามารถแนบไฟล์ได้',
        `กรุณาเลือกไฟล์ใหม่: ${invalidAttachmentNames.join(', ')}`
      );
      return;
    }

    const userConfirmed =
      await confirmAlert(
        'info',
        'ต้องการบันทึกข้อมูล ?',
        ''
      );

    if (!userConfirmed) {
      return;
    }

    const payload = {


      BgYear:
        this.currentYear,

      Fk_Plan_Id:
        +this.selectedItem?.Plan_Id || 0,

      Department_Id:
        +this.selectedItem?.Department_Id || 0,

      Department_Name:
        this.selectedItem?.Department_Name || '',

      Fk_Expense_List:
        +this.selectedItem?.Fk_Expense_List || 0,

      Expense_List:
        this.selectedItem?.Expense_List || '',

      Project_Name:
        this.selectedItem?.Project_Name || '',

      Project_Type_Id:
        this.selectedItem?.Project_Type_Id || '',

      Project_Type_Name:
        this.selectedItem?.Project_Type_Name || '',

      Create_User:
        this.authService?.currentUserValue?.UserName || '',

      Update_User:
        this.authService?.currentUserValue?.UserName || ''
    };

    const Plan_Progress = {
      Progress_Percent: this.Progress_Percent,
      Problems: this.Problems,
      Solutions: this.Solutions,
      Summary_Result: this.Summary_Result,
      Suggestions: this.Suggestions,
      BgYear: this.currentYear,
      Progress_Id: this.Progress_Id || 0,
      Active: true,
      Month_Id: this.selectedProgressMonth || 0,
      Month_Name: this.getSelectedProgressMonthName(),
      Operation_Status_Id: this.selectedOperationStatus || 0,
      Operation_Status_Name: this.getSelectedOperationStatusName(),
      Output_Result: JSON.stringify(this.Output_Result || []),
      Outcome_Result: JSON.stringify(this.Outcome_Result || [])
    };

    const model = {
      FUNC_CODE: 'FUNC-Save_Report_Budget_Plan',

      Report_Budget_Plan: payload,

      List_Report_Budget_Plan_Detail:
        this.buildDetailData(),

      List_Report_Budget_Plan_Detail_Month:
        this.buildMonthData(),

      List_Report_Budget_Plan_Investment:
        this.selectedItem?.Fk_Budget_Type == 3
          ? this.reportSteps.map(x => ({
            Report_Invest_Id: x.Report_Invest_Id || 0,
            Invest_Id: x.Invest_Id,
            Invest_Name: x.Invest_Name,
            Is_Proceed: x.checked ? 1 : 0,
            Remark: x.Remark || ''
          }))
          : [],

      Report_Budget_Plan_Progress: Plan_Progress,

      // Do not send quarter report values back to the project target master.
      // They are already stored in Plan_Progress.Output_Result/Outcome_Result.
      Project_Output: [],
      Project_Outcome: []
    };


    this.servicebud
      .GatewayGetData(model)
      .subscribe({

        next: async (response: any) => {
          this.applySavedProgressId(response);

          try {
            await this.uploadReportAttachFiles();
          } catch (error) {
            await basicAlert(
              'warning',
              'บันทึกข้อมูลแล้ว แต่แนบไฟล์ไม่สำเร็จ',
              ''
            );
            return;
          }

          basicAlert(
            'success',
            'บันทึกข้อมูลสำเร็จ',
            ''
          );

          modal.dismiss();

          this.get_data();

        },

        error: (err: any) => {

          console.error(err);

          basicAlert(
            'error',
            'เกิดข้อผิดพลาด',
            ''
          );

        }

      });

  }

  private applySavedProgressId(response: any) {
    const progressId =
      response?.Progress_Id ||
      response?.Report_Budget_Plan_Progress?.Progress_Id ||
      response?.Data?.Progress_Id ||
      response?.data?.Progress_Id ||
      response?.Result?.Progress_Id;

    if (progressId) {
      this.Progress_Id = progressId;
      this.syncReportAttachmentModel(this.getCurrentReportAttachFiles());
    }
  }

  private uploadReportAttachFiles(): Promise<void> {
    const allAttachFiles = this.getCurrentReportAttachFiles();
    this.syncReportAttachmentModel(allAttachFiles);

    const attachFiles =
      allAttachFiles.filter((x: any) =>
        this.isPendingUploadFile(x) &&
        !x?.Pending_Delete &&
        Number(x?.Active ?? 1) !== 0
      );

    const deletedFiles =
      allAttachFiles.filter((x: any) =>
        x?.Pending_Delete &&
        !!(x?.IDA || x?.GEN_FILE || x?.PATH_FILE)
      );

    if (attachFiles.length === 0 && deletedFiles.length === 0) {
      return Promise.resolve();
    }

    const requestId =
      this.reportAttachmentRequestId;

    if (!requestId) {
      return Promise.reject('Report attachment request id is required.');
    }

    const formData = new FormData();

    attachFiles.forEach((item: any) => {
      formData.append('FILES', item.file, item.file.name);
    });

    formData.append(
      'MODEL',
      JSON.stringify({
        FUNC_CODE: 'FUNC-Upload_Report_Budget_Plan_File',
        Request_Id: requestId,
        Files: attachFiles.map((item: any) => ({
          IDA: item.IDA || 0,
          Client_Attachment_Id: item.Client_Attachment_Id || '',
          Ref_Module: item.Ref_Module || 'REPORT_BUDGET_PLAN',
          Ref_Level: item.Ref_Level || 'PROGRESS',
          Fk_Expense_Id: item.Fk_Expense_Id || this.selectedItem?.Plan_Id || 0,
          Fk_Request_Detail_Item_Id: item.Fk_Request_Detail_Item_Id || 0,
          Row_Guid: item.Row_Guid || null,
          File_Name: item.File_Name || item.file?.name,
          File_Size: item.File_Size || item.file?.size,
          File_Type: item.File_Type || item.file?.type,
          NAME_FAKE: item.NAME_FAKE || item.File_Name || item.file?.name,
          NAME_REAL: item.NAME_REAL || '',
          Create_By: this.currentUserIdentify,
          ATTACH: item.ATTACH || 1,
          Active: 1
        })),
        Deleted_Files: deletedFiles.map((item: any) => ({
          IDA: item.IDA || 0,
          Client_Attachment_Id: item.Client_Attachment_Id || '',
          Ref_Module: item.Ref_Module || 'REPORT_BUDGET_PLAN',
          Ref_Level: item.Ref_Level || 'PROGRESS',
          Fk_Expense_Id: item.Fk_Expense_Id || this.selectedItem?.Plan_Id || 0,
          Fk_Request_Detail_Item_Id: item.Fk_Request_Detail_Item_Id || 0,
          Row_Guid: item.Row_Guid || null,
          File_Name: item.File_Name || item.NAME_FAKE || '',
          NAME_FAKE: item.NAME_FAKE || item.File_Name || '',
          NAME_REAL: item.NAME_REAL || item.GEN_FILE || '',
          GEN_FILE: item.GEN_FILE || '',
          PATH_FILE: item.PATH_FILE || '',
          Update_By: this.currentUserIdentify,
          ATTACH: item.ATTACH || 1,
          Active: 0
        }))
      })
    );

    return new Promise((resolve, reject) => {
      this.servicebud.UploadData(formData).subscribe({
        next: () => resolve(),
        error: error => reject(error)
      });
    });
  }

  private getInvalidNewReportAttachmentNames(): string[] {
    return this.getCurrentReportAttachFiles()
      .filter((item: any) =>
        !!item?.file &&
        !item?.Pending_Delete &&
        Number(item?.Active ?? 1) !== 0
      )
      .filter((item: any) => {
        const file = item.file;
        return !file ||
          typeof file.name !== 'string' ||
          !file.name.trim() ||
          typeof file.size !== 'number' ||
          file.size <= 0;
      })
      .map((item: any) => item?.File_Name || item?.NAME_FAKE || 'ไฟล์ที่เลือก');
  }

  private isPendingUploadFile(item: any): boolean {
    const file =
      item?.file;

    return !!(
      file &&
      (
        (typeof File !== 'undefined' && file instanceof File) ||
        (
          typeof file.name === 'string' &&
          typeof file.size === 'number'
        )
      )
    );
  }
  fullModalreport(modal: any, data: any) {

    if (!this.reportSteps?.length) {

      const model = {

        FUNC_CODE:
          'FUNC-Get_Mas_Report_Investment',

      };

      this.servicebud
        .GatewayGetData(model)
        .subscribe((response: any) => {

          this.reportSteps =
            (response.List_Mas_Report_Investment || [])
              .map((step: any) => ({
                ...step,
                checked: !!step.checked,
                Remark: step.Remark || ''
              }));

          this.modalRef =
            this.modalService.open(
              modal,
              {
                backdrop: 'static',
                windowClass: 'modal-full'
              }
            );

        });

    } else {

      this.modalRef =
        this.modalService.open(
          modal,
          {
            backdrop: 'static',
            windowClass: 'modal-full'
          }
        );

    }

  }
  reportSteps: any[] = []
  async saveReport(modal: any) {

    await this.save(modal);

  }

  normalizeUnitBindings() {
    this.Mas_Unit_Lists = Array.isArray(this.Mas_Unit_Lists)
      ? this.Mas_Unit_Lists.map((item: any) => ({
        ...item,
        Unit_Id: item?.Unit_Id != null ? Number(item.Unit_Id) : null
      }))
      : [];

    this.Output_Result = Array.isArray(this.Output_Result)
      ? this.Output_Result.map((item: any) => ({
        ...item,
        Unit: item?.Unit != null ? Number(item.Unit) : null
      }))
      : [];
  }

  project_planing = {
    projectType: ''
  };

  model: any = {}
  movingIndex: number | null = null;
  // ส่วนกิจกรรม
  dropActivity(event: any) {
    moveItemInArray(this.model.activities, event.previousIndex, event.currentIndex);
    this.reIndexSort();
  }
  reIndexSort() {
    this.model.activities.forEach((a: any, i: number) => {
      a.Seq = i + 1;
    });
  }
  trackById(index: number, item: any) {
    return item.id || index;
  }
  moveUp(index: number) {
    if (index === 0) return;

    this.movingIndex = index;

    const arr = this.model.activities;
    [arr[index - 1], arr[index]] = [arr[index], arr[index - 1]];

    this.reIndexSort();

    setTimeout(() => {
      this.movingIndex = null;
    }, 300);
  }

  moveDown(index: number) {
    const arr = this.model.activities;
    if (index === arr.length - 1) return;

    this.movingIndex = index;

    [arr[index], arr[index + 1]] = [arr[index + 1], arr[index]];

    this.reIndexSort();

    setTimeout(() => {
      this.movingIndex = null;
    }, 300);
  }
  onBudgetChange(month: any) {

    if (month.budget && month.budget > 0) {
      month.selected = true;
    } else {
      month.selected = false;
    }

  }
  syncMainFromSub(act: any) {

    if (!act.SubActivities?.length) return;

    act.quarters.forEach((q: any, qIndex: number) => {

      q.months.forEach((m: any, mIndex: number) => {

        const hasSelected = act.SubActivities.some((sub: any) => {
          return sub.quarters?.[qIndex]?.months?.[mIndex]?.selected;
        });

        m.selected = hasSelected;
      });

    });

  }
  displayValue(value: any): string {
    if (value === null || value === undefined || value === '') return '';

    let str = value.toString();

    if (!/[0-9]/.test(str)) return '';

    const parts = str.split('.');

    const intPart = Number(parts[0] || 0).toLocaleString('en-US');

    if (parts.length > 1) {
      const decimal = parts[1].slice(0, 2);
      return `${intPart}.${decimal}`;
    }

    return intPart;
  }
  onInputFormat(event: any, month: any) {

    let val = event.target.value || '';

    val = val.replace(/[^0-9.,]/g, '');

    const parts = val.split('.');
    if (parts.length > 2) {
      val = parts[0] + '.' + parts.slice(1).join('');
    }

    event.target.value = val;
    const num = Number(val.replace(/,/g, ''));

    month.budget = isNaN(num) ? 0 : num;
    month.selected = month.budget > 0;

    this.model.activities.forEach((act: any) => {
      act._edited = true;
      act.SubActivities?.forEach((sub: any) => {
        sub._edited = true;
      });
    });
  }
  allowOnlyNumber(event: KeyboardEvent) {
    const char = event.key;
    if (!/[0-9.,]/.test(char)) {
      event.preventDefault();
    }
  }
  activities: any[] = [];
  removeActivity(i: number) {
    this.activities.splice(i, 1);
  }
  selectedActivityId: number | null = null;
  selectedLevel: 'act' | 'sub' | null = null;
  selectedActivity: any;
  type: string = '';
  formTypeMap: any = {
    73: 'seminar',
    74: 'pr',
    64: 'investment',
    75: 'consult',
    70: 'other'
  }
  openMultiplierModal(content: any, item: any, level: 'act' | 'sub' = 'act') {

    this.selectedActivity = item;
    item._useMultiplier = true;
    this.selectedActivityId = item.Project_Detail_Id || item.id;

    if (item.SubActivities?.length) {
      item.SubActivities.forEach((sub: any) => {
        sub._useMultiplier = true;
      });
    }


    this.modalService.open(content, {
      backdrop: 'static',
      windowClass: 'modal-95'
    }).result.then(() => {
      item._useMultiplier = true;
      item.multiplierTotal = (item.otherExpenses || []).reduce((sum: number, i: any) => {
        return sum + (i.total || i.Total || 0);
      }, 0);

    }).catch(() => { });
  }
  getMultiplierTotal(act: any): number {

    if (act.SubActivities?.length) {
      return act.SubActivities.reduce((sum: number, sub: any) => {
        return sum + this.getMultiplierTotal(sub);
      }, 0);
    }

    if (act.otherExpenses?.length) {
      return act.otherExpenses.reduce((sum: number, item: any) => {
        return sum + (item.total || item.Total || 0);
      }, 0);
    }

    return act.multiplierTotal || 0;
  }
  getActivityTotal(act: any): number {

    if (act.SubActivities?.length) {
      return act.SubActivities.reduce((sum: number, sub: any) => {
        return sum + this.getActivityTotal(sub);
      }, 0);
    }

    if (!act._edited && act.sumAmount != null) {
      return Number(act.sumAmount);
    }

    let total = 0;

    (act.quarters || []).forEach((q: any) => {
      (q.months || []).forEach((m: any) => {
        total += Number(m.budget) || 0;
      });
    });

    return total;
  }
  onSubBudgetChange(event: any, sub: any, qIndex: number, rowIndex: number) {

    let val = event.target.value || '';
    val = val.replace(/[^0-9.]/g, '');

    const parts = val.split('.');
    if (parts.length > 2) {
      val = parts[0] + '.' + parts.slice(1).join('');
    }

    const [intPart, decimalPart] = val.split('.');

    const intFormatted = intPart
      ? Number(intPart).toLocaleString('en-US')
      : '';

    let finalValue = intFormatted;

    if (decimalPart !== undefined) {
      finalValue += '.' + decimalPart.slice(0, 2);
    }

    event.target.value = finalValue;

    const num = Number(intPart + (decimalPart ? '.' + decimalPart : ''));

    const month = sub.quarters?.[qIndex]?.months?.[rowIndex];

    if (month) {
      month.budget = isNaN(num) ? 0 : num;
      month.selected = month.budget > 0;
    }

    sub._edited = true;

    this.sumMainBudgetFromSub(
      this.model.activities.find((a: any) =>
        a.SubActivities?.includes(sub)
      )
    );
  }
  sumMainBudgetFromSub(act: any) {

    if (!act?.SubActivities?.length) return;

    act.quarters.forEach((q: any, qIndex: number) => {

      q.months.forEach((m: any, mIndex: number) => {

        let total = 0;
        let hasValue = false;

        act.SubActivities.forEach((sub: any) => {

          const budget =
            Number(sub.quarters?.[qIndex]?.months?.[mIndex]?.budget);

          if (!isNaN(budget) && budget > 0) {
            total += budget;
            hasValue = true;
          }

        });

        m.budget = hasValue ? total : null;

        m.selected = hasValue;

      });

    });

  }
  removeSub(act: any, i: number) {

    const sub = act.SubActivities[i];
    if (!sub.Project_Detail_Id) {
      act.SubActivities.splice(i, 1);
      return
    }
    let model = {
      FUNC_CODE: "FUNC-Delete_Project_Plan_Detail",
      Project_Detail_Id: sub.Project_Detail_Id
    }
    var getData = this.servicebud.GatewayGetData(model);
    getData.subscribe((response: any) => {
      act.SubActivities.splice(i, 1);
    })

  }
}
