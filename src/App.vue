<script setup lang="ts">
import { useQuery } from '@urql/vue'
import { graphql } from '../src/gql'
import { computed } from 'vue'

import DataTable, { type DataTableCellEditCompleteEvent } from 'primevue/datatable'
import Column from 'primevue/column'
import InputText from 'primevue/inputtext'

const { data, fetching } = useQuery({
  // MBR - use Launches Past so only get recent launces
  query: graphql(`
    query GetLaunches {
      launchesPast {
        id
        launch_date_utc
        mission_name
      }
    }
  `),
  variables: {},
})

// Have to sort launches manually
// API refuses to sort using supplied params, and apparent src turns out to ignore the params.
// https://github.com/apollographql/spacex/blob/main/src/resolvers/launch.ts#L16
const launches =
  computed(() =>
    // MBR - what kind of dumb API allows nulls within the array?  Is this a schema weakness?
    data.value?.launchesPast
      ?.filter((l) => l != null)
      .map((l) => ({
        id: l.id,
        launch_date_utc: l.launch_date_utc,
        launch_date: new Date(l.launch_date_utc).toLocaleString(), // MBR - convert to local date string
        mission_name: l.mission_name?.trim(),
        comment: localStorage.getItem(l.id || '') || '', // MBR - dirty hack because ID might be null !?!
      })),
  ) || [] // MBR - This may be my fate with JS/TS, but I don't like this fallback hiding at the end of the longer expression

// MBR - turns out that sorting can be done by the table component, so this was a waste of time
// .sort((a, b) => {
//   return b.launch_date_utc.localeCompare(a.launch_date_utc) // MBR - should I also be null checking the date fields?
// })

const onNoteEditCompleted = (event: DataTableCellEditCompleteEvent) => {
  const { data, newValue } = event
  data.comment = newValue
  localStorage.setItem(data.id, newValue)
}
</script>

<template>
  <h1>SpaceX Launches</h1>
  <DataTable
    :value="launches"
    :loading="fetching"
    stripedRows
    showGridlines
    paginator
    :rows="20"
    sortField="launch_date_utc"
    :sortOrder="-1"
    editMode="cell"
    @cell-edit-complete="onNoteEditCompleted"
  >
    <Column field="mission_name" header="Mission" style="width: 35%"></Column>
    <Column field="launch_date" header="Date"></Column>
    <Column field="comment" header="Comment" style="width: 40%">
      <template #editor="{ data }">
        <InputText v-model="data['comment']" autofocus fluid />
      </template>
    </Column>
  </DataTable>
</template>

<style scoped></style>
