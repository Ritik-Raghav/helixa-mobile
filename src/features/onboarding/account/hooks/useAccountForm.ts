import { useCallback, useMemo, useState } from 'react'
import { EMPTY_ACCOUNT, validateAccount, type AccountErrors, type AccountField, type AccountForm } from '../model/accountForm'

/**
 * Form state with the website's "validate once touched" behaviour:
 * a field shows its error after it has been left once, or after the first submit.
 */
export function useAccountForm() {
  const [values, setValues] = useState<AccountForm>(EMPTY_ACCOUNT)
  const [touched, setTouched] = useState<Partial<Record<AccountField, boolean>>>({})
  const [submitted, setSubmitted] = useState(false)
  const [serverErrors, setServerErrors] = useState<AccountErrors>({})

  const allErrors = useMemo(() => validateAccount(values), [values])

  const errors = useMemo(() => {
    const visible: AccountErrors = {}
    for (const field of Object.keys(allErrors) as AccountField[]) {
      if (submitted || touched[field]) visible[field] = allErrors[field]
    }
    return { ...visible, ...serverErrors }
  }, [allErrors, serverErrors, submitted, touched])

  const clearServerError = useCallback((field: AccountField) => {
    setServerErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })
  }, [])

  const setField = useCallback(
    <Field extends AccountField>(field: Field, value: AccountForm[Field]) => {
      setValues((current) => ({ ...current, [field]: value }))
      clearServerError(field)
    },
    [clearServerError],
  )

  const touch = useCallback((field: AccountField) => setTouched((current) => ({ ...current, [field]: true })), [])

  return {
    values,
    errors,
    allErrors,
    setField,
    touch,
    clearServerError,
    markSubmitted: () => setSubmitted(true),
    setServerError: (field: AccountField, message: string) => setServerErrors((current) => ({ ...current, [field]: message })),
  }
}

export type AccountFormState = ReturnType<typeof useAccountForm>
