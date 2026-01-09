type ProjectDTOs = {
  attachment: string[];
  notes: string;
  cost_estimated: number;
  criticality: string;
  description: string;
  validFrom: number;
  status: string;
  category?: string;
  cost_actual: number;
  validTo: number;
  title: string;
  location: string;
};
type createProject = {
  projectDTO: ProjectDTOs;
};

// Define a type for your hierarchical location data
interface Location {
  id: number;
  locationName: string;
  children?: Location[];
}

// Define the shape of your form values
interface FormValues {
  title: string;
  description: string;
  validTo: string;
  validFrom: string;
  notes: string;
  criticality: string;
  status: string;
  category: string;
  projectTrackerStakeHolders: { userId: string }[];
  cost_actual: string | number;
  cost_estimated: string | number;
  projectTrackerMileStones: {
    milestoneDescription: string;
    start_date: string;
    end_date: string;
    priority: string;
    status: string;
    budget: string;
    dateTime: number;
    duration: number;
    plannedEffort: number;
    spentEffort: number;
  }[];
  location: { id: number; locationName: string } | null;
}
