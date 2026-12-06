import type {
  OfficialReportingResource,
  RecommendedAction,
  ThreatSeverity,
  UrgencyLevel,
  UserExposureSituation,
} from '@cyberrakshak/shared';

const INDIAN_FINANCIAL_RESOURCES: readonly OfficialReportingResource[] = [
  {
    label: 'National Cyber Crime Reporting Portal (India)',
    url: 'https://cybercrime.gov.in/',
    region: 'India (MHA / I4C)',
    helpline: '1930',
    note: 'Call 1930 immediately during the Golden Hour for financial cyber fraud and file a complaint online with transaction/UTR references.',
  },
  {
    label: 'RBI Sachet Portal (India)',
    url: 'https://sachet.rbi.org.in/',
    region: 'India (Reserve Bank of India)',
    note: 'Verify registered financial entities and report unauthorized deposit schemes or fraudulent lending apps.',
  },
];

const INDIAN_COMMUNICATION_RESOURCES: readonly OfficialReportingResource[] = [
  {
    label: 'Sanchar Saathi — Chakshu Fraud Reporting (India)',
    url: 'https://www.sancharsaathi.gov.in/',
    region: 'India (DoT)',
    note: 'Report suspected fraud calls, SMS, and WhatsApp communications before financial loss via the Chakshu facility.',
  },
  {
    label: 'National Cyber Crime Reporting Portal (India)',
    url: 'https://cybercrime.gov.in/',
    region: 'India (MHA / I4C)',
    helpline: '1930',
    note: 'Official Government of India portal for reporting cybercrime, phishing, identity theft, and online fraud.',
  },
];

const INTERNATIONAL_REPORTING_PORTALS: readonly OfficialReportingResource[] = [
  {
    label: 'FTC ReportFraud (United States)',
    url: 'https://reportfraud.ftc.gov/',
    region: 'United States',
    note: 'Official U.S. Federal Trade Commission scam and fraud reporting portal.',
  },
  {
    label: 'CISA Cybersecurity Incident Reporting',
    url: 'https://www.cisa.gov/report',
    region: 'United States',
    note: 'Official CISA guidance and reporting options for phishing and cyber incidents.',
  },
  {
    label: 'UK NCSC — Report Phishing & Scams',
    url: 'https://www.ncsc.gov.uk/collection/phishing-scams',
    region: 'United Kingdom',
    note: 'Official UK National Cyber Security Centre phishing reporting guidance.',
  },
];

export interface RecoveryGuidanceOutput {
  urgency: UrgencyLevel;
  recommendedActions: RecommendedAction[];
}

function mapRiskToDefaultUrgency(riskLevel: ThreatSeverity): UrgencyLevel {
  switch (riskLevel) {
    case 'critical':
      return 'immediate';
    case 'high':
      return 'high';
    case 'moderate':
      return 'moderate';
    case 'low':
      return 'low';
  }
}

/**
 * Deterministic context-aware recovery engine prioritizing the user's actual exposure
 * rather than relying solely on Gemini classification.
 * Includes verified Government of India reporting portals (1930, cybercrime.gov.in,
 * Sanchar Saathi Chakshu, RBI Sachet) and international resources without fabricating contacts.
 */
export function buildContextAwareRecoveryGuidance(options: {
  situation: UserExposureSituation;
  riskLevel: ThreatSeverity;
  hasUrl?: boolean;
  aiSuggestedActions?: readonly {
    action: string;
    rationale: string;
  }[];
}): RecoveryGuidanceOutput {
  const { situation, riskLevel, hasUrl = false, aiSuggestedActions = [] } = options;
  const actions: RecommendedAction[] = [];

  if (situation === 'transferred_money') {
    actions.push(
      {
        priority: 'immediate',
        category: 'financial_recovery',
        source: 'deterministic_recovery_engine',
        action:
          'Call India National Cyber Crime Helpline 1930 immediately (or your local national fraud helpline) and alert your bank or payment app via its official app or the helpline printed on the back of your card.',
        rationale:
          'Reporting within the Golden Hour enables banks and I4C authorities to place holds on destination accounts before funds are moved further.',
        officialResources: [
          ...INDIAN_FINANCIAL_RESOURCES,
          ...INTERNATIONAL_REPORTING_PORTALS,
        ],
      },
      {
        priority: 'immediate',
        category: 'containment',
        source: 'deterministic_recovery_engine',
        action:
          'Do not send any additional "verification", "tax", "processing", or "refund release" payments, and cease all communication with the sender.',
        rationale:
          'Fraudsters routinely follow up with secondary advance-fee recovery scams targeting people who already transferred funds.',
      },
      {
        priority: 'urgent',
        category: 'reporting',
        source: 'deterministic_recovery_engine',
        action:
          'Preserve transaction IDs/UTR references, timestamps, bank statements, chat screenshots, and sender details, then file a formal complaint on cybercrime.gov.in.',
        rationale:
          'Law enforcement and bank fraud teams require exact UTR/transaction references and unedited screenshots to trace transfers.',
      },
      {
        priority: 'recommended',
        category: 'hardening',
        source: 'deterministic_recovery_engine',
        action:
          'Change your banking/UPI/wallet PINs and passwords from an official app, disable unknown autopay mandates, and monitor statements closely.',
        rationale:
          'Prevents secondary unauthorized debits if approval credentials were also captured.',
      }
    );

    return {
      urgency: 'immediate',
      recommendedActions: actions,
    };
  }

  if (situation === 'shared_credentials') {
    actions.push(
      {
        priority: 'immediate',
        category: 'containment',
        source: 'deterministic_recovery_engine',
        action:
          'Change compromised passwords and banking/UPI PINs immediately through the official app or manually typed official website (never through the suspicious link), and update any accounts reusing that password.',
        rationale:
          'Attackers exploit stolen passwords, PINs, and OTPs within minutes to hijack accounts or initiate transfers.',
      },
      {
        priority: 'immediate',
        category: 'hardening',
        source: 'deterministic_recovery_engine',
        action:
          'Sign out of all active device sessions, inspect account recovery emails/phones and email forwarding rules for tampering, and enable app-based or hardware MFA.',
        rationale:
          'Revokes unauthorized sessions and closes persistence backdoors left by attackers.',
      },
      {
        priority: 'urgent',
        category: 'financial_recovery',
        source: 'deterministic_recovery_engine',
        action:
          'If banking details, card numbers, OTPs, or remote-access tools (such as AnyDesk or TeamViewer) were shared, uninstall remote tools immediately and alert your bank via its official app or card-back helpline (and dial 1930 if unauthorized debits appear).',
        rationale:
          'Allows proactive card/account locks and rapid fraud monitoring before unauthorized debits settle.',
        officialResources: [
          ...INDIAN_FINANCIAL_RESOURCES,
          ...INTERNATIONAL_REPORTING_PORTALS,
        ],
      },
      {
        priority: 'recommended',
        category: 'reporting',
        source: 'deterministic_recovery_engine',
        action:
          'Preserve screenshots of the phishing lure and report the incident through official cybercrime and Chakshu fraud-reporting portals.',
        rationale:
          'Creates an official record and helps block the fraudulent sender/telecom resource.',
        officialResources: [...INDIAN_COMMUNICATION_RESOURCES],
      }
    );

    return {
      urgency: 'immediate',
      recommendedActions: actions,
    };
  }

  if (situation === 'clicked_link') {
    actions.push(
      {
        priority: 'urgent',
        category: 'containment',
        source: 'deterministic_recovery_engine',
        action:
          'Close the opened browser tab immediately without typing passwords, OTPs, or personal details, and deny any browser notification or permission prompts.',
        rationale:
          'Clicking a link alone rarely compromises accounts unless forms are submitted, prompts are approved, or downloaded payloads are executed.',
      },
      {
        priority: 'urgent',
        category: 'hardening',
        source: 'deterministic_recovery_engine',
        action:
          'Inspect your Downloads folder and installed browser extensions; delete any unexpected APK, EXE, DMG, or script files without opening them, and run an updated device security scan.',
        rationale:
          'Stops drive-by downloads or malicious extensions from running on your device.',
      },
      {
        priority: 'recommended',
        category: 'verification',
        source: 'deterministic_recovery_engine',
        action:
          'Verify any claimed alert separately by opening your official app or typing the organization’s known official domain directly.',
        rationale:
          'Confirms account status safely outside the suspicious link.',
      },
      {
        priority: 'preventive',
        category: 'reporting',
        source: 'deterministic_recovery_engine',
        action:
          'Block the sender and report suspicious scam calls, SMS, or WhatsApp messages on Sanchar Saathi (Chakshu) or cybercrime.gov.in.',
        rationale:
          'Helps telecom and cybercrime authorities disable scam numbers and links.',
        officialResources: [
          ...INDIAN_COMMUNICATION_RESOURCES,
          ...INTERNATIONAL_REPORTING_PORTALS,
        ],
      }
    );

    return {
      urgency: riskLevel === 'critical' ? 'immediate' : 'high',
      recommendedActions: actions,
    };
  }

  actions.push(
    {
      priority:
        riskLevel === 'critical' || riskLevel === 'high'
          ? 'urgent'
          : 'recommended',
      category: 'containment',
      source: 'deterministic_recovery_engine',
      action: hasUrl
        ? 'Do not click the link, reply to the sender, scan QR codes, or share any personal or financial details.'
        : 'Do not reply, call back numbers listed inside the message, or share OTPs, PINs, or personal details.',
      rationale:
        'Avoiding interaction keeps credentials, devices, and funds safe while verifying independently.',
    },
    {
      priority: 'recommended',
      category: 'verification',
      source: 'deterministic_recovery_engine',
      action:
        'If the message claims to come from a bank, courier, employer, or government agency, verify independently via their official website, app, or a trusted contact.',
      rationale:
        'Independent verification defeats sender-ID spoofing and impersonation.',
    }
  );

  for (const extra of aiSuggestedActions.slice(0, 2)) {
    const duplicate = actions.some(
      (existing) =>
        existing.action.toLowerCase().slice(0, 32) ===
        extra.action.toLowerCase().slice(0, 32)
    );
    if (!duplicate && extra.action.trim().length > 0) {
      actions.push({
        priority: 'recommended',
        category: 'verification',
        source: 'ai_supplement',
        action: extra.action.trim(),
        rationale: extra.rationale.trim() || 'Additional verification step.',
      });
    }
  }

  actions.push({
    priority: 'preventive',
    category: 'reporting',
    source: 'deterministic_recovery_engine',
    action:
      'Block the sender and report suspicious scam communications to Sanchar Saathi (Chakshu), cybercrime.gov.in, or RBI Sachet (for unauthorized financial/lending lures).',
    rationale:
      'Reporting unsolicited scam messages helps authorities block fraudulent numbers and protect other citizens.',
    officialResources: [
      ...INDIAN_COMMUNICATION_RESOURCES,
      ...INDIAN_FINANCIAL_RESOURCES.filter((r) =>
        r.url.includes('sachet.rbi.org.in')
      ),
      ...INTERNATIONAL_REPORTING_PORTALS,
    ],
  });

  return {
    urgency: mapRiskToDefaultUrgency(riskLevel),
    recommendedActions: actions,
  };
}
