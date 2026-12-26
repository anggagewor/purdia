<script setup lang="ts">
import { ref } from 'vue'
import { BaseCard, BaseOtpInput } from '@purdia/ui'

const code = ref('')
const pin = ref('12')
const completed = ref('')
</script>

<template>
  <div class="space-y-8">
    <div>
      <h1 class="text-2xl font-bold text-gray-900 dark:text-gray-100">OTP Input</h1>
      <p class="text-gray-500 mt-1 dark:text-gray-400">
        Verification code entry with paste and SMS autofill.
      </p>
    </div>

    <BaseCard>
      <template #header><h4 class="font-semibold">Default</h4></template>
      <BaseOtpInput
        v-model="code"
        label="Kode verifikasi"
        hint="Coba tempel 123456."
        @complete="completed = $event"
      />
      <p v-if="completed" class="text-sm text-gray-500 mt-3 dark:text-gray-400">
        complete: {{ completed }}
      </p>
    </BaseCard>

    <BaseCard>
      <template #header><h4 class="font-semibold">Length and sizes</h4></template>
      <div class="space-y-4">
        <BaseOtpInput v-model="pin" :length="4" size="sm" label="Small" />
        <BaseOtpInput v-model="pin" :length="4" size="lg" label="Large" />
      </div>
    </BaseCard>

    <BaseCard>
      <template #header><h4 class="font-semibold">States</h4></template>
      <div class="space-y-4">
        <BaseOtpInput model-value="123456" label="Error" error="Kode salah atau kedaluwarsa." />
        <BaseOtpInput model-value="123" label="Disabled" disabled />
      </div>
    </BaseCard>

    <BaseCard variant="flat">
      <template #header><h4 class="font-semibold">Usage</h4></template>
      <pre
        class="bg-gray-900 text-gray-100 p-4 rounded-lg text-xs leading-relaxed overflow-x-auto"
      ><code>&lt;BaseOtpInput v-model="code" label="Kode verifikasi" @complete="verify" /&gt;</code></pre>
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
              <td class="py-2 pr-4 text-gray-600 dark:text-gray-400">string</td>
              <td class="py-2 pr-4 text-gray-500">''</td>
              <td class="py-2 text-gray-600 font-sans dark:text-gray-400">Digits entered so far</td>
            </tr>
            <tr class="border-b border-gray-100 dark:border-gray-700">
              <td class="py-2 pr-4 text-primary-600">length</td>
              <td class="py-2 pr-4 text-gray-600 dark:text-gray-400">number</td>
              <td class="py-2 pr-4 text-gray-500">6</td>
              <td class="py-2 text-gray-600 font-sans dark:text-gray-400">Number of boxes</td>
            </tr>
            <tr class="border-b border-gray-100 dark:border-gray-700">
              <td class="py-2 pr-4 text-primary-600">size</td>
              <td class="py-2 pr-4 text-gray-600 dark:text-gray-400">'sm' | 'md' | 'lg'</td>
              <td class="py-2 pr-4 text-gray-500">'md'</td>
              <td class="py-2 text-gray-600 font-sans dark:text-gray-400">Box size</td>
            </tr>
            <tr class="border-b border-gray-100 dark:border-gray-700">
              <td class="py-2 pr-4 text-primary-600">label, hint, error, disabled</td>
              <td class="py-2 pr-4 text-gray-600 dark:text-gray-400">—</td>
              <td class="py-2 pr-4 text-gray-500">—</td>
              <td class="py-2 text-gray-600 font-sans dark:text-gray-400">Same as BaseInput</td>
            </tr>
          </tbody>
        </table>
      </div>
    </BaseCard>
  </div>
</template>
