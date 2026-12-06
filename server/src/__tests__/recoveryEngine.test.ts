import { describe, expect, it } from 'vitest';
import { buildContextAwareRecoveryGuidance } from '../services/recoveryEngine.js';

describe('recoveryEngine (deterministic context-aware recovery for all 4 situations)', () => {
  it('handles received_only with containment, independent verification, and Indian/international reporting portals', () => {
    const guidance = buildContextAwareRecoveryGuidance({
      situation: 'received_only',
      riskLevel: 'moderate',
      hasUrl: true,
    });

    expect(guidance.urgency).toBe('moderate');
    expect(guidance.recommendedActions.length).toBeGreaterThanOrEqual(3);
    expect(
      guidance.recommendedActions.every(
        (a) => a.source === 'deterministic_recovery_engine'
      )
    ).toBe(true);

    const allResources = guidance.recommendedActions.flatMap(
      (a) => a.officialResources ?? []
    );
    expect(
      allResources.some((r) => r.url === 'https://www.sancharsaathi.gov.in/')
    ).toBe(true);
    expect(
      allResources.some((r) => r.url === 'https://cybercrime.gov.in/')
    ).toBe(true);
    expect(
      allResources.some((r) => r.url === 'https://sachet.rbi.org.in/')
    ).toBe(true);
  });

  it('handles clicked_link with urgent device/tab/download checks regardless of low AI risk', () => {
    const guidance = buildContextAwareRecoveryGuidance({
      situation: 'clicked_link',
      riskLevel: 'low',
      hasUrl: true,
    });

    expect(guidance.urgency).toBe('high');
    expect(
      guidance.recommendedActions.some((a) =>
        a.action.toLowerCase().includes('downloads folder')
      )
    ).toBe(true);
    expect(
      guidance.recommendedActions.some((a) =>
        a.action.toLowerCase().includes('close the opened browser tab')
      )
    ).toBe(true);
    const allResources = guidance.recommendedActions.flatMap(
      (a) => a.officialResources ?? []
    );
    expect(
      allResources.some((r) => r.url === 'https://www.sancharsaathi.gov.in/')
    ).toBe(true);
  });

  it('handles shared_credentials with immediate password/session/MFA containment and banking/helpline guidance', () => {
    const guidance = buildContextAwareRecoveryGuidance({
      situation: 'shared_credentials',
      riskLevel: 'low',
    });

    expect(guidance.urgency).toBe('immediate');
    expect(guidance.recommendedActions[0]?.priority).toBe('immediate');
    expect(
      guidance.recommendedActions.some((a) =>
        a.action.toLowerCase().includes('change compromised passwords')
      )
    ).toBe(true);
    expect(
      guidance.recommendedActions.some((a) =>
        a.action.toLowerCase().includes('sign out of all active device sessions')
      )
    ).toBe(true);
    expect(
      guidance.recommendedActions.some((a) =>
        a.action.toLowerCase().includes('anydesk')
      )
    ).toBe(true);
    const allResources = guidance.recommendedActions.flatMap(
      (a) => a.officialResources ?? []
    );
    expect(
      allResources.some((r) => r.helpline === '1930')
    ).toBe(true);
  });

  it('handles transferred_money with immediate Golden Hour 1930 helpline, cybercrime.gov.in, and RBI Sachet resources', () => {
    const guidance = buildContextAwareRecoveryGuidance({
      situation: 'transferred_money',
      riskLevel: 'low',
    });

    expect(guidance.urgency).toBe('immediate');
    expect(guidance.recommendedActions[0]?.category).toBe('financial_recovery');
    expect(guidance.recommendedActions[0]?.action).toContain('1930');
    expect(
      guidance.recommendedActions.some((a) =>
        a.action.toLowerCase().includes('utr')
      )
    ).toBe(true);
    const allResources = guidance.recommendedActions.flatMap(
      (a) => a.officialResources ?? []
    );
    expect(
      allResources.some(
        (r) => r.url === 'https://cybercrime.gov.in/' && r.helpline === '1930'
      )
    ).toBe(true);
    expect(
      allResources.some((r) => r.url === 'https://sachet.rbi.org.in/')
    ).toBe(true);
  });
});
