<script setup lang="ts">
import { useQuery } from '@urql/vue'
import { graphql } from '../src/gql'
import { computed } from 'vue'

const { data } = useQuery({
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
  <ul>
    <li v-for="launch of launches">
      {{ launch.mission_name }} - {{ new Date(launch.launch_date_utc).toLocaleDateString() }}
    </li>
  </ul>
</template>

<style scoped></style>
