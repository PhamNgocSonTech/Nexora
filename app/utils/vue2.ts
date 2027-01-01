// How Vue 2 watches data, in miniature: a getter and setter for each property that exists
// at the start. A property added later, or an array slot, has no setter to call `changed`.
export function watchLikeVue2<T extends object>(data: T, changed: () => void): T {
  for (const key of Object.keys(data) as (keyof T)[]) {
    let value = data[key]
    Object.defineProperty(data, key, {
      enumerable: true,
      get: () => value,
      set: (next) => {
        value = next
        changed()
      },
    })
  }
  return data
}
