<script setup lang="ts">
import { ref } from 'vue'
import { BaseButton, BaseCard, BaseConfirmDialog } from '@purdia/ui'

const showDelete = ref(false)
const showPublish = ref(false)
const deleting = ref(false)
const lastAction = ref('')

async function remove() {
  deleting.value = true
  await new Promise((resolve) => setTimeout(resolve, 1200))
  deleting.value = false
  showDelete.value = false
  lastAction.value = 'Client dihapus.'
}

function publish() {
  showPublish.value = false
  lastAction.value = 'Halaman terbit.'
}
</script>

<template>
  <div class="space-y-8">
    <div>
      <h1 class="text-2xl font-bold text-gray-900 dark:text-gray-100">Confirm Dialog</h1>
      <p class="text-gray-500 mt-1 dark:text-gray-400">
        Ask before an action that is hard to undo.
      </p>
    </div>

    <BaseCard>
      <template #header><h4 class="font-semibold">Danger, with loading</h4></template>
      <BaseButton variant="danger" @click="showDelete = true">Hapus client</BaseButton>
      <BaseConfirmDialog
        v-model="showDelete"
        title="Hapus client?"
        confirm-text="Hapus"
        cancel-text="Batal"
        :loading="deleting"
        @confirm="remove"
      >
        <strong>PT Maju Jaya</strong> dan semua kontaknya akan dihapus.
      </BaseConfirmDialog>
    </BaseCard>

    <BaseCard>
      <template #header><h4 class="font-semibold">Primary</h4></template>
      <BaseButton @click="showPublish = true">Terbitkan</BaseButton>
      <BaseConfirmDialog
        v-model="showPublish"
        variant="primary"
        title="Terbitkan halaman?"
        message="Halaman langsung bisa dilihat semua orang."
        confirm-text="Terbitkan"
        cancel-text="Batal"
        @confirm="publish"
      />
      <p v-if="lastAction" class="text-sm text-gray-500 mt-3 dark:text-gray-400">
        {{ lastAction }}
      </p>
    </BaseCard>

    <BaseCard variant="flat">
      <template #header><h4 class="font-semibold">Usage</h4></template>
      <pre
        class="bg-gray-900 text-gray-100 p-4 rounded-lg text-xs leading-relaxed overflow-x-auto"
      ><code>&lt;BaseConfirmDialog
  v-model="open"
  title="Hapus client?"
  message="Tidak bisa dibatalkan."
  confirm-text="Hapus"
  :loading="deleting"
  @confirm="remove"
/&gt;

async function remove() {
  deleting.value = true
  try {
    await del(`/clients/${id}`)
    open.value = false // stays open when the request fails
  } finally {
    deleting.value = false
  }
}</code></pre>
    </BaseCard>

    <BaseCard variant="flat">
      <template #header><h4 class="font-semibold">Props</h4></template>
      <div class="overflow-x-auto">
        <table class="w-full text-xs">
          <thead>
            <tr class="border-b border-gray-200 dark:border-gray-700">
              <th class="text-left py-2 pr-4 font-semibold">Prop</th>
              <th class="text-left py-2 pr-4 font-semibold">Type</th>
              <th class="text-left py-2 pr-4 font-semibold">Default</th>
              <th class="text-left py-2 font-semibold">Description</th>
            </tr>
          </thead>
          <tbody class="font-mono">
            <tr class="border-b border-gray-100 dark:border-gray-700">
              <td class="py-2 pr-4 text-primary-600">modelValue</td>
              <td class="py-2 pr-4 text-gray-600 dark:text-gray-400">boolean</td>
              <td class="py-2 pr-4 text-gray-500">—</td>
              <td class="py-2 text-gray-600 font-sans dark:text-gray-400">Open state</td>
            </tr>
            <tr class="border-b border-gray-100 dark:border-gray-700">
              <td class="py-2 pr-4 text-primary-600">title</td>
              <td class="py-2 pr-4 text-gray-600 dark:text-gray-400">string</td>
              <td class="py-2 pr-4 text-gray-500">'Are you sure?'</td>
              <td class="py-2 text-gray-600 font-sans dark:text-gray-400">Heading</td>
            </tr>
            <tr class="border-b border-gray-100 dark:border-gray-700">
              <td class="py-2 pr-4 text-primary-600">message</td>
              <td class="py-2 pr-4 text-gray-600 dark:text-gray-400">string</td>
              <td class="py-2 pr-4 text-gray-500">''</td>
              <td class="py-2 text-gray-600 font-sans dark:text-gray-400">
                Body text; the default slot replaces it
              </td>
            </tr>
            <tr class="border-b border-gray-100 dark:border-gray-700">
              <td class="py-2 pr-4 text-primary-600">confirmText</td>
              <td class="py-2 pr-4 text-gray-600 dark:text-gray-400">string</td>
              <td class="py-2 pr-4 text-gray-500">'Confirm'</td>
              <td class="py-2 text-gray-600 font-sans dark:text-gray-400">Confirm button</td>
            </tr>
            <tr class="border-b border-gray-100 dark:border-gray-700">
              <td class="py-2 pr-4 text-primary-600">cancelText</td>
              <td class="py-2 pr-4 text-gray-600 dark:text-gray-400">string</td>
              <td class="py-2 pr-4 text-gray-500">'Cancel'</td>
              <td class="py-2 text-gray-600 font-sans dark:text-gray-400">Cancel button</td>
            </tr>
            <tr class="border-b border-gray-100 dark:border-gray-700">
              <td class="py-2 pr-4 text-primary-600">variant</td>
              <td class="py-2 pr-4 text-gray-600 dark:text-gray-400">
                'primary' | 'warning' | 'danger'
              </td>
              <td class="py-2 pr-4 text-gray-500">'danger'</td>
              <td class="py-2 text-gray-600 font-sans dark:text-gray-400">Confirm button color</td>
            </tr>
            <tr class="border-b border-gray-100 dark:border-gray-700">
              <td class="py-2 pr-4 text-primary-600">loading</td>
              <td class="py-2 pr-4 text-gray-600 dark:text-gray-400">boolean</td>
              <td class="py-2 pr-4 text-gray-500">false</td>
              <td class="py-2 text-gray-600 font-sans dark:text-gray-400">
                Blocks buttons and dismissal
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </BaseCard>
  </div>
</template>
