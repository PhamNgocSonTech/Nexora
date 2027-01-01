// The CV exactly as it stands on FlowCV, without the personal details (see shared/utils/flowsheet.ts).
export default defineEventHandler(async () => ({ source: FLOWCV_URL, sheet: (await readCv()).sheet }))
