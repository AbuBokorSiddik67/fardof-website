export type SearchParamsRecord = Record<
  string,
  string | string[] | undefined
>;

export function readSingleSearchParam(
  value: string | string[] | undefined,
): string | undefined {
  if (Array.isArray(value)) {
    return value[0];
  }

  return value;
}

export function readSearchParamObject(
  params: SearchParamsRecord,
): Record<string, string | undefined> {
  return Object.fromEntries(
    Object.entries(params).map(([key, value]) => [
      key,
      readSingleSearchParam(value),
    ]),
  );
}
