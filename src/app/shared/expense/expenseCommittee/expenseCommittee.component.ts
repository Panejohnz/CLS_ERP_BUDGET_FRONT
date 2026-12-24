import { Component, Input } from '@angular/core';
import { catchError, firstValueFrom, forkJoin, of } from 'rxjs';
import { EbudgetService } from 'src/app/core/services/ebudget.service';

declare const confirmAlert: any;

interface ExpenseItem { requestItemId?: number; optionId?: number; name: string; type: string; qty: number; times: number; rate: number; total: number; isRateUnspecified: boolean; }
interface Section { title: string; options: any[]; items: ExpenseItem[]; }
interface CommitteeProject { requestItemId: number; tempId: number; name: string; sections: Section[]; }

@Component({ selector: 'app-expense-committee', templateUrl: './expenseCommittee.component.html', styles: `` })
export class ExpenseCommitteeComponent {
  @Input() model: any;
  @Input() expenseItem: any;
  sections: Section[] = [];
  projects: CommitteeProject[] = [];
  Mas_Expense_Detial_Rate_List: any[] = [];
  Mas_Expense_Rate_List: any[] = [];
  grandTotal = 0;
  private nextTempId = -1;

  constructor(public serviceebud: EbudgetService) { }

  ngOnInit() {
    if (!this.model) return;
    this.model.Budget_Request_Detail_Item ||= [];
    this.loadExpenseDetails();
  }

  loadExpenseDetails() {
    this.serviceebud.GatewayGetData({
      FUNC_CODE: 'FUNC-Get_Mas_Expense_Detial', Fk_Expense_Id: this.model.selectedExpenseTypeId
    }).subscribe((response: any) => {
      const details = response.List_Mas_Expense_Detial || response.Mas_Expense_Detial || response.Mas_Expense_Detial_Rate_List || [];
      const rates = response.List_Mas_Expense_Rate || response.Mas_Expense_Rate || response.Mas_Expense_Rate_List || [];
      this.Mas_Expense_Detial_Rate_List = Array.isArray(details) ? details : [];
      this.loadLatestRates(Array.isArray(rates) ? rates : rates ? [rates] : []);
    });
  }

  private loadLatestRates(fallbackRates: any[]) {
    const detailIds = Array.from(new Set(this.Mas_Expense_Detial_Rate_List
      .map(row => Number(row?.Expense_Detial_Id || row?.Expense_Detail_Id || 0))
      .filter(id => id > 0)));

    if (!detailIds.length) {
      this.finishLoading(fallbackRates);
      return;
    }

    forkJoin(detailIds.map(detailId => this.serviceebud.GatewayGetData({
      FUNC_CODE: 'FUNC-Get_Mas_Expense_Rate',
      Fk_Expense_Id: detailId
    }).pipe(catchError(() => of({ List_Mas_Expense_Rate: [] })))))
      .subscribe((responses: any[]) => {
        const latestRates = responses.flatMap(response => {
          const rows = response?.List_Mas_Expense_Rate || response?.Mas_Expense_Rate || response?.Mas_Expense_Rate_List || [];
          return Array.isArray(rows) ? rows : rows ? [rows] : [];
        });
        this.finishLoading(latestRates.length ? latestRates : fallbackRates);
      });
  }

  private finishLoading(rates: any[]) {
    this.Mas_Expense_Rate_List = rates;
    this.buildSectionsFromMaster();
    this.bindData();
    if (!this.projects.length) this.addProject(false);
    this.calculateGrand();
    this.updateDetailItems();
  }

  private buildSectionsFromMaster() {
    const map = new Map<string, Section>();
    this.Mas_Expense_Detial_Rate_List
      .filter(row => Number(row?.Active ?? 1) === 1)
      .sort((a, b) => Number(a?.Order_Seq || 0) - Number(b?.Order_Seq || 0))
      .forEach(row => {
        const title = row.Child_Detial_Name || row.Expense_Detail || row.Expense_Name || 'รายการ';
        if (!map.has(title)) map.set(title, { title, options: [], items: [] });
        map.get(title)?.options.push(row);
      });
    this.sections = Array.from(map.values());
  }

  private createProject(name = '', requestItemId = 0, relationId?: number): CommitteeProject {
    return {
      requestItemId, tempId: relationId ?? this.nextTempId--, name,
      sections: this.sections.map(section => ({ title: section.title, options: [...section.options], items: [] }))
    };
  }

  private normalizeText(value: any): string {
    return (value ?? '').toString().trim().toLowerCase().replace(/\s+/g, '');
  }

  private getOptionLabel(option: any): string {
    return option?.Expense_Detial_Name || option?.Expense_Detial_Short_Name || option?.Position_Name || option?.Expense_Name || '';
  }

  getOptionText(option: any): string { return this.getOptionLabel(option); }

  private getRateConfig(row: any): { rate: number; isUnspecified: boolean } {
    const id = Number(row?.Expense_Detial_Id || row?.Expense_Detail_Id || row?.Fk_Expense_Detail_Id || 0);
    const rateRows = this.Mas_Expense_Rate_List
      .filter(x => Number(x?.Fk_Expense_Detail_Id || x?.FK_Expense_Detail_Id || x?.Fk_Expense_Detial_Id || 0) === id &&
        Number(x?.Active ?? 1) === 1)
      .sort((a, b) => Number(b?.Expense_Rate_Id || b?.Rate_Id || 0) - Number(a?.Expense_Rate_Id || a?.Rate_Id || 0));
    const rate = rateRows[0];
    const isUnspecified = Number(rate?.Is_Rate_Null ?? row?.Is_Rate_Null ?? 0) === 1;
    return {
      rate: isUnspecified ? 0 : Number(rate?.Expense_Rate ?? row?.Plan_Rate ?? row?.Request_Rate ?? row?.Expense_Rate ?? row?.Rate ?? 0) || 0,
      isUnspecified
    };
  }

  bindData() {
    const rows = this.model.Budget_Request_Detail_Item.filter((x: any) => x.Fk_Expense_Id == this.model.selectedExpenseTypeId);
    if (!rows.length) return;
    this.projects = [];
    const headers = rows.filter((x: any) => x.Other_Name === 'COMMITTEE_PROJECT');
    const details = rows.filter((x: any) => x.Other_Name !== 'COMMITTEE_PROJECT');
    if (!headers.length) {
      const project = this.createProject(details[0]?.Expense_Name || '');
      this.bindRows(project, details);
      this.projects.push(project);
      return;
    }
    headers.forEach((header: any) => {
      const requestId = Number(header.Request_Item_Id || 0);
      const relationId = Number(header.Fk_Request_Detail_Id || 0) || requestId || this.nextTempId--;
      const project = this.createProject(header.Expense_Detail || '', requestId, relationId);
      let children = details.filter((row: any) => Number(row.Fk_Request_Detail_Id || 0) === relationId);
      if (!children.length && project.name) {
        children = details.filter((row: any) => row.Expense_Name === project.name);
      }
      this.bindRows(project, children);
      this.projects.push(project);
    });
  }

  private bindRows(project: CommitteeProject, rows: any[]) {
    rows.forEach(row => {
      const section = project.sections.find(s => s.title === row.Expense_Detail || s.title === row.Child_Detial_Name ||
        s.options.some(o => Number(o.Expense_Detial_Id || 0) === Number(row.Position_Id || row.Expense_Detial_Id || 0)));
      if (!section) return;
      const optionId = Number(row.Position_Id || row.Expense_Detial_Id || 0);
      const option = section.options.find(o => Number(o.Expense_Detial_Id || 0) === optionId) ||
        section.options.find(o => this.normalizeText(this.getOptionLabel(o)) === this.normalizeText(row.Position_Name || row.Other_Name));
      const selectedId = optionId || Number(option?.Expense_Detial_Id || 0);
      const rateConfig = this.getRateConfig(option);
      const qty = Number(row.People || 0), times = Number(row.Times || 0);
      const rate = rateConfig.isUnspecified ? Number(row.Rate || 0) : rateConfig.rate;
      section.items.push({ requestItemId: row.Request_Item_Id || 0, optionId: selectedId,
        name: row.Position_Name || row.Other_Name || this.getOptionLabel(option), type: selectedId ? String(selectedId) : '',
        qty, times, rate, total: qty * times * rate, isRateUnspecified: rateConfig.isUnspecified });
    });
  }

  addProject(update = true) {
    this.projects.push(this.createProject());
    if (update) this.updateDetailItems();
  }

  async removeProject(index: number) {
    if (!await confirmAlert('info', 'ต้องการลบโครงการนี้ ?', '')) return;
    const project = this.projects[index];
    const ids = project.sections.flatMap(section => section.items.map(item => item.requestItemId || 0))
      .filter(id => id > 0);
    if (project.requestItemId > 0) ids.push(project.requestItemId);
    try {
      for (const id of ids) {
        await firstValueFrom(this.serviceebud.DeleteBudgetRequestDetailItem(id));
      }
    } catch {
      basicAlert('error', 'ลบรายการไม่สำเร็จ กรุณาลองใหม่', '');
      return;
    }
    this.projects.splice(index, 1);
    if (!this.projects.length) this.addProject(false);
    this.updateDetailItems();
  }

  addItem(section: Section) {
    section.items.push({ requestItemId: 0, optionId: 0, name: '', type: '', qty: 0, times: 0, rate: 0, total: 0, isRateUnspecified: false });
    this.updateDetailItems();
  }

  async removeItem(section: Section, item: ExpenseItem) {
    if (!await confirmAlert('info', 'ต้องการลบข้อมูล ?', '')) return;
    if (item.requestItemId) {
      try {
        await firstValueFrom(this.serviceebud.DeleteBudgetRequestDetailItem(item.requestItemId));
      } catch {
        basicAlert('error', 'ลบรายการไม่สำเร็จ กรุณาลองใหม่', '');
        return;
      }
    }
    section.items = section.items.filter(x => x !== item);
    this.updateDetailItems();
  }

  updateRate(section: Section, item: ExpenseItem) {
    const option = section.options.find(x => Number(x.Expense_Detial_Id || 0) === Number(item.type || 0));
    const rateConfig = this.getRateConfig(option);
    item.optionId = Number(option?.Expense_Detial_Id || item.type || 0);
    item.name = this.getOptionLabel(option);
    item.isRateUnspecified = rateConfig.isUnspecified;
    item.rate = rateConfig.rate;
    this.calculate(item);
  }

  calculate(item: ExpenseItem) {
    item.total = (Number(item.qty) || 0) * (Number(item.times) || 0) * (Number(item.rate) || 0);
    this.updateDetailItems();
  }

  getSectionTotal(section: Section): number { return section.items.reduce((sum, item) => sum + (Number(item.total) || 0), 0); }
  getProjectTotal(project: CommitteeProject): number { return project.sections.reduce((sum, section) => sum + this.getSectionTotal(section), 0); }

  calculateGrand() {
    this.grandTotal = this.projects.reduce((sum, project) => sum + this.getProjectTotal(project), 0);
    this.model.Total = this.grandTotal;
  }

  updateDetailItems() {
    if (!this.model) return;
    this.model.Budget_Request_Detail_Item = this.model.Budget_Request_Detail_Item.filter(
      (x: any) => x.Fk_Expense_Id != this.model.selectedExpenseTypeId);
    this.projects.forEach(project => {
      const relationId = project.requestItemId || project.tempId;
      this.model.Budget_Request_Detail_Item.push({ Request_Item_Id: project.requestItemId || 0,
        Fk_Expense_Id: this.model.selectedExpenseTypeId, Fk_Request_Detail_Id: relationId,
        Other_Name: 'COMMITTEE_PROJECT', Expense_Detail: project.name || '', Total: 0 });
      project.sections.forEach(section => section.items.forEach(item => {
        if (!item.type && !item.qty && !item.times && !item.rate) return;
        const option = section.options.find(x => Number(x.Expense_Detial_Id || 0) === Number(item.type || 0));
        this.model.Budget_Request_Detail_Item.push({ Request_Item_Id: item.requestItemId || 0,
          Fk_Expense_Id: this.model.selectedExpenseTypeId, Fk_Request_Detail_Id: relationId,
          Expense_Detail: section.title, Expense_Name: project.name || '', Other_Name: item.name,
          Position_Id: item.optionId || 0, Position_Name: option ? this.getOptionLabel(option) : '',
          People: item.qty, Times: item.times, Rate: item.rate, Total: item.total });
      }));
    });
    this.calculateGrand();
  }
}
