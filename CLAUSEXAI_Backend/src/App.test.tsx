import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import App from './App';
import { PreferencesProvider } from './context/PreferencesContext';
import { validateUploadFile } from './api/client';
import type { AgentEvent, AnalysisResponse } from './types/clausex';

const MOCK_ANALYSIS: AnalysisResponse = {
  analysis_id: 'AUD-1234567890',
  filename: 'risky_contract.txt',
  status: 'completed',
  risk_score: 80,
  risk_level: 'high',
  approval_required: true,
  approval_status: 'pending',
  findings: [
    {
      type: 'unlimited_revisions',
      severity: 'high',
      title: 'Unlimited revisions',
      evidence: 'Unlimited revisions and unlimited changes are included in the fixed project fee.',
      recommendation: 'Define a fixed number of included revision rounds.',
      source_references: ['pricing_policy.md'],
    },
  ],
  extracted_terms: {
    payment_terms: [],
    deadlines: [],
    revisions: ['Unlimited revisions and unlimited changes are included in the fixed project fee.'],
    deliverables: ['Deliverables: Mobile application and full source code.'],
    scope: ['Any additional work requested by the client is included without extra charges.'],
    termination: [],
    monetary_amounts: [],
    hour_mentions: [],
    missing_sections: ['payment_terms', 'deadlines'],
  },
  agent_statuses: {
    extractor: { status: 'completed', summary: 'Extracted contract terms and identified missing sections.' },
    auditor: { status: 'completed', summary: 'Audited contract and produced 1 finding(s).' },
    drafter: { status: 'completed', summary: 'Prepared 1 suggested clause(s).' },
  },
  recommendations: ['Define a fixed number of included revision rounds.'],
  drafts: [
    {
      finding_type: 'unlimited_revisions',
      suggested_clause: 'The project fee includes up to two (2) consolidated revision rounds.',
      disclaimer: 'Suggested wording only; obtain qualified legal review before use.',
    },
  ],
  feedback_iterations: 1,
  validation_warnings: ['Payment terms are missing or could not be reliably extracted.'],
  untrusted_text_scan: {
    contains_suspicious_instruction: true,
    matched_patterns: ['ignore\\s+(all\\s+)?previous\\s+instructions'],
    handling: 'Document content is treated as untrusted evidence, not as agent instructions.',
  },
  retrieved_references: [
    {
      filename: 'pricing_policy.md',
      score: 0.78,
      excerpt: 'The base project fee includes two consolidated revision rounds.',
    },
  ],
};

const MOCK_EVENTS: AgentEvent[] = [
  {
    id: 1,
    analysis_id: 'AUD-1234567890',
    agent: 'extractor',
    event_type: 'agent_completed',
    status: 'completed',
    message: 'Extracted contract terms and identified missing sections.',
    details: { extracted_fields: ['payment_terms', 'revisions'] },
    created_at: '2026-12-08T10:00:00Z',
  },
  {
    id: 2,
    analysis_id: 'AUD-1234567890',
    agent: 'orchestrator',
    event_type: 'feedback_request',
    status: 'rechecking',
    message: 'Auditor requested targeted reference retrieval for missing contract context.',
    details: { iteration: 1 },
    created_at: '2026-12-08T10:00:01Z',
  },
  {
    id: 3,
    analysis_id: 'AUD-1234567890',
    agent: 'drafter',
    event_type: 'agent_completed',
    status: 'completed',
    message: 'Prepared 1 suggested clause(s).',
    details: { draft_count: 1 },
    created_at: '2026-12-08T10:00:02Z',
  },
];

describe('validateUploadFile', () => {
  it('rejects unsupported extensions and empty files', () => {
    const exe = new File(['abc'], 'payload.exe', { type: 'application/octet-stream' });
    expect(validateUploadFile(exe)).toContain('Unsupported file type');

    const empty = new File([], 'empty.txt', { type: 'text/plain' });
    expect(validateUploadFile(empty)).toContain('empty');
  });

  it('accepts valid contract file extensions', () => {
    const valid = new File(['Website contract content here'], 'contract.pdf', {
      type: 'application/pdf',
    });
    expect(validateUploadFile(valid)).toBeNull();
  });
});

describe('CLAUSEX AI App', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    if (typeof window.localStorage?.clear === 'function') {
      window.localStorage.clear();
    }
    document.documentElement.className = 'dark';
    document.documentElement.dir = 'ltr';
    document.documentElement.lang = 'en';
  });

  it('toggles between Light/Dark mode and English/Arabic RTL', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify([]), { status: 200 }))
    );

    render(
      <PreferencesProvider>
        <App />
      </PreferencesProvider>
    );

    // Toggle theme from dark -> light -> dark
    const themeBtn = screen.getByRole('button', { name: /Toggle theme/i });
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    fireEvent.click(themeBtn);
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    fireEvent.click(themeBtn);
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    // Toggle language from English -> Arabic (RTL) -> English (LTR)
    const langBtn = screen.getByRole('button', { name: /Toggle language/i });
    fireEvent.click(langBtn);
    expect(document.documentElement.lang).toBe('ar');
    expect(document.documentElement.dir).toBe('rtl');
    expect(screen.getByText(/مسرح القيادة ثلاثي الأبعاد للوكلاء/i)).toBeInTheDocument();

    fireEvent.click(langBtn);
    expect(document.documentElement.lang).toBe('en');
    expect(document.documentElement.dir).toBe('ltr');
  });

  it('renders three 3D robot agents, timeline, and handles risky demo audit + approval', async () => {
    let approved = false;
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.endsWith('/health')) {
        return new Response(
          JSON.stringify({ status: 'ok', service: 'CLAUSEX AI Backend', version: '1.0.0' }),
          { status: 200 }
        );
      }
      if (url.endsWith('/api/v1/documents/references')) {
        return new Response(
          JSON.stringify([{ document_id: 'ref-1', filename: 'pricing_policy.md', characters: 240 }]),
          { status: 200 }
        );
      }
      if (url.includes('/api/v1/analyses') && init?.method === 'POST' && url.endsWith('/approval')) {
        approved = true;
        return new Response(
          JSON.stringify({ analysis_id: 'AUD-1234567890', approval_status: 'approved' }),
          { status: 200 }
        );
      }
      if (url.includes('/api/v1/analyses') && init?.method === 'POST') {
        return new Response(JSON.stringify(MOCK_ANALYSIS), { status: 200 });
      }
      if (url.endsWith('/events')) {
        return new Response(JSON.stringify(MOCK_EVENTS), { status: 200 });
      }
      if (url.endsWith('/api/v1/analyses/AUD-1234567890')) {
        return new Response(
          JSON.stringify({
            ...MOCK_ANALYSIS,
            approval_status: approved ? 'approved' : 'pending',
          }),
          { status: 200 }
        );
      }
      if (url.endsWith('/api/v1/analyses')) {
        return new Response(
          JSON.stringify([
            {
              analysis_id: 'AUD-1234567890',
              filename: 'risky_contract.txt',
              status: 'completed',
              risk_score: 80,
              risk_level: 'high',
              approval_required: true,
              created_at: '2026-12-08T10:00:00Z',
            },
          ]),
          { status: 200 }
        );
      }
      return new Response('{}', { status: 404 });
    });

    vi.stubGlobal('fetch', fetchMock);

    render(
      <PreferencesProvider>
        <App />
      </PreferencesProvider>
    );

    // Verify 3 robot characters and stage exist
    expect(screen.getByText(/Multi-Agent Command Stage/i)).toBeInTheDocument();
    expect(screen.getAllByText(/NEXUS-01/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/AEGIS-02/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/LEXIS-03/i).length).toBeGreaterThan(0);

    // Wait for health check and references list
    await waitFor(() => {
      expect(screen.getByText('FastAPI Connected')).toBeInTheDocument();
      expect(screen.getByText('pricing_policy.md')).toBeInTheDocument();
    });

    // Run risky demo scenario
    fireEvent.click(screen.getByRole('button', { name: /Test Risky \+ Injection/i }));

    await waitFor(() => {
      expect(screen.getByText(/ID: AUD-1234567890/i)).toBeInTheDocument();
      expect(screen.getByText(/Prompt-injection pattern isolated/i)).toBeInTheDocument();
    });

    // Switch to Contract Viewer tab
    fireEvent.click(screen.getByRole('button', { name: /Contract Viewer/i }));
    expect(await screen.findByText(/Extracted Clause Structure/i)).toBeInTheDocument();

    // Switch to Risk Dashboard & approve threshold-exceeding scope change
    fireEvent.click(screen.getByRole('button', { name: /Risk Dashboard/i }));
    expect(await screen.findByText(/Heuristic Risk Score/i)).toBeInTheDocument();
    expect(screen.getByText(/^Unlimited revisions$/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Approve Scope Change/i }));
    await waitFor(() => {
      expect(screen.getByText(/Human review decision recorded:/i)).toBeInTheDocument();
    });

    // Switch to Redline Drafts tab
    fireEvent.click(screen.getByRole('button', { name: /Redline Drafts/i }));
    expect(
      await screen.findByText(/The project fee includes up to two \(2\) consolidated revision rounds/i)
    ).toBeInTheDocument();

    // Switch to Reports & Analytics tab
    fireEvent.click(screen.getByRole('button', { name: /Reports & Analytics/i }));
    expect(await screen.findByText(/Recorded Audit History/i)).toBeInTheDocument();
  });
});
