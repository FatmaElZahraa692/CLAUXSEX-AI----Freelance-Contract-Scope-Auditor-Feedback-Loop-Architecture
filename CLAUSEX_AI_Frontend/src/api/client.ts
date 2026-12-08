import type {
  AgentEvent,
  AnalysisResponse,
  AnalysisSummary,
  ApprovalRequest,
  ApprovalResponse,
  HealthResponse,
  ReferenceDocument,
  ReferenceUploadResponse,
} from '../types/clausex';

const ALLOWED_EXTENSIONS = ['.pdf', '.docx', '.txt', '.md'];
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

export class ApiError extends Error {
  status: number;
  detail: string;

  constructor(status: number, detail: string) {
    super(detail);
    this.name = 'ApiError';
    this.status = status;
    this.detail = detail;
  }
}

export function getApiBaseUrl(): string {
  const configured = import.meta.env.VITE_API_BASE_URL as string | undefined;
  if (configured && configured.trim()) {
    return configured.trim().replace(/\/+$/, '');
  }
  return '';
}

export function validateUploadFile(file: File): string | null {
  const dotIdx = file.name.lastIndexOf('.');
  const ext = dotIdx >= 0 ? file.name.slice(dotIdx).toLowerCase() : '';
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return `Unsupported file type '${ext || 'unknown'}'. Allowed: PDF, DOCX, TXT, MD.`;
  }
  if (file.size === 0) {
    return 'Selected file is empty.';
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return 'File exceeds the 10 MB upload limit.';
  }
  return null;
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const data = (await res.json()) as { detail?: string };
      if (data?.detail) {
        detail = data.detail;
      }
    } catch {
      // Fall back to status message when body is non-JSON.
    }
    throw new ApiError(res.status, detail);
  }
  return (await res.json()) as T;
}

function buildUrl(path: string): string {
  const base = getApiBaseUrl();
  return `${base}${path}`;
}

export const clausexApi = {
  async checkHealth(): Promise<HealthResponse> {
    const res = await fetch(buildUrl('/health'));
    return handleResponse<HealthResponse>(res);
  },

  async listReferences(): Promise<ReferenceDocument[]> {
    const res = await fetch(buildUrl('/api/v1/documents/references'));
    return handleResponse<ReferenceDocument[]>(res);
  },

  async uploadReference(file: File): Promise<ReferenceUploadResponse> {
    const validationError = validateUploadFile(file);
    if (validationError) {
      throw new ApiError(400, validationError);
    }
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(buildUrl('/api/v1/documents/references'), {
      method: 'POST',
      body: formData,
    });
    return handleResponse<ReferenceUploadResponse>(res);
  },

  async deleteReference(documentId: string): Promise<{ deleted: boolean; document_id: string }> {
    const res = await fetch(buildUrl(`/api/v1/documents/references/${encodeURIComponent(documentId)}`), {
      method: 'DELETE',
    });
    return handleResponse<{ deleted: boolean; document_id: string }>(res);
  },

  async analyzeContract(
    file: File,
    options?: { additionalHours?: number; additionalAmount?: number }
  ): Promise<AnalysisResponse> {
    const validationError = validateUploadFile(file);
    if (validationError) {
      throw new ApiError(400, validationError);
    }
    const params = new URLSearchParams();
    if (options?.additionalHours && options.additionalHours > 0) {
      params.set('additional_hours', String(options.additionalHours));
    }
    if (options?.additionalAmount && options.additionalAmount > 0) {
      params.set('additional_amount', String(options.additionalAmount));
    }
    const query = params.toString();
    const path = `/api/v1/analyses${query ? `?${query}` : ''}`;

    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch(buildUrl(path), {
      method: 'POST',
      body: formData,
    });
    return handleResponse<AnalysisResponse>(res);
  },

  async listAnalyses(): Promise<AnalysisSummary[]> {
    const res = await fetch(buildUrl('/api/v1/analyses'));
    return handleResponse<AnalysisSummary[]>(res);
  },

  async getAnalysis(analysisId: string): Promise<AnalysisResponse> {
    const res = await fetch(buildUrl(`/api/v1/analyses/${encodeURIComponent(analysisId)}`));
    return handleResponse<AnalysisResponse>(res);
  },

  async getAnalysisEvents(analysisId: string): Promise<AgentEvent[]> {
    const res = await fetch(buildUrl(`/api/v1/analyses/${encodeURIComponent(analysisId)}/events`));
    return handleResponse<AgentEvent[]>(res);
  },

  async submitApproval(analysisId: string, payload: ApprovalRequest): Promise<ApprovalResponse> {
    const res = await fetch(buildUrl(`/api/v1/analyses/${encodeURIComponent(analysisId)}/approval`), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return handleResponse<ApprovalResponse>(res);
  },
};
