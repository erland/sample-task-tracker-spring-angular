export type HealthResponse = {
  status: string;
  application: string;
  timestamp: string;
};

export type IdNamePair = {
  id: number;
  name: string;
};

export type TeamResponse = {
  id: number;
  version: number;
  name: string;
  code: string;
  description: string | null;
  type: string;
  userCount: number;
  projectCount: number;
};

export type TeamRequest = {
  name: string;
  code: string;
  description: string | null;
  type: string;
};

export type UserProfileDto = {
  jobTitle: string | null;
  location: string | null;
  phoneNumber: string | null;
  bio: string | null;
  avatarReference: string | null;
};

export type UserResponse = {
  id: number;
  version: number;
  username: string;
  email: string;
  displayName: string;
  status: string;
  team: IdNamePair;
  profile: UserProfileDto;
  memberProjects: IdNamePair[];
  assignedTaskCount: number;
};

export type UserRequest = {
  username: string;
  email: string;
  displayName: string;
  status: string;
  teamId: number;
  profile: UserProfileDto;
};

export type ProjectDetailsDto = {
  businessGoal: string;
  budgetCode: string;
  riskClassification: string;
  targetDate?: string | null;
  notes: string | null;
};

export type ProjectRequest = {
  projectKey: string;
  name: string;
  summary: string | null;
  status: string;
  teamId: number;
  memberIds: number[];
  details: {
    businessGoal: string;
    budgetCode: string;
    riskClassification: string;
    targetDate?: string | null;
    notes: string | null;
  };
};

export type TaskSummaryDto = {
  id: number;
  title: string;
  status: string;
  priority: string;
  assignee: IdNamePair | null;
};

export type ProjectResponse = {
  id: number;
  version: number;
  projectKey: string;
  name: string;
  summary: string | null;
  status: string;
  team: IdNamePair;
  details: ProjectDetailsDto;
  members: IdNamePair[];
  tasks: TaskSummaryDto[];
};

export type TaskResponse = {
  id: number;
  version: number;
  title: string;
  description: string | null;
  priority: string;
  status: string;
  dueDate: string | null;
  effortEstimateHours: number | null;
  project: IdNamePair;
  assignee: IdNamePair | null;
};

export type TaskRequest = {
  title: string;
  description: string | null;
  priority: string;
  status: string;
  dueDate: string | null;
  effortEstimateHours: number | null;
  projectId: number;
  assigneeId: number | null;
};

export type LabelResponse = {
  id: number;
  version: number;
  name: string;
  colorReference: string | null;
  taskCount: number;
};

export type LabelRequest = {
  name: string;
  colorReference: string | null;
};

export type CommentResponse = {
  id: number;
  version: number;
  content: string;
  createdAt: string;
  author: IdNamePair;
};

export type CommentRequest = {
  content: string;
  authorId: number;
};

export type AttachmentResponse = {
  id: number;
  version: number;
  fileName: string;
  mediaType: string;
  storageReference: string;
  uploadedAt: string;
  uploadedBy: IdNamePair;
};

export type AttachmentRequest = {
  fileName: string;
  mediaType: string;
  storageReference: string;
  uploadedById: number;
};

export type TaskDependencyResponse = {
  id: number;
  version: number;
  predecessorTask: IdNamePair;
  successorTask: IdNamePair;
  createdAt: string;
};

export type TaskDependencyRequest = {
  predecessorTaskId: number;
};
