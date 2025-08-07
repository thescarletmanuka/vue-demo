<script setup lang="ts">
import { useQuery } from '@urql/vue'
import { graphql } from '../src/gql'
import { computed } from 'vue'

import DataTable from 'primevue/datatable'
import Column from 'primevue/column'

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
const launches = computed(
  () =>
    data.value?.launchesPast
      ?.filter((l) => l != null) // MBR - what kind of dumb API allows nulls within the array?  Is this a schema weakness?
      .sort((a, b) => {
        return b.launch_date_utc.localeCompare(a.launch_date_utc) // MBR - should I also be null checking the date fields?
      }) || [], // MBR - This may be my fate with JS/TS, but I don't like this fallback hiding at the end of the longer expression
)
</script>

<template>
  <h1>SpaceX Launches</h1>
  <div v-if="fetching">
    <p>Loading...</p>
  </div>
  <div v-else>
    <DataTable :value="launches" tableStyle="min-width: 50rem" stripedRows paginator :rows="10">
      <Column field="mission_name" header="Mission"></Column>
      <!-- MBR: Ideally make this a proper localisable dat, but utc strings are at least human readable -->
      <Column field="launch_date_utc" header="Date"></Column>
    </DataTable>
  </div>
</template>

<style scoped></style>
