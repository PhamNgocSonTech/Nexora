import { InferSeoMetaPlugin } from '@unhead/vue/plugins'

// Each page writes its title and description once; the share card takes the same words.
export default defineNuxtPlugin(() => {
  injectHead().use(InferSeoMetaPlugin())
})
