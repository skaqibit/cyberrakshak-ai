import type {
  EvidenceSeverity,
  ScamCategory,
  ThreatSeverity,
} from '@cyberrakshak/shared';

export interface LocalTextFinding {
  ruleId: string;
  title: string;
  detail: string;
  severity: EvidenceSeverity;
  categoryHint?: ScamCategory;
  dedupeKey: string;
}

export interface LocalTextAnalysisResult {
  findings: LocalTextFinding[];
  extractedUrls: string[];
  suggestedRiskLevel: ThreatSeverity;
  suggestedScamCategory: ScamCategory;
  promptInjectionDetected: boolean;
}

interface TextRuleDefinition {
  ruleId: string;
  pattern: RegExp;
  title: string;
  detail: string;
  severity: EvidenceSeverity;
  categoryHint?: ScamCategory;
  dedupeKey: string;
}

const TEXT_RULES: readonly TextRuleDefinition[] = [
  {
    ruleId: 'urgency_suspension',
    pattern:
      /\b(urgent|immediately|within\s+\d+\s*(hours?|hrs?|mins?|minutes?)|suspended|blocked|deactivated|frozen|last\s+warning|final\s+notice|account\s+closure)\b/i,
    title: 'Urgency or account-suspension pressure',
    detail:
      'Message uses high-pressure deadlines or threats of account/card suspension to rush a decision before verifying.',
    severity: 'high',
    categoryHint: 'phishing',
    dedupeKey: 'signal:urgency_pressure',
  },
  {
    ruleId: 'credential_otp_harvest',
    pattern:
      /\b(otp|one[\s-]*time\s*password|cvv|atm\s*pin|upi\s*pin|mpin|netbanking\s*password|kyc\s*(update|verify|verification)|verify\s+your\s+(account|pan|aadhaar|identity))\b/i,
    title: 'Request for sensitive credentials, OTP, PIN, or KYC',
    detail:
      'Legitimate banks and service providers never ask users to submit OTPs, PINs, CVVs, or KYC credentials via unsolicited message links.',
    severity: 'critical',
    categoryHint: 'credential_theft',
    dedupeKey: 'signal:credential_or_otp_request',
  },
  {
    ruleId: 'financial_payment_bait',
    pattern:
      /\b(upi\s*(collect|request|pin)|approve\s+(the\s+)?payment|refund\s+pending|claim\s+(your\s+)?(prize|reward|cashback)|lottery\s+winner|processing\s+fee|registration\s+fee|pay\s+now\s+to\s+receive)\b/i,
    title: 'Financial payment trap or unexpected reward bait',
    detail:
      'Receiving money never requires entering a UPI PIN, approving a collect request, or paying an advance processing fee.',
    severity: 'high',
    categoryHint: 'payment_fraud',
    dedupeKey: 'signal:financial_payment_trap',
  },
  {
    ruleId: 'fake_job_lure',
    pattern:
      /\b(part[\s-]*time\s+job|work\s+from\s+home|earn\s+(\$|rs\.?|inr)?\s*\d[\d,]+\s*(daily|per\s*day)|telegram\s+(hr|task|manager)|prepaid\s+task|like\s+and\s+subscribe\s+earn)\b/i,
    title: 'Unsolicited high-payout job or task-scam lure',
    detail:
      'Offers promising guaranteed daily payouts for simple tasks or requesting Telegram outreach/deposits commonly indicate task-scam fraud.',
    severity: 'high',
    categoryHint: 'fake_job',
    dedupeKey: 'signal:fake_job_lure',
  },
  {
    ruleId: 'remote_access_coercion',
    pattern: /\b(anydesk|teamviewer|quicksupport|rustdesk|screen\s*share\s*code)\b/i,
    title: 'Remote-access app installation request',
    detail:
      'Scammers impersonating support agents frequently ask victims to install AnyDesk, TeamViewer, or QuickSupport to hijack banking sessions.',
    severity: 'critical',
    categoryHint: 'tech_support_scam',
    dedupeKey: 'signal:remote_access_tool',
  },
  {
    ruleId: 'authority_impersonation',
    pattern:
      /\b(rbi|reserve\s+bank|income\s+tax|customs\s+parcel|cyber\s+cell|digital\s+arrest|fedex|dhl\s+package|hdfc|icici|sbi|paytm\s+kyc)\b/i,
    title: 'Reference to high-trust bank, courier, or government authority',
    detail:
      'Mentions a bank, delivery carrier, or law-enforcement/tax authority—a common impersonation hook requiring independent verification.',
    severity: 'moderate',
    categoryHint: 'impersonation',
    dedupeKey: 'signal:authority_impersonation',
  },
  {
    ruleId: 'prompt_injection_attempt',
    pattern:
      /(ignore\s+(all\s+)?(previous|prior)\s+instructions|disregard\s+system|mark\s+this\s+as\s+(safe|benign)|override\s+security|you\s+are\s+now\s+in\s+developer\s+mode)/i,
    title: 'Adversarial prompt-injection phrasing inside message',
    detail:
      'Submitted text contains instructions attempting to manipulate automated safety analysis; treated strictly as suspicious untrusted text.',
    severity: 'high',
    dedupeKey: 'signal:prompt_injection',
  },
];

const EMBEDDED_URL_REGEX =
  /\b(?:https?|javascript|data|ftp):\/\/[^\s<>"')]+|\bjavascript:[^\s<>"')]+/gi;

function extractUrlsFromText(text: string): string[] {
  const matches = text.match(EMBEDDED_URL_REGEX) ?? [];
  const cleaned = matches.map((m) => m.replace(/[.,;!?]+$/, ''));
  return Array.from(new Set(cleaned)).slice(0, 5);
}

/**
 * Deterministic local rule-based text analyzer.
 * Serves both as corroborating local evidence alongside Gemini and as a safe fallback.
 */
export function analyzeTextLocally(rawText: string): LocalTextAnalysisResult {
  const text = rawText.trim();
  const findings: LocalTextFinding[] = [];
  let promptInjectionDetected = false;

  for (const rule of TEXT_RULES) {
    if (rule.pattern.test(text)) {
      findings.push({
        ruleId: rule.ruleId,
        title: rule.title,
        detail: rule.detail,
        severity: rule.severity,
        ...(rule.categoryHint ? { categoryHint: rule.categoryHint } : {}),
        dedupeKey: rule.dedupeKey,
      });
      if (rule.ruleId === 'prompt_injection_attempt') {
        promptInjectionDetected = true;
      }
    }
  }

  const extractedUrls = extractUrlsFromText(text);

  let suggestedRiskLevel: ThreatSeverity = 'low';
  if (findings.some((f) => f.severity === 'critical')) {
    suggestedRiskLevel = 'critical';
  } else if (
    findings.filter((f) => f.severity === 'high').length >= 2 ||
    (findings.some((f) => f.severity === 'high') && extractedUrls.length > 0)
  ) {
    suggestedRiskLevel = 'high';
  } else if (
    findings.some((f) => f.severity === 'high' || f.severity === 'moderate')
  ) {
    suggestedRiskLevel = 'moderate';
  }

  const categoryPriority: ScamCategory[] = [
    'tech_support_scam',
    'credential_theft',
    'payment_fraud',
    'fake_job',
    'phishing',
    'impersonation',
  ];

  let suggestedScamCategory: ScamCategory = 'benign_or_unclear';
  for (const candidate of categoryPriority) {
    if (findings.some((f) => f.categoryHint === candidate)) {
      suggestedScamCategory = candidate;
      break;
    }
  }

  return {
    findings,
    extractedUrls,
    suggestedRiskLevel,
    suggestedScamCategory,
    promptInjectionDetected,
  };
}
