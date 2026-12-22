import {
  Component,
  OnInit
} from '@angular/core';
import {
  NgbDateParserFormatter,
  NgbDateStruct
} from '@ng-bootstrap/ng-bootstrap';
import { LOCALE_ID } from '@angular/core';
import { ThaiDateFormatter } from '../../../../thai-date-formatter';
import {
  NgbDatepickerI18n
} from '@ng-bootstrap/ng-bootstrap';

import { ThaiDatepickerI18n }
  from '../../../../thai-datepicker-i18n';
import {
  NgbModal
} from '@ng-bootstrap/ng-bootstrap';

import {
  GridJsService
} from '../../../tables/gridjs/gridjs.service';

import {
  PaginationService
} from 'src/app/core/services/pagination.service';

import {
  DecimalPipe
} from '@angular/common';

import {
  EbudgetService
} from 'src/app/core/services/ebudget.service';

import {
  AuthenticationService
} from 'src/app/core/services/auth.service';

import {
  BudgetYearService
} from 'src/app/core/services/budget-year.service';

import {
  MasterService
} from 'src/app/core/services/Master.service';

@Component({
  selector: 'app-project-transfer',
  providers: [
    GridJsService,
    DecimalPipe,
    EbudgetService,
    {
      provide: NgbDateParserFormatter,
      useClass: ThaiDateFormatter
    },
    {
      provide: NgbDatepickerI18n,
      useClass: ThaiDatepickerI18n
    },
    {
      provide: LOCALE_ID,
      useValue: 'th'
    }
  ],
  templateUrl: './ProjectTransfer.component.html',
  styleUrls: ['./ProjectTransfer.component.scss']
})
export class ProjectTransferComponent
  implements OnInit {

  constructor(
    private modalService: NgbModal,
    public service: GridJsService,
    private sortService: PaginationService,
    public servicebud: EbudgetService,
    private authService: AuthenticationService,
    private budgetYearService: BudgetYearService,
    public masterService: MasterService
  ) { }

  keyword = '';

  rows: any[] = [];

  departments: any[] = [];

  plans: any[] = [];
  allPlans: any[] = [];

  form: any;

  isEdit = false;

  editIndex = -1;
  fromPlans: any[] = [];

  toPlans: any[] = [];
  fromPlanDetails: any[] = [];
  fromPlanDetailsLoading = false;
  toPlanDetails: any[] = [];
  toPlanDetailsLoading = false;
  expenseLists: any[] = [];
  expenseListsLoaded = false;
  showFromPlanDetail = false;
  showToPlanDetail = false;
  currentYear: any;
  private dataLoadVersion = 0;
  readonly pageSize = 30;
  pagination = { page: 1 };

  // The plan dropdown uses custom label/option templates, so ng-select has no
  // bindLabel to use for its built-in search. Search both possible names.
  planSearchFn = (term: string, item: any): boolean => {
    const keyword = String(term || '').trim().toLowerCase();
    if (!keyword) {
      return true;
    }

    return [
      item?.Project_Name,
      item?.Expense_List,
      item?.Plan_Display_Name,
      item?.Department_Name,
      item?.Plan_Name
    ].some((value: any) =>
      String(value ?? '').toLowerCase().includes(keyword)
    );
  };

  ngOnInit(): void {

    this.budgetYearService.yearChanged$
      .subscribe(async year => {

        if (year) {

          year = Number(year);
          if (year < 2500) {

            year = year + 543;

          }

          this.currentYear = year;

          this.getData();

        }

      });

  }

  getData() {

    const requestVersion = ++this.dataLoadVersion;
    const requestedYear = Number(this.currentYear);
    this.rows = [];
    this.allPlans = [];
    this.pagination.page = 1;

    let model = {

      FUNC_CODE:
        'FUNC-GET_Budget_Plan_Transfer',

      BgYear:
        requestedYear

    };

    this.servicebud
      .GatewayGetData(model)
      .subscribe((response: any) => {

        if (requestVersion !== this.dataLoadVersion) return;

        this.rows = (

          response
            ?.List_Budget_Plan_Transfer_Data_Table?.Data ||

          []

        ).filter((item: any) => Number(item?.BgYear) === requestedYear)
        .map((item: any) => {

          return {

            ...item,

            Transfer_Date:
              this.convertDateInput(
                item.Transfer_Date, item.Transfer_Date_Display
              ),

            Transfer_Doc_Date:
              this.convertDateInput(
                item.Transfer_Doc_Date, item.Transfer_Doc_Date_Display
              )

          };

        });

        this.departments =

          response
            ?.Mas_Department_Lists ||

          [];

        this.allPlans =
          response?.List_Budget_Plan || [];
        this.expenseListsLoaded = false;
        this.loadExpenseLists();
        this.plans = [];
        this.pagination.page = 1;
        console.log(' this.allPlans', this.allPlans);
        
      });

  }

  private loadExpenseLists(done?: () => void): void {
    this.servicebud.GatewayGetData({
      FUNC_CODE: 'FUNC-GET_Mas_Expense_List',
      Mas_Expense_List: { Fk_Expense_Type_Id: 0 }
    }).subscribe({
      next: (response: any) => {
        this.expenseLists = Array.isArray(response?.Mas_Expense_Lists)
          ? response.Mas_Expense_Lists
          : [];
        this.expenseListsLoaded = true;
        done?.();
      },
      error: () => {
        this.expenseLists = [];
        this.expenseListsLoaded = true;
        done?.();
      }
    });
  }

  openAdd(modal: any) {

    this.isEdit = false;

    this.editIndex = -1;

    this.reset();

    this.modalService.open(
      modal,
      {
        size: 'xl',
        centered: true,
        windowClass: 'modal-xl-custom'
      }
    );

  }

  openEdit(
    modal: any,
    row: any,
    index: number
  ) {

    this.isEdit = true;

    this.editIndex = index;

    this.form = {

      ...row,

      From_Department_Id:
        Number(row.From_Department_Id),

      To_Department_Id:
        Number(row.To_Department_Id),

      From_Plan_Id:
        Number(row.From_Plan_Id),

      To_Plan_Id:
        Number(row.To_Plan_Id),
      Original_To_Plan_Id:
        Number(row.To_Plan_Id || 0),
      From_Plan_Detail_Item_Id:
        Number(row.From_Plan_Detail_Item_Id || row.From_Plan_Item_Id || 0) || null,
      From_Plan_Detail_Name:
        row.From_Plan_Detail_Name || row.From_Plan_Item_Name || '',
      To_Plan_Detail_Item_Id:
        Number(row.To_Plan_Detail_Item_Id || row.To_Plan_Item_Id || 0) || null,
      To_Plan_Detail_Name:
        row.To_Plan_Detail_Name || row.To_Plan_Item_Name || '',
      To_Expense_Detail_Id:
        Number(row.To_Expense_Detail_Id || row.Fk_To_Expense_Detail_Id || 0) || null,
      To_Expense_Id:
        Number(row.To_Expense_Id || row.Fk_To_Expense_Id || row.To_Fk_Expense_Id || 0) || null,
      To_Plan_Detail_Other_Name:
        row.To_Plan_Detail_Other_Name || row.To_Expense_Detail_Other_Name || '',
      Plan_Id:
        Number(row.Plan_Id),
      Transfer_Date:
        this.convertDateInput(row.Transfer_Date, row.Transfer_Date_Display),

      Transfer_Doc_Date:
        this.convertDateInput(row.Transfer_Doc_Date, row.Transfer_Doc_Date_Display)
    };
    this.displayAmount =
      this.masterService.formatNumber(
        row.Transfer_Amount
      );

    this.onChangeFromDepartment(true);

    this.onChangeFromPlan(true);

    this.modalService.open(
      modal,
      {
        size: 'xl',
        centered: true,
        windowClass: 'modal-xl-custom'

      }
    );

  }

  displayAmount: string = '';
  displayProjectBudget: string = '';
  displayBalance: string = '';
  private balanceLoading = false;
  private balanceReady = false;

  formatCurrency(
    event: Event,
    field: 'Transfer_Amount' | 'projectBudget' | 'balance' = 'Transfer_Amount'
  ): void {

    this.masterService.formatCurrency(event, (result) => {
      if (field === 'projectBudget') {
        this.displayProjectBudget = result.formatted;
        this.form.projectBudget = result.raw;
        return;
      }

      if (field === 'balance') {
        this.displayBalance = result.formatted;
        this.form.balance = result.raw;
        return;
      }

      this.displayAmount = result.formatted;
      this.form.Transfer_Amount = result.raw;
    });

  }

  onAmountChange(value: string): void {

    // เอา comma ออก
    const numericValue = value.replace(/,/g, '');

    // เก็บค่า
    this.form.Transfer_Amount = parseFloat(numericValue) || 0;

  }

  convertDateInput(date: any, displayDate?: string): NgbDateStruct | null {
    const display = this.parseThaiDisplayDate(displayDate);
    if (display) return display;
    if (!date) return null;

    if (date?.year && date?.month && date?.day) {
      return this.validDate(Number(date.year), Number(date.month), Number(date.day));
    }

    if (date instanceof Date && !Number.isNaN(date.getTime())) {
      return this.validDate(date.getFullYear(), date.getMonth() + 1, date.getDate());
    }

    if (typeof date !== 'string') return null;
    const text = date.trim();
    const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T\s]|$)/.exec(text);
    if (iso) return this.validDate(Number(iso[1]), Number(iso[2]), Number(iso[3]));

    const numeric = /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s|$)/.exec(text);
    if (numeric) {
      const first = Number(numeric[1]);
      const second = Number(numeric[2]);
      const year = Number(numeric[3]);
      // With no formatted date, use the existing day/month convention;
      // a second number above 12 unambiguously identifies month/day input.
      return second > 12 && first <= 12
        ? this.validDate(year, first, second)
        : this.validDate(year, second, first);
    }

    return this.parseThaiDisplayDate(text);
  }

  private parseThaiDisplayDate(value: any): NgbDateStruct | null {
    const text = String(value || '').trim();
    const match = /^(\d{1,2})\s+([^\d]+?)\s+(\d{4})/.exec(text);
    if (!match) return null;
    const months = [
      ['มกราคม', 'ม.ค.'], ['กุมภาพันธ์', 'ก.พ.'], ['มีนาคม', 'มี.ค.'],
      ['เมษายน', 'เม.ย.'], ['พฤษภาคม', 'พ.ค.'], ['มิถุนายน', 'มิ.ย.'],
      ['กรกฎาคม', 'ก.ค.'], ['สิงหาคม', 'ส.ค.'], ['กันยายน', 'ก.ย.'],
      ['ตุลาคม', 'ต.ค.'], ['พฤศจิกายน', 'พ.ย.'], ['ธันวาคม', 'ธ.ค.']
    ];
    const monthName = match[2].trim().replace(/\s/g, '');
    const monthIndex = months.findIndex(names => names.includes(monthName));
    return monthIndex < 0 ? null : this.validDate(Number(match[3]), monthIndex + 1, Number(match[1]));
  }

  private validDate(year: number, month: number, day: number): NgbDateStruct | null {
    const christianYear = this.toChristianYear(year);
    const value = new Date(christianYear, month - 1, day);
    return christianYear > 0 && value.getFullYear() === christianYear &&
      value.getMonth() === month - 1 && value.getDate() === day
      ? { year: christianYear, month, day }
      : null;
  }

  private toChristianYear(year: number): number {
    return year > 2500 ? year - 543 : year;
  }
  onChangeFromDepartment(isEditMode = false) {
    const dep =
      this.departments.find(
        (x: any) =>
          Number(x.Department_Id)
          ===
          Number(this.form.From_Department_Id)
      );

    this.form.From_Department_Name =
      dep?.Department_Name || '';

    if (!isEditMode) {

      this.form.From_Plan_Id = null;
      this.form.From_Plan_Detail_Item_Id = null;
      this.form.From_Plan_Detail_Name = '';

    }

    // filter plans ตาม Department_Id
    this.fromPlans = this.allPlans.filter(
      (x: any) =>
        Number(x.Department_Id)
        ===
        Number(this.form.From_Department_Id)
    ).map((plan: any) => ({
      ...plan,
      Plan_Display_Name: this.getPlanDisplayName(plan)
    }));
    this.appendDetailNamesToDuplicateSourcePlans();

    this.form.projectBudget = 0;
    this.form.balance = 0;
    this.balanceLoading = false;
    this.balanceReady = false;
    this.displayProjectBudget = '';
    this.displayBalance = '';
    this.fromPlanDetails = [];
    this.fromPlanDetailsLoading = false;

    // The destination list also includes plans available in the source list.
    // Rebuild it when the source department changes as well.
    this.onChangeToDepartment(true);

  }

  onChangeToDepartment(preservePlans = false) {

    // The destination selector contains both existing plans and the complete
    // expense master.  Ensure the master data is available before building it.
    if (!this.expenseListsLoaded) {
      this.loadExpenseLists(() => this.onChangeToDepartment(preservePlans));
      return;
    }

    if (!preservePlans) {
      // Changing the destination must not discard the source item that was
      // already selected.  Only clear fields belonging to the destination.
      this.form.To_Plan_Id = null;
      this.form.To_Plan_Name = '';
      this.form.To_Plan_Detail_Item_Id = null;
      this.form.To_Plan_Detail_Name = '';
      this.form.To_Expense_Detail_Id = null;
      this.form.To_Plan_Detail_Other_Name = '';
      this.toPlanDetails = [];
      this.showToPlanDetail = false;
    }

    const dep =
      this.departments.find(
        (x: any) =>
          Number(x.Department_Id)
          ===
          Number(
            this.form.To_Department_Id
          )
      );

    this.form.To_Department_Name =
      dep?.Department_Name || '';
    const destinationPlans = this.allPlans.filter(
      (x: any) =>
        Number(x.Department_Id)
        ===
        Number(this.form.To_Department_Id)
    ).map((plan: any) => ({
      ...plan,
      Is_Source_Plan_Option: false
    }));

    // Destination dropdown priority:
    // 1. Keep every plan that already belongs to the destination department.
    // 2. If the departments differ, add every source plan as a transfer target
    //    too. Plans with the same Expense_Id remain separate because the
    //    source plan must be copied with its own details.
    // 3. Add the remaining Mas_Expense_List records below.
    const isDifferentDepartment =
      Number(this.form.From_Department_Id || 0) > 0 &&
      Number(this.form.To_Department_Id || 0) > 0 &&
      Number(this.form.From_Department_Id) !== Number(this.form.To_Department_Id);

    const sourcePlans = this.allPlans.filter(
      (x: any) =>
        isDifferentDepartment &&
        Number(x.Department_Id)
        ===
        Number(this.form.From_Department_Id)
    ).map((plan: any) => ({
      ...plan,
      // This marker distinguishes a source option from a real destination
      // plan.  It must not be inferred only from Department_Id because the
      // same department may be selected on both sides.
      Is_Source_Plan_Option: true
    }));

    const planIds = new Set<number>();
    const existingPlans = [...destinationPlans, ...sourcePlans].filter((plan: any) => {
      const planId = Number(plan?.Plan_Id || 0);
      if (!planId || planIds.has(planId)) {
        return false;
      }

      planIds.add(planId);
      plan.Plan_Display_Name = this.getPlanDisplayName(plan);
      return true;
    });

    // Always offer every item from Mas_Expense_List.  An item that is already
    // represented by a plan/source option is intentionally not repeated.
    const representedExpenseIds = new Set<number>(
      existingPlans
        .map((plan: any) => this.getExpenseId(plan))
        .filter((expenseId: number) => expenseId > 0)
    );
    const masterExpenseOptions = this.expenseLists
      .filter((expense: any) => {
        const expenseId = this.getExpenseId(expense);
        return expenseId > 0 && !representedExpenseIds.has(expenseId);
      })
      .map((expense: any) => {
        const expenseId = this.getExpenseId(expense);
        return {
          ...expense,
          // A string key prevents a Master Expense_Id from colliding with a
          // real Budget_Plan Plan_Id in ng-select.
          Plan_Id: `MASTER_EXPENSE_${expenseId}`,
          Fk_Expense_List: expenseId,
          Expense_Id: expenseId,
          Expense_List: expense?.Expense_List || expense?.Expense_Name || '',
          Plan_Display_Name: expense?.Expense_List || expense?.Expense_Name || '',
          Is_Master_Expense_Option: true,
          Is_Source_Plan_Option: false
        };
      });

    this.toPlans = [...existingPlans, ...masterExpenseOptions];
    this.appendDetailNamesToDuplicateDestinationPlans();

    // In edit mode the destination plan list can be rebuilt asynchronously
    // after the form has already received To_Plan_Id.  Resolve it only after
    // the list is ready; otherwise getSelectedToPlan() returns undefined and
    // the destination sub-item selector never loads.
    if (preservePlans) {
      this.resolveSelectedToPlan();
      if (this.form?.To_Plan_Id) {
        this.onChangeToPlan(true);
      }
    }
  }

  private resolveSelectedToPlan(): void {
    const currentPlanId = String(this.form?.To_Plan_Id ?? '');
    const currentPlan = this.toPlans.find((plan: any) =>
      String(plan?.Plan_Id) === currentPlanId && currentPlanId !== '0'
    );
    if (currentPlan) return;

    let expenseId = Number(this.form?.To_Expense_Id || 0);
    const savedName = String(this.form?.To_Plan_Name || '').trim();

    // Older GET procedures may not return To_Expense_Id. Resolve it from the
    // saved destination name so master-expense transfers can still be edited.
    if (!expenseId && savedName) {
      const expense = this.expenseLists.find((item: any) =>
        this.isSamePlanName(item?.Expense_List || item?.Expense_Name, savedName)
      );
      expenseId = this.getExpenseId(expense);
    }

    const sourcePlan = Number(this.form?.From_Department_Id || 0) !== Number(this.form?.To_Department_Id || 0)
      ? this.toPlans.find((plan: any) =>
        plan?.Is_Source_Plan_Option === true &&
        Number(plan?.Plan_Id || 0) === Number(this.form?.From_Plan_Id || 0) &&
        (!expenseId || this.getExpenseId(plan) === expenseId)
      )
      : null;
    const byExpense = expenseId > 0
      ? this.toPlans.find((plan: any) => this.getExpenseId(plan) === expenseId)
      : null;
    const byName = !byExpense && savedName
      ? this.toPlans.find((plan: any) =>
        this.isSamePlanName(this.getPlanDisplayName(plan), savedName)
      )
      : null;
    const selectedPlan = sourcePlan || byExpense || byName;

    if (selectedPlan) {
      this.form.To_Plan_Id = selectedPlan.Plan_Id;
      this.form.To_Expense_Id = this.getExpenseId(selectedPlan) || expenseId || null;
    }
  }

  private normalizePlanName(value: any): string {
    return String(value || '').trim().replace(/\s+/g, '').toLowerCase();
  }

  private isSamePlanName(left: any, right: any): boolean {
    const leftName = this.normalizePlanName(left);
    const rightName = this.normalizePlanName(right);
    return !!leftName && !!rightName &&
      (leftName === rightName || leftName.includes(rightName) || rightName.includes(leftName));
  }

  onChangeFromPlan(preserveDetail = false) {
    console.log('[Transfer] onChangeFromPlan', {
      preserveDetail,
      fromDepartmentId: this.form?.From_Department_Id,
      fromPlanId: this.form?.From_Plan_Id,
      expenseListsLoaded: this.expenseListsLoaded
    });

    // In edit mode this handler can run before the master request finishes.
    // Wait for Mas_Expense_List so Is_Adjust_List is always evaluated.
    if (!this.expenseListsLoaded) {
      this.loadExpenseLists(() => this.onChangeFromPlan(preserveDetail));
      return;
    }

    const selectedDetailId = preserveDetail
      ? this.form.From_Plan_Detail_Item_Id
      : null;
    const selectedDetailName = preserveDetail
      ? this.form.From_Plan_Detail_Name
      : '';
    const plan =
      this.fromPlans.find(
        (x: any) =>
          Number(x.Plan_Id)
          ===
          Number(
            this.form.From_Plan_Id
          )
      );

    console.log('[Transfer] selected source plan', plan);

    this.form.From_Plan_Name =
      plan?.Project_Name || plan?.Expense_List;
    this.form.From_Plan_Detail_Item_Id = selectedDetailId;
    this.form.From_Plan_Detail_Name = selectedDetailName;
    this.fromPlanDetails = [];
    // A project is transferred as a whole; its expense-list setting must not
    // cause the sub-item selector to appear.
    this.showFromPlanDetail = !this.isProjectPlan(plan) && this.isAdjustExpenseList(plan);

    console.log('[Transfer] source plan detail condition', {
      planId: plan?.Plan_Id,
      expenseListId: this.getExpenseId(plan),
      isProjectPlan: this.isProjectPlan(plan),
      showFromPlanDetail: this.showFromPlanDetail
    });

    if (!this.showFromPlanDetail) {
      this.form.From_Plan_Detail_Item_Id = null;
      this.form.From_Plan_Detail_Name = '';
    }

    this.form.projectBudget =
      Number(plan?.Total_Plan || 0);

    this.displayProjectBudget =
      this.masterService.formatNumber(this.form.projectBudget);

    this.loadPlanBalance(plan);
    if (this.showFromPlanDetail) {
      this.loadFromPlanDetails(plan);
    }

  }

  private getPlanDisplayName(plan: any): string {
    return String(plan?.Project_Name || plan?.Expense_List || '').trim();
  }

  private getExpenseId(item: any): number {
    const candidates = [
      item?.Fk_Expense_List,
      item?.FK_Expense_List,
      item?.Fk_Expense_Id,
      item?.FK_Expense_Id,
      item?.Expense_Id,
      item?.Expense_List_Id
    ];

    const value = candidates.find((candidate: any) => Number(candidate) > 0);
    return Number(value || 0);
  }

  private appendDetailNamesToDuplicateSourcePlans(): void {
    const currentDepartmentId = Number(this.form?.From_Department_Id || 0);
    const countByName = new Map<string, number>();

    this.fromPlans.forEach((plan: any) => {
      const name = this.getPlanDisplayName(plan);
      countByName.set(name, (countByName.get(name) || 0) + 1);
    });

    this.fromPlans
      .filter((plan: any) =>
        countByName.get(this.getPlanDisplayName(plan))! > 1 &&
        !this.isProjectPlan(plan) &&
        !plan?.Is_Master_Expense_Option &&
        this.isAdjustExpenseList(plan)
      )
      .forEach((plan: any) => {
        const planId = Number(plan?.Plan_Id || 0);
        if (!planId) {
          return;
        }

        this.servicebud.GatewayGetData({
          FUNC_CODE: 'FUNC-GET_BUDGET_PLAN_BY_ID',
          Plan_Id: planId,
          Request_Id: 0,
          Project_Id: 0
        }).subscribe({
          next: (response: any) => {
            // Ignore a late response after the user selects another source
            // department or reloads the dialog.
            if (Number(this.form?.From_Department_Id || 0) !== currentDepartmentId) {
              return;
            }

            const source = response?.Budget_Plan_Detail_Items;
            const rows = Array.isArray(source) ? source : (source?.Data || []);
            const detailNames = [...new Set(rows
              .filter((item: any) =>
                Number(item?.Fk_Budget_Plan || 0) === planId &&
                item?.Active !== false && Number(item?.Active ?? 1) !== 0
              )
              .map((item: any) => String(item?.Expense_Detail || '').trim())
              .filter((name: string) => !!name && !this.isOtherDetailName(name))
            )];

            if (!detailNames.length) {
              return;
            }

            const sourcePlan = this.fromPlans.find((item: any) =>
              Number(item?.Plan_Id) === planId
            );
            if (sourcePlan) {
              sourcePlan.Plan_Display_Name =
                `${this.getPlanDisplayName(sourcePlan)} — ${detailNames.join(', ')}`;
              // Replace the array reference so ng-select refreshes the text.
              this.fromPlans = [...this.fromPlans];
            }
          },
          error: () => {
            // Keep the original label if its detail items cannot be loaded.
          }
        });
      });
  }

  private appendDetailNamesToDuplicateDestinationPlans(): void {
    const countByName = new Map<string, number>();
    this.toPlans.forEach((plan: any) => {
      const name = this.getPlanDisplayName(plan);
      countByName.set(name, (countByName.get(name) || 0) + 1);
    });

    this.toPlans
      .filter((plan: any) =>
        countByName.get(this.getPlanDisplayName(plan))! > 1 &&
        !this.isProjectPlan(plan) &&
        !plan?.Is_Master_Expense_Option &&
        this.isAdjustExpenseList(plan)
      )
      .forEach((plan: any) => {
        const planId = Number(plan?.Plan_Id || 0);
        if (!planId) return;

        this.servicebud.GatewayGetData({
          FUNC_CODE: 'FUNC-GET_BUDGET_PLAN_BY_ID',
          Plan_Id: planId,
          Request_Id: 0,
          Project_Id: 0
        }).subscribe({
          next: (response: any) => {
            const source = response?.Budget_Plan_Detail_Items;
            const rows = Array.isArray(source) ? source : (source?.Data || []);
            const detailNames = [...new Set(rows
              .filter((item: any) =>
                Number(item?.Fk_Budget_Plan || 0) === planId &&
                item?.Active !== false && Number(item?.Active ?? 1) !== 0
              )
              .map((item: any) => String(item?.Expense_Detail || '').trim())
              .filter((name: string) => !!name && !this.isOtherDetailName(name))
            )];

            if (!detailNames.length) return;

            // Use the current list so a late response cannot restore an old
            // destination selection after the department was changed.
            const destinationPlan = this.toPlans.find((item: any) =>
              Number(item?.Plan_Id) === planId
            );
            if (!destinationPlan) return;

            destinationPlan.Plan_Display_Name =
              `${this.getPlanDisplayName(destinationPlan)} - ${detailNames.join(', ')}`;
            this.toPlans = [...this.toPlans];
          }
        });
      });
  }

  private isAdjustExpenseList(plan: any): boolean {
    const expenseId = this.getExpenseId(plan);
    const expense = this.expenseLists.find((item: any) =>
      this.getExpenseId(item) === expenseId
    );
    const value = expense?.Is_Adjust_List;
    return value === true || Number(value) === 1 || String(value).toLowerCase() === 'true';
  }

  private isOtherDetailName(name: string): boolean {
    return /^อื่น\s*ๆ$/u.test(String(name || '').trim());
  }

  // รายการครุภัณฑ์/งบลงทุนต้องเลือก "รายการย่อย" ด้วย เช่นเดียวกับ
  // app-expense-asset-investment-form.  ใช้ Master เป็นตัวตัดสิน ไม่พึ่ง
  // ชื่อรายการ เพราะชื่ออาจซ้ำกันได้.
  private isInvestmentExpenseList(plan: any): boolean {
    const expenseId = this.getExpenseId(plan);
    const expense = this.expenseLists.find((item: any) =>
      this.getExpenseId(item) === expenseId
    );
    const expenseTypeId = Number(
      expense?.Fk_Expense_Type_Id || expense?.Expense_Type_Id || expense?.Fk_Expense_Type || 0
    );

    return expenseTypeId === 6 || [56, 57, 58, 59, 60, 61, 62, 63].includes(expenseId);
  }

  private isProjectPlan(plan: any): boolean {
    return String(plan?.Project_Name || '').trim().length > 0;
  }

  private getSelectedToPlan(): any {
    return this.toPlans.find((plan: any) =>
      String(plan?.Plan_Id) === String(this.form?.To_Plan_Id)
    );
  }

  private getSelectedToPlanDetail(): any {
    const selectedId = Number(
      this.form?.To_Expense_Detail_Id || this.form?.To_Plan_Detail_Item_Id || 0
    );
    return this.toPlanDetails.find((detail: any) =>
      Number(detail?.Fk_Expense_Detail_Id || detail?.Plan_Item_Id || 0) === selectedId ||
      Number(detail?.Plan_Item_Id || 0) === Number(this.form?.To_Plan_Detail_Item_Id || 0)
    );
  }

  private loadPlanBalance(plan: any): void {
    const totalPlan = Number(plan?.Total_Plan || 0);
    const departmentId = Number(this.form?.From_Department_Id || 0);
    const planId = Number(this.form?.From_Plan_Id || 0);
    const bgYear = Number(this.currentYear || 0);

    if (!departmentId || !planId || !bgYear) {
      this.balanceLoading = false;
      this.balanceReady = false;
      this.form.balance = totalPlan;
      this.displayBalance = this.masterService.formatNumber(totalPlan);
      return;
    }

    // Show the selected plan's amount immediately while the used amount is
    // loading, so the balance field never appears blank after selection.
    this.form.balance = totalPlan;
    this.displayBalance = this.masterService.formatNumber(totalPlan);
    this.balanceLoading = true;
    this.balanceReady = false;

    this.servicebud.GetBudgetPlanSumUsePo(bgYear, departmentId, planId)
      .subscribe({
        next: (response: any) => {
          if (
            Number(this.form?.From_Department_Id) !== departmentId ||
            Number(this.form?.From_Plan_Id) !== planId
          ) {
            return;
          }

          const rows = response?.List_Sum_Use_Po_Amount_Budget_Plan_Api
            || response?.List_Sum_Use_Po_Budget_Plan_Api
            || response?.List_Sum_Use_Amount_Budget_Plan_Api
            || response?.Data
            || response?.data
            || (Array.isArray(response) ? response : null)
            || [];
          const resultRows = Array.isArray(rows) ? rows : [rows];
          const readAmount = (item: any, fieldNames: string[]): number => {
            const actualKey = Object.keys(item || {}).find((key: string) =>
              fieldNames.some((fieldName: string) => key.toLowerCase() === fieldName.toLowerCase())
            );
            return Number(actualKey ? item[actualKey] : 0) || 0;
          };
          const totals = resultRows.reduce(
            (result: { transferAmount: number; poAmount: number; usedAmount: number }, item: any) => ({
              transferAmount: result.transferAmount + readAmount(item, ['transfer_amount', 'Transfer_Amount']),
              poAmount: result.poAmount + readAmount(item, ['po', 'po_amount', 'Po_Amount', 'PO_Amount']),
              usedAmount: result.usedAmount + readAmount(item, ['sum_use_amount', 'Sum_Use_Amount'])
            }),
            { transferAmount: 0, poAmount: 0, usedAmount: 0 }
          );

          this.form.balance = totalPlan + totals.transferAmount - totals.poAmount - totals.usedAmount;
          this.displayBalance = this.masterService.formatNumber(this.form.balance);
          this.balanceLoading = false;
          this.balanceReady = true;


        },
        error: (error: any) => {
          console.error('Unable to load used budget amount.', error);
          this.balanceLoading = false;
          this.balanceReady = false;
          this.form.balance = totalPlan;
          this.displayBalance = this.masterService.formatNumber(totalPlan);
        }
      });
  }

  private loadFromPlanDetails(plan: any): void {
    const planId = Number(plan?.Plan_Id || this.form?.From_Plan_Id || 0);
    const requestId = Number(plan?.FK_Request_Id || plan?.Request_Id || 0);
    const expenseId = this.getExpenseId(plan);

    if (!planId && !requestId) {
      return;
    }

    this.fromPlanDetailsLoading = true;

    this.servicebud.GatewayGetData({
      FUNC_CODE: planId ? 'FUNC-GET_BUDGET_PLAN_BY_ID' : 'FUNC-GET_BUDGET_REQUEST_BY_ID',
      Plan_Id: planId,
      Request_Id: requestId,
      Project_Id: 0
    }).subscribe({
      next: (response: any) => {
        this.fromPlanDetailsLoading = false;

        if (response?.RESULT != null) {
          this.fromPlanDetails = [];
          return;
        }

        const source = planId
          ? response?.Budget_Plan_Detail_Items
          : response?.Budget_Request_Detail_Item;
        const rows = Array.isArray(source) ? source : (source?.Data || []);

        this.fromPlanDetails = rows
          .filter((detail: any) =>
            (planId
              ? Number(detail.Fk_Budget_Plan || detail.Plan_Id || 0) === planId
              : Number(detail.Fk_Request_Budget || detail.Request_Id || 0) === requestId) &&
            (!expenseId || Number(detail.Fk_Expense_Id || 0) === expenseId) &&
            detail.Active !== false &&
            Number(detail.Active ?? 1) !== 0
          )
          .map((detail: any) => {
            const itemId = Number(detail.Plan_Item_Id || detail.Request_Item_Id || detail.IDA || 0);
            return {
              ...detail,
              Plan_Item_Id: itemId,
              Request_Item_Id: Number(detail.Request_Item_Id || itemId || 0),
              Expense_Detail: detail.Expense_Detail || '-',
              Total: Number(detail.Total || detail.Sum_Amount || detail.Price || detail.Update_Amount || 0)
            };
          })
          .filter((detail: any) => detail.Plan_Item_Id);

        console.log('[Transfer] source plan detail response', {
          planId,
          requestId,
          rawResponse: response,
          detailRows: this.fromPlanDetails
        });

        this.resolveSelectedFromPlanDetail();
      },
      error: () => {
        this.fromPlanDetailsLoading = false;
        this.fromPlanDetails = [];
      }
    });
  }

  private loadToPlanDetails(plan: any): void {
    const planId = Number(plan?.Plan_Id || this.form?.To_Plan_Id || 0);
    const requestId = Number(plan?.FK_Request_Id || plan?.Request_Id || 0);
    const expenseId = this.getExpenseId(plan);

    // Asset-investment expenses use the same Master detail list as
    // app-expense-asset-investment-form, even if the target has no plan yet.
    if ([56, 57, 58, 59, 60, 61, 62, 63].includes(expenseId)) {
      this.loadToAssetInvestmentDetails(expenseId);
      return;
    }

    if (!planId && !requestId) return;

    this.toPlanDetailsLoading = true;
    this.servicebud.GatewayGetData({
      FUNC_CODE: planId ? 'FUNC-GET_BUDGET_PLAN_BY_ID' : 'FUNC-GET_BUDGET_REQUEST_BY_ID',
      Plan_Id: planId,
      Request_Id: requestId,
      Project_Id: 0
    }).subscribe({
      next: (response: any) => {
        this.toPlanDetailsLoading = false;
        if (response?.RESULT != null) {
          this.toPlanDetails = [];
          return;
        }

        const source = planId ? response?.Budget_Plan_Detail_Items : response?.Budget_Request_Detail_Item;
        const rows = Array.isArray(source) ? source : (source?.Data || []);
        this.toPlanDetails = rows
          .filter((detail: any) =>
            (planId
              ? Number(detail.Fk_Budget_Plan || detail.Plan_Id || 0) === planId
              : Number(detail.Fk_Request_Budget || detail.Request_Id || 0) === requestId) &&
            (!expenseId || Number(detail.Fk_Expense_Id || detail.Fk_Expense_List || 0) === expenseId) &&
            detail.Active !== false && Number(detail.Active ?? 1) !== 0
          )
          .map((detail: any) => {
            const itemId = Number(detail.Plan_Item_Id || detail.Request_Item_Id || detail.IDA || 0);
            return {
              ...detail,
              Plan_Item_Id: itemId,
              Request_Item_Id: Number(detail.Request_Item_Id || itemId || 0),
              Expense_Detail: detail.Expense_Detail || '-',
              Total: Number(detail.Total || detail.Sum_Amount || detail.Price || detail.Update_Amount || 0)
            };
          })
          .filter((detail: any) => detail.Plan_Item_Id);
        this.resolveSelectedToPlanDetail();
      },
      error: () => {
        this.toPlanDetailsLoading = false;
        this.toPlanDetails = [];
      }
    });
  }

  private loadToAssetInvestmentDetails(expenseId: number): void {
    this.toPlanDetailsLoading = true;
    this.servicebud.GatewayGetData({
      FUNC_CODE: 'FUNC-Get_Mas_Expense_Detial',
      Fk_Expense_Id: expenseId
    }).subscribe({
      next: (response: any) => {
        this.toPlanDetailsLoading = false;
        const rows = response?.List_Mas_Expense_Detial ?? response?.List_Mas_Expense_Detail;
        this.toPlanDetails = (Array.isArray(rows) ? rows : [])
          .map((detail: any) => {
            const detailId = Number(
              detail?.Expense_Detial_Id ?? detail?.Expense_Detail_Id ??
              detail?.Fk_Expense_Detial_Id ?? detail?.Fk_Expense_Detail_Id ?? 0
            );
            return {
              ...detail,
              // Keep this property so the shared ng-select can bind in the
              // same shape as Budget_Plan_Detail_Item.
              Plan_Item_Id: detailId,
              Fk_Expense_Detail_Id: detailId,
              Expense_Detail: detail?.Expense_Detial_Name || detail?.Expense_Detail || '-',
              Total: 0,
              Is_Master_Expense_Detail: true
            };
          })
          .filter((detail: any) => detail.Plan_Item_Id > 0);
        this.resolveSelectedToPlanDetail();
      },
      error: () => {
        this.toPlanDetailsLoading = false;
        this.toPlanDetails = [];
      }
    });
  }

  private resolveSelectedFromPlanDetail(): void {
    if (!this.fromPlanDetails.length) {
      return;
    }

    const selectedId = Number(this.form.From_Plan_Detail_Item_Id || 0);
    const selectedName = String(this.form.From_Plan_Detail_Name || '').trim();
    const transferAmount = Number(this.form.Transfer_Amount || 0);

    let detail = selectedId
      ? this.fromPlanDetails.find((x: any) =>
        Number(x.Plan_Item_Id) === selectedId ||
        Number(x.Request_Item_Id) === selectedId ||
        Number(x.IDA || 0) === selectedId
      )
      : null;

    if (!detail && selectedName) {
      detail = this.fromPlanDetails.find((x: any) =>
        String(x.Expense_Detail || '').trim() === selectedName
      );
    }

    if (!detail && transferAmount) {
      const amountMatches = this.fromPlanDetails.filter((x: any) =>
        Number(x.Total || 0) === transferAmount
      );

      if (amountMatches.length === 1) {
        detail = amountMatches[0];
      }
    }

    if (!detail) {
      return;
    }

    this.form.From_Plan_Detail_Item_Id = detail.Plan_Item_Id;
    this.form.From_Plan_Detail_Name = detail.Expense_Detail || '';
  }

  onChangeFromPlanDetail(): void {
    const detail = this.fromPlanDetails.find((x: any) =>
      Number(x.Plan_Item_Id) === Number(this.form.From_Plan_Detail_Item_Id) ||
      Number(x.Request_Item_Id) === Number(this.form.From_Plan_Detail_Item_Id) ||
      Number(x.IDA || 0) === Number(this.form.From_Plan_Detail_Item_Id)
    );

    this.form.From_Plan_Detail_Name = detail?.Expense_Detail || '';
  }

  onChangeToPlan(preserveDetail = false) {
    if (!this.expenseListsLoaded) {
      this.loadExpenseLists(() => this.onChangeToPlan(preserveDetail));
      return;
    }

    const plan = this.getSelectedToPlan();
    const selectedDetailId = preserveDetail ? this.form.To_Plan_Detail_Item_Id : null;
    const selectedDetailName = preserveDetail ? this.form.To_Plan_Detail_Name : '';
    const selectedExpenseDetailId = preserveDetail ? this.form.To_Expense_Detail_Id : null;

    // During edit, master expenses have To_Plan_Id = 0 and must wait until
    // onChangeToDepartment() rebuilds and resolves the destination options.
    // Do not erase the saved name/detail while that asynchronous load runs.
    if (!plan && preserveDetail) {
      return;
    }

    this.form.To_Plan_Name =
      plan?.Project_Name || plan?.Expense_List;
    this.form.To_Plan_Detail_Item_Id = selectedDetailId;
    this.form.To_Plan_Detail_Name = selectedDetailName;
    this.form.To_Expense_Detail_Id = selectedExpenseDetailId;
    if (!preserveDetail) {
      this.form.To_Plan_Detail_Other_Name = '';
    }
    this.toPlanDetails = [];
    this.showToPlanDetail = !this.isProjectPlan(plan) &&
      (this.isAdjustExpenseList(plan) || this.isInvestmentExpenseList(plan));

    if (this.showToPlanDetail) {
      this.loadToPlanDetails(plan);
    }
  }

  onChangeToPlanDetail(): void {
    const detail = this.toPlanDetails.find((x: any) =>
      Number(x.Plan_Item_Id) === Number(this.form.To_Plan_Detail_Item_Id) ||
      Number(x.Request_Item_Id) === Number(this.form.To_Plan_Detail_Item_Id) ||
      Number(x.IDA || 0) === Number(this.form.To_Plan_Detail_Item_Id)
    );
    this.form.To_Plan_Detail_Name = detail?.Expense_Detail || '';
    this.form.To_Expense_Detail_Id = Number(
      detail?.Fk_Expense_Detail_Id || detail?.Expense_Detial_Id || detail?.Plan_Item_Id || 0
    ) || null;
    if (!this.isOtherToPlanDetail(detail)) {
      this.form.To_Plan_Detail_Other_Name = '';
    }
  }

  private isOtherToPlanDetail(detail: any): boolean {
    return String(detail?.Expense_Detial_Name || detail?.Expense_Detail || '')
      .trim()
      .replace(/\s/g, '') === 'อื่นๆ';
  }

  isSelectedToPlanDetailOther(): boolean {
    return this.isOtherToPlanDetail(this.getSelectedToPlanDetail());
  }

  private getToPlanDetailName(): string {
    return this.isSelectedToPlanDetailOther()
      ? String(this.form?.To_Plan_Detail_Other_Name || '').trim()
      : String(this.form?.To_Plan_Detail_Name || '').trim();
  }

  private resolveSelectedToPlanDetail(): void {
    const selectedId = Number(
      this.form?.To_Expense_Detail_Id || this.form?.To_Plan_Detail_Item_Id || 0
    );
    const selectedName = String(this.form?.To_Plan_Detail_Name || '').trim();
    const detail = this.toPlanDetails.find((item: any) =>
      (selectedId > 0 && (
        Number(item?.Fk_Expense_Detail_Id || 0) === selectedId ||
        Number(item?.Plan_Item_Id || 0) === selectedId
      )) ||
      (!!selectedName && String(item?.Expense_Detail || '').trim() === selectedName)
    );

    if (!detail) return;
    this.form.To_Plan_Detail_Item_Id = detail.Plan_Item_Id;
    this.form.To_Plan_Detail_Name = detail.Expense_Detail || '';
    this.form.To_Expense_Detail_Id = Number(detail.Fk_Expense_Detail_Id || detail.Plan_Item_Id || 0) || null;
  }

  save(modal?: any) {
    if (this.balanceLoading) {
      basicAlert('warning', 'กำลังตรวจสอบจำนวนเงินคงเหลือ กรุณารอสักครู่', '');
      return;
    }

    if (!this.balanceReady) {
      basicAlert('warning', 'ไม่สามารถตรวจสอบจำนวนเงินคงเหลือได้ กรุณาเลือกรายการต้นทางใหม่อีกครั้ง', '');
      return;
    }

    const transferAmount = Number(this.form.Transfer_Amount || 0);
    const availableBalance = Number(this.form.balance || 0);

    if (!Number.isFinite(transferAmount) || transferAmount <= 0) {
      basicAlert('warning', 'กรุณาระบุจำนวนเงินโอนมากกว่า 0 บาท', '');
      return;
    }

    if (transferAmount > availableBalance) {
      basicAlert(
        'warning',
        `จำนวนเงินคงเหลือไม่เพียงพอ (คงเหลือ ${this.masterService.formatNumber(availableBalance)} บาท)`,
        ''
      );
      return;
    }

    const fromPlan = this.fromPlans.find(
      (x: any) =>
        Number(x.Plan_Id)
        ===
        Number(this.form.From_Plan_Id)
    );

    const toPlan = this.getSelectedToPlan();
    const toPlanDetail = this.getSelectedToPlanDetail();
    const targetExpenseId = this.getExpenseId(toPlan);
    const isAssetInvestmentExpense = [56, 57, 58, 59, 60, 61, 62, 63].includes(targetExpenseId);
    const requiresAssetDetail = isAssetInvestmentExpense &&
      this.toPlanDetails.length > 0;

    if (requiresAssetDetail && !toPlanDetail) {
      basicAlert('warning', 'กรุณาเลือกรายการย่อย', '');
      return;
    }

    if (this.isOtherToPlanDetail(toPlanDetail) && !this.getToPlanDetailName()) {
      basicAlert('warning', 'กรุณาระบุรายการอื่นๆ', '');
      return;
    }

    // This is the same essential data shape produced by
    // app-expense-asset-investment-form.  Amounts deliberately start at 0;
    // the transfer amount remains the value entered by the user.
    const budgetPlanDetailItems = isAssetInvestmentExpense && toPlanDetail
      ? [{
        Plan_Item_Id: 0,
        Fk_Budget_Plan: toPlan?.Is_Master_Expense_Option ? 0 : Number(toPlan?.Plan_Id || 0),
        Fk_Expense_Id: targetExpenseId,
        Fk_Expense_Detial_Id: Number(
          toPlanDetail?.Fk_Expense_Detail_Id || toPlanDetail?.Plan_Item_Id || 0
        ),
        Fk_Expense_Detail_Id: Number(
          toPlanDetail?.Fk_Expense_Detail_Id || toPlanDetail?.Plan_Item_Id || 0
        ),
        Expense_Detail: this.getToPlanDetailName(),
        Quantity: 0,
        Price: 0,
        Total: 0,
        Total_Plan: 0,
        Adjust1: 0,
        Adjust2: 0,
        Adjust3: 0,
        Update_Amount: 0,
        Active: true,
        Create_User: this.authService?.currentUserValue?.UserName || ''
      }]
      : [];
    const copySourcePlanToDestination = !this.isEdit &&
      toPlan?.Is_Source_Plan_Option === true &&
      Number(this.form.To_Department_Id) > 0 &&
      Number(this.form.To_Department_Id) !== Number(toPlan?.Department_Id);
    const payload = {

      Transfer_Id:
        this.form.Transfer_Id || 0,

      BgYear:
        this.currentYear,

      Transfer_Date:
        this.convertToApiDate(
          this.form.Transfer_Date
        ),

      Transfer_Doc_Number:
        this.form.Transfer_Doc_Number,

      Transfer_Doc_Date:
        this.convertToApiDate(
          this.form.Transfer_Doc_Date
        ),
      Transfer_Count:
        this.form.Transfer_Count,

      From_Department_Id:
        this.form.From_Department_Id || 0,

      From_Department_Name:
        this.form.From_Department_Name || '',

      From_Plan_Id:
        this.form.From_Plan_Id || 0,

      From_Plan_Name:
        fromPlan?.Project_Name
        ||
        fromPlan?.Expense_List
        ||
        '',

      From_Plan_Detail_Item_Id:
        this.form.From_Plan_Detail_Item_Id || 0,

      From_Plan_Detail_Name:
        this.form.From_Plan_Detail_Name || '',

      To_Plan_Name:
        toPlan?.Project_Name
        ||
        toPlan?.Expense_List
        ||
        '',

      To_Plan_Detail_Item_Id:
        this.form.To_Plan_Detail_Item_Id || 0,

      To_Plan_Detail_Name:
        this.getToPlanDetailName(),

      To_Plan_Detail_Other_Name:
        this.form.To_Plan_Detail_Other_Name || '',

      To_Expense_Detail_Id:
        this.form.To_Expense_Detail_Id || 0,

      To_Department_Id:
        this.form.To_Department_Id || 0,

      To_Department_Name:
        this.form.To_Department_Name || '',

      To_Plan_Id:
        toPlan?.Is_Master_Expense_Option ||
          (this.isEdit && toPlan?.Is_Source_Plan_Option === true && !Number(this.form.Original_To_Plan_Id || 0))
          ? 0
          : (this.form.To_Plan_Id || 0),

      // Retain the selected master Expense_Id when the target has no existing
      // Budget_Plan yet.  Existing transfer records continue using To_Plan_Id.
      To_Expense_Id:
        this.getExpenseId(toPlan),



      Transfer_Description:
        this.form.Transfer_Description || '',

      Transfer_Amount:
        Number(
          this.form.Transfer_Amount || 0
        ),

      Active: true,

      Create_User:
        this.authService
          ?.currentUserValue
          ?.UserName || ''

    };

    const model = {

      FUNC_CODE:

        this.isEdit

          ? 'FUNC-Update_Budget_Transfer'

          : 'FUNC-Insert_Budget_Transfer',

      Budget_Plan_Transfer:
        payload,

      // FUNC-Insert_Budget_Transfer can insert this detail into the target
      // Budget_Plan (or the plan it creates for a Master expense selection).
      Budget_Plan_Detail_Items: budgetPlanDetailItems,

      // When the target was selected from the source list, the backend uses
      // this source Plan_Id to create a new Budget_Plan for the destination
      // department.  Normal transfer records are unaffected.
      Budget_Plan: copySourcePlanToDestination
        ? {
          Plan_Id: Number(toPlan?.Plan_Id || 0),
          Department_Id: Number(this.form.To_Department_Id),
          Department_Name: this.form.To_Department_Name || '',
          Is_Transfer: 1,
          Create_User: this.authService?.currentUserValue?.UserName || ''
        }
        : toPlan?.Is_Master_Expense_Option
          ? {
            // Plan_Id = 0 tells the backend to create a new target plan from
            // the source plan's structure, then replace its expense list with
            // the selected Mas_Expense_List item.
            Plan_Id: 0,
            Department_Id: Number(this.form.To_Department_Id),
            Department_Name: this.form.To_Department_Name || '',
            BgYear: Number(this.currentYear || 0),
            Fk_Expense_List: targetExpenseId,
            Expense_List: toPlan?.Expense_List || toPlan?.Expense_Name || '',
            Fk_Expense_Type: Number(toPlan?.Fk_Expense_Type_Id || toPlan?.Fk_Expense_Type || 0),
            Expense_Type: toPlan?.Expense_Type || '',
            Is_Transfer: 1,
            Create_User: this.authService?.currentUserValue?.UserName || ''
          }
          : null

    };

    this.servicebud
      .GatewayGetData(model)
      .subscribe({

        next: (response: any) => {

          basicAlert(
            'success',
            'บันทึกสำเร็จ',
            ''
          );

          this.getData();

          this.reset();

          modal?.close();

        },

        error: (err: any) => {

          console.error(err);

          basicAlert(
            'error',
            'บันทึกไม่สำเร็จ',
            ''
          );

        }

      });

  }

  async remove(index: any) {

    const userConfirmed =
      await confirmAlert(
        'info',
        'ต้องการลบข้อมูล ?',
        ''
      );

    if (userConfirmed) {

      const model = {

        FUNC_CODE:
          "FUNC-Delete_Transfer",

        Transfer_Id:
          index.Transfer_Id

      };

      this.servicebud
        .GatewayGetData(model)
        .subscribe(async () => {

          basicAlert(
            'success',
            'ลบข้อมูลสำเร็จ',
            ''
          );

          this.getData();

        });

    }

  }
  convertToApiDate(
    date: NgbDateStruct | null
  ): string {

    if (!date) return '';

    const year = this.toChristianYear(date.year);

    const month =
      String(date.month).padStart(2, '0');

    const day =
      String(date.day).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }
  syncProjectDetailDate() {

    this.form.Transfer_Date_API =
      this.convertToApiDate(
        this.form.Transfer_Date
      );

    this.form.Transfer_Doc_Date_API =
      this.convertToApiDate(
        this.form.Transfer_Doc_Date
      );

  }

  getTransferPlanDisplayName(row: any, side: 'from' | 'to'): string {
    const isFrom = side === 'from';
    const planName = String(
      isFrom ? row?.From_Plan_Name : row?.To_Plan_Name
    ).trim();
    const detailName = String(
      isFrom
        ? row?.From_Plan_Detail_Name
        : (row?.To_Plan_Detail_Other_Name || row?.To_Plan_Detail_Name)
    ).trim();

    if (!detailName || !planName) {
      return planName || detailName;
    }

    // The SP may already return "expense (detail)". Do not append it twice.
    const normalizedPlanName = planName.replace(/\s/g, '').toLowerCase();
    const normalizedDetailName = detailName.replace(/\s/g, '').toLowerCase();
    if (normalizedPlanName.includes(`(${normalizedDetailName})`)) {
      return planName;
    }

    return `${planName} (${detailName})`;
  }

  get filteredRows() {

    if (!this.keyword) {

      return this.rows;

    }

    const keyword =
      this.keyword.toLowerCase();

    return this.rows.filter((row: any) => {

      return (

        String(
          row.Transfer_Date_Display || ''
        ).toLowerCase().includes(keyword)

        ||

        String(
          row.Transfer_Count || ''
        ).toLowerCase().includes(keyword)

        ||

        String(
          row.From_Department_Name || ''
        ).toLowerCase().includes(keyword)

        ||

        String(
          this.getTransferPlanDisplayName(row, 'from')
        ).toLowerCase().includes(keyword)

        ||

        String(
          row.To_Department_Name || ''
        ).toLowerCase().includes(keyword)

        ||

        String(
          this.getTransferPlanDisplayName(row, 'to')
        ).toLowerCase().includes(keyword)

        ||

        String(
          row.Transfer_Doc_Number || ''
        ).toLowerCase().includes(keyword)

        ||

        String(
          row.Transfer_Description || ''
        ).toLowerCase().includes(keyword)

        ||

        String(
          row.Transfer_Amount || ''
        ).toLowerCase().includes(keyword)

      );

    });

  }

  get pagedRows(): any[] {
    const rows = this.filteredRows;
    const safePage = this.clampPage(this.pagination.page, rows.length);

    if (safePage !== this.pagination.page) {
      this.pagination.page = safePage;
    }

    return rows.slice((safePage - 1) * this.pageSize, safePage * this.pageSize);
  }

  get Total(): number {
    return this.filteredRows.reduce(
      (sum: number, item: any) =>
        sum + Number(item.Transfer_Amount || 0),
      0
    );
  }

  get pageStartIndex(): number {
    const total = this.filteredRows.length;
    if (!total) return 0;

    const safePage = this.clampPage(this.pagination.page, total);
    return (safePage - 1) * this.pageSize + 1;
  }

  get pageEndIndex(): number {
    const total = this.filteredRows.length;
    if (!total) return 0;

    const safePage = this.clampPage(this.pagination.page, total);
    return Math.min(safePage * this.pageSize, total);
  }

  onFilterChange(): void {
    this.pagination.page = 1;
  }

  onPageChange(page: number): void {
    this.pagination.page = page;
  }

  private clampPage(page: number, total: number): number {
    const maxPage = Math.max(1, Math.ceil(total / this.pageSize) || 1);
    return Math.min(Math.max(1, page), maxPage);
  }

  private getTodayDate(): NgbDateStruct {
    const today = new Date();

    return {
      year: today.getFullYear(),
      month: today.getMonth() + 1,
      day: today.getDate()
    };
  }

  reset() {

    const today = this.getTodayDate();

    this.form = {

      Transfer_Id: 0,

      BgYear:
        this.currentYear,

      Transfer_Date: today,

      Transfer_Doc_Number: '',

      Transfer_Doc_Date: { ...today },

      Transfer_Count: '',

      From_Department_Id: null,

      From_Department_Name: '',

      From_Plan_Id: null,

      From_Plan_Name: '',

      From_Plan_Detail_Item_Id: null,

      From_Plan_Detail_Name: '',

      To_Department_Id: null,

      To_Department_Name: '',

      To_Plan_Id: null,

      Original_To_Plan_Id: 0,

      To_Expense_Id: null,

      To_Plan_Name: '',

      To_Plan_Detail_Item_Id: null,

      To_Plan_Detail_Name: '',

      To_Expense_Detail_Id: null,

      To_Plan_Detail_Other_Name: '',

      Transfer_Description: '',

      Transfer_Amount: 0,

      projectBudget: 0,

      balance: 0,

      Active: true

    };

    this.displayAmount = '';
    this.displayProjectBudget = '';
    this.displayBalance = '';
    this.balanceLoading = false;
    this.balanceReady = false;
    this.fromPlanDetails = [];
    this.fromPlanDetailsLoading = false;

  }

}
