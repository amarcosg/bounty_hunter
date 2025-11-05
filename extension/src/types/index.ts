export type Priority = 'low' | 'medium' | 'high' | 'critical';

export type BountyStatus =
  | 'available'
  | 'assigned'
  | 'reviewing'
  | 'completed'
  | 'rejected'
  | 'paused'
  | 'abandoned';

export interface User {
  id: string;
  name: string;
  gitlabUsername: string;
  avatar?: string;
  email?: string;
}

export interface Attachment {
  id: string;
  filename: string;
  url: string;
  type: 'image' | 'video' | 'other';
  size: number;
  thumbnailUrl?: string;
}

export interface Bounty {
  id: string;
  title: string;
  description: string;
  howToReproduce?: string;
  priority: Priority;
  status: BountyStatus;
  tags: string[];
  attachments: Attachment[];
  createdBy: User;
  assignedTo?: User;
  createdAt: Date;
  updatedAt: Date;
  estimatedTime?: number; // in minutes
  actualTime?: number; // in minutes
  gitlabIssueUrl?: string;
  gitlabIssueId?: number;
}

export interface Solution {
  id: string;
  bountyId: string;
  hunterId: string;
  explanation: string;
  mergeRequestUrl?: string;
  attachments: Attachment[];
  submittedAt: Date;
  testedAndWorking: boolean;
}

export interface Review {
  id: string;
  bountyId: string;
  solutionId: string;
  reviewerId: string;
  status: 'approved' | 'needs_adjustments' | 'rejected';
  feedback?: string;
  reviewedAt: Date;
}

export interface Notification {
  id: string;
  type:
    | 'new_bounty'
    | 'bounty_taken'
    | 'solution_submitted'
    | 'solution_reviewed'
    | 'bounty_abandoned'
    | 'question_asked'
    | 'question_answered';
  title: string;
  message: string;
  bountyId?: string;
  read: boolean;
  createdAt: Date;
  actionUrl?: string;
}

export interface Settings {
  profile: {
    name: string;
    gitlabUsername: string;
    avatar?: string;
  };
  notifications: {
    newBounties: boolean;
    bountyTaken: boolean;
    solutionSubmitted: boolean;
    feedbackReceived: boolean;
    soundEnabled: boolean;
  };
  integrations: {
    gitlab: {
      token?: string;
      connected: boolean;
    };
  };
  preferences: {
    interestedTags: string[];
    onlyNotifyMatchingTags: boolean;
  };
}

export interface CreateBountyForm {
  title: string;
  description: string;
  howToReproduce?: string;
  attachments: File[];
  tags: string[];
  priority: Priority;
}

export interface ImportGitLabForm {
  issueUrl: string;
  importTitle: boolean;
  importDescription: boolean;
  importLabels: boolean;
  keepOriginalLink: boolean;
}

export interface TakeBountyForm {
  estimatedTime: number;
  note?: string;
}

export interface SubmitSolutionForm {
  explanation: string;
  mergeRequestUrl?: string;
  attachments: File[];
  testedAndWorking: boolean;
}

export interface ReviewSolutionForm {
  status: 'approved' | 'needs_adjustments' | 'rejected';
  feedback?: string;
}
