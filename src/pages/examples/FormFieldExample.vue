<script setup lang="ts">
import { ref } from 'vue'
import {
  BaseButton,
  BaseCard,
  BaseCurrencyInput,
  BaseDatePicker,
  BaseFormField,
  BaseInput,
  BaseSelect,
  BaseTextarea,
} from '@purdia/ui'

const form = ref({ name: '', category: '', price: null as number | null, date: '', notes: '' })
const errors = ref<Record<string, string[]>>({})

const categories = [
  { label: 'Minuman', value: 'drink' },
  { label: 'Makanan', value: 'food' },
]

// Same shape as ApiError.errors from a 422 response in @purdia/http.
function submit() {
  errors.value = {}
  if (!form.value.name) errors.value.name = ['Nama wajib diisi.']
  if (!form.value.category) errors.value.category = ['Pilih satu kategori.']
  if (!form.value.price) errors.value.price = ['Harga harus lebih dari 0.']
  if (!form.value.date) errors.value.date = ['Tanggal wajib diisi.']
}
</script>

<template>
  <div class="space-y-8">
    <div>
      <h1 class="text-2xl font-bold text-gray-900 dark:text-gray-100">Form Field</h1>
      <p class="text-gray-500 mt-1 dark:text-gray-400">
        Label, required mark, hint and error around any control.
      </p>
    </div>

    <BaseCard>
      <template #header><h4 class="font-semibold">Form with server errors</h4></template>
      <form class="space-y-4 max-w-md" novalidate @submit.prevent="submit">
        <BaseFormField label="Nama produk" required :error="errors.name?.[0]">
          <BaseInput v-model="form.name" placeholder="Es kopi susu" />
        </BaseFormField>
        <BaseFormField label="Kategori" required :error="errors.category?.[0]">
          <BaseSelect v-model="form.category" :options="categories" />
        </BaseFormField>
        <BaseFormField label="Harga" required hint="Sebelum pajak." :error="errors.price?.[0]">
          <BaseCurrencyInput v-model="form.price" />
        </BaseFormField>
        <BaseFormField label="Mulai dijual" required :error="errors.date?.[0]">
          <BaseDatePicker v-model="form.date" />
        </BaseFormField>
        <BaseFormField label="Catatan" hint="Opsional.">
          <BaseTextarea v-model="form.notes" />
        </BaseFormField>
        <BaseButton type="submit">Simpan</BaseButton>
      </form>
    </BaseCard>

    <BaseCard>
      <template #header><h4 class="font-semibold">Native control</h4></template>
      <BaseFormField v-slot="{ id, describedBy }" label="Warna" hint="Id-nya diambil dari slot.">
        <input :id="id" type="color" :aria-describedby="describedBy" class="w-12 h-8" />
      </BaseFormField>
    </BaseCard>

    <BaseCard variant="flat">
      <template #header><h4 class="font-semibold">Usage</h4></template>
      <pre
        class="bg-gray-900 text-gray-100 p-4 rounded-lg text-xs leading-relaxed overflow-x-auto"
      ><code>&lt;BaseFormField label="Harga" required :error="errors.price?.[0]"&gt;
  &lt;BaseCurrencyInput v-model="form.price" /&gt;
&lt;/BaseFormField&gt;

&lt;!-- Native control: take the id from the slot --&gt;
&lt;BaseFormField v-slot="{ id, describedBy }" label="Warna"&gt;
  &lt;input :id="id" type="color" :aria-describedby="describedBy" /&gt;
&lt;/BaseFormField&gt;</code></pre>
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
              <td class="py-2 pr-4 text-primary-600">label</td>
              <td class="py-2 pr-4 text-gray-600 dark:text-gray-400">string</td>
              <td class="py-2 pr-4 text-gray-500">—</td>
              <td class="py-2 text-gray-600 font-sans dark:text-gray-400">
                Label text, linked to the control
              </td>
            </tr>
            <tr class="border-b border-gray-100 dark:border-gray-700">
              <td class="py-2 pr-4 text-primary-600">required</td>
              <td class="py-2 pr-4 text-gray-600 dark:text-gray-400">boolean</td>
              <td class="py-2 pr-4 text-gray-500">false</td>
              <td class="py-2 text-gray-600 font-sans dark:text-gray-400">
                Shows the mark only; validation stays yours
              </td>
            </tr>
            <tr class="border-b border-gray-100 dark:border-gray-700">
              <td class="py-2 pr-4 text-primary-600">hint</td>
              <td class="py-2 pr-4 text-gray-600 dark:text-gray-400">string</td>
              <td class="py-2 pr-4 text-gray-500">—</td>
              <td class="py-2 text-gray-600 font-sans dark:text-gray-400">
                Help text, hidden while there is an error
              </td>
            </tr>
            <tr class="border-b border-gray-100 dark:border-gray-700">
              <td class="py-2 pr-4 text-primary-600">error</td>
              <td class="py-2 pr-4 text-gray-600 dark:text-gray-400">string</td>
              <td class="py-2 pr-4 text-gray-500">—</td>
              <td class="py-2 text-gray-600 font-sans dark:text-gray-400">
                Error text; the control turns red
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </BaseCard>
  </div>
</template>
