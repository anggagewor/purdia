<script setup lang="ts">
import { useId } from 'vue'
import BaseCheckbox, { type CheckboxVariant } from './BaseCheckbox.vue'

export interface CheckboxOption {
  label: string
  value: string | number
  disabled?: boolean
}

interface Props {
  modelValue: (string | number)[]
  options: CheckboxOption[]
  label?: string
  hint?: string
  error?: string
  disabled?: boolean
  inline?: boolean
  variant?: CheckboxVariant
}

withDefaults(defineProps<Props>(), {
  disabled: false,
  inline: false,
  variant: 'primary',
})

const emit = defineEmits<{
  'update:modelValue': [value: (string | number)[]]
}>()

const id = useId()
</script>

<template>
  <div
    class="flex flex-col gap-1"
    role="group"
    :aria-labelledby="label ? `${id}-label` : undefined"
    :aria-describedby="error || hint ? `${id}-message` : undefined"
  >
    <span
      v-if="label"
      :id="`${id}-label`"
      class="text-sm font-medium text-gray-700 dark:text-gray-300"
      >{{ label }}</span
    >
    <div class="flex" :class="inline ? 'flex-wrap gap-x-6 gap-y-2' : 'flex-col items-start gap-2'">
      <BaseCheckbox
        v-for="option in options"
        :key="option.value"
        :model-value="modelValue"
        :value="option.value"
        :label="option.label"
        :disabled="disabled || option.disabled"
        :variant="variant"
        @update:model-value="emit('update:modelValue', $event as (string | number)[])"
      />
    </div>
    <span v-if="error" :id="`${id}-message`" class="text-xs text-red-500">{{ error }}</span>
    <span v-else-if="hint" :id="`${id}-message`" class="text-xs text-gray-500 dark:text-gray-400">{{
      hint
    }}</span>
  </div>
</template>
