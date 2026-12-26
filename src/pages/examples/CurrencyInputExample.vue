<script setup lang="ts">
import { ref } from 'vue'
import { BaseCard, BaseCurrencyInput } from '@purdia/ui'

const rupiah = ref<number | null>(1500000)
const dollar = ref<number | null>(1234.5)
const empty = ref<number | null>(null)
</script>

<template>
  <div class="space-y-8">
    <div>
      <h1 class="text-2xl font-bold text-gray-900 dark:text-gray-100">Currency Input</h1>
      <p class="text-gray-500 mt-1 dark:text-gray-400">
        Shows thousands separators while the value stays a number.
      </p>
    </div>

    <BaseCard>
      <template #header><h4 class="font-semibold">Rupiah</h4></template>
      <div class="max-w-xs">
        <BaseCurrencyInput v-model="rupiah" label="Harga" />
        <p class="text-xs text-gray-500 mt-2 dark:text-gray-400">v-model: {{ rupiah ?? 'null' }}</p>
      </div>
    </BaseCard>

    <BaseCard>
      <template #header><h4 class="font-semibold">Other currency, with decimals</h4></template>
      <div class="max-w-xs">
        <BaseCurrencyInput
          v-model="dollar"
          label="Price"
          currency="USD"
          locale="en-US"
          :decimals="2"
        />
        <p class="text-xs text-gray-500 mt-2 dark:text-gray-400">v-model: {{ dollar ?? 'null' }}</p>
      </div>
    </BaseCard>

    <BaseCard>
      <template #header><h4 class="font-semibold">Sizes and states</h4></template>
      <div class="space-y-4 max-w-xs">
        <BaseCurrencyInput v-model="empty" size="sm" label="Small" />
        <BaseCurrencyInput v-model="empty" size="lg" label="Large" />
        <BaseCurrencyInput v-model="empty" variant="filled" label="Filled" />
        <BaseCurrencyInput v-model="empty" label="Error" error="Harga wajib diisi." />
        <BaseCurrencyInput :model-value="25000" label="Disabled" disabled />
      </div>
    </BaseCard>

    <BaseCard variant="flat">
      <template #header><h4 class="font-semibold">Usage</h4></template>
      <pre
        class="bg-gray-900 text-gray-100 p-4 rounded-lg text-xs leading-relaxed overflow-x-auto"
      ><code>const price = ref&lt;number | null&gt;(null)

&lt;BaseCurrencyInput v-model="price" label="Harga" /&gt;
&lt;BaseCurrencyInput v-model="price" currency="USD" locale="en-US" :decimals="2" /&gt;</code></pre>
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
              <td class="py-2 pr-4 text-gray-600 dark:text-gray-400">number | null</td>
              <td class="py-2 pr-4 text-gray-500">null</td>
              <td class="py-2 text-gray-600 font-sans dark:text-gray-400">
                Plain number, null when empty
              </td>
            </tr>
            <tr class="border-b border-gray-100 dark:border-gray-700">
              <td class="py-2 pr-4 text-primary-600">currency</td>
              <td class="py-2 pr-4 text-gray-600 dark:text-gray-400">string</td>
              <td class="py-2 pr-4 text-gray-500">'IDR'</td>
              <td class="py-2 text-gray-600 font-sans dark:text-gray-400">
                ISO 4217 code, sets the symbol
              </td>
            </tr>
            <tr class="border-b border-gray-100 dark:border-gray-700">
              <td class="py-2 pr-4 text-primary-600">locale</td>
              <td class="py-2 pr-4 text-gray-600 dark:text-gray-400">string</td>
              <td class="py-2 pr-4 text-gray-500">'id-ID'</td>
              <td class="py-2 text-gray-600 font-sans dark:text-gray-400">Sets the separators</td>
            </tr>
            <tr class="border-b border-gray-100 dark:border-gray-700">
              <td class="py-2 pr-4 text-primary-600">decimals</td>
              <td class="py-2 pr-4 text-gray-600 dark:text-gray-400">number</td>
              <td class="py-2 pr-4 text-gray-500">0</td>
              <td class="py-2 text-gray-600 font-sans dark:text-gray-400">
                Digits allowed after the decimal separator
              </td>
            </tr>
            <tr class="border-b border-gray-100 dark:border-gray-700">
              <td class="py-2 pr-4 text-primary-600">
                variant, size, label, hint, error, disabled
              </td>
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
