<script setup lang="ts">
export type DescriptionLayout = 'stacked' | 'inline'

export interface DescriptionItem {
  label: string
  value?: string | number | null
  /** Names the slot that renders this value */
  key?: string
}

interface Props {
  items: DescriptionItem[]
  layout?: DescriptionLayout
  columns?: 1 | 2 | 3
  /** Shown for null, undefined and empty strings */
  emptyText?: string
}

withDefaults(defineProps<Props>(), {
  layout: 'stacked',
  columns: 2,
  emptyText: '—',
})

const columnClasses: Record<1 | 2 | 3, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 md:grid-cols-2',
  3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
}
</script>

<template>
  <dl class="grid gap-4" :class="columnClasses[columns]">
    <div
      v-for="(item, index) in items"
      :key="item.key ?? index"
      :class="layout === 'inline' ? 'flex items-baseline justify-between gap-4' : ''"
    >
      <dt
        class="text-xs text-gray-500 dark:text-gray-400"
        :class="layout === 'inline' ? 'shrink-0' : 'mb-1'"
      >
        {{ item.label }}
      </dt>
      <dd
        class="text-sm font-medium text-gray-900 break-words min-w-0 dark:text-gray-100"
        :class="{ 'text-right': layout === 'inline' }"
      >
        <slot :name="item.key ?? `item-${index}`" :item="item">
          {{ item.value == null || item.value === '' ? emptyText : item.value }}
        </slot>
      </dd>
    </div>
  </dl>
</template>
