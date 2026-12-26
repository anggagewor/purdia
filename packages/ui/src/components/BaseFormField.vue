<script setup lang="ts">
import { computed, provide, useId } from 'vue'
import { FIELD_KEY } from './field-key'

interface Props {
  label?: string
  required?: boolean
  hint?: string
  error?: string
}

const props = defineProps<Props>()

const id = useId()
const messageId = `${id}-message`
const describedBy = computed(() => (props.error || props.hint ? messageId : undefined))
const invalid = computed(() => !!props.error)

// Base inputs inside pick these up themselves; one control per field.
const labelId = computed(() => (props.label ? `${id}-label` : undefined))
provide(FIELD_KEY, { id, labelId, describedBy, invalid })
</script>

<template>
  <div class="flex flex-col gap-1">
    <label
      v-if="label"
      :id="`${id}-label`"
      :for="id"
      class="text-sm font-medium text-gray-700 dark:text-gray-300"
    >
      {{ label }}
      <span v-if="required" class="text-red-500" aria-hidden="true">*</span>
      <span v-if="required" class="sr-only">(required)</span>
    </label>
    <slot :id="id" :described-by="describedBy" :invalid="invalid" />
    <span v-if="error" :id="messageId" class="text-xs text-red-500">{{ error }}</span>
    <span v-else-if="hint" :id="messageId" class="text-xs text-gray-500 dark:text-gray-400">{{
      hint
    }}</span>
  </div>
</template>
