/** Build the same plan and activity data used by the PlanManagement editor. */
export function createPlanManagementViewModel(response: any, row: any): any {
  const details = Array.isArray(response?.Project_Plan_Detail) ? response.Project_Plan_Detail : [];
  const items = Array.isArray(response?.Project_Plan_Detail_Item) ? response.Project_Plan_Detail_Item : [];
  const monthNames = ['ต.ค.', 'พ.ย.', 'ธ.ค.', 'ม.ค.', 'ก.พ.', 'มี.ค.',
    'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.'];
  const activitiesById = new Map<number, any>();

  const mapActivity = (detail: any): any => {
    const months = (Array.isArray(detail.Months) ? detail.Months : []).map((month: any, index: number) => ({
      month: monthNames[index], selected: month.Selected, budget: month.Budget
    }));
    const activity = {
      id: Number(detail.Project_Detail_Id),
      Project_Detail_Id: Number(detail.Project_Detail_Id),
      name: detail.Activity_Name,
      owner: detail.Responsible,
      noBudget: detail.Used_BG === 0,
      consult: detail.Is_Consult === 1,
      consultSelf: Number(detail.Operation1 || 0) === 1,
      consultHire: Number(detail.Operation2 || 0) === 1,
      quarters: [0, 1, 2, 3].map(index => ({ quarter: index + 1, months: months.slice(index * 3, index * 3 + 3) })),
      sumAmount: Number(detail.Sum_Amount ?? detail.Sum_Amount_Total ?? 0),
      _edited: false,
      otherExpenses: [] as any[],
      multiplierTotal: 0,
      SubActivities: [] as any[]
    };
    activitiesById.set(activity.id, activity);
    activity.SubActivities = (Array.isArray(detail.SubActivities) ? detail.SubActivities : []).map(mapActivity);
    return activity;
  };

  const activities = details.map(mapActivity);
  items.forEach((item: any) => {
    const activity = activitiesById.get(Number(item.Fk_Project_Detail_Id));
    if (!activity) return;
    activity.otherExpenses.push({ id: item.Project_Item_Id, name: item.Expense_Name, times: item.Times,
      people: item.People, rate: item.Rate, total: item.Total, input3: item.input3,
      input4: item.input4, input5: item.input5 });
    activity.multiplierTotal += Number(item.Total || 0);
  });

  const project = response?.Project_Plan || {};
  const plan = response?.Budget_Plan || row || {};
  return {
    Budget_Type: 1,
    Budget_Plan: { ...plan, Status_Id: plan.Status_Id ?? row?.Status_Id ?? 0 },
    Status_Id: plan.Status_Id ?? row?.Status_Id ?? 0,
    Budget_Request_Detail_Item: response?.Budget_Plan_Detail_Items || [],
    Budget_Plan_Detail: response?.Budget_Plan_Details || {},
    Project_Plan: project,
    Project_Detail: response?.Project_Detail || {},
    Project_Objective: response?.Project_Objective || [],
    Project_Plan_Level1: response?.Project_Plan_Level1 || [],
    Project_Plan_Level1_Sub: response?.Project_Plan_Level1_Sub || [],
    Project_Cabinet: response?.Project_Cabinet || [],
    Project_Security: response?.Project_Security || [],
    Project_Plan_Level2: response?.Project_Plan_Level2 || {},
    Project_Plan_Level3: response?.Project_Plan_Level3 || {},
    Project_Coordinator: response?.Project_Coordinator || [],
    Project_Output: response?.Project_Output || [],
    Project_Outcome: response?.Project_Outcome || [],
    Project_Expected: response?.Project_Expected || [],
    Project_TargetGroup: response?.Project_TargetGroup || [],
    selectedDepartment: project.Department_Id,
    projectType: project.Fk_Expense_Type,
    selectedPlan: project.Fk_Plan_Id,
    selectedProduct: project.Fk_Product_Id,
    selectedActivity: project.Fk_Activity_Id,
    selectedBudget: project.Fk_Budget_Type,
    Project_Id: row?.Project_Id,
    activities
  };
}
