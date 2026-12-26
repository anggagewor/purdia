import { computed, inject, useId, type ComputedRef, type InjectionKey } from 'vue'

export interface FieldContext {
  id: string
  labelId: ComputedRef<string | undefined>
  describedBy: ComputedRef<string | undefined>
  invalid: ComputedRef<boolean>
}

export const FIELD_KEY = Symbol('form-field') as InjectionKey<FieldContext>

/** Id and ARIA state for a control: from the surrounding BaseFormField, or its own. */
export function useField(props: { error?: string; label?: string }) {
  const field = inject(FIELD_KEY, null)
  const id = field?.id ?? useId()
  return {
    id,
    labelId: computed(() => (props.label ? `${id}-label` : field?.labelId.value)),
    describedBy: computed(() => field?.describedBy.value),
    invalid: computed(() => !!props.error || !!field?.invalid.value),
  }
}
