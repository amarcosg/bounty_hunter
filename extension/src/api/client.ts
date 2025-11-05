import axios from 'axios';
import type {
  Bounty,
  CreateBountyForm,
  Solution,
  Review,
  TakeBountyForm,
  SubmitSolutionForm,
  ReviewSolutionForm,
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Bounty endpoints
export const bountyApi = {
  getAll: async (): Promise<Bounty[]> => {
    const response = await api.get<Bounty[]>('/bounties');
    return response.data;
  },

  getById: async (id: string): Promise<Bounty> => {
    const response = await api.get<Bounty>(`/bounties/${id}`);
    return response.data;
  },

  create: async (data: CreateBountyForm): Promise<Bounty> => {
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('description', data.description);
    if (data.howToReproduce) {
      formData.append('howToReproduce', data.howToReproduce);
    }
    formData.append('priority', data.priority);
    formData.append('tags', JSON.stringify(data.tags));

    data.attachments.forEach((file) => {
      formData.append('attachments', file);
    });

    const response = await api.post<Bounty>('/bounties', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  update: async (id: string, updates: Partial<Bounty>): Promise<Bounty> => {
    const response = await api.patch<Bounty>(`/bounties/${id}`, updates);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/bounties/${id}`);
  },

  take: async (id: string, data: TakeBountyForm): Promise<Bounty> => {
    const response = await api.post<Bounty>(`/bounties/${id}/take`, data);
    return response.data;
  },

  abandon: async (id: string): Promise<Bounty> => {
    const response = await api.post<Bounty>(`/bounties/${id}/abandon`);
    return response.data;
  },

  pause: async (id: string): Promise<Bounty> => {
    const response = await api.post<Bounty>(`/bounties/${id}/pause`);
    return response.data;
  },

  resume: async (id: string): Promise<Bounty> => {
    const response = await api.post<Bounty>(`/bounties/${id}/resume`);
    return response.data;
  },
};

// Solution endpoints
export const solutionApi = {
  submit: async (bountyId: string, data: SubmitSolutionForm): Promise<Solution> => {
    const formData = new FormData();
    formData.append('explanation', data.explanation);
    if (data.mergeRequestUrl) {
      formData.append('mergeRequestUrl', data.mergeRequestUrl);
    }
    formData.append('testedAndWorking', String(data.testedAndWorking));

    data.attachments.forEach((file) => {
      formData.append('attachments', file);
    });

    const response = await api.post<Solution>(
      `/bounties/${bountyId}/solutions`,
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
      }
    );
    return response.data;
  },

  get: async (bountyId: string): Promise<Solution[]> => {
    const response = await api.get<Solution[]>(`/bounties/${bountyId}/solutions`);
    return response.data;
  },
};

// Review endpoints
export const reviewApi = {
  submit: async (
    bountyId: string,
    solutionId: string,
    data: ReviewSolutionForm
  ): Promise<Review> => {
    const response = await api.post<Review>(
      `/bounties/${bountyId}/solutions/${solutionId}/review`,
      data
    );
    return response.data;
  },
};

// GitLab integration
export const gitlabApi = {
  importIssue: async (issueUrl: string): Promise<Partial<CreateBountyForm>> => {
    const response = await api.post<Partial<CreateBountyForm>>(
      '/gitlab/import-issue',
      { issueUrl }
    );
    return response.data;
  },

  validateToken: async (token: string): Promise<boolean> => {
    try {
      const response = await api.post<{ valid: boolean }>(
        '/gitlab/validate-token',
        { token }
      );
      return response.data.valid;
    } catch {
      return false;
    }
  },
};

export default api;
