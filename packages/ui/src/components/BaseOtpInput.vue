<script setup lang="ts">
import { computed, ref } from 'vue'
import { useField } from './field-key'

export type OtpInputSize = 'sm' | 'md' | 'lg'

interface Props {
  modelValue?: string
  length?: number
  size?: OtpInputSize
  disabled?: boolean
  label?: string
  hint?: string
  error?: string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  length: 6,
  size: 'md',
  disabled: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  complete: [value: string]
}>()

const { id, labelId, describedBy, invalid } = useField(props)
const focused = ref(false)
const activeBox = computed(() => Math.min(props.modelValue.length, props.length - 1))

function handleInput(event: Event) {
  const input = event.target as HTMLInputElement
  const code = input.value.replace(/\D/g, '').slice(0, props.length)
  input.value = code
  if (code === props.modelValue) return
  emit('update:modelValue', code)
  if (code.length === props.length) emit('complete', code)
}

/** The boxes only show the end of the code, so that is where typing happens. */
function moveCaretToEnd(event: Event) {
  const input = event.target as HTMLInputElement
  input.setSelectionRange(input.value.length, input.value.length)
}

const sizeClasses: Record<OtpInputSize, string> = {
  sm: 'w-8 h-9 text-sm',
  md: 'w-10 h-12 text-lg',
  lg: 'w-12 h-14 text-2xl',
}
</script>

<template>
  <div class="flex flex-col gap-1">
    <label
      v-if="label"
      :id="labelId"
      :for="id"
      class="text-sm font-medium text-gray-700 dark:text-gray-300"
      >{{ label }}</label
    >
    <!-- One real input over drawn boxes: paste, backspace and SMS autofill just work. -->
    <div class="relative inline-flex gap-2 self-start" :class="{ 'opacity-50': disabled }">
      <span
        v-for="n in length"
        :key="n"
        data-otp-box
        aria-hidden="true"
        class="flex items-center justify-center border rounded-md bg-white font-semibold tabular-nums text-gray-900 transition-colors duration-150 dark:bg-gray-800 dark:text-gray-100"
        :class="[
          sizeClasses[size],
          invalid
            ? 'border-red-500'
            : focused && n - 1 === activeBox
              ? 'border-primary-500 ring-2 ring-primary-100 dark:ring-primary-900/30'
              : 'border-gray-300 dark:border-gray-600',
        ]"
        >{{ modelValue[n - 1] }}</span
      >
      <input
        :id="id"
        type="text"
        inputmode="numeric"
        autocomplete="one-time-code"
        :value="modelValue"
        :disabled="disabled"
        :aria-label="labelId ? undefined : 'Verification code'"
        :aria-invalid="invalid || undefined"
        :aria-describedby="describedBy"
        class="absolute inset-0 w-full h-full opacity-0 cursor-text disabled:cursor-not-allowed"
        @input="handleInput"
        @focus="focused = true"
        @blur="focused = false"
        @click="moveCaretToEnd"
      />
    </div>
    <span v-if="error" class="text-xs text-red-500">{{ error }}</span>
    <span v-else-if="hint" class="text-xs text-gray-500 dark:text-gray-400">{{ hint }}</span>
  </div>
</template>
