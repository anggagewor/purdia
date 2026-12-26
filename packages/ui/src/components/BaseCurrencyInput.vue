<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import BaseInput, { type InputSize, type InputVariant } from './BaseInput.vue'

interface Props {
  /** The plain number; null when empty */
  modelValue?: number | null
  /** ISO 4217 code */
  currency?: string
  locale?: string
  /** Digits allowed after the decimal separator */
  decimals?: number
  variant?: InputVariant
  size?: InputSize
  placeholder?: string
  disabled?: boolean
  label?: string
  hint?: string
  error?: string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: null,
  currency: 'IDR',
  locale: 'id-ID',
  decimals: 0,
  variant: 'default',
  size: 'md',
  placeholder: '0',
  disabled: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: number | null]
}>()

// Whole digits beyond this no longer fit a JavaScript number exactly.
const MAX_DIGITS = 15

const integerFormat = computed(() => new Intl.NumberFormat(props.locale))
const separator = computed(
  () => integerFormat.value.formatToParts(1.5).find((p) => p.type === 'decimal')!.value,
)
const symbol = computed(
  () =>
    new Intl.NumberFormat(props.locale, {
      style: 'currency',
      currency: props.currency,
      currencyDisplay: 'narrowSymbol',
    })
      .formatToParts(0)
      .find((p) => p.type === 'currency')!.value,
)

/** Turn typed or pasted text into what to show and the number it means. */
function parse(raw: string): { text: string; value: number | null } {
  const [head = '', ...rest] = raw.split(separator.value)
  const whole = head
    .replace(/\D/g, '')
    .replace(/^0+(?=\d)/, '')
    .slice(0, MAX_DIGITS)
  const hasFraction = props.decimals > 0 && rest.length > 0
  const fraction = hasFraction ? rest.join('').replace(/\D/g, '').slice(0, props.decimals) : ''
  const sign = raw.trim().startsWith('-') ? '-' : ''

  let text = sign + (whole || hasFraction ? integerFormat.value.format(Number(whole)) : '')
  if (hasFraction) text += separator.value + fraction
  const value = whole || fraction ? Number(`${sign}${whole || 0}.${fraction || 0}`) : null
  return { text, value }
}

function format(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value)) return ''
  return new Intl.NumberFormat(props.locale, { maximumFractionDigits: props.decimals }).format(
    value,
  )
}

const text = ref(format(props.modelValue))
const inputRef = ref<InstanceType<typeof BaseInput>>()

/** Digits and decimal separators, the characters that survive formatting. */
function countKept(str: string): number {
  return [...str].filter((c) => /\d/.test(c) || c === separator.value).length
}

function handleInput(raw: string | number) {
  const input = (inputRef.value!.$el as HTMLElement).querySelector('input')!
  const afterCaret = countKept(input.value.slice(input.selectionStart ?? undefined))
  const parsed = parse(String(raw))

  // Written directly: when the text does not change (a letter was typed), Vue
  // would leave the rejected character in the input.
  text.value = input.value = parsed.text
  let caret = parsed.text.length
  while (caret > 0 && countKept(parsed.text.slice(caret)) < afterCaret) caret--
  // Rest against a digit, not after a thousands separator.
  while (
    caret > 0 &&
    !/[\d-]/.test(parsed.text[caret - 1]!) &&
    parsed.text[caret - 1] !== separator.value
  ) {
    caret--
  }
  input.setSelectionRange(caret, caret)

  if (parsed.value !== props.modelValue) emit('update:modelValue', parsed.value)
}

watch(
  () => props.modelValue,
  (value) => {
    // Our own emit comes back here; keep a half-typed "1.234," as it is.
    if (parse(text.value).value !== (value ?? null)) text.value = format(value)
  },
)
watch(
  () => [props.locale, props.decimals],
  () => (text.value = format(props.modelValue)),
)
</script>

<template>
  <BaseInput
    ref="inputRef"
    :model-value="text"
    :variant="variant"
    :size="size"
    :placeholder="placeholder"
    :disabled="disabled"
    :label="label"
    :hint="hint"
    :error="error"
    :inputmode="decimals > 0 ? 'decimal' : 'numeric'"
    autocomplete="off"
    @update:model-value="handleInput"
  >
    <template #prefix>
      <span
        class="text-gray-500 shrink-0 select-none dark:text-gray-400"
        :class="{ 'text-xs': size === 'sm', 'text-sm': size === 'md', 'text-base': size === 'lg' }"
        >{{ symbol }}</span
      >
    </template>
  </BaseInput>
</template>
