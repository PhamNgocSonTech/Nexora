import type { Ref } from 'vue'

// Bends what shows through the edge of a `.glass` pane, where the browser can.
export function useLens(pane: Ref<HTMLElement | null>) {
  const { glass, clear } = useAppearance()
  let lens: Lens | undefined
  let size = ''

  function drop() {
    lens?.remove()
    lens = undefined
    size = ''
    pane.value?.style.removeProperty('backdrop-filter')
  }
  function fit() {
    const el = pane.value
    if (!el || !glass.value || !canBend()) return drop()
    const [w, h] = [el.offsetWidth, el.offsetHeight]
    // A closed panel has no size; it keeps the lens it had.
    if (!w || !h) return
    if (size !== `${w}x${h}`) {
      drop()
      size = `${w}x${h}`
      lens = createLens(w, h, parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0)
    }
    if (!lens) return
    lens.blur(glassBlur(clear.value))
    el.style.backdropFilter = lens.url
  }

  useResizeObserver(pane, fit)
  watch([glass, clear], fit, { flush: 'post' })
  onMounted(fit)
  onBeforeUnmount(drop)
}

// The same sum as `--glass-blur` in glass.css.
export const glassBlur = (clear: number) => +(14 - 0.11 * clear).toFixed(2)
