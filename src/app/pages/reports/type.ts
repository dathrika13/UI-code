interface Data {
  title: string;
  status: string;
  id?: number;
  updatedBy: string;
  date: string;
}
interface ReportData {
  CanClone: boolean;
  CanCopy: boolean;
  CanCreateItem: boolean;
  CanDelete: boolean;
  CanDownload: boolean;
  CanMove: boolean;
  CanOpen: boolean;
  CanRead: boolean;
  CanSchedule: boolean;
  CanWrite: boolean;
  CategoryId: string;
  CategoryName: string;
  CreatedByDisplayName: string;
  CreatedById: number;
  CreatedDate: string;
  Description: string;
  Id: string;
  ItemCreatedDate: string;
  ItemModifiedDate: string;
  ItemType: number;
  ModifiedByFullName: string;
  ModifiedById: number;
  ModifiedDate: string;
  Name: string;
  ReportId: string;
  Tags: [];
}

interface ScheduleDataType {
  Name: string;
  Description: string;
  ItemType: string;
  ItemId: string;
  ExportType: string;
  StartTime: string;
  NeverEnd: boolean;
  EndAfterOccurrence: number;
  EndDate: string;
  UserList: [string];
  GroupList: [number];
  ExternalRecipientsList: [string];
  ScheduleType: string;
  HourlySchedule: {
    ScheduleInterval: string;
  };
  DailySchedule: {
    RecurrenceType: string;
    EveryNdays: number;
    EveryWeekday: boolean;
  };
  WeeklySchedule: {
    RecurrenceWeeks: number;
    RecurrenceDays: [string];
  };
  MonthlySchedule: {
    RecurrenceType: string;
    DayRecurrence: {
      DayInterval: number;
      MonthInterval: number;
    };
    CustomRecurrence: {
      WeekOfMonth: string;
      DayOfWeek: string;
      MonthInterval: number;
    };
  };
  YearlySchedule: {
    YearInterval: number;
    RecurrenceType: string;
    MonthRecurrence: {
      MonthOfYear: string;
      DayOfMonth: number;
    };
    CustomRecurrence: {
      WeekOfMonth: string;
      DayOfWeek: string;
      MonthOfYear: string;
    };
  };
  Enabled: boolean;
  ReportParameter: [
    {
      Name: string;
      Values: [string];
    },
  ];
}

interface Schedule {
  ends: string;
  CategoryName: string;
  Name: string;
  Description: string;
  ItemType: string;
  ItemId: string;
  ExportType: string;
  StartTime: Date | null;
  NeverEnd: true;
  EndAfterOccurrence: number;
  EndDate: string;
  UserList: string;
  GroupList: string;
  ExternalRecipientsList: string;
  ScheduleType: string;
  HourlySchedule: {
    ScheduleInterval: string;
  };
  DailySchedule: {
    RecurrenceType: string;
    EveryNdays: number;
    EveryWeekday: boolean;
  };
  WeeklySchedule: {
    RecurrenceWeeks: number;
    RecurrenceDays: string[];
  };
  MonthlySchedule: {
    RecurrenceType: string;
    DayRecurrence: {
      DayInterval: number;
      MonthInterval: number;
    };
    CustomRecurrence: {
      WeekOfMonth: string;
      DayOfWeek: string;
      MonthInterval: number;
    };
  };
  YearlySchedule: {
    YearInterval: number;
    RecurrenceType: string;
    MonthRecurrence: {
      MonthOfYear: string;
      DayOfMonth: number;
    };
    CustomRecurrence: {
      WeekOfMonth: string;
      DayOfWeek: string;
      MonthOfYear: string;
    };
  };
  Enabled: boolean;
  ReportParameter: [
    {
      Name: string;
      Values: string[];
    },
  ];
}

interface checkExistingData {
  ItemName: string;
  CategoryName?: string;
  ItemType: string;
}
