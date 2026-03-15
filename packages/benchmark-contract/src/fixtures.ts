export const healthResponse = { ok: true } as const;

export const itemFixture = {
  id: "123",
  expand: true
} as const;

export const echoRequestFixture = {
  name: "Sam",
  count: 2
} as const;

export const transformRequestFixture = {
  name: "Sam",
  items: ["a", "b", "c"]
} as const;

export const transformResponseFixture = {
  name: "SAM",
  itemCount: 3,
  joined: "a,b,c"
} as const;

export const headersCheckResponseFixture = {
  xDemo: "bench"
} as const;
