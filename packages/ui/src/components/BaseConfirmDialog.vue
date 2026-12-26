<script setup lang="ts">
import BaseButton from './BaseButton.vue'
import BaseModal from './BaseModal.vue'

export type ConfirmVariant = 'primary' | 'warning' | 'danger'

interface Props {
  modelValue: boolean
  title?: string
  message?: string
  confirmText?: string
  cancelText?: string
  variant?: ConfirmVariant
  /** Blocks both buttons and dismissal while the action runs */
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Are you sure?',
  message: '',
  confirmText: 'Confirm',
  cancelText: 'Cancel',
  variant: 'danger',
  loading: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  /** The parent runs the action and closes the dialog when it succeeds */
  confirm: []
  cancel: []
}>()

function cancel() {
  if (props.loading) return
  emit('update:modelValue', false)
  emit('cancel')
}
</script>

<template>
  <BaseModal
    :model-value="modelValue"
    :title="title"
    :persistent="loading"
    size="sm"
    @update:model-value="cancel"
  >
    <div class="text-sm text-gray-600 dark:text-gray-300">
      <slot>{{ message }}</slot>
    </div>
    <template #footer>
      <BaseButton type="button" variant="ghost" size="sm" :disabled="loading" @click="cancel">
        {{ cancelText }}
      </BaseButton>
      <BaseButton
        type="button"
        :variant="variant"
        size="sm"
        :loading="loading"
        @click="emit('confirm')"
      >
        {{ confirmText }}
      </BaseButton>
    </template>
  </BaseModal>
</template>
