import React from 'react'
import { Alert } from '../../../../components/ui/Alert'
import { FadeIn } from '../../../../components/ui/FadeIn'
import { useConsentForm } from '../hooks/useConsentForm'
import { remainingLabel } from '../model/consentContent'
import type { ConsentSet } from '../model/types'
import { ConsentAbout } from './ConsentAbout'
import { ConsentChecklist } from './ConsentChecklist'
import { ConsentLayout } from './ConsentLayout'
import { NotificationPreferences } from './NotificationPreferences'

interface ConsentFormProps {
  set: ConsentSet
  notice: string | null
  onOutdated: () => void
}

/** The consent step once the wording has loaded from the server. */
export function ConsentForm({ set, notice, onOutdated }: ConsentFormProps) {
  const form = useConsentForm(set, onOutdated)
  const remaining = form.requiredTotal - form.requiredDone

  return (
    <ConsentLayout
      returning={set.accepted.length > 0}
      progress={form.requiredTotal ? (form.requiredDone / form.requiredTotal) * 0.9 : 0}
      footerNote={remainingLabel(remaining)}
      ready={form.ready}
      canContinue={form.ready}
      submitting={form.submitting}
      onContinue={form.submit}
    >
      {notice && <Alert>{notice}</Alert>}

      <FadeIn delay={100}>
        <ConsentChecklist
          consents={set.consents}
          accepted={form.accepted}
          onToggle={form.toggle}
          requiredDone={form.requiredDone}
          requiredTotal={form.requiredTotal}
        />
      </FadeIn>

      <FadeIn delay={200}>
        <NotificationPreferences value={form.preferences} onChange={form.setPreference} />
      </FadeIn>

      {form.error && <Alert tone="error">{form.error}</Alert>}

      <FadeIn delay={280}>
        <ConsentAbout version={set.version} effectiveAt={set.effectiveAt} />
      </FadeIn>
    </ConsentLayout>
  )
}
