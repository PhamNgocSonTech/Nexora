import { NUXT } from './tracks/nuxt'
import { VUE } from './tracks/vue'
import { REACTIVITY } from './lessons/reactivity'
import { NUXT_3_NUXT_4 } from './compares/nuxt-3-nuxt-4'
import { OPTIONS_COMPOSITION } from './compares/options-composition'
import { VUE_2_VUE_3 } from './compares/vue-2-vue-3'

// In the order to learn them. React, CSS and the rest join by adding a line here.
export const TRACKS = [VUE, NUXT]
export const LESSONS = [REACTIVITY]
export const COMPARES = [VUE_2_VUE_3, OPTIONS_COMPOSITION, NUXT_3_NUXT_4]
