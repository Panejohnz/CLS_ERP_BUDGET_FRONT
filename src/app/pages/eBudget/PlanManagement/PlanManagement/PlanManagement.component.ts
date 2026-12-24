import { Component, ElementRef, ViewChild, CUSTOM_ELEMENTS_SCHEMA, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { GridJsService } from '../../../tables/gridjs/gridjs.service';
import { PaginationService } from 'src/app/core/services/pagination.service';
import { DecimalPipe } from '@angular/common';
import { EbudgetService } from 'src/app/core/services/ebudget.service';
import { AuthenticationService } from 'src/app/core/services/auth.service';
import { BudgetYearService } from 'src/app/core/services/budget-year.service';

@Component({
  selector: 'app-plan-management',
  providers: [GridJsService, DecimalPipe, EbudgetService],
  templateUrl: './PlanManagement.component.html',
  styles: [`
    .readonly-select {
      pointer-events: none;
      background-color: var(--vz-secondary-bg, #e9ecef);
      color: #6c757d;
      opacity: 1;
    }
  `]
})
export class PlanManagementComponent {

  constructor(private modalService: NgbModal, public service: GridJsService
    , public sortService: PaginationService, public servicebud: EbudgetService
    , private authService: AuthenticationService, private budgetYearService: BudgetYearService) {
  }
  allData: any[] = [];
  department: any[] = []
  selectedDepartmentId: any = null;
  private selectedDepartmentFilterSnapshot: any = null;
  selectedPlanName: string | null = null;
  selectedProductName: string | null = null;
  selectedActivityName: string | null = null;
  planFilterOptions: any[] = [];
  productFilterOptions: any[] = [];
  activityFilterOptions: any[] = [];
  Mas_Plan_Lists: any[] = [];
  Mas_Product_Lists: any[] = [];
  Mas_Activity_Lists: any[] = [];
  modalRef: any;
  total$!: Observable<number>;
  project_budget = {
    projectType: '',
    Budget_Id: 0
  };
  project_planing: any = {
    Project_Plan: {
      Department_Id: null,
      Fk_Expense_Type: null,
      Fk_Plan_Id: null,
      Fk_Product_Id: null,
      Fk_Activity_Id: null,
      Fk_Budget_Type: null,
      Project_Name: '',
    },

    Project_Detail: {},
    Project_Objective: [],
    Project_Output: [],
    Project_Outcome: [],
    Project_Plan_Level1: [],
    Project_Plan_Level1_Sub: [],
    Project_Plan_Level2: {},
    Project_Cabinet: [],
    Project_Security: [],
    Project_Plan_Level3: {}

  };
  emptyplan: any = {
    Plan_Id: 0,
    Plan_Name: '',
    Active: 1
  };
  currentYear: any
  griddata: any[] = [];
  griddataTemp: any[] = [];
  model: any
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
  userSession: any

  get isDepartmentLocked(): boolean {
    // Department-only visibility is required on PlanManagement/examine.
    // The main PlanManagement list must show the same all-department scope as
    // Allocation, otherwise its footer total excludes allocated departments.
    return false;
  }

  private restoreDepartmentSelection(): void {
    this.selectedDepartmentId = this.isDepartmentLocked
      ? this.userSession?.permissionData?.Department_id ?? null
      : this.selectedDepartmentFilterSnapshot;
  }

  ngOnInit(): void {
    const sessionStr = localStorage.getItem('userSession');

    if (sessionStr) {
      this.userSession = JSON.parse(sessionStr);
    }
    this.sortService.pageSize = 20;
    this.budgetYearService.yearChanged$.subscribe(async year => {
      if (year) {
        if (year < 2500) {
          year = year + 543
        }
        this.currentYear = year

        this.sortService.page = 1;
        this.get_data()
      }
    });
  }
  get_data() {
    const model = {
      FUNC_CODE: "FUNC-Get_Budget_Plan_main",
      BgYear: this.currentYear
    };

    this.servicebud.GatewayGetData(model).subscribe((response: any) => {
      this.allData = Array.isArray(response?.List_Budget_Plan_Data_Table?.Data)
        ? response.List_Budget_Plan_Data_Table.Data
        : [];

      this.griddataTemp = [...this.allData];
      this.loadMasSearchOptions();
    });
  }

  private loadMasSearchOptions() {
    const model = {
      FUNC_CODE: "FUNC-GET_Mas_Search",
      BgYear: this.currentYear
    };

    this.servicebud.GatewayGetData(model).subscribe((response: any) => {
      this.department = Array.isArray(response.Mas_Department_Lists)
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

      if (this.selectedDepartmentId != null) {
        const matchedDepartment = this.department.find(
          (item: any) => String(item.Department_Id) === String(this.selectedDepartmentId)
        );

        if (matchedDepartment) {
          this.selectedDepartmentId = matchedDepartment.Department_Id;
        }
      }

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
    if (!this.selectedDepartmentId) {
      return data;
    }

    return data.filter(
      x => String(x.Department_Id) === String(this.selectedDepartmentId)
    );
  }

  private updateCascadingFilterOptions() {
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
    this.selectedDepartmentFilterSnapshot = this.selectedDepartmentId;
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

    let data = [...this.griddataTemp];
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

    if (this.service.searchTerm) {
      const keyword = this.service.searchTerm.trim().toLowerCase();
      const formatAmount = (value: any) => Number(value || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

      data = data.filter(x => [
        x.Department_Name, x.Department_Short_Name, x.Plan_Name, x.Product_Name,
        x.Activity_Name, x.Budget_Type, x.Project_Name, x.Expense_List,
        x.Status_Name, x.Update_Amount, formatAmount(x.Update_Amount),
        x.Total_Plan, formatAmount(x.Total_Plan)
      ].some(value => String(value ?? '').toLowerCase().includes(keyword)));

    }

    this.griddata = data;

  }
  fullModal(modal: any, data: any) {

    if (!this.selectedDepartmentId && !data.Plan_Id) {

      basicAlert(
        'info',
        'เลือกหน่วยงาน',
        ''
      );

      return;

    }

    this.selectedDepartmentFilterSnapshot = this.selectedDepartmentId;

    if (data?.Plan_Id) {

      let model = {

        FUNC_CODE:
          "FUNC-GET_BUDGET_PLAN_BY_ID",

        Plan_Id:
          data.Plan_Id,

        ...(data?.FK_Project_Plan_Id && {

          Project_Id:
            data.FK_Project_Plan_Id

        })

      };

      this.servicebud
        .GatewayGetData(model)
        .subscribe((res: any) => {

          this.model = {
            Budget_Type: 1,
            planItemDisplayName: data.Project_Name || data.Expense_List || '',
            Budget_Plan:
              {
                ...(res.Budget_Plan || {}),
                Status_Id: res.Budget_Plan?.Status_Id ?? data.Status_Id ?? 0
              },
            Status_Id:
              res.Budget_Plan?.Status_Id ?? data.Status_Id ?? 0,

            Budget_Request_Detail_Item:
              res.Budget_Plan_Detail_Items || [],

            Budget_Plan_Detail:
              res.Budget_Plan_Details || {},

            Project_Plan:
              res.Project_Plan || {},

            Project_Detail:
              res.Project_Detail || {},

            Project_Objective:
              res.Project_Objective || [],

            Project_Plan_Level1:
              res.Project_Plan_Level1 || [],

            Project_Plan_Level1_Sub:
              res.Project_Plan_Level1_Sub || [],

            Project_Cabinet:
              res.Project_Cabinet || [],

            Project_Security:
              res.Project_Security || [],

            Project_Plan_Level2:
              res.Project_Plan_Level2 || {},

            Project_Plan_Level3:
              res.Project_Plan_Level3 || {},

            Project_Coordinator:
              res.Project_Coordinator || [],

            Project_Output:
              res.Project_Output || [],

            Project_Outcome:
              res.Project_Outcome || [],

            Project_Expected:
              res.Project_Expected || [],

            Project_TargetGroup:
              res.Project_TargetGroup || [],

            selectedDepartment:
              res.Project_Plan?.Department_Id,

            projectType:
              res.Project_Plan?.Fk_Expense_Type,

            selectedPlan:
              res.Project_Plan?.Fk_Plan_Id,

            selectedProduct:
              res.Project_Plan?.Fk_Product_Id,

            selectedActivity:
              res.Project_Plan?.Fk_Activity_Id,

            selectedBudget:
              res.Project_Plan?.Fk_Budget_Type,

            Project_Id:
              data.Project_Id

          };

          const details =
            res.Project_Plan_Detail || [];

          const items =
            res.Project_Plan_Detail_Item || [];

          details.forEach((d: any) => {

            d.Project_Detail_Id =
              Number(
                d.Project_Detail_Id
              );

            d.Parent_Id =
              d.Parent_Id
                ? Number(d.Parent_Id)
                : null;

          });

          const activities =
            this.mapPlanDetail(details);

          this.mapItems(
            items,
            activities
          );

          this.model.activities =
            JSON.parse(
              JSON.stringify(
                activities || []
              )
            );

          this.project_planing.activities =
            JSON.parse(
              JSON.stringify(
                activities || []
              )
            );

          this.project_planing.model =
            this.model;

          // Create the modal only after its model is fully hydrated. Opening
          // it before this response arrives leaves child components with the
          // previous department/permission group's calculated state.
          this.openDataModal(modal);

        });

      return;

    } else {

      this.model = {
        Budget_Type: 1,
        Budget_Plan: {},
        Status_Id: 0,

        Department_Id:
          this.selectedDepartmentId,

        Budget_Request_Detail_Item: [],

        Budget_Plan_Detail: {},

        Project_Plan: {},

        Project_Detail: [],

        Project_Objective: [],

        Project_Plan_Level1: [],

        Project_Plan_Level1_Sub: [],

        Project_Plan_Level2: {},

        Project_Cabinet: [],

        Project_Security: [],

        Project_Plan_Level3: {

          Government_Policy_Id1: null,
          Government_Policy_Id2: null,
          Action_Plan_Id: null,

          Urgent1_Checked: false,
          Urgent1_Name: '',

          Urgent2_Checked: false,
          Urgent2_Name: '',

          Mid1_Checked: false,
          Mid1_Name: '',

          Mid2_Checked: false,
          Mid2_Name: '',

          ProjectPlaningAlignment: '',

          PpatPlanName: '',

          PpatStrategy_Id: '',
          PpatMeasure_Id: '',
          PpatIndicator_Id: '',

          Project_Plan_Id: null,

          Tactics_Id: null,
          Measure_Id: null,
          Indicators_Id: null,

          Plan5_Master_Plan_Id: null,
          Plan5_Goals_Id: null,
          Plan5_Indicator_Id: null,

          Plan5_Description: '',

          Project_Plan_Goals_Id5: null,

          Indicators_Id5: null,

          Goals_Guidelines_Id5: null,

          Plan5_Subplan_Id: null,

          Plan5_Target_Y1_Id: null,

          Plan5_Subplan_Desc: '',

          Plan5_Guideline_Id: null,

          Project_Plan_Id5: null,

          Plan5_ValueChain_Main_Id: null,

          Plan5_ValueChain_Factor_Main_Id: null,

          Plan5_ValueChain_Support_Id: null,

          Plan5_ValueChain_Factor_Support_Id: null,

          Master_Plan_Id: null,

          Plan_Goals_Id: null,

          Plan_Tactics_Id: null,

          Sub_Master_Plan_Id: null,

          Sub_Plan_Goals_Id: null,

          ValueChain_Main_Id: null,

          ValueChain_Factor_Main_Id: null,

          ValueChain_Support_Id: null,

          ValueChain_Factor_Support_Id: null,

          Plan5_Project_Plan_Id: null,

          Project_Plan_Goals_Id: null,

          Goals_Guidelines_Id: null,

          Guidelines_Id: null,

          Project_Plan_Id_5: null,

          Project_Plan_Goals_Id_5: null,

          Indicators_Id_5: null,

          Goals_Guidelines_Id_5: null

        },

        selectedDepartment: null,

        projectType: null,

        selectedPlan: null,

        selectedProduct: null,

        selectedActivity: null,

        selectedBudget: null,

        activities: []

      };

    }

    this.openDataModal(modal);

  }

  private openDataModal(modal: any): void {
    this.modalRef = this.modalService.open(modal, {
        backdrop: 'static',
        windowClass: 'full-screen-modal' //'modal-95'
      });

    this.modalRef.result.then(

      (result: any) => {

        this.restoreDepartmentSelection();

        this.get_data();

      },

      (reason: any) => {

        this.restoreDepartmentSelection();

        this.get_data();

      }

    );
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
  get TotalUpdateAmount(): number {

    return this.griddata.reduce(

      (sum: number, item: any) =>

        sum + this.getAllocationAmount(item),

      0

    );

  }

  getAllocationAmount(item: any): number {
    return Number(item?.Update_Amount ?? item?.update_amount ?? 0) || 0;
  }

  get Total_Plan(): number {

    return this.griddata.reduce(

      (sum: number, item: any) =>

        sum + Number(item.Total_Plan || 0),

      0

    );

  }
  mapPlanDetail(data: any[]) {

    return data.map(x => ({

      id: Number(x.Project_Detail_Id),
      name: x.Activity_Name,
      owner: x.Responsible,

      noBudget: x.Used_BG === 0,
      consult: x.Is_Consult === 1,
      consultSelf: Number(x.Operation1 || 0) === 1,
      consultHire: Number(x.Operation2 || 0) === 1,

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

        noBudget: s.Used_BG === 0,
        consult: s.Is_Consult === 1,
        consultSelf: Number(s.Operation1 || 0) === 1,
        consultHire: Number(s.Operation2 || 0) === 1,

        quarters: this.convertMonths(s.Months),

        // 🔥 เพิ่มตรงนี้
        sumAmount: Number(s.Sum_Amount) || 0,

        _edited: false,
        otherExpenses: [],
        multiplierTotal: 0

      }))

    }));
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
  async deletePlan(data: any) {
    if (data.Status_Id > 1) {
      basicAlert('warning', 'ไม่สามารถลบข้อมูลได้ เนื่องจากโครงการอยู่ในสถานะที่ไม่สามารถแก้ไขได้', '');
      return;
    }
    const userConfirmed = await confirmAlert('info', 'ต้องการลบข้อมูล ?', '');

    if (userConfirmed) {

      const model = {
        FUNC_CODE: "FUNC-Delete_Budget_Plan",

        Plan_Id: data.Plan_Id
      };

      this.servicebud.GatewayGetData(model).subscribe(async () => {
        basicAlert('success', 'บันทึกข้อมูลแล้ว', '');
        this.get_data();

      });
    }
  }

  saveTarget() {

  }
}
