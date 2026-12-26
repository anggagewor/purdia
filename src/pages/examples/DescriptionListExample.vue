<script setup lang="ts">
import { BaseBadge, BaseCard, BaseDescriptionList } from '@purdia/ui'

const employee = [
  { label: 'Nama', value: 'Siti Rahma' },
  { label: 'Departemen', value: 'Keuangan' },
  { label: 'Email', value: null },
  { key: 'status', label: 'Status', value: 'Aktif' },
]

const summary = [
  { label: 'Subtotal', value: 'Rp 150.000' },
  { label: 'Pajak', value: 'Rp 16.500' },
  { label: 'Total', value: 'Rp 166.500' },
]
</script>

<template>
  <div class="space-y-8">
    <div>
      <h1 class="text-2xl font-bold text-gray-900 dark:text-gray-100">Description List</h1>
      <p class="text-gray-500 mt-1 dark:text-gray-400">Label and value pairs for detail pages.</p>
    </div>

    <BaseCard>
      <template #header><h4 class="font-semibold">Stacked</h4></template>
      <BaseDescriptionList :items="employee">
        <template #status="{ item }">
          <BaseBadge variant="success">{{ item.value }}</BaseBadge>
        </template>
      </BaseDescriptionList>
    </BaseCard>

    <BaseCard>
      <template #header><h4 class="font-semibold">Inline</h4></template>
      <BaseDescriptionList :items="summary" layout="inline" :columns="1" class="max-w-xs" />
    </BaseCard>

    <BaseCard variant="flat">
      <template #header><h4 class="font-semibold">Usage</h4></template>
      <pre
        class="bg-gray-900 text-gray-100 p-4 rounded-lg text-xs leading-relaxed overflow-x-auto"
      ><code>const items = [
  { label: 'Nama', value: user.name },
  { key: 'status', label: 'Status', value: user.status },
]

&lt;BaseDescriptionList :items="items"&gt;
  &lt;template #status="{ item }"&gt;
    &lt;BaseBadge&gt;&#123;&#123; item.value }}&lt;/BaseBadge&gt;
  &lt;/template&gt;
&lt;/BaseDescriptionList&gt;</code></pre>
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
              <td class="py-2 pr-4 text-primary-600">items</td>
              <td class="py-2 pr-4 text-gray-600 dark:text-gray-400">DescriptionItem[]</td>
              <td class="py-2 pr-4 text-gray-500">—</td>
              <td class="py-2 text-gray-600 font-sans dark:text-gray-400">
                label, value and an optional key that names the slot
              </td>
            </tr>
            <tr class="border-b border-gray-100 dark:border-gray-700">
              <td class="py-2 pr-4 text-primary-600">layout</td>
              <td class="py-2 pr-4 text-gray-600 dark:text-gray-400">'stacked' | 'inline'</td>
              <td class="py-2 pr-4 text-gray-500">'stacked'</td>
              <td class="py-2 text-gray-600 font-sans dark:text-gray-400">
                Value under or beside the label
              </td>
            </tr>
            <tr class="border-b border-gray-100 dark:border-gray-700">
              <td class="py-2 pr-4 text-primary-600">columns</td>
              <td class="py-2 pr-4 text-gray-600 dark:text-gray-400">1 | 2 | 3</td>
              <td class="py-2 pr-4 text-gray-500">2</td>
              <td class="py-2 text-gray-600 font-sans dark:text-gray-400">
                Columns on wide screens
              </td>
            </tr>
            <tr class="border-b border-gray-100 dark:border-gray-700">
              <td class="py-2 pr-4 text-primary-600">emptyText</td>
              <td class="py-2 pr-4 text-gray-600 dark:text-gray-400">string</td>
              <td class="py-2 pr-4 text-gray-500">'—'</td>
              <td class="py-2 text-gray-600 font-sans dark:text-gray-400">
                Shown for null, undefined and empty strings
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </BaseCard>
  </div>
</template>
